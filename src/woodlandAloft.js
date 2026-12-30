import {exposure,meadow} from './seasonView.js'
import * as T from 'three'
import {treeDye,treeTone} from './woodlandColour.js'
import {groveCell,groveOrigin,spacing} from '../shared/grove.js'
import {crownAngles,crownWidth,crownWidth as widthOf,crownMid,crownLean} from './crowns.js'
import {plate} from './foliage.js'
import {stipple} from './woodlandWind.js'
import {cloudGLSL,cloudUniforms} from './cloudShade.js'
import {seedAt,reserved} from '../shared/grove.js'
import {streetRandom} from '../shared/streets.js'
import {undergrowth,plant as sprig} from './undergrowth.js'

// The forest as a balloonist sees it. A picture taken from the bank lies when
// it is looked down on, so from a height every tree is drawn from pictures
// taken at that angle, with the way each leaf faces beside them. The sun is
// worked out per leaf, and each crown lays its own shadow on the ground.
// How bright each kind came out in its pictures, so that one can be dyed as another.
const paleness=[.047,.146,.142,.03,.1,.255,.073,.039,.15,.247,.163,.068,.067,.085,.109,.135]
const list=a=>`float[16](${a.map(v=>v.toFixed(3)).join(',')})`
const common=/* glsl */`
 #include <common>
 #include <fog_pars_vertex>
 #include <logdepthbuf_pars_vertex>
 attribute vec4 stand;
 attribute vec4 kind;
 uniform vec3 aloft;
 #ifdef SCRUB
 attribute vec4 dye;
 #define WIDTH(f) (widths[int(f)]*dye.w*2.5)
 #else
 #define WIDTH(f) widths[int(f)]
 ${treeDye}
 #endif
 varying vec4 crownUV;
 varying float between;
 const float widths[16]=${list(crownWidth)};
 const float leans[16]=${list(crownLean)};
 const vec4 looks=vec4(${crownAngles.map(a=>(a*Math.PI/180).toFixed(4)).join(',')});
 float tall(float W,float a){return 8.45*cos(a)+W*sin(a)*.98;}
 // Which two of the four heights to look from, and how far between them.
 vec4 choose(float W,float a){
  float f=clamp((a-looks.x)/(looks.y-looks.x),0.,2.999),i=floor(f);
  return vec4(i,smoothstep(.22,.78,f-i),tall(W,looks[int(i)]),tall(W,looks[int(i)+1]));
 }
 void pictures(vec2 q,float form,float side,vec4 pick,float H){
  #ifndef SCRUB
  form=greenForm(form);
  #endif
  float u=(form+.5+q.x*.494)*.0625;
  vec2 v=(vec2(pick.x,pick.x+1.)+side*4.+.5+clamp(q.y*H/pick.zw,-1.,1.)*.494)*.125;
  crownUV=vec4(u,v,0.);between=pick.y;
 }
`
const vertex=common+/* glsl */`
 varying vec3 across,upward,toward,vViewPosition;
 varying vec3 tint;
 varying vec2 high,ground;
 varying float coverage,seed;
 uniform vec4 frost;
 #ifdef SCRUB
 uniform float dryGrass;
 const float pales[16]=${list(paleness)};
 varying vec3 tuft;
 #endif
 void main(){
  float form=floor(kind.x*255.+.5);
  #ifdef SCRUB
  float meadowGrass=step(63.5,form);form-=64.*meadowGrass;
  float blades=step(31.5,form);form-=32.*blades;
  float herb=step(15.5,form);form-=16.*herb;
  #endif
  float W=WIDTH(form),s=stand.w,turn=kind.y*6.2831853;
  vec3 delta=stand.xyz-cameraPosition;
  delta+=s*vec3(cos(turn)*leans[int(form)]*.53,${crownMid},-sin(turn)*leans[int(form)]*.53);
  float range=length(delta.xz);
  toward=-normalize(delta);
  across=normalize(vec3(-delta.z,0.,delta.x)+vec3(1e-4,0.,0.));
  upward=cross(toward,across);
  float a=asin(clamp(toward.y,0.,1.));
  vec4 pick=choose(W,a);
  float H=max(pick.z,pick.w);
  vec2 q=position.xy;
  pictures(q,form,step(.5,fract(kind.w*7.)),pick,H);
  seed=fract(dot(stand.xz,vec2(.5271,.3263)));
  #ifdef SCRUB
  // Comes up where the bushes drawn leaf by leaf leave off.
  float whole=length(delta),from=aloft.z*mix(1.,.56,herb),to=aloft.y*mix(1.,.6,herb);
  coverage=(1.-smoothstep(to*.8,to,range+(seed-.5)*.4*to))*smoothstep(from*.7,from*.95,whole+(seed-.5)*.1*from);
  #else
  coverage=aloft.x*(1.-smoothstep(aloft.y*.8,aloft.y,range+(seed-.5)*.12*aloft.y))*
   mix(smoothstep(aloft.z-8.,aloft.z-3.,range),1.,smoothstep(.6,1.,aloft.x));
  #endif
  vec3 world=delta+(across*q.x*W+upward*q.y*H)*s;
  ground=world.xz;
  high=vec2((${crownMid}+q.y*H*cos(a))/15.9,s);
  #ifdef SCRUB
  tint=dye.rgb*kind.z*1.6/pales[int(form)];
  tuft=vec3(q.x,q.y*.5+.5,-1.);
  if(blades>.5){
   // Grass is not a small tree. A fan of blades with its feet on the ground.
   float w=W*s*1.1,h=9.8*s,up=h*cos(a)+w*1.5*sin(a);
   world=stand.xyz+vec3(0.,5.6*s-.04,0.)-cameraPosition+across*q.x*w+upward*(tuft.y*up-w*.75*sin(a));
   ground=world.xz;high.x=mix(.42,.95,tuft.y);tint=dye.rgb*kind.z*1.6;
   if(meadowGrass>.5)tint*=mix(vec3(.52,1.09,.78),vec3(1.14,.93,.71),dryGrass);
   tuft.z=fract(kind.y*7.+seed);
  }
  #ifdef KW_FROST
   // The snow lies over the grass and herbs. Only the stiffest of them look out of it.
   coverage*=1.-frost.z*(herb>.5?.97:blades>.5?.8:.3);
   tint=mix(tint,dot(tint,vec3(.39,.5,.11))*vec3(1.52,1.03,.52),min(1.,frost.x*.7+frost.y*.65));
  #endif
  #else
  tint=kind.z*1.4*treeDye(form,turn);
  #ifdef KW_FROST
   float tree=mod(form,4.);
   if(tree==1.||tree==2.){
    coverage*=1.-.96*frost.y;
    tint*=mix(vec3(1.),tree==1.?vec3(4.3,1.15,.31):vec3(4.7,.47,.38),frost.x);
    tint*=vec3(1.+.24*frost.w,1.+.4*frost.w,1.);
   }
  #endif
  #endif
  vec4 mvPosition=vec4(mat3(viewMatrix)*world,1.);
  vViewPosition=-mvPosition.xyz;
  gl_Position=projectionMatrix*mvPosition;
  if(coverage<=0.||s<=0.)gl_Position=vec4(0.,0.,2.,1.);
  #include <logdepthbuf_vertex>
  #include <fog_vertex>
 }`
