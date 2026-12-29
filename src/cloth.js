import * as T from 'three'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {heads,garments,headNo} from './kinds.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {PRI,isCurtain} from './streamQueue.js'
// What everybody is made of, as far as the light can tell: skin, hair, and all
// the cloth there is on the lake in one stack of pictures. Each corner knows
// which garment it belongs to and which vat that garment came out of, so a dye
// ends where the garment ends. Up close the threads are drawn as well.
let gpu
export const bringCloth=renderer=>{gpu=renderer}
const names=Object.keys(garments),LAYERS=2+Math.max(...Object.values(garments).map(w=>w.layer??1))-1,weaves=['','linen','wool','twill','coarse','knit','leather','mail','quilt','fur']
// How the plain ones fall, which nobody has painted: 1 gathered linen, 2 a laced bodice, 3 a skirt, 4 an apron out of the press, 5 trousers.
const falls={shirt:1,peasant:1,bodice:2,skirt:3,apron:4,trousers:5}
// For each garment: where its picture is, how it is woven, how many metres go into the picture, and how it falls.
const table=[new T.Vector4(0,0,1,0),new T.Vector4(1,0,1,0),...names.map(n=>{const w=garments[n];return new T.Vector4(w.layer??-1,weaves.indexOf(w.weave),w.density,falls[n]||0)})]
const stack=()=>{const t=new T.CompressedArrayTexture([{data:new Uint8Array(4*LAYERS).fill(110),width:1,height:1}],1,1,LAYERS,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.LinearFilter;t.minFilter=t.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t}
export const cloths=[stack(),stack()];cloths[0].colorSpace=T.SRGBColorSpace
const clothsHi=[stack(),stack()];clothsHi[0].colorSpace=T.SRGBColorSpace
const formats=[null,null],formatsHi=[null,null],asked=new Set(),there=new Uint8Array(LAYERS),thereHi=new Uint8Array(LAYERS)
const has=new T.DataTexture(there,LAYERS,1,T.RedFormat,T.UnsignedByteType);has.minFilter=has.magFilter=T.NearestFilter;has.needsUpdate=true
const hasHi=new T.DataTexture(thereHi,LAYERS,1,T.RedFormat,T.UnsignedByteType);hasHi.minFilter=hasHi.magFilter=T.NearestFilter;hasHi.needsUpdate=true
// Only takes the room; the pictures come one at a time, when somebody wears them.
function roomArr(arr,fmts,k,like,mips){
 const t=arr[k],gl=gpu.getContext(),was=gl.texStorage3D;t.dispose();t.mipmaps=mips.map(m=>({data:null,width:m.width,height:m.height}));t.image={width:mips[0].width,height:mips[0].height,depth:LAYERS};t.format=like.format;t.type=like.type;t.source.dataReady=false;t.needsUpdate=true
 gl.texStorage3D=function(target,levels,format,...a){fmts[k]=format;return was.call(gl,target,levels,format,...a)};try{gpu.initTexture(t)}finally{delete gl.texStorage3D}
}
function layArr(arr,fmts,k,layer,real,maxW=0){
 let mips=real.mipmaps
 if(maxW>0){const idx=mips.findIndex(m=>m.width<=maxW);if(idx>0)mips=mips.slice(idx)}
 if(fmts[k]==null)roomArr(arr,fmts,k,real,mips)
 else{
  const tw=arr[k].image.width
  if(mips[0].width>tw){const idx=mips.findIndex(m=>m.width<=tw);if(idx>0)mips=mips.slice(idx)}
  if(mips[0].width!==tw)return
 }
 const gl=gpu.getContext(),t=arr[k];gpu.state.activeTexture(gl.TEXTURE0);gpu.state.bindTexture(gl.TEXTURE_2D_ARRAY,gpu.properties.get(t).__webglTexture)
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4)
 mips.forEach((m,l)=>t.format===T.RGBAFormat?gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,l,0,0,layer,m.width,m.height,1,gl.RGBA,gl.UNSIGNED_BYTE,m.data):gl.compressedTexSubImage3D(gl.TEXTURE_2D_ARRAY,l,0,0,layer,m.width,m.height,1,fmts[k],m.data));gpu.state.unbindTexture()
}
// Fetches the pictures of whatever is about to be worn (256px prefix first via PRI.FIRST, full 1024px after).
export function fetchCloth(list){
 if(!gpu)return
 for(const n of list){
  if(asked.has(n))continue;asked.add(n);const skin=n==='m'||n==='w',layer=skin?(n==='m'?0:1):garments[n]?.layer;if(layer==null)continue
  const u=skin?'/folk/skin-'+n:'/folk/wear/'+n,k=transcoder(gpu)
  const defer=!skin&&isCurtain()
  const opts={priorityLow:PRI.FIRST,priorityFull:skin?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
  Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),skin?null:loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rq])=>{
   const bothFull=rc.full&&(!rq||rq.full)
   if(bothFull){
    if(formatsHi[0]==null)queueUpload(()=>{if(formatsHi[0]==null)roomArr(clothsHi,formatsHi,0,rc.tex,rc.tex.mipmaps)},'cloth-room-hi-c',{heavy:true})
    queueUpload(()=>{layArr(clothsHi,formatsHi,0,layer,rc.tex);rc.tex.dispose();if(!rq){thereHi[layer]=255;hasHi.needsUpdate=true}},'cloth-hi-c:'+n,{heavy:true})
    if(rq){
     if(formatsHi[1]==null)queueUpload(()=>{if(formatsHi[1]==null)roomArr(clothsHi,formatsHi,1,rq.tex,rq.tex.mipmaps)},'cloth-room-hi-n',{heavy:true})
     queueUpload(()=>{layArr(clothsHi,formatsHi,1,layer,rq.tex);rq.tex.dispose();thereHi[layer]=255;hasHi.needsUpdate=true},'cloth-hi-n:'+n,{heavy:true})
    }
   }else{
    queueUpload(()=>{layArr(cloths,formats,0,layer,rc.tex,256);if(!rc.full)rc.tex.dispose();if(!rq){there[layer]=255;has.needsUpdate=true}},'cloth-lo-c:'+n,{urgent:true})
    if(rq)queueUpload(()=>{layArr(cloths,formats,1,layer,rq.tex,256);if(!rq.full)rq.tex.dispose();there[layer]=255;has.needsUpdate=true},'cloth-lo-n:'+n,{urgent:true})
    Promise.all([rc.upgrade,rq?rq.upgrade:null]).then(([hc,hq])=>{
     if(formatsHi[0]==null)queueUpload(()=>{if(formatsHi[0]==null)roomArr(clothsHi,formatsHi,0,hc,hc.mipmaps)},'cloth-room-hi-c',{heavy:true})
     queueUpload(()=>{layArr(clothsHi,formatsHi,0,layer,hc);hc.dispose();if(!hq){thereHi[layer]=255;hasHi.needsUpdate=true}},'cloth-hi-c:'+n,{heavy:true})
     if(hq){
      if(formatsHi[1]==null)queueUpload(()=>{if(formatsHi[1]==null)roomArr(clothsHi,formatsHi,1,hq,hq.mipmaps)},'cloth-room-hi-n',{heavy:true})
      queueUpload(()=>{layArr(clothsHi,formatsHi,1,layer,hq);hq.dispose();thereHi[layer]=255;hasHi.needsUpdate=true},'cloth-hi-n:'+n,{heavy:true})
     }
    })
   }
  }).catch(e=>console.warn('No cloth for '+n,e.message))
 }
}
const blankOf=srgb=>{const t=new T.CompressedTexture([{data:new Uint8Array(srgb?[150,118,100,255]:[128,128,128,128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType);t.magFilter=t.LinearFilter;t.minFilter=t.LinearMipmapLinearFilter;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
export const nobody=[blankOf(true),blankOf(false)]
const faces=new Map()
let facesAsked=0
export function faceMaps(id){
 let f=faces.get(id);if(f)return f
 f={map:blankOf(true),normal:blankOf(false),ready:false};faces.set(id,f);if(!gpu)return f
 const u='/folk/heads/'+id,k=transcoder(gpu)
 const n=++facesAsked,defer=isCurtain()&&n>4
 const opts={priorityLow:PRI.FIRST,priorityFull:n<=4?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
 Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rn])=>{
  queueUpload(()=>{adopt(f.map,rc.tex);adopt(f.normal,rn.tex);f.ready=true},'face-lo:'+id,{urgent:true})
  if(!rc.full||!rn.full){
   Promise.all([rc.upgrade,rn.upgrade]).then(([hc,hn])=>{
    queueUpload(()=>{adopt(f.map,hc);adopt(f.normal,hn);f.ready=true},'face-hi:'+id,{heavy:true})
   })
  }
 }).catch(e=>console.warn('No face '+id,e.message))
 return f
}
// Out of the vats, as the light sees them. 0 skin, 1 top, 2 bottom, 3 second, 4 hair, 5 leather, 6 linen.
const lin=h=>new T.Color(h)
// More sun, or less: takes a little of every colour, and least of the red.
export const sunned=t=>t?[-.34,-.5,-.62].map(k=>Math.exp(k*t)):[1,1,1]
export function vatsFor(dyes,skin,tan=0){
 const c=(h,d)=>{const q=lin(h??d);return new T.Vector4(q.r,q.g,q.b,1)},hair=dyes.hair==null?new T.Vector4(1,1,1,0):c(dyes.hair)
 const sun=sunned(tan);return [new T.Vector4(...skin.map((v,i)=>v*sun[i]),1),c(dyes.top,0xb9ab8c),c(dyes.bottom,0x57412e),c(dyes.second,0x5a4a3a),hair,dyes.fixed==null?new T.Vector4(1,1,1,0):c(dyes.fixed),c(dyes.under,0xd2c8b2)]
}
export const clothes={cloth:{value:cloths[0]},weft:{value:cloths[1]},clothHi:{value:clothsHi[0]},weftHi:{value:clothsHi[1]},cloths:{value:table},clothHas:{value:has},clothHiHas:{value:hasHi}}
export const vertexHead=many=>`
 attribute vec4 part,blink,agape;varying vec2 vWeave;varying vec3 vRest;varying float vLight,vHem;flat varying vec4 vPart,vVat;
 ${many?'':`uniform vec4 vats[7],sun;uniform vec4 capAt,capRoom;uniform float capLow,capTop;`}
`
// Whatever hair would come through the crown of a hat is pressed down inside it.
const press=room=>`
 {float c=cos(capAt.w),s=sin(capAt.w);vec3 q=transformed-capAt.xyz;q.yz=vec2(c*q.y+s*q.z,-s*q.y+c*q.z);
   if(q.y>-.08){float r=length(q.xz/${room}.xy),slope=${room}.w>0.?${room}.w:-${room}.w*(.3+.7*clamp(q.z/.07,0.,1.));
    if(r>1.&&slope>0.){float under=-slope*length(q.xz)*(1.-1./r)-.005;q.y=mix(q.y,min(q.y,under),1.-smoothstep(.012,.03,q.y));}
    float in1=smoothstep(-capLow,.02-capLow*.75,q.y);q.xz*=mix(1.,min(1.,1./max(r,.001)),in1);
    float lid=${room}.z*sqrt(max(0.,1.-.7*pow(min(1.,length(q.xz/${room}.xy)),2.)));q.y=mix(q.y,min(q.y,lid),in1);
    q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z);transformed=q+capAt.xyz;}}
`
export const pressing=press('capRoom')
// The part of the light's work that is the same for one person and for a crowd.
export const fragmentHead=many=>`
 precision highp sampler2DArray;
 uniform sampler2DArray cloth,weft,clothHi,weftHi;uniform vec4 cloths[${table.length}];uniform sampler2D clothHas,clothHiHas,face,faceBump;uniform vec4 singe;${many?'flat varying vec4 vMane;':'uniform sampler2D hairMap;uniform vec2 skinUV;uniform vec4 mane,hairMane,hairCut,beardAt,glove,vats[7];'}
 varying vec2 vWeave;varying vec3 vRest;varying float vLight,vHem;flat varying vec4 vPart,vVat;
 float folkRise=0.,folkSkin=0.,folkMane=0.,folkWet=0.,folkNap=0.,folkGloss=0.,folkDeep=1.,folkSteel=0.,folkBare=0.;vec2 folkTilt=vec2(0.);
 float folkFleck(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float folkMottle(vec3 p){vec3 i=floor(p),f=p-i;f*=f*(3.-2.*f);vec2 o=vec2(0.,1.);
  return mix(mix(mix(folkFleck(i),folkFleck(i+o.yxx),f.x),mix(folkFleck(i+o.xyx),folkFleck(i+o.yyx),f.x),f.y),mix(mix(folkFleck(i+o.xxy),folkFleck(i+o.yxy),f.x),mix(folkFleck(i+o.xyy),folkFleck(i+o.yyy),f.x),f.y),f.z);}
 float folkGrit(vec2 p){vec2 i=floor(p),f=p-i;f*=f*(3.-2.*f);return mix(mix(folkFleck(vec3(i,1.)),folkFleck(vec3(i+vec2(1.,0.),1.)),f.x),mix(folkFleck(vec3(i+vec2(0.,1.),1.)),folkFleck(vec3(i+1.,1.)),f.x),f.y);}
 // One thread over the other: how high the cloth stands at a point, in threads.
 float folkThread(int w,vec2 q){
  if(w==1||w==4){vec2 c=floor(q),f=fract(q)-.5;float o=mod(c.x+c.y,2.);vec2 h=cos(f*2.9)*vec2(mix(.55,1.,o),mix(1.,.55,o))*(.82+.36*vec2(folkFleck(vec3(c.x,floor(c.y*.2),3.)),folkFleck(vec3(floor(c.x*.2),c.y,7.))));return max(h.x,h.y);}
  if(w==3){float d=fract((q.x+q.y)*.5)-.5;return .5+.5*cos(d*6.283);}
  if(w==5){float x=fract(q.x)-.5,a=abs(x),l=max(0.,1.-pow((a-.25)*4.,2.)),y=fract(q.y*1.25+a*1.7);return l*(.45+.55*sin(y*3.1416));}
 // Rings, each through four others.
  if(w==7){float r=0.;for(int k=0;k<2;k++){vec2 c=q+float(k)*.5,f=fract(c)-.5;r=max(r,(1.-smoothstep(.05,.17,abs(length(f*vec2(1.,1.12))-.4)))*(k==0?1.:.86-.3*step(0.,f.x)));}return r;}
  // Wool between two linens, sewn down in long channels and once across every so often.
  if(w==8){float f=abs(fract(q.x+.03*sin(q.y*1.7))-.5)*2.,tack=.12*pow(f,6.)*sin(q.y*34.);return sqrt(max(0.,1.-f*f*f*.985))*.9+.1*folkGrit(q*vec2(9.,5.))-tack;}
  // Locks of it, lying downwards but never quite the same way, and the hairs in them.
  if(w==9){float lean=folkGrit(q*vec2(.11,.07))*4.+folkGrit(q*vec2(.4,.13)+7.)*1.1;float a=folkGrit(vec2(q.x*.62+lean,q.y*.17)),b=folkGrit(vec2(q.x*1.7+lean*1.7,q.y*.3+4.)),c=folkGrit(vec2(q.x*4.4+lean*2.6,q.y*.55+9.));return smoothstep(.12,.88,a*.5+b*.32+c*.18);}
  return folkGrit(q)*.65+folkGrit(q*2.3+5.)*.35;
 }
 ${many?'':`
 float folkBeardMask(vec3 p,vec3 m,float eyeY,float style){
  vec3 d=p-m;float ax=abs(d.x);
  float lip=1.-smoothstep(.028,.016,ax)*smoothstep(.0105,.0035,abs(d.y))*smoothstep(.032,.014,d.z);
  float arch=d.y+ax*ax*16.,uSpan=min(1.,ax/.034),halfH=.0082*(1.-.48*uSpan*uSpan);
  float stache=smoothstep(.036,.014,ax)*smoothstep(.013-halfH,.013-halfH+.005,arch)*smoothstep(.013+halfH,.013+halfH-.005,arch)*smoothstep(.040,.020,d.z);
  float chin=smoothstep(.033,.014,ax)*smoothstep(-.058,-.036,d.y)*smoothstep(-.004,-.014,d.y)*smoothstep(.060,.032,d.z);
  float conn=smoothstep(.034,.025,ax)*smoothstep(.014,.021,ax)*smoothstep(-.024,-.011,d.y)*smoothstep(.013,.003,d.y)*smoothstep(.044,.022,d.z);
  float top=.004+smoothstep(.032,.070,ax)*(eyeY-m.y-.026);
  float neck=smoothstep(.080,.046,d.z-max(0.,(-.038-d.y)*1.55));
  float jaw=smoothstep(.084,.060,ax)*smoothstep(top+.012,top-.010,d.y)*smoothstep(-.062,-.038,d.y)*smoothstep(.100,.072,d.z)*neck;
  if(style<2.5&&style>1.5)return stache*lip;
  if(style<3.5&&style>2.5)return max(stache,max(chin,conn*.8))*lip;
  return max(stache,jaw)*lip;
 }
 `}
 float folkSq(float x){return x*x;}
 // How cloth falls that is cut plain: how high it stands at a place on somebody, in metres.
 float folkFall(int k,vec3 p){
  float r=length(p.xz)+1e-4;vec2 n=p.xz/r;
  if(k==1){float arm=smoothstep(.17,.25,abs(p.x)),w=folkMottle(p*7.)*1.7,h=0.;
   if(arm<1.){vec3 q=vec3(n.x*6.+w,p.y*4.6,n.y*6.);h=(folkMottle(q)+.3*folkMottle(q*2.3+9.))*(1.-arm);}
   if(arm>0.){vec3 q=vec3((abs(p.x)-p.y)*6.+w,(abs(p.x)+p.y)*17.,p.z*17.);h+=(folkMottle(q)+.3*folkMottle(q*2.3+9.))*arm;}
   return .0036*h;}
  if(k==2){float a=atan(p.x,-p.z)*4.4,f=abs(fract(a+.5)-.5);return -.0013*exp(-folkSq(f/.024))-.0008*exp(-folkSq((f-.17)/.02));}
  if(k==3||k==4){float w=folkMottle(vec3(n*3.,p.y*2.))*1.6,low=smoothstep(.12,-.45,p.y),many=k==3?13.:7.;
   float h=(k==3?.012:.006)*(.35+.65*low)*folkMottle(vec3(n.x*many+w,p.y*1.3,n.y*many))+.0025*folkMottle(vec3(n.x*many*2.4,p.y*2.1,n.y*many*2.4));
   if(k==4)h-=.0011*(exp(-folkSq(p.x/.004))+exp(-folkSq((p.y+.2)/.004))+exp(-folkSq((p.y+.46)/.004)));return h;}
  float w=folkMottle(p*8.)*1.6,bend=exp(-folkSq((p.y+.42)/.11))+exp(-folkSq((p.y-.02)/.09));
  vec3 q=mix(vec3(p.x*24.+w,p.y*7.,p.z*24.),vec3(p.x*13.,p.y*34.+w*2.+p.x*9.,p.z*13.),clamp(bend,0.,1.));
  return .0052*folkMottle(q)+.002*folkMottle(q*2.2+4.);}
`
export const paint=(fine,many)=>`
 {
  bool head=vPart.x>254.5;vec2 dx=dFdx(vWeave),dy=dFdy(vWeave);vec4 tex;
  if(head){
   ${many?'':`if(vPart.w>5.5){
    // 3D layered beard shell with directional downward strands and feathered tips.
    float bm=vWeave.x,tier=vWeave.y;
    vec3 rawB=hairMane.a>.5?hairMane.rgb:mane.a>.5?mane.rgb:vec3(.042,.026,.016);
    vec3 bCol=vats[4].a>.5?vats[4].rgb:min(rawB*2.1+vec3(.005,.0035,.0025),vec3(.55));
    float ang=atan(vRest.x,-(vRest.z-beardAt.z-.08));
    float stachePart=smoothstep(.002,.014,vRest.y-beardAt.y)*smoothstep(.038,.016,abs(vRest.x));
    vec2 sq=mix(vec2(ang*44.,vRest.y*68.),vec2((vRest.x*95.+sign(vRest.x)*vRest.y*25.),vRest.y*120.),stachePart);
    float s1=folkGrit(sq+vec2(folkGrit(sq*.25)*2.2,0.)),s2=folkGrit(sq*2.4+vec2(3.7,1.9));
    float strand=smoothstep(.15,.85,s1*.62+s2*.38);
    float edge=smoothstep(.04,.58,bm)*(.44+.84*strand)-(tier-.16)*.54;
    #ifdef ALPHA_TO_COVERAGE
     diffuseColor.a=clamp((edge-.16)/max(fwidth(edge),.06)+.5,0.,1.);if(diffuseColor.a<.03)discard;
    #else
     if(edge<.18)discard;
    #endif
    diffuseColor.rgb=min(bCol*mix(.56,1.22,strand)*mix(.78,1.06,tier),vec3(.78));
    folkNap=.32;folkMane=1.;
   }else if(vPart.w>3.5){
    tex=textureGrad(hairMap,vWeave,dx,dy);
    float cov=vPart.w>4.5?(1.-tex.a):tex.a;
    #ifdef ALPHA_TO_COVERAGE
     diffuseColor.a=clamp((cov-.36)/max(fwidth(cov),.05)+.5,0.,1.);if(diffuseColor.a<.03)discard;
    #else
     if(cov<.38)discard;
    #endif
    float l=dot(tex.rgb,vec3(.2126,.7152,.0722)),m=max(.004,dot(hairMane.rgb,vec3(.2126,.7152,.0722)));
    vec3 dyed=vVat.rgb*clamp(pow(l/m,.62),.18,2.6);diffuseColor.rgb=mix(tex.rgb,min(dyed,vec3(.8)),vVat.a*hairMane.a);folkNap=.25;folkMane=1.;
   }else `}
   {
    tex=textureGrad(face,vWeave,dx,dy);
    if(vPart.w>1.5&&vPart.w<2.5){
     // Before the glass every point is looked at four times, so that a lash may cover a part of it.
     #ifdef ALPHA_TO_COVERAGE
      diffuseColor.a=clamp((tex.a-.4)/max(fwidth(tex.a),.05)+.5,0.,1.);if(diffuseColor.a<.03)discard;
     #else
      if(tex.a<.42)discard;
     #endif
     float l=dot(tex.rgb,vec3(.2126,.7152,.0722)),m=max(.004,dot(${many?'vMane':'mane'}.rgb,vec3(.2126,.7152,.0722)));
     // Dark hair is mostly shine. Take that down, or a fair head comes out in stripes.
     vec3 dyed=vVat.rgb*clamp(pow(l/m,.62),.18,2.6);diffuseColor.rgb=mix(tex.rgb,min(dyed,vec3(.8)),vVat.a*${many?'vMane':'mane'}.a);folkNap=.25;folkMane=1.;
    }else if(vPart.w<1.5){diffuseColor.rgb=tex.rgb;folkWet=1.;}
    else{
     diffuseColor.rgb=tex.rgb${many?'':'*vVat.rgb'};
     // Hair that is only painted on the head: how much of it there is, is in the picture too.
     // It takes the same dye as the locks, and it does not shine like a forehead.
     float fuzz=1.-tex.a;
     ${many?`if(fuzz>.02){vec4 hue=vVat;float l=dot(tex.rgb,vec3(.2126,.7152,.0722)),m=max(.004,dot(vMane.rgb,vec3(.2126,.7152,.0722)));
      diffuseColor.rgb=mix(diffuseColor.rgb,min(hue.rgb*clamp(pow(l/m,.62),.18,2.6),vec3(.8)),hue.a*vMane.a*fuzz);}
     if(fuzz>.45){folkNap=.25;folkMane=1.;}else folkSkin=1.;`:`
     float shave=hairCut.z>.5?max(smoothstep(.014,.026,vRest.y-hairCut.x),smoothstep(.020,.045,vRest.z-hairCut.y)):0.;
     if(shave>.01&&fuzz>.002){
      vec3 bare=textureLod(face,skinUV,3.).rgb*vVat.rgb*(.95+.07*folkMottle(vRest*32.));
      float sAmt=shave*smoothstep(.002,.055,fuzz);
      diffuseColor.rgb=mix(diffuseColor.rgb,bare,sAmt);folkBare=sAmt;
     }
     float keepFuzz=fuzz*(1.-shave);
     if(keepFuzz>.02){vec4 hue=vats[4];float l=dot(tex.rgb,vec3(.2126,.7152,.0722)),m=max(.004,dot(mane.rgb,vec3(.2126,.7152,.0722)));
      diffuseColor.rgb=mix(diffuseColor.rgb,min(hue.rgb*clamp(pow(l/m,.62),.18,2.6),vec3(.8)),hue.a*mane.a*keepFuzz);}
     if(keepFuzz>.45){folkNap=.25;folkMane=1.;}else folkSkin=1.;
     if(hairCut.w>.5){
      float bm=folkBeardMask(vRest,beardAt.xyz,hairCut.x,hairCut.w);
      if(bm>.01){
       vec3 rawB=hairMane.a>.5?hairMane.rgb:mane.a>.5?mane.rgb:vec3(.042,.026,.016);
       vec3 bCol=vats[4].a>.5?vats[4].rgb:min(rawB*2.1+vec3(.005,.0035,.0025),vec3(.55));
       if(hairCut.w<1.5){
        float g=folkMottle(vRest*460.)*.6+folkMottle(vRest*920.)*.4;
        float stub=bm*smoothstep(.30,.72,g)*.68;
        diffuseColor.rgb=mix(diffuseColor.rgb,bCol*.9,stub);folkSkin*=1.-stub*.55;
       }else{
        float root=bm*bm*.48;
        diffuseColor.rgb=mix(diffuseColor.rgb,bCol*.75,root);folkSkin*=1.-root;
       }
      }
     }`}
    }
   }
  }else{
   vec4 of=cloths[int(vPart.x+.5)];
   bool picHi=of.x>=0.&&texelFetch(clothHiHas,ivec2(int(of.x+.5),0),0).r>.5;
   bool pic=picHi||(of.x>=0.&&texelFetch(clothHas,ivec2(int(of.x+.5),0),0).r>.5);
   tex=picHi?textureGrad(clothHi,vec3(vWeave,of.x),dx,dy):pic?textureGrad(cloth,vec3(vWeave,of.x),dx,dy):vec4(vec3(.22),vPart.y<.5?0.:1.);
   if(vPart.y<.5){diffuseColor.rgb=pic?tex.rgb*vVat.rgb:vVat.rgb*.4;folkSkin=1.;${many?'':`
    // A glove: what is underneath it still says where the fingers are.
    if(glove.w>.5&&vPart.w>.5){float g=folkMottle(vRest*70.)*.6+folkMottle(vRest*310.)*.4;diffuseColor.rgb=glove.rgb*(.62+.7*g);folkSkin=0.;folkGloss=glove.w>1.5?1.6:.7;folkSteel=glove.w>1.5?1.:0.;}`}}
   else{
    vec3 dyed=tex.rgb/.22*vVat.rgb;diffuseColor.rgb=mix(tex.rgb*vVat.rgb,dyed,min(1.,tex.a*1.03));int w=int(of.y+.5);folkNap=w==2?1.:w==5?.9:w==6||w==7?0.:w==9?2.6:.4;folkGloss=w==6?1.:w==7?1.5:0.;folkSteel=w==7?1.:0.;
    // Boots are lined with the back of the hide, not with paper.
    if(w==6&&vPart.y>4.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.068,.040),smoothstep(.22,.46,dot(tex.rgb,vec3(.33))));
    if(vPart.y>4.5&&vPart.y<5.5&&vVat.a>.5)diffuseColor.rgb=vVat.rgb*clamp(dot(tex.rgb,vec3(.33))/.07,.25,2.2);
    if(pic){vec2 b=(picHi?textureGrad(weftHi,vec3(vWeave,of.x),dx,dy):textureGrad(weft,vec3(vWeave,of.x),dx,dy)).ra*2.-1.;folkTilt=vec2(b.x,-b.y);}
    ${fine?`{float far=length(fwidth(vRest));int fall=int(of.w+.5);
     // Folds, darker in the depth of them.
     if(fall>0&&far<.03){float h=folkFall(fall,vRest),k=1.-smoothstep(.012,.03,far);folkRise=h*k;
      float deep=fall==1?.45+.55*h/.0047:fall==3?h/.0145:fall==4?h/.0085:fall==5?h/.0072:1.+h/.0021;diffuseColor.rgb*=mix(1.,.7+.52*clamp(deep,0.,1.),k);}
     // A bodice is laced down the front over the shift: crossed cords between two rows of eyelets.
     if(fall==2&&vRest.z<0.&&far<.02){vec2 q=vec2(vRest.x/.017,vRest.y/.034);float u=abs(q.x),px=far/.017,gap=1.-smoothstep(.62-px,.62+px,u),zig=abs(fract(q.y)*2.-1.)*2.-1.,cord=min(abs(q.x-zig*.95),abs(q.x+zig*.95)),on=(1.-smoothstep(.13-px*.4,.2+px*.4,cord))*step(u,1.02),hole=(1.-smoothstep(.13,.2+px,length(vec2(u-.95,(fract(q.y)-.5)*2.-sign(fract(q.y)-.5))*vec2(1.,1.))))*(1.-on);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.44,.33)*.55,gap*.9);diffuseColor.rgb*=1.-.65*hole;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.37,.23)*(1.-.4*smoothstep(.05,.17,cord)),on);folkRise+=.0022*on-.0016*gap;}
     // The hem: turned over once and sewn down.
     float d=vHem*.04,wide=max(fwidth(d),1e-6),seen=(1.-smoothstep(.0016,.005,wide));
     if(seen>.01&&w!=7&&w!=9&&w!=8&&d<.03){float at_=w==6?.0035:w==5?.02:.0085,seam=exp(-pow2((d-at_)/max(.0011,wide*.8)));folkRise+=(.0011*smoothstep(0.,.0022,d)*(1.-smoothstep(at_-.001,at_+.0012,d))-.0006*seam)*seen;diffuseColor.rgb*=1.-seen*(.34*seam+.2*(1.-smoothstep(0.,max(.0016,wide),d)));}}`:''}
    // Nobody washes that often.
    float worn=folkMottle(vRest*9.)*.6+folkMottle(vRest*31.)*.4;diffuseColor.rgb*=.88+.24*worn;
    ${fine?`float thick=w==1?.0011:w==2?.0016:w==3?.0019:w==4?.0024:w==5?.0058:w==7?.0105:w==8?.05:w==9?.0075:.0035;vec3 out_=abs(cross(dFdx(vRest),dFdy(vRest)));vec2 q=w>6?vec2(out_.x>out_.z?vRest.z:vRest.x,vRest.y)/thick:vWeave*of.z/thick;float foot=max(length(dFdx(q)),length(dFdy(q))),near=1.-smoothstep(.22,.62,foot);
    if(near>.01&&w>0){float h=folkThread(w,q),e=.18;vec2 g=vec2(folkThread(w,q+vec2(e,0.)),folkThread(w,q+vec2(0.,e)))-h;float deep=w==5?.55:w==4?.42:w==6?.2:w==7?.5:w==8?.8:w==9?.6:.3;folkTilt-=g/e*deep*.5*near;diffuseColor.rgb*=mix(1.,w==7?.34+.95*h:w==9?.42+1.15*h:w==8?.62+.42*h:.72+.42*h,near*(w==6?.35:w>6?1.:.8));}`:''}
   }
  }
  // No light but what comes in at the lips: warm mouth interior and separate ivory teeth, never a flat white bar.
  if(head&&vLight<.97){
   folkSkin=0.;float lum=dot(tex.rgb,vec3(.2126,.7152,.0722)),tooth=smoothstep(.03,.11,lum)*smoothstep(.16,.36,vLight);
   float ax=abs(vRest.x),corner=smoothstep(.024,.003,ax),tu=ax/.0065+.18*smoothstep(.0065,.018,ax),gap=abs(sin(tu*3.14159));
   float groove=.46+.54*pow(gap,.36),gum=${many?'1.':'1.-.36*smoothstep(.010,.018,vRest.y-beardAt.y)'};
   vec3 cavity=tex.rgb*1.15+vec3(.052,.012,.010),ivory=(tex.rgb*1.25+vec3(.07,.058,.042))*vec3(1.,.95,.86)*groove*(.58+.42*corner)*gum;
   diffuseColor.rgb=mix(cavity,ivory,tooth);
   folkDeep=mix(.26+.32*sqrt(vLight),.32+.46*sqrt(vLight)*(.55+.45*corner),tooth);
   ${fine?'folkRise+=(.0011*pow(gap,.5)-.00055)*tooth;':''}
  }else diffuseColor.rgb*=mix(.34,1.,vLight);
  ${fine?`if(folkSkin>.5){
   float foot=length(fwidth(vRest)),near=1.-smoothstep(.0008,.0026,foot),blush=folkMottle(vRest*95.)*.6+folkMottle(vRest*260.)*.4-.5;
   if(near>.01)folkGloss=(folkMottle(vRest*vec3(720.,900.,720.))-.5+.6*(folkMottle(vRest*1500.)-.5))*near;
   diffuseColor.rgb*=1.+blush*vec3(.05,.1,.1)+folkGloss*vec3(.08,.1,.1);
   if(singe.w>.5&&head){vec2 b=(vRest.xy-singe.xy)/vec2(.030,.0115);float gone=(1.-smoothstep(.7,1.1,length(b)))*step(vRest.z,-.06);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.24,.17),gone*.95);}
  }`:''}
 }
`
export function complexion(s,{fine=true,many=false}={}){
 s.fragmentShader=fragmentHead(many)+s.fragmentShader
  .replace('#include <map_fragment>',paint(fine,many))
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=folkWet>.5?.07:folkSkin>.5?.5-folkGloss*.2:mix(.9,.52,folkGloss);')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=folkSteel*.55;')
  .replace('#include <normal_fragment_maps>',fine?`
   if(folkRise!=0.){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 g=sign(det)*(dFdx(folkRise)*r1+dFdy(folkRise)*r2);float l=length(g),m=abs(det)*.95;if(l>m)g*=m/l;normal=normalize(abs(det)*normal-g);}
   {vec2 tilt=vPart.x>254.5?(vPart.w<3.5?(texture2D(faceBump,vWeave).ra*2.-1.)*.9*(1.-folkBare):vec2(0.)):folkTilt;
    if(dot(tilt,tilt)>1e-6){vec3 eye=-vViewPosition,q0=dFdx(eye),q1=dFdy(eye);vec2 s0=dFdx(vWeave),s1=dFdy(vWeave);vec3 a=cross(q1,normal),b=cross(normal,q0),t=a*s0.x+b*s1.x,u=a*s0.y+b*s1.y;float det=max(dot(t,t),dot(u,u)),k=det==0.?0.:inversesqrt(det);
     tilt=clamp(tilt,-.95,.95);normal=normalize(t*(k*tilt.x*faceDirection)+u*(k*tilt.y*faceDirection)+normal*sqrt(max(.04,1.-min(.96,dot(tilt,tilt)))));}}`:'')
  // Light gets into skin and comes out again red, just where it turns away; wool holds it in its nap.
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   if(folkDeep<1.){reflectedLight.directDiffuse*=folkDeep;reflectedLight.indirectDiffuse*=folkDeep;reflectedLight.directSpecular*=0.;reflectedLight.indirectSpecular*=0.;}
   #if NUM_DIR_LIGHTS > 0
    {float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.26,.94,.86),folkSkin*exp(-pow2((nl-.12)/.2)));
    reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.06,.98,.95),folkSkin*(1.-smoothstep(-.2,.3,nl)));}
   #endif
   // Dark hair gives back a little of the sky, not a helmet of it.
   reflectedLight.indirectSpecular*=1.-.8*folkMane;reflectedLight.directSpecular*=1.-.45*folkMane;
   {float edge=1.-saturate(dot(normal,normalize(vViewPosition)));reflectedLight.directDiffuse*=1.+.55*folkNap*edge*edge*edge;reflectedLight.indirectDiffuse*=1.+.9*folkNap*edge*edge*edge;}`)
}
// The whole of somebody: cut is from the tailor, dyes from the wardrobe.
const none={capAt:new T.Vector4(0,9,0,0),capRoom:new T.Vector4(1,1,1,0)}
const beardNo={stubble:1,moustache:2,goatee:3,short:4,full:5}
export function fabric({face,sex=null,hairStyle=null,beard=null,dyes={},tan=0,singed=false,glove=null,name=''}){
 const h=heads[headNo(face)],f=face?faceMaps(face):{map:nobody[0],normal:nobody[1]},mane=h?.mane
 const donor=hairStyle&&hairStyle!=='bald'&&hairStyle!==face?hairStyle:null,hh=donor?heads[headNo(donor)]:null,hf=donor?faceMaps(donor):null,hMane=hh?.mane
 // The side in the light casts the shadow: cast from the far side it starts too late, and light creeps in under every chin.
 const m=new T.MeshStandardMaterial({name:'Figure · '+name,metalness:0,shadowSide:T.FrontSide}),vats=vatsFor(dyes,h?.skin||[1,1,1],tan),sun=new T.Vector4(...sunned(tan),1)
 const bNo=beardNo[beard]||0,swap=hairStyle&&hairStyle!==face?1:0,skinLayer=(sex?sex==='w':face?.startsWith('w'))?1:0
 const own={...clothes,face:{value:f.map},faceBump:{value:f.normal},hairMap:{value:hf?hf.map:nobody[0]},skinUV:{value:new T.Vector2(.25,.26)},vats:{value:vats},sun:{value:sun},mane:{value:new T.Vector4(...(mane||[.1,.1,.1]),mane?1:0)},hairMane:{value:new T.Vector4(...(hMane||[.1,.1,.1]),hMane?1:0)},hairCut:{value:new T.Vector4(h?.marks?.eyes?.[0]?.[1]||.82,h?.marks?.mid?.[2]||-.13,swap,bNo)},beardAt:{value:new T.Vector4(...(h?.marks?.mouth||[0,.75,-.15]),skinLayer)},singe:{value:new T.Vector4(0,9,0,singed?1:0)},glove:{value:new T.Vector4(...(glove==null?[0,0,0]:lin(glove).toArray()),glove==null?0:1)},lidBone:{value:20},grinAt:{value:new T.Vector3(0,-9,0)},capAt:{value:none.capAt},capRoom:{value:none.capRoom},capLow:{value:.01},capTop:{value:99}}
 m.defines={...m.defines,KW_FIGURE:1};m.userData.uniforms=own;m.userData.vats=vats
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,own)
  s.vertexShader=vertexHead(false)+'uniform float lidBone;uniform vec3 grinAt;float folkFar(vec3 p){return exp(-dot(p,p));}\n'+s.vertexShader
   .replace('#include <begin_vertex>',`vPart=part;vWeave=uv;vRest=position;vLight=part.z/255.;vHem=part.x>254.5||part.y<.5?1.:part.w/255.;vVat=vats[int(min(part.y,6.)+.5)];if(part.x>254.5&&part.w>2.5&&part.w<3.5)vVat=sun;
    vec3 transformed=position;
    #ifdef USE_SKINNING
    {float s=length(getBoneMatrix(2.)[0].xyz);mat4 l=getBoneMatrix(lidBone);vec2 live=clamp(vec2(length(l[0].xyz),length(l[1].xyz))/s-1.,0.,1.);transformed+=.05*(blink.xyz*live.x+agape.xyz*live.y);
     // The corners of the mouth go out and up, and the cheeks make room for them.
     float grin=clamp(length(l[2].xyz)/s-1.,0.,1.);
     if(grin>.001&&vPart.x>254.5){vec3 m=position-grinAt;float u=abs(m.x),a=folkFar(vec3((u-.026)/.013,m.y/.015,(m.z-.012)/.032)),c=folkFar(vec3((u-.037)/.018,(m.y-.029)/.018,(m.z-.02)/.034));
      transformed+=grin*vec3(sign(m.x)*(.0052*a+.0015*c),.0074*a+.0034*c,.0035*a-.0026*c)+.05*blink.xyz*.16*grin;}}
    #endif
    if(vPart.x>254.5&&vPart.w>1.5&&vPart.w<5.5&&capTop<90.){vec4 fitRoom=vPart.w>3.5?vec4(capRoom.xy*.93,capRoom.z*.92,capRoom.w):capRoom;${press('fitRoom')}}`)
  complexion(s)
 }
 m.customProgramCacheKey=()=>'folk';return m
}
export function darkness(){
 return [new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),new T.MeshDistanceMaterial()]
}

// The clothes of a crowd: everybody's own vats, handed over with where they stand.
export function crowdCloth(kind,pose){
 const m=new T.MeshStandardMaterial({name:'Figure · '+kind+' · crowd',metalness:0});m.defines={...m.defines,KW_FIGURE:1}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,clothes,{face:{value:nobody[0]},faceBump:{value:nobody[1]},singe:{value:new T.Vector4()},skins:{value:heads.map(h=>new T.Vector3(...h.skin))}})
  s.vertexShader=vertexHead(true)+`uniform vec3 skins[${heads.length}];attribute vec4 dyeing;attribute vec3 who;flat varying vec4 vMane;
   vec4 folkVat(float v,vec3 other){if(v<0.)return vec4(other,1.);vec3 c=floor(mod(vec3(v/65536.,v/256.,v),256.))/255.;return vec4(c*(c*(c*.305306+.682171)+.012523),1.);}\n`+s.vertexShader
   .replace('#include <begin_vertex>',`vPart=part;vWeave=uv;vRest=position;vLight=part.z/255.;vHem=part.x>254.5||part.y<.5?1.:part.w/255.;vMane=vec4(0.);
    vVat=part.y<.5?vec4(skins[int(who.x+.5)],1.):part.y<1.5?folkVat(dyeing.x,vec3(.45,.39,.26)):part.y<2.5?folkVat(dyeing.y,vec3(.095,.053,.027)):part.y<3.5?folkVat(dyeing.z,vec3(.1,.07,.042)):part.y<5.5?vec4(1.,1.,1.,0.):vec4(.64,.58,.44,1.);
    #include <begin_vertex>`)
  complexion(s,{fine:false,many:true})
 }
 m.customProgramCacheKey=()=>'folk crowd';return m
}
