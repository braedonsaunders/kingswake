import * as T from 'three'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {heads,facesFor} from './kinds.js'
import {unfold} from './tailor.js'
import {complexion,vertexHead,clothes} from './cloth.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {enqueue,PRI} from './streamQueue.js'
// All the heads of a crowd are one mesh: the card fetches each corner itself out
// of one long list, wherever that person's face begins. Everybody's two coarser
// faces come in one parcel, and their pictures on one sheet (tools/people/build.py).
let gpu,parcel=null,far=null,sheet=null,waiting=[]
const blank=()=>{const t=new T.CompressedTexture([{data:new Uint8Array([150,118,100,255]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
export function bringHeads(renderer){gpu=renderer}
export function askHeads(){
 if(parcel||!gpu)return
 sheet=blank()
 parcel=Promise.all([
  enqueue({key:'folk:heads-bin',priority:PRI.NEAR,afterCurtain:false,run:()=>fetch(asset('/folk/heads/all.bin')).then(r=>{checkStale(r);if(!r.ok)throw Error(r.status);return unfold(r)})}),
  loadKtx2Progressive(transcoder(gpu),'/folk/heads/all.c.ktx2',{
   priorityLow:PRI.NEAR,priorityFull:PRI.NEAR,afterCurtainLow:false,afterCurtainFull:true,
   onLow:tex=>queueUpload(()=>adopt(sheet,tex)),
   onFull:tex=>queueUpload(()=>adopt(sheet,tex))
  })
 ]).then(([b])=>{far=b;for(const f of waiting.splice(0))f()}).catch(e=>console.warn('Nobody in the crowd has a face',e.message))
}
export const headsReady=()=>!!far
const LONG=3072,CROWD=[1310,430],lists=[null,null]
function soup(l){
 if(lists[l])return lists[l]
 const per=CROWD[l]*3,half=T.DataUtils.toHalfFloat,{a,span}=far,H=Math.ceil(heads.length*per*3/LONG),d=new Uint16Array(LONG*H*4),k=span.p/32767,idx=a['t'+(l+1)]
 heads.forEach((_,i)=>{const row=far.far[i],v0=row[0],i0=row[2+l*2],n=row[3+l*2];let at=i*per*12
  for(let c=0;c<per;c++){const v=v0+idx[i0+(c<n?c:0)],put=(...q)=>{for(const x of q)d[at++]=half(x)};put(a.p[v*3]*k,a.p[v*3+1]*k,a.p[v*3+2]*k,a.chest[v]/255);put(a.n[v*3]/127,a.n[v*3+1]/127,a.n[v*3+2]/127,a.kind[v]);put(a.uv[v*2]/65535,a.uv[v*2+1]/65535,0,0)}})
 const t=new T.DataTexture(d,LONG,H,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return lists[l]={t,per}
}
export const skins={value:heads.map(h=>new T.Vector3(...h.skin))},manes={value:heads.map(h=>new T.Vector4(...(h.mane||[.1,.1,.1]),h.mane?1:0))}
// pose: how the crowd stands (throng.js); caps: what a hat does to hair; lifts: how far up each kind carries its head.
export function crowdHeads(l,pose,uniforms,caps,lifts){
 const {t,per}=soup(l),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Uint8Array(per*3),3));g.boundingSphere=new T.Sphere(new T.Vector3(),1e6)
 const join=(m,paint)=>{
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms,clothes,{crowdHeads:{value:t},manes,lifts,face:{value:sheet},faceBump:{value:sheet},singe:{value:new T.Vector4()}},caps.uniforms)
   s.vertexShader=pose+caps.head+`uniform highp sampler2D crowdHeads;uniform vec3 lifts[${lifts.value.length}];attribute vec3 who;attribute vec4 dyeing;
    ${paint?`uniform vec4 manes[${heads.length}];flat varying vec4 vMane;varying vec2 vWeave;varying vec3 vRest;varying float vLight;flat varying vec4 vPart,vVat;`:''}
    vec3 folkVat(float v){vec3 c=floor(mod(vec3(v/65536.,v/256.,v),256.))/255.;return c*(c*(c*.305306+.682171)+.012523);}
    vec4 folkCorner(int k){int i=(int(who.x+.5)*${per}+gl_VertexID)*3+k;return texelFetch(crowdHeads,ivec2(i%${LONG},i/${LONG}),0);}\n`+s.vertexShader
    .replace('void main() {',`void main() {\nvec4 folkA=folkCorner(0),folkB=folkCorner(1),folkC=folkCorner(2);vec3 folkAt=folkA.xyz;
     mat4 crowdM=crowdJoint(2.);if(folkA.w>.004)crowdM=crowdM*(1.-folkA.w)+crowdJoint(1.)*folkA.w;`)
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(crowdM)*folkB.xyz;')
    .replace('#include <begin_vertex>',`${paint?`vRest=folkAt;vLight=1.;vWeave=(folkC.xy+vec2(mod(who.x+.5,8.)-.5,floor((who.x+.5)/8.)))/8.;vPart=vec4(255.,folkB.w>.5&&folkB.w<1.5?4.:0.,255.,folkB.w>1.5?1.:folkB.w>.5?2.:3.);vMane=manes[int(who.x+.5)];vVat=dyeing.w<0.?vec4(1.,1.,1.,0.):vec4(folkVat(dyeing.w),1.);`:''}
     vec3 transformed=folkAt;if(folkB.w<1.5){${caps.main}}transformed+=lifts[int(who.y+.5)];transformed=(crowdM*vec4(transformed,1.)).xyz;`)
   if(paint)complexion(s,{fine:false,many:true})
  }
  m.customProgramCacheKey=()=>'crowd of heads '+l+(paint?'':' dark');return m
 }
 const material=join(new T.MeshStandardMaterial({name:'Head · crowd',metalness:0}),true);material.defines={...material.defines,KW_FIGURE:1}
 return {geometry:g,material,depth:join(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),false)}
}
export {facesFor}