const fragment=/* glsl */`
 #include <common>
 #include <lights_pars_begin>
 #include <fog_pars_fragment>
 #include <logdepthbuf_pars_fragment>
 uniform sampler2D crownMap,faceMap;
 varying vec4 crownUV;
 varying float between;
 varying vec3 across,upward,toward,vViewPosition;
 varying vec3 tint;
 varying vec2 high,ground;
 varying float coverage,seed;
 uniform vec4 frost;
 #ifdef SCRUB
 varying vec3 tuft;
 // x: how much blade there is here, y: how far up it.
 float fan(vec2 p,float n){
  float a=0.,f=fwidth(p.x);
  for(int i=0;i<BLADES;i++){
   vec4 r=fract(sin(vec4(n*91.7,n*47.3,n*73.1,n*29.9)+float(i)*vec4(12.99,78.23,37.72,51.41))*4375.85);
   float t=p.y/(.5+.5*r.z),x=(float(i)+r.x)/float(BLADES)*1.1-.55,lean=x*.8+(r.y-.5)*.7;
   if(t>1.)continue;
   float w=max(.075*(1.-t*t)+.012,f*.9);
   a=max(a,1.-smoothstep(w*.55,w*1.15,abs(p.x-x*.55-lean*t*t)));
  }
  return a;
 }
 #endif
 ${stipple}
 ${cloudGLSL}
 void main(){
  #include <logdepthbuf_fragment>
  vec2 dx=dFdx(crownUV.xy)*vec2(8192.,4096.),dy=dFdy(crownUV.xy)*vec2(8192.,4096.);
  float lod=.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy))));
  vec4 a=texture2D(crownMap,crownUV.xy,-.5),b=texture2D(crownMap,crownUV.xz,-.5);
  float wa=a.a*(1.-between),wb=b.a*between,alpha=wa+wb;
  #ifdef SCRUB
  bool blades=tuft.z>=0.;
  if(blades)alpha=fan(tuft.xy,tuft.z);
  else if(atEye(dot(vViewPosition,vViewPosition),seed))discard;
  #endif
  if(alpha*(1.+.16*lod)<.46||coverage<1.&&stipple(gl_FragCoord.xy,seed)<1.-coverage)discard;
  vec3 paint=(a.rgb*wa+b.rgb*wb)/alpha;
  #ifdef SCRUB
  paint=blades?vec3(.5+.75*tuft.y):vec3(dot(paint,vec3(.3,.6,.1)));
  #endif
  #ifndef SCRUB
   paint.rg+=vec2(-.88,.63)*max(0.,paint.r-.69*paint.g);
  #endif
  paint*=tint;
  #ifdef KW_FROST
   paint=mix(paint,vec3(.61,.71,.82)*dot(paint,vec3(.6,1.45,.5)),frost.z);
  #endif
  vec3 n=mix(texture2D(faceMap,crownUV.xy).rgb,texture2D(faceMap,crownUV.xz).rgb,between)*2.-1.;
  vec3 N=normalize(across*n.x+upward*n.y+toward*n.z);
  #ifdef SCRUB
  if(blades)N=normalize(vec3(0.,1.,0.)+across*tuft.x*.5+toward*.35);
  #endif
  // Neighbours keep the light off the skirts, more so when the sun is low.
  #ifdef SCRUB
  float open=smoothstep(.3,.75,high.x),
  #else
  float open=smoothstep(.12,.82,high.x),
  #endif
  sky=mix(.34,1.,open)*(.62+.38*N.y);
  vec3 light=ambientLightColor;
  #if NUM_HEMI_LIGHTS > 0
   light+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5+.5*N.y);
  #endif
  light*=sky;
  #if NUM_DIR_LIGHTS > 0
   vec3 L=directionalLights[0].direction*mat3(viewMatrix);
   float lit=dot(N,L),sun=cloudShade(ground)*mix(.2,1.,smoothstep(.1,.75,high.x+.5*L.y*L.y));
   light+=directionalLights[0].color*sun*(max(0.,lit*.86+.14)+vec3(.34,.3,.06)*pow(max(0.,dot(-toward,L)),3.)*(1.-.6*open*abs(lit)));
  #endif
  // The eye keeps little colour by moonlight.
  paint=mix(paint,dot(paint,vec3(.3,.6,.1))*vec3(.4,.6,.74),.45*(1.-kwDay));
  gl_FragColor=vec4(paint*light*RECIPROCAL_PI,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`
