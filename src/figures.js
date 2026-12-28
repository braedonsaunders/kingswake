import * as T from 'three'
import cast from './cast.js'
import faces from './faces.js'
import {transcoder,adopt} from './surfaces.js'
import {kin,youngFace,reshape} from './young.js'
import {capUniforms,capVertex,hatOf,wearHat} from './hats.js'
import {asLook,packed,outfit,lightOf,skinsOf,dyeVertex,dyeVertexMain,dyeFragment,dyeFragmentMain} from './wardrobe.js'

// The people of the lake: photographic figures on the game's own skeleton,
// written by tools/people/build.py. Everyone of a kind shares one vertex buffer
// and one pair of pictures, and each file is only fetched when somebody of that
// kind first walks on.
for(const [kind,k] of Object.entries(kin)){cast[kind]={...cast[k.of],young:k};faces[kind]=youngFace(faces[k.of],k)}
export const figured=kind=>Object.hasOwn(cast,kind)
const page=typeof document!=='undefined'
const parents={hips:null,chest:'hips',head:'chest',thigh:'hips',calf:'thigh',foot:'calf',arm:'chest',elbow:'arm',hand:'elbow',curl:'hand',tip:'curl'}
// Joints in centimetres, in the shape the animation already understands.
export function frame(kind){
 const rig={}
 for(const [name,at] of Object.entries(cast[kind].joints)){
  const side=name.match(/-?1$/)?.[0]||'',stem=name.slice(0,name.length-side.length),up=parents[stem]
  rig[name]=[up&&(up==='hips'||up==='chest'?up:up+side),...at]
 }
 // A jaw on a hinge below the ears, and something for the eyelids to follow.
 const f=faces[kind]
 if(f){const at=hinge(f);rig.jaw=['head',0,at.y*100,at.z*100];rig.lids=['head',0,f.eyes[0].at[1]*100,-10]}
 return rig
}
const hinge=f=>({y:f.mouth[1]+.42*(f.eyes[0].at[1]-f.mouth[1]),z:f.mouth[2]+.125})
const smooth=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
// Whoever is still being photographed is played by somebody else.
export const present=(kind,woman)=>figured(kind)?kind:woman?'goodwife':'sailor'
let gpu
export const dressFigures=renderer=>{gpu=renderer}
const people=new Map()
export function blank(srgb){
 const t=new T.CompressedTexture([{data:new Uint8Array([128,128,128,srgb?200:128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true
 return t
}
// Which garment every part of the picture is. Four bits each for the four of
// them, and all of them at once for skin.
const bits=[0,0xf000,0x0f00,0x00f0,0x000f,0xffff]
// Partial dye at the edge of a cut occupies one of the same four
// channels. Full colours keep the original one-byte garment IDs.
for(let c=1;c<=4;c++)for(let a=0;a<16;a++)bits[c*16+a]=a<<((4-c)*4)
function plan(){
 const t=new T.DataTexture(new Uint16Array(1),1,1,T.RGBAFormat,T.UnsignedShort4444Type)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
async function cutting(kind,t){
 const r=await fetch('/people/'+kind+'.m');if(!r.ok)throw Error(r.status)
 const raw=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())
 if(raw.length!==512*640)throw Error('cut of '+kind)
 t.dispose();t.image={data:Uint16Array.from(raw,v=>bits[v]),width:512,height:640};t.needsUpdate=true
}
function fabric(kind,colour,normal,cuts,look,many){
 const material=new T.MeshStandardMaterial({name:'Figure · '+kind,map:colour,normalMap:normal,metalness:1})
 material.normalScale.set(1,-1)
 material.defines={...material.defines,KW_PACKED:1,KW_FIGURE:1}
 // A child's face is painted on in the crowd too; a grown one is good as it is.
 const features=faces[kind],fresh=!!features&&!!cast[kind].young;if(fresh){material.normalScale.set(.22,-.22);Object.assign(material.defines,{FRECKLES:(cast[kind].young.freckles||0).toFixed(2),IRIS:`vec3(${cast[kind].young.iris})`})}
 const f=!many&&faces[kind],lid=f&&new T.Color().setRGB(...f.lid,T.SRGBColorSpace),bones=Object.keys(cast[kind].joints)
 if(f)Object.assign(material.defines,{KW_FACE:1,KW_HEAD:bones.indexOf('head')+'.',KW_LIDS:bones.length+1+'.'})
 if(cast[kind].young?.cap)material.defines.KW_WOOL=1
 if(f&&kind==='maid')material.defines.KW_NAPE=1
 if(f&&look?.singed)material.defines.KW_SINGED=1
 if(f&&kind==='goodwife')material.defines.KW_LINEN=1
 if(f&&kind==='raider')material.defines.KW_SCARF=1
 if(f&&kind==='guard')material.defines.KW_VISOR=1
 const light=new T.Vector4(...lightOf(kind)),own=new T.Vector4(...packed(kind,look)),skins=skinsOf(kind).map(c=>new T.Vector3(...c))
 material.userData.dyeing=own
 // A face of one's own: jaw, length, nose, cheekbones, brow. Nothing much, each of
 // them; it is what tells two sisters apart.
 const shape=f&&look?.shape,cast_=shape&&[new T.Vector4(...shape.slice(0,4)),new T.Vector4(shape[4]||0,shape[5]||0,shape[6]||0,shape[7]||0)]
 const cap=capUniforms(kind,look?.hat)
 material.onBeforeCompile=shader=>{
  if(cap)Object.assign(shader.uniforms,cap)
  Object.assign(shader.uniforms,{cuts:{value:cuts},cutLight:{value:light},tones:{value:skins}})
  if(!many)shader.uniforms.dyeing={value:own}
  if(f||fresh){
   const f=features,[a,b]=f.eyes
   shader.uniforms.eyeAt={value:[a,b].map(e=>new T.Vector4(e.at[0],e.at[1],e.w*1.22+1e-4,fresh?e.w*.76:Math.max(.0062,e.h*1.6)))}
   shader.uniforms.mouthAt={value:new T.Vector4(f.mouth[0],f.mouth[1],Math.min(.026,f.lips*.8),f.mouth[2])}
   if(lid){
    shader.uniforms.lidTint={value:lid}
    shader.uniforms.temple={value:['merchant','docker','lord','smith','sailor','cutthroat','captain','rover','crone','goodwife'].includes(kind)?1:0}
   }
   if(cast_)shader.uniforms.visage={value:cast_}
  }
  shader.vertexShader='attribute float sheen; varying float vSheen;\n'+dyeVertex(many)+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSheen=sheen;'+dyeVertexMain+(f?`
   vFace=position;
   {float s=length(getBoneMatrix(KW_HEAD)[0].xyz);mat4 lids=getBoneMatrix(KW_LIDS);vLive=vec2(length(lids[0].xyz),length(lids[1].xyz))/s-1.;}${cast_?`
   {vec2 mid=vec2((eyeAt[0].x+eyeAt[1].x)*.5,(eyeAt[0].y+eyeAt[1].y)*.5);float far=mid.y-mouthAt.y,u=(mid.y-position.y)/far,X=position.x-mid.x,front=1.-smoothstep(mouthAt.w+.075,mouthAt.w+.16,position.z),head=1.-smoothstep(2.,2.75,u);
    float jaw=smoothstep(.45,1.15,u)*head,cheek=exp(-pow2((u-.42)/.34)),brow=exp(-pow2((u+.32)/.22));
    transformed.x+=X*(.17*visage[0].x*jaw+.1*visage[0].w*cheek*(.4+.6*front)+.09*visage[1].y*(1.-smoothstep(-.9,.1,u))*smoothstep(-3.2,-1.6,u));
    transformed.y-=far*.24*visage[0].y*smoothstep(.25,1.5,u)*head;
    float nose=exp(-pow2((u-.56)/.3))*exp(-pow2(X/.0155))*step(position.z,mouthAt.w+.045);
    transformed.z-=nose*.0105*visage[0].z;transformed.y-=nose*.006*visage[1].z;transformed.x+=X*nose*.5*visage[1].w;
    transformed.z-=.006*visage[1].x*brow*front*exp(-pow2(X/.055));transformed.z-=.008*visage[0].x*smoothstep(1.2,1.75,u)*head*front;}`:''}`:fresh?'\nvFace=position;':'')+(cap?capVertex:''))
  if(f||fresh)shader.vertexShader=(cast_?'uniform vec4 eyeAt[2],mouthAt,visage[2];':'')+'varying vec3 vFace;'+(f?' varying vec2 vLive;\n':'\n')+shader.vertexShader
  shader.fragmentShader='varying float vSheen;\n'+dyeFragment+shader.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n'+dyeFragmentMain+(fresh?`
    // Children share the clerk's scan. The brow, cheeks, lips and eyes
    // are fitted to the landmarks after the face has been reshaped.
    if(vFace.z<mouthAt.w+.1){
     vec3 plain=vec3(.375,.193,.134);
     float open=1.,brow=0.,ring=0.;vec2 mid=(eyeAt[0].xy+eyeAt[1].xy)*.5;
     for(int i=0;i<2;i++){
      vec2 d=vFace.xy-eyeAt[i].xy;ring=max(ring,1.-smoothstep(1.25,1.7,length(d/eyeAt[i].z*1.22)));
      vec2 b=(d-vec2(0.,.034))/vec2(.046,.021);brow=max(brow,1.-smoothstep(.7,1.1,length(b)));
     }
     open*=smoothstep(.75,1.4,length((vFace.xy-mouthAt.xy)/vec2(mouthAt.z*1.2,.0105)));
     // Stray locks painted on the forehead come off.
     float bare=1.-smoothstep(.75,1.1,length((vFace.xy-mid-vec2(0.,.05))/vec2(.036,.02)));kwSkin=max(kwSkin,bare);
     float skin=max(max(max(kwSkin,ring),brow),bare)*open*(1.-smoothstep(mouthAt.w+.05,mouthAt.w+.1,vFace.z));
     vec3 clear=mix(diffuseColor.rgb,plain,.56);clear=max(clear,plain*.8);clear=mix(clear,plain,.97*ring);
     clear=mix(clear,plain,.85*bare);
     diffuseColor.rgb=mix(diffuseColor.rgb,clear,skin*max(.92,.98*ring));
     // What a painter would put in: soft shade beside the nose, under it, under the lip and round the edge of the face.
     {float H=mid.y-mouthAt.y;vec2 f=vec2(abs(vFace.x-mid.x),vFace.y-mid.y)/H;
      float dim=.235*exp(-dot((f-vec2(.2,.06))/vec2(.13,.24),(f-vec2(.2,.06))/vec2(.13,.24)))+.24*exp(-dot((f-vec2(.0,-.74))/vec2(.24,.09),(f-vec2(.0,-.74))/vec2(.24,.09)))
       +.26*exp(-dot((f-vec2(0.,-1.2))/vec2(.26,.08),(f-vec2(0.,-1.2))/vec2(.26,.08)))+.22*smoothstep(.62,1.02,length(f-vec2(0.,-.35))*.72)+.12*exp(-dot((f-vec2(.3,-.72))/vec2(.09,.2),(f-vec2(.3,-.72))/vec2(.09,.2)));
      diffuseColor.rgb*=1.-dim*skin*vec3(.72,1.,1.08);}
     vec2 c=vec2(abs(vFace.x-mid.x)-.047,vFace.y-mix(mouthAt.y,mid.y,.5));
     diffuseColor.rgb*=1.-vec3(-.065,.20,.15)*skin*exp(-dot(c,c)/.00072);
     vec2 q=vec2(vFace.x-mid.x,vFace.y-mix(mouthAt.y,mid.y,.62)),cell=floor(q*230.),f=fract(q*230.)-.5;
     float h=fract(sin(dot(cell,vec2(41.7,289.3)))*4371.5),h2=fract(h*57.3);
     diffuseColor.rgb*=1.-vec3(.2,.34,.4)*FRECKLES*skin*step(.62,h)*(1.-smoothstep(.12,.3,length(f+vec2(h2-.5,h-.8)*.5)))*(1.-smoothstep(.02,.055,abs(q.x)))*(1.-smoothstep(.006,.017,abs(q.y)));
     // Keep the edge of the chin as soft as the cheeks. The source
     // has a dark patch of stubble under the lower lip.
     vec2 jaw=(vFace.xy-mouthAt.xy)/vec2(.094,.086);
     float beard=(1.-smoothstep(.015,.034,jaw.y))*smoothstep(-1.19,-.85,jaw.y)*(1.-smoothstep(.67,1.12,abs(jaw.x)));
     diffuseColor.rgb=mix(diffuseColor.rgb,plain*(.90+.09*jaw.y),beard*.98*smoothstep(-.19,.35,-jaw.y));
     vec2 nose=vec2(abs(vFace.x-mid.x)-.009,vFace.y-mouthAt.y-.019)/vec2(.006,.0033);
     diffuseColor.rgb*=1.-.43*exp(-dot(nose,nose))*skin;
     vec2 lip=(vFace.xy-mouthAt.xy)/vec2(mouthAt.z*1.10,.0082);
     // A slight smile, with the old shadow over the upper lip removed.
     float around=1.-smoothstep(.95,1.65,length(lip*vec2(.9,.42)));
     diffuseColor.rgb=mix(diffuseColor.rgb,plain*vec3(1.02,.97,.96),around*.63);
     lip.y-=.58*lip.x*lip.x;
     float lips=1.-smoothstep(.65,1.12,length(lip));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.087,.074)*(.94-.24*lip.y),lips*.85);
     diffuseColor.rgb*=1.-.60*exp(-pow2(lip.y/.179))*(1.-smoothstep(.70,1.01,abs(lip.x)));
     // Slightly asymmetric arches, tapering from the bridge outwards.
     for(int i=0;i<2;i++){
      vec2 e=vFace.xy-eyeAt[i].xy;
      float u=e.x*sign(eyeAt[i].x-mid.x)/.034;
      float t=e.y-.026-.004*(1.-pow2(u-.08))+.003*u;
      float fibre=.5+.5*sin(u*83.+t*1280.+1.6*sin(u*16.));
      float edge=1.-smoothstep(.69,1.05,abs(u));
      float band=exp(-pow2(t/(.0035-.0012*clamp(u,-1.,1.))));
      diffuseColor.rgb*=1.-edge*(.51+.21*fibre)*band*vec3(.81,.93,1.);
      diffuseColor.rgb*=1.-.23*edge*exp(-pow2((t+.008)/.009));
     }
     // A narrow upper lid shades the iris.
     for(int i=0;i<2;i++){
      vec2 d=(vFace.xy-eyeAt[i].xy)/(eyeAt[i].z/1.32);float top=.485*(1.-d.x*d.x*.92),low=-.395*(1.-d.x*d.x),px=min(.35,fwidth(d.x)*.66+.012);
      if(abs(d.x)>1.25)continue;
      float in1=smoothstep(low-px,low+px,d.y)*(1.-smoothstep(top-px,top+px,d.y))*step(abs(d.x),1.04),ir=length(d-vec2(0.,.07));
      vec3 ball=vec3(.435,.375,.335)*(1.-.42*smoothstep(top-.42,top,d.y))*(1.-.3*smoothstep(.55,1.,abs(d.x)));
      vec3 iris=IRIS*(.75+.9*(1.-smoothstep(-.45,.2,d.y-.07)))*(1.-.6*smoothstep(.4,.52,ir));
      iris=mix(iris,vec3(.008),1.-smoothstep(.225-px,.225+px,ir));ball=mix(ball,iris*(1.-.35*smoothstep(top-.3,top,d.y)),1.-smoothstep(.48-px,.48+px,ir));
      // Far off, the glint is spread over more of the eye and is so much the fainter.
      ball+=1.2*min(1.,.009/pow2(.05+px*.75))*(1.-smoothstep(.062,.09+px*1.5,length(d-vec2(-.17,.27))));
      diffuseColor.rgb=mix(diffuseColor.rgb,ball,in1);
      diffuseColor.rgb*=1.-.78*exp(-pow2((d.y-top-.03)/.085))*(1.-smoothstep(1.,1.2,abs(d.x)));
      diffuseColor.rgb*=1.-.16*exp(-pow2((d.y-top-.24)/.07))*(1.-smoothstep(.7,1.,abs(d.x)));
      diffuseColor.rgb*=1.-.22*exp(-pow2((d.y-low+.03)/.06))*(1.-smoothstep(.8,1.05,abs(d.x)));
     }
    }
    #ifdef KW_WOOL
     float rim=vFace.y-eyeAt[0].y-.070+.19*(vFace.z-mouthAt.w);
     float wool=smoothstep(-.002,.002,rim);
     vec3 yarn=vWorn.y>.5?vBottom/max(.01,cutLight.y):vec3(.105,.041,.029);
     float rib=.045*cos(1240.*vFace.x+650.*vFace.z)+.02*sin(rim*800.);
     float piping=exp(-pow2((rim-.022)/.0014));
     diffuseColor.rgb=mix(diffuseColor.rgb,yarn*(1.+rib-.32*piping+.24*exp(-pow2((rim-.016)/.003))),wool);
     // The packed alpha still belongs to the scanned hair and forehead.
     kwRough=mix(kwRough,.83,wool);
     kwSkin*=1.-wool;
    #endif`:'')+(f?`
    #ifdef KW_NAPE
     // Take the photographed shadow of the plaits off the neck.
     float nape=smoothstep(-.006,.02,vFace.z)*(1.-smoothstep(.068,.095,abs(vFace.x)))*smoothstep(1.569,1.604,vFace.y)*(1.-smoothstep(1.65,1.663,vFace.y+.77*vFace.x*vFace.x));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.56,.32,.22)*(1.-.32*smoothstep(1.611,1.658,vFace.y)),nape);
     kwSkin=mix(kwSkin,1.,nape);
    #endif
    #ifdef KW_LINEN
     // The front and side pictures disagree on where the neckline runs.
     // Give the linen one gathered hem, continuous across the centre seam.
     if(vFace.z<-.025&&vFace.y<1.57&&vFace.y>1.465){
      float x=abs(vFace.x),h=vFace.y-1.538-1.34*x*x;
      float band=(1.-smoothstep(-.002,.001,h))*(1.-smoothstep(.084,.104,x))*smoothstep(1.47,1.504,vFace.y);
      float pleat=sin(475.*x+sin(147.*x)+12.*h);
      vec3 linen=vec3(.405,.354,.256)*(.94+.066*pleat-.24*exp(-pow2((h+.006)/.0017))+.14*exp(-pow2((h+.003)/.0017)));
      diffuseColor.rgb=mix(diffuseColor.rgb,linen,band);
      kwSkin*=1.-band;
     }
    #endif
    float wet=0.,pixel=length(fwidth(vFace));
    // The side camera baked a strip of white light onto several temples.
    // Rejoin the forehead to the cheeks, leaving eyebrows and sideburns alone.
    if(temple>.5&&vFace.z<mouthAt.w+.115){
     vec2 q=vFace.xy-.5*(eyeAt[0].xy+eyeAt[1].xy);
     vec3 delta=vec3(abs(q.x)-.067,q.y-.005,vFace.z-mouthAt.w-.052)/vec3(.030,.042,.052);
     float templeMask=(1.-smoothstep(.46,1.24,length(delta)))*smoothstep(.041,.054,abs(q.x));
     float bright=smoothstep(1.2,2.15,diffuseColor.g/max(lidTint.g,.02));
     diffuseColor.rgb=mix(diffuseColor.rgb,lidTint*vec3(1.36,1.23,1.12),templeMask*bright*.94);
    }
    if(vFace.z<mouthAt.w+.07){
     for(int i=0;i<2;i++){
      vec2 d=(vFace.xy-eyeAt[i].xy)/eyeAt[i].zw;float r=length(d);
      if(r>1.3)continue;
      // Both lids meet in a shallow arc. Fade the skin into the socket,
      // leaving a fine lash line instead of covering the whole eye socket.
      float blink=clamp(vLive.x,0.,1.),arc=max(0.,1.-1.3*d.x*d.x);
      float edge=mix(.27+.72*arc,-.06-.28*arc,blink);
      float lash=d.y-edge,span=1.-smoothstep(.67,1.01,abs(d.x));
      float on=smoothstep(0.,.16,blink),fold=d.y-.48;
      float cover=on*smoothstep(-.18,.06,lash)*span*(1.-smoothstep(.46,1.11,d.y));
      cover=max(cover,smoothstep(.48,.96,blink)*span*smoothstep(-.96,-.4,d.y)*(1.-smoothstep(-.34,.02,d.y)));
      vec3 lid=lidTint*(1.13+.34*arc-.35*smoothstep(.02,.75,d.y)-.11*exp(-fold*fold*32.));
      diffuseColor.rgb=mix(diffuseColor.rgb,lid,cover);
      diffuseColor.rgb*=1.-.79*on*exp(-lash*lash*58.)*span;
      float lens=(1.-smoothstep(.38,.75,r))*(1.-blink);
      wet+=lens;
      // Leave the photographed iris in place. Lift the sclera in deep
      // shadow and give the cornea a small highlight that closes with the lid.
      #ifndef FRECKLES
       float side=smoothstep(.22,.48,abs(d.x));
       float glint=1.-smoothstep(.045,.11+min(.15,pixel/eyeAt[i].z),length(d-vec2(-.12,.17)));
       float pupil=1.-smoothstep(.14,.30,length(d*vec2(1.,.55)));
       #ifdef KW_VISOR
        // The helmet shadow obscures the irises even on the sunlit side.
        vec3 hazel=mix(vec3(.072,.042,.02),vec3(.29,.235,.18),side);
        diffuseColor.rgb=mix(diffuseColor.rgb,hazel,lens*.86);
       #endif
       diffuseColor.rgb*=1.-pupil*lens*.69;
       diffuseColor.rgb+=lens*(vec3(.13,.117,.10)*side+.31*glint);
      #endif
     }
     #ifndef KW_SCARF
     // Between the lips: the upper teeth, a tongue, and the dark behind them.
     // The gap starts as a line and only gets deep when the jaw does.
     float gape=mix(.0007,.0034,smoothstep(0.,.55,vLive.y));
     vec2 m=vec2((vFace.x-mouthAt.x)/(mouthAt.z*mix(.7,1.,smoothstep(0.,.4,vLive.y))),(vFace.y-mouthAt.y+gape*.86)/gape);
     float bow=max(.02,1.-m.x*m.x),h=m.y/bow,inside=(1.-smoothstep(.72,1.04,abs(h)))*(1.-smoothstep(.8,.98,abs(m.x)))*smoothstep(.02,.16,vLive.y);
     vec3 deep=mix(vec3(.025,.007,.006),vec3(.13,.034,.032),(1.-smoothstep(-.75,-.1,h))*(1.-smoothstep(.3,.8,abs(m.x))));
     float teeth=smoothstep(.08,.31,h)*(1.-smoothstep(.45,.86,abs(m.x)))*smoothstep(.24,.64,vLive.y);
     deep=mix(deep,vec3(.29,.246,.19)*(1.-.6*m.x*m.x)*(1.-.5*smoothstep(.42,.94,h)),teeth);
     diffuseColor.rgb=mix(diffuseColor.rgb,deep,inside);wet=max(wet,inside*.5);
     #endif
    }
    kwSkin*=1.-min(1.,wet);
    #ifdef KW_SINGED
     // One eyebrow, and where the other one was.
     {vec2 b=(vFace.xy-eyeAt[0].xy-vec2(0.,.024))/vec2(.034,.0135);float gone=(1.-smoothstep(.7,1.1,length(b)))*(1.-smoothstep(mouthAt.w+.05,mouthAt.w+.09,vFace.z));
      diffuseColor.rgb=mix(diffuseColor.rgb,lidTint,gone*.94);kwSkin=max(kwSkin,gone);}
    #endif
    // Skin is not one colour: blood shows through in patches, and there are pores.
    float fine=1.-smoothstep(.0008,.0026,pixel),blush=kwMottle(vFace*95.)*.6+kwMottle(vFace*260.)*.4-.5,pore=0.;
    if(fine>.01){pore=kwMottle(vFace*vec3(720.,900.,720.))-.5;pore=(pore+.6*(kwMottle(vFace*1500.)-.5))*fine;}
    #ifdef FRECKLES
     pore*=.19;
    #endif
    kwPore=pore*kwSkin;
    diffuseColor.rgb*=mix(vec3(1.),1.+blush*vec3(.1,.2,.2)+pore*vec3(.1,.13,.13),kwSkin);`:'')+'\ndiffuseColor.rgb*=mix(vec3(1.),vTone,kwSkin);')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(f?`roughnessFactor=mix(roughnessFactor,clamp(max(roughnessFactor,.58)+blush*.12-pore*.25,.46,.85),kwSkin);
    roughnessFactor=mix(roughnessFactor,.09,min(1.,wet));`:''))
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(fresh?`
    #ifdef KW_WOOL
     normal=normalize(mix(normal,nonPerturbedNormal,wool));
    #endif
   `:'')+(f?`
    #ifdef KW_NAPE
     normal=normalize(mix(normal,nonPerturbedNormal,nape));
    #endif
    if(fine>.01&&kwSkin>.05){
     vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);
     normal=normalize(abs(det)*normal-sign(det)*(dFdx(kwPore)*r1+dFdy(kwPore)*r2)*.00042);
    }`:''))
   // Light gets into skin and comes out again red, just where it turns away.
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(f?`
    #if NUM_DIR_LIGHTS > 0
     {float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.3,.93,.84),kwSkin*exp(-pow2((nl-.12)/.2)));
     reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.07,.98,.95),kwSkin*(1.-smoothstep(-.2,.3,nl)));}
    #endif`:''))
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(vSheen,0.,.6);')
  if(cap)shader.vertexShader='uniform vec4 capAt,capRoom;uniform float capLow;\n'+shader.vertexShader
  if(f||fresh)shader.fragmentShader='uniform vec4 eyeAt[2],mouthAt; varying vec3 vFace;'+(f?` uniform vec3 lidTint; uniform float temple; varying vec2 vLive;float kwPore=0.;
   float kwFleck(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float kwMottle(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec2 o=vec2(0.,1.);
    return mix(mix(mix(kwFleck(i),kwFleck(i+o.yxx),f.x),mix(kwFleck(i+o.xyx),kwFleck(i+o.yyx),f.x),f.y),mix(mix(kwFleck(i+o.xxy),kwFleck(i+o.yxy),f.x),mix(kwFleck(i+o.xyy),kwFleck(i+o.yyy),f.x),f.y),f.z);}
`:'\n')+shader.fragmentShader
 }
 material.customProgramCacheKey=()=>'figure'+(f?' face':'')+(cast_?' own':'')+(cap?' cap':'')+(fresh?' fresh':'')+(many?' many':'')
 return material
}
// The same clothes from another vat. A number is a dye for the garment that
// shows most, and an outfit from the wardrobe says what everything looks like.
const rail=new Map()
export function dyed(kind,look){
 const p=person(kind)
 if(look==null)return p.material
 const key=kind+packed(kind,look).join()+(look.shape||'')+(look.hat?.name||'')+(look.singed?'singed':'');let m=rail.get(key)
 if(m){rail.delete(key);rail.set(key,m);return m}
 rail.set(key,m=fabric(kind,p.material.map,p.material.normalMap,p.cuts,look))
 if(rail.size>220){const [k,o]=rail.entries().next().value;rail.delete(k);o.dispose()}
 return m
}
// Whoever has a name may have a hat to go with it. Gives back the hat, which has
// to be released when they go.
export function dressed(group,kind,look,who){
 const hat=hatOf(who,kind);group.children[0].material=dyed(kind,hat?{...asLook(kind,look),hat}:look)
 return hat?wearHat(group,kind,hat):null
}
// Dresses somebody who has just walked on. The same seed is the same person.
export function wear(who,seed,look){
 const body=(who.group||who).children[0],kind=body?.material?.name?.startsWith('Figure · ')&&body.material.name.slice(9);if(!kind)return who
 if(look){body.material=dyed(kind,look);return who}
 let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)
 body.material=dyed(kind,outfit(kind,()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;return ((h^h>>>13)>>>0)/4294967296}));return who
}
// What the figure wears in a crowd: no moving face, and an outfit of its own.
export const plainCloth=kind=>{const p=person(kind);return fabric(kind,p.material.map,p.material.normalMap,p.cuts,null,true)}
export function person(kind){
 let p=people.get(kind)
 if(p)return p
 // A child wears the same cloth as whoever it takes after.
 const young=cast[kind].young,old=young&&person(young.of)
 const colour=old?old.material.map:blank(true),normal=old?old.material.normalMap:blank(false),cuts=old?old.cuts:plan(),material=fabric(kind,colour,normal,cuts)
 const levels=cast[kind].lods.map(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.4);return g})
 p={levels,material,cuts,ready:false,waiting:[]}
 people.set(kind,p)
 if(page&&gpu)(young?grow(kind,p):load(kind,p,colour,normal)).catch(e=>console.warn('Nobody came as '+kind,e.message))
 return p
}
// Fit each scan to the common grip. On a few of the scans the metacarpals
// sit as much as 6 cm in front of the hand bone. Measure the finest mesh,
// then use the same correction from elbow to wrist on all three levels.
function alignHands(frame,n,position,joints,weights){
 const names=Object.keys(frame)
 for(const side of [-1,1]){
  const id=names.indexOf('hand'+side),elbow=names.indexOf('elbow'+side)
  if(id<0||elbow<0)continue
  const [x,y,z]=frame['hand'+side].map(v=>v*.01)
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity
  for(let i=0;i<n;i++){
   const j=joints[i*4],v=y-position[3*i+1]
   if(j<id||j>id+2||v<.036||v>.108)continue
   left=Math.min(left,position[i*3]);right=Math.max(right,position[i*3])
   near=Math.min(near,position[i*3+2]);far=Math.max(far,position[i*3+2])
  }
  if(!Number.isFinite(left))continue
  const dz=z-(near+far)*.5,dx=x-side*.021-(left+right)*.5
  for(let i=0;i<position.length/3;i++){
   const t=smooth(y-position[i*3+1],-.263,-.008)
   if(!t)continue
   let w=0
   for(let k=i*4;k<i*4+4;k++){
    const j=joints[k];if(j===elbow||j>=id&&j<=id+2)w+=weights[k]
   }
   position[i*3]+=dx*t*w/255;position[i*3+2]+=dz*t*w/255
  }
 }
}
// The scan connects the bun to the shoulders with two thin strips. Lay
// them against the nape and round out the hairline between them.
function nape(position,normals){
 for(let i=0;i<position.length/3;i++){
  const x=position[i*3],y=position[i*3+1],z=position[i*3+2]
  if(y<1.58||y>1.694||z<-.03||Math.abs(x)>.11)continue
  const r=Math.hypot(x,z+.03)
  const lock=smooth(Math.abs(x),.018,.036)*smooth(r,.073,.09)
  const w=smooth(y,1.58,1.606)*(1-smooth(y,1.654+lock*.017,1.694))*smooth(z,-.03,.008)*smooth(r,.028,.049)
  const radius=.094-.022*smooth(y,1.596,1.653)-lock*.014
  if(!w)continue
  const k=1+(radius/r-1)*w*.97
  position[i*3]=x*k;position[i*3+2]=(z+.03)*k-.03
  const tilt=.46*(1-smooth(y,1.635,1.665)),len=127/Math.hypot(1,tilt)
  const normal=[x/r*len,tilt*len,(z+.03)/r*len]
  for(let k=0;k<3;k++){
   const j=i*4+k
   normals[j]=Math.round(normals[j]+(normal[k]-normals[j])*w*.93)
  }
 }
}
// Reads one packed skin into a geometry for each level of detail.
export function unpack(raw,{low,high,lods,joints:frame,young},levels,f,mask){
 const [count,total]=new Uint32Array(raw,0,2)
 const packed=new T.InterleavedBuffer(new Int16Array(raw,8,count*12),12),bytes=new Int8Array(raw,8,count*24),index=new Uint32Array(raw,8+count*24,total)
 const position=new Float32Array(count*3),sheen=new Float32Array(count),normals=new Int8Array(count*4),uv=new Uint16Array(count*2),joints=new Uint8Array(count*4),weights=new Uint8Array(count*4)
 for(let i=0;i<count;i++){
  for(let k=0;k<3;k++){
   position[i*3+k]=low[k]+(high[k]-low[k])*(packed.array[i*12+k]+32768)/65535
   normals[i*4+k]=bytes[i*24+8+k]
  }
  sheen[i]=packed.array[i*12+3]/32767
  uv[i*2]=packed.array[i*12+6];uv[i*2+1]=packed.array[i*12+7]
  for(let k=0;k<4;k++){joints[i*4+k]=bytes[i*24+16+k];weights[i*4+k]=bytes[i*24+20+k]}
 }
 alignHands(frame,lods[0][3],position,joints,weights)
 if(frame===cast.maid.joints)nape(position,normals)
 if(young)reshape(young,faces[young.of],Object.keys(frame).indexOf('head'),position,joints,weights,i=>mask[Math.min(639,uv[i*2+1]/65535*640|0)*512+Math.min(511,uv[i*2]/65535*512|0)],normals,sheen)
 // Everything below the lips and in front of the ears goes with the jaw.
 if(f){
  const names=Object.keys(frame),head=names.indexOf('head'),jaw=names.length,[mx,my,mz]=f.mouth,low=Math.min(f.chin[1],my-.05)
  for(let i=0;i<count;i++){
   const x=position[i*3],y=position[i*3+1],z=position[i*3+2];if(y>my||y<low-.09||z>mz+.12)continue
   const w=smooth(my-y,.0002,.0062)*smooth(y,low-.085,low-.02)*(1-smooth(Math.abs(x-mx),.05,.085))*(1-smooth(z,mz+.05,mz+.115))
   if(w<.01)continue
   let from=-1,least=0;for(let k=0;k<4;k++){if(joints[i*4+k]===head&&weights[i*4+k])from=k;if(weights[i*4+k]<weights[i*4+least])least=k}
   if(from<0||least===from)continue
   const give=Math.round(weights[i*4+from]*w),lost=weights[i*4+least]
   weights[i*4+from]+=lost-give;joints[i*4+least]=jaw;weights[i*4+least]=give
  }
 }
 lods.forEach(([start,n,first,verts],j)=>{
  const g=levels[j],part=(a,w,norm)=>new T.BufferAttribute(a.subarray(first*w,(first+verts)*w),w,norm)
  g.deleteAttribute('position')
  g.setAttribute('position',part(position,3));g.setAttribute('normal',part(normals,4,true));g.setAttribute('uv',part(uv,2,true))
  g.setAttribute('sheen',part(sheen,1));g.setAttribute('skinIndex',part(joints,4));g.setAttribute('skinWeight',part(weights,4,true))
  g.setIndex(new T.BufferAttribute(Uint16Array.from(index.subarray(start,start+n),v=>v-first),1))
 })
}
async function grow(kind,p){
 const {of}=cast[kind].young,[raw,mask]=await Promise.all([
  fetch('/people/'+of+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  fetch('/people/'+of+'.m').then(async r=>{if(!r.ok)throw Error(r.status);return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())})
 ])
 unpack(raw,cast[kind],p.levels,faces[kind],mask)
 const o=person(of),done=()=>{p.ready=true;for(const f of p.waiting.splice(0))f()}
 if(o.ready)done();else o.waiting.push(done)
}
async function load(kind,p,colour,normal){
 const ktx=transcoder(gpu)
 const [raw,c,n]=await Promise.all([
  fetch('/people/'+kind+'.bin').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}),
  ktx.loadAsync('/people/'+kind+'.c.ktx2'),ktx.loadAsync('/people/'+kind+'.n.ktx2')
 ])
 adopt(colour,c);adopt(normal,n)
 cutting(kind,p.cuts).catch(e=>console.warn('No wardrobe for '+kind,e.message))
 unpack(raw,cast[kind],p.levels,faces[kind])
 p.ready=true
 for(const f of p.waiting.splice(0))f()
}
// Everybody in sight is measured from the camera that drew the last frame.
const eye=new T.Vector3()
export const watchFrom=camera=>eye.setFromMatrixPosition(camera.matrixWorld)
export const away=(x,y,z)=>Math.hypot(x-eye.x,y-eye.y,z-eye.z)
export function nearness(kind,mesh){
 const {levels}=person(kind),m=mesh.matrixWorld.elements,d=Math.hypot(m[12]-eye.x,m[13]-eye.y,m[14]-eye.z)
 return levels[d<7?0:d<24?1:2]
}