// The same picture, taken from where the sun stands and laid along the ground.
const shadeVertex=common+/* glsl */`
 uniform vec3 sunAt;
 varying float strength;
 void main(){
  float form=floor(kind.x*255.+.5);
  #ifdef SCRUB
  float meadowGrass=step(63.5,form);form-=64.*meadowGrass;
  float blades=step(31.5,form);form-=32.*blades;
  float herb=step(15.5,form);form-=16.*herb;
  #endif
  float W=WIDTH(form),s=stand.w;
  float a=max(.27,asin(clamp(sunAt.y,0.,1.)));
  vec2 away=-normalize(sunAt.xz+vec2(1e-4,0.));
  vec4 pick=choose(W,a);
  float H=max(pick.z,pick.w);
  vec2 q=position.xy;
  pictures(q,form,step(.5,fract(kind.w*7.)),pick,H);
  vec3 world=stand.xyz-cameraPosition;
  float range=length(world.xz);
  world.y+=.12;
  world.xz+=s*(away*(${crownMid}/tan(a)+q.y*H/sin(a))+vec2(-away.y,away.x)*q.x*W);
  #ifdef SCRUB
  strength=(1.-smoothstep(aloft.y*.5,aloft.y*.8,range))*smoothstep(aloft.z*.5,aloft.z*.9,length(world))*(1.-.4*herb)*(1.-.55*blades);
  #else
  strength=aloft.x*(1.-smoothstep(560.,900.,range));
  #endif
  vec4 mvPosition=vec4(mat3(viewMatrix)*world,1.);
  gl_Position=projectionMatrix*mvPosition;
  if(strength<=0.||s<=0.)gl_Position=vec4(0.,0.,2.,1.);
  // Ground is never quite level. Win against a hummock, not against a hill.
  #include <logdepthbuf_vertex>
  float w=gl_Position.w,near=w-min(3.,w*.2);
  if(w>1.)gl_Position.z=(projectionMatrix[3][2]/near-projectionMatrix[2][2])*w;
 }`
const shadeFragment=/* glsl */`
 #include <common>
 #include <logdepthbuf_pars_fragment>
 uniform sampler2D crownMap;
 uniform vec3 shade;
 varying vec4 crownUV;
 varying float between,strength;
 void main(){
  #include <logdepthbuf_fragment>
  float a=mix(texture2D(crownMap,crownUV.xy,.5).a,texture2D(crownMap,crownUV.xz,.5).a,between);
  a=smoothstep(.12,.6,a)*strength*.66;
  if(a<.01)discard;
  gl_FragColor=vec4(mix(vec3(1.),shade,a),1.);
 }`

// The colour of each low plant at a distance, in the order of herbNames.
const dyes=[[.132,.205,.048],[.36,.29,.135],[.42,.36,.15],[.123,.224,.036],[.095,.179,.064],[.247,.151,.059],[.255,.254,.012],[.2,.24,.115],[.12,.14,.05],[.087,.154,.037],[.217,.091,.022],[.09,.035,.025],[.135,.181,.051],[.162,.183,.057],[.036,.08,.024],[.06,.105,.038],
 [.137,.18,.07],[.07,.1,.04],[.189,.215,.08],[.21,.2,.054],[.115,.19,.07],[.094,.08,.039],[.13,.11,.045],[.07,.125,.095],[.055,.1,.04],[.26,.31,.12],[.487,.403,.149],[.232,.24,.09],[.17,.17,.08],[.19,.12,.065],[.207,.245,.095],[.092,.18,.054]]
// Grasses, reeds and rushes, wheat and cottongrass.
const bladed=new Set([0,1,2,3,12,13,16,17,18,19,25,26,30])
const leafyForms=[1,2,6,9,10,14],spiry=[3,7,11,7]
// Everything between the trees that is lower than a man: juniper and
// blueberry, alder, bracken, sedge. Beyond the reach of the leaf by leaf ones
// each bush is one picture of a small tree up to its neck in the ground, in
// its own colour, lit like the crowns and with its own shadow.
export function scrubland(scene,chart,quality,from,{faces,corners,sunAt,shade}){
 const root=new T.Group()
 root.name='Scrub across the way'
 scene.add(root)
 const native=chart.source||chart,country=native.country,span=120,low=quality==='low'
 const reach=quality==='high'?620:low?300:460,step=quality==='high'?2.5:low?4:3
 const aloft={value:new T.Vector3(1,reach,from)}
 const crowns=faces.crowns.clone(),shadows=faces.shadows.clone()
 for(const [m,o] of [[crowns,faces.crowns],[shadows,faces.shadows]]){
  m.defines={SCRUB:1,BLADES:quality==='high'?9:quality==='low'?5:7};m.name=o.name+' • scrub'
  m.uniforms={...o.uniforms,aloft,dryGrass:meadow};m.uniforms.frost=exposure(m)
 }
 const tiles=new Map(),pending=[]
 let sx=Infinity,sz=Infinity
 function* sow(t){
  const stand=[],kind=[],dye=[],rnd=streetRandom(seedAt(t.i+77,t.j-31)),n=Math.round(span/step),cell=span/n
  let lo=Infinity,hi=-Infinity
  // Bushes first, then the grass and herbs between them, which are not drawn
  // so far out.
  const lawn=[]
  const add=(x,y,z,a,b,herb)=>{
   const k=sprig.kind,c=dyes[k],spire=k===14||k===15,form=spire?spiry[a*4|0]:leafyForms[a*6|0]
   // Fewer than there are, so each stands for its neighbours as well.
   const more=1+.09*step,h=sprig.high*(spire?1.1:.95)*more*(herb?1.25:1),w=sprig.wide*more*(spire?1:herb?1.7:1.22),s=h/(spire?15.5:9.8),v=.86+.28*((a*7.3)%1)
   stand.push(x,y-(spire?.4:5.6)*s,z,s)
   kind.push(form+(herb?16:0)+(bladed.has(k)?32:0)+(k<4||k===25?64:0),a*255,Math.min(255,sprig.light*(.82+.36*b)/1.6*255),b*255)
   dye.push(Math.min(255,c[0]*v*255),Math.min(255,c[1]*255),Math.min(255,c[2]*(1.9-v)*255),Math.min(255,Math.max(.35,w*.5/s/widthOf[form])/2.5*255))
   if(y<lo)lo=y;if(y+h>hi)hi=y+h
  }
  for(let i=0;i<n*n;i++){
   if(i%64===63)yield
   const x=t.i*span+(i%n+rnd())*cell,z=t.j*span+(Math.floor(i/n)+rnd())*cell,pick=rnd(),size=rnd(),roll=rnd(),a=rnd(),b=rnd()
   if(native.fast(x,z)<-2)continue
   const y=native.height(x,z)
   if(y<-1.2||reserved(native,x,z,0,true))continue
   if(undergrowth(country,x,z,y,true,pick,size,roll))add(x,y,z,a,b)
   else lawn.push(x,y,z,a,b,pick,size,roll)
  }
  t.bushes=stand.length/4
  for(let i=0;i<lawn.length;i+=8){
   if(i%512===0)yield
   const [x,y,z,a,b,pick,size,roll]=lawn.slice(i,i+8)
   if(undergrowth(country,x,z,y,false,pick,size,roll))add(x,y,z,a,b,true)
  }
  if(!stand.length)return
  const at=new T.InstancedBufferAttribute(new Float32Array(stand),4),kinds=new T.InstancedBufferAttribute(new Uint8Array(kind),4,true),dyed=new T.InstancedBufferAttribute(new Uint8Array(dye),4,true)
  t.sizes=Float32Array.from({length:at.count},(_,i)=>stand[i*4+3]);t.stand=at;t.stale=true
  const sphere=new T.Sphere(new T.Vector3(t.x,(lo+hi)/2,t.z),Math.hypot(span*.71+4,(hi-lo)/2))
  t.meshes=(low?[crowns]:[crowns,shadows]).map((m,i)=>{
   const g=new T.InstancedBufferGeometry()
   g.setIndex([0,1,2,2,1,3]);g.setAttribute('position',corners);g.setAttribute('stand',at);g.setAttribute('kind',kinds);g.setAttribute('dye',dyed)
   g.instanceCount=at.count;g.boundingSphere=sphere
   const mesh=new T.Mesh(g,m);mesh.name=m.name;mesh.renderOrder=i?1:2;mesh.matrixAutoUpdate=false
   root.add(mesh)
   return mesh
  })
 }
 const drop=(key,t)=>{for(const m of t.meshes||[]){root.remove(m);m.geometry.dispose()}tiles.delete(key)}
 return {
  root,tiles,
  update(camera,excluded,stamp,until){
   if(!country)return
   const {x,z}=camera.position,far=(x-sx)**2+(z-sz)**2
   if(far>200*200)until+=60
   if(far>25*25){
    sx=x;sz=z;pending.length=0
    const limit=reach+span*.5
    for(let i=Math.floor((x-limit)/span);i<=Math.floor((x+limit)/span);i++)for(let j=Math.floor((z-limit)/span);j<=Math.floor((z+limit)/span);j++){
     const cx=(i+.5)*span,cz=(j+.5)*span,d=Math.hypot(cx-x,cz-z)
     if(d>limit)continue
     const key=i+65536*j
     let t=tiles.get(key)
     if(!t){t={i,j,x:cx,z:cz};t.work=sow(t);tiles.set(key,t)}
     t.d=d
     if(t.work)pending.push(t)
    }
    pending.sort((a,b)=>b.d-a.d)
    for(const [key,t] of tiles)if(Math.hypot(t.x-x,t.z-z)>limit+span)drop(key,t)
   }
   while(pending.length&&performance.now()<until){
    const t=pending[pending.length-1]
    if(t.work.next().done){t.work=null;pending.pop()}
   }
   let spare=3
   for(const t of tiles.values()){
    if(t.meshes){
     const all=Math.hypot(t.x-x,t.z-z)<reach*.6+span*.71
     if(all!==t.all){t.all=all;for(const m of t.meshes){m.geometry.instanceCount=all?t.sizes.length:t.bushes;m.visible=m.geometry.instanceCount>0}}
    }
    if(!t.stand||!t.stale&&t.stamp===stamp||--spare<0)continue
    t.stale=false;t.stamp=stamp
    for(let k=0;k<t.sizes.length;k++){
     const s=excluded({x:t.stand.getX(k),z:t.stand.getZ(k)})?0:t.sizes[k]
     if(s!==t.stand.getW(k)){t.stand.setW(k,s);t.stand.needsUpdate=true}
    }
   }
  },
  stats:()=>({tiles:tiles.size,pending:pending.length,bushes:[...tiles.values()].reduce((s,t)=>s+(t.sizes?.length||0),0)})
 }
}

export function forestAloft(scene,chart,quality,detail,mid){
 const root=new T.Group()
 root.name='Forest from the air';root.visible=false
 scene.add(root)
 const grid=56,span=grid*spacing,full=quality==='high'?1900:quality==='low'?950:1500
 const aloft={value:new T.Vector3(0,full,detail)},sunAt={value:new T.Vector3(0,1,0)},shade={value:new T.Color(.5,.54,.62)}
 const crownMap={value:plate('crowns.c')},faceMap={value:plate('crowns.n')}
 const crowns=new T.ShaderMaterial({name:'Crowns from above',lights:true,fog:true,side:T.DoubleSide,
  uniforms:{...T.UniformsUtils.clone({...T.UniformsLib.lights,...T.UniformsLib.fog}),...cloudUniforms,aloft,crownMap,faceMap},
  vertexShader:vertex,fragmentShader:fragment})
 crowns.uniforms.frost=exposure(crowns)
 const shadows=new T.ShaderMaterial({name:'Shadows of crowns',side:T.DoubleSide,depthWrite:false,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  uniforms:{aloft,sunAt,shade,crownMap},vertexShader:shadeVertex,fragmentShader:shadeFragment})
 const corners=new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)
 const tiles=new Map(),pending=[]
 let sx=Infinity,sz=Infinity,px=Infinity,pz=Infinity,idle=0,ready=0,cuts='',plots=null
 const gone=new Set()
 function* plant(tile){
  const stand=[],kind=[],cell=[]
  let bottom=Infinity,top=-Infinity
  for(let i=tile.i*grid;i<(tile.i+1)*grid;i++){
   for(let j=tile.j*grid;j<(tile.j+1)*grid;j++){
    const n=groveCell(chart,i,j)
    if(n?.type!=='tree')continue
    stand.push(n.x,n.y,n.z,n.s)
    const tone=treeTone(n)
    kind.push(n.form,n.angle/6.2831853*255,Math.min(255,tone/1.4*255),(Math.sin(i*12.9898+j*78.233)*43758.5453%1+1)%1*255)
    cell.push(i+16384+(j+16384)*32768)
    bottom=Math.min(bottom,n.y);top=Math.max(top,n.y+n.height*1.1)
   }
   if(i%2)yield
  }
  if(!cell.length)return null
  const sphere=new T.Sphere(new T.Vector3(tile.x,(bottom+top)/2,tile.z),Math.hypot(span*.71+22,(top-bottom)/2))
  const a=new T.InstancedBufferAttribute(new Float32Array(stand),4),b=new T.InstancedBufferAttribute(new Uint8Array(kind),4,true)
  tile.sizes=Float32Array.from(cell,(_,i)=>stand[i*4+3]);tile.cell=Int32Array.from(cell);tile.stand=a
  const mesh=(material,order)=>{
   const g=new T.InstancedBufferGeometry()
   g.setIndex([0,1,2,2,1,3]);g.setAttribute('position',corners);g.setAttribute('stand',a);g.setAttribute('kind',b)
   g.instanceCount=cell.length;g.boundingSphere=sphere
   const m=new T.Mesh(g,material);m.name=material.name;m.renderOrder=order;m.matrixAutoUpdate=false
   root.add(m)
   return m
  }
  tile.trees=mesh(crowns,2);tile.shadow=mesh(shadows,1)
  tile.stale=true
 }
 function drop(key,t){
  for(const m of [t.trees,t.shadow])if(m){root.remove(m);m.geometry.dispose()}
  tiles.delete(key)
 }
 function scan(x,z){
  if((x-sx)**2+(z-sz)**2<40*40)return
  sx=x;sz=z;pending.length=0
  const limit=full+span*.3
  for(let i=Math.floor((x-limit)/span);i<=Math.floor((x+limit)/span);i++)for(let j=Math.floor((z-limit)/span);j<=Math.floor((z+limit)/span);j++){
   const cx=(i+.5)*span,cz=(j+.5)*span,d=Math.hypot(cx-x,cz-z)
   if(d>limit)continue
   const key=i+65536*j
   let t=tiles.get(key)
   if(!t){t={i,j,x:cx,z:cz};t.work=plant(t);tiles.set(key,t)}
   t.d=d
   if(t.work)pending.push(t)
  }
  pending.sort((a,b)=>b.d-a.d)
  for(const [key,t] of tiles)if(Math.hypot(t.x-x,t.z-z)>limit+span)drop(key,t)
 }
 // Felled trees and other people's houses leave the gaps they leave below.
 function tidy(cut,built,excluded){
  const felled=Object.keys(cut).join('/')
  if(felled!==cuts||built!==plots){
   cuts=felled;plots=built;gone.clear()
   for(const id of Object.keys(cut)){gone.add(parseInt(id,36))}
   for(const t of tiles.values())t.stale=true
  }
  for(const t of tiles.values()){
   if(!t.stale||!t.trees)continue
   t.stale=false
   const a=t.stand
   for(let k=0;k<t.cell.length;k++){
    const s=gone.has(t.cell[k])||excluded({x:a.getX(k),z:a.getZ(k)})?0:t.sizes[k]
    if(s!==a.getW(k)){a.setW(k,s);a.needsUpdate=true}
   }
  }
 }
 // How far the crowns reach, and how much they have taken over from the
 // pictures below: 0 on the ground, 1 well above the tree tops.
 const q={air:0,reach:0,root,parts:{faces:{crowns,shadows},corners,sunAt,shade}}
 q.update=(dt,camera,cut,built,excluded,early)=>{
  const {x,y,z}=camera.position,up=y-Math.max(0,chart.fast(x,z)),now=(x-px)**2+(z-pz)**2>200*200
  px=x;pz=z
  if(up>17||early){idle=0;scan(x,z)}
  else if(tiles.size){
   idle+=dt
   if(idle>20){for(const [key,t] of tiles)drop(key,t);pending.length=0;sx=Infinity}
  }
  if(tiles.size){
   const until=performance.now()+(now?400:up>17?2.6:1.2)
   while(pending.length&&performance.now()<until){
    const t=pending[pending.length-1]
    if(t.work.next().done){t.work=null;pending.pop()}
   }
   tidy(cut,built,excluded)
  }
  const whole=!tiles.size?0:pending.length?Math.max(0,Math.min(full,pending[pending.length-1].d-span*.72)):full
  ready=now?whole:whole<ready?whole:Math.min(whole,ready+dt*420)
  const want=ready>mid?T.MathUtils.smoothstep(up,23,33):0
  q.air=now?want:T.MathUtils.damp(q.air,want,4,dt)
  if(Math.abs(q.air-want)<.004)q.air=want
  q.reach=ready
  root.visible=q.air>0
  if(!root.visible)return q
  aloft.value.set(q.air,ready,detail)
  for(const t of tiles.values())if(t.shadow)t.shadow.visible=Math.hypot(t.x-x,t.z-z)<900+span*.71&&shade.value.g<.97
  return q
 }
 // What is left of the light in the shade of a tree: the sky's share of it.
 q.light=(sun,ambient,hemi)=>{
  sunAt.value.copy(sun.position).sub(sun.target.position).normalize()
  const high=Math.max(.05,sunAt.value.y),c=shade.value
  for(const k of ['r','g','b']){
   const sky=((ambient?.color[k]??0)*(ambient?.intensity??0)+(hemi?.color[k]??0)*(hemi?.intensity??0))*.72,beam=sun.color[k]*sun.intensity*high*cloudUniforms.cloudAt.value.w
   c[k]=sky/Math.max(1e-5,sky+beam)
  }
 }
 q.stats=()=>({tiles:tiles.size,pending:pending.length,trees:[...tiles.values()].reduce((s,t)=>s+(t.cell?.length||0),0),ready,air:q.air})
 return q
}
