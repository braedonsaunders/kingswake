import * as T from 'three'
import {transcoder,adopt,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {heads} from './kinds.js'
import {unfold} from './tailor.js'
import {crowdFace} from './webgpu/livingCrowd.js'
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
 sheet??=blank()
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
 const per=CROWD[l]*3,half=T.DataUtils.toHalfFloat,{a,span}=far,H=Math.ceil(heads.length*per*2/LONG),d=new Uint16Array(LONG*H*4),k=span.p/32767,idx=a['t'+(l+1)]
 heads.forEach((_,i)=>{const row=far.far[i],v0=row[0],i0=row[2+l*2],n=row[3+l*2];let at=i*per*8
  // Two texels per corner. Pack the sign of the missing normal
  // component with the face part and eight bits of neck weight.
  for(let c=0;c<per;c++){
   const v=v0+idx[i0+(c<n?c:0)],w=(1+2*a.kind[v]+a.chest[v]/255)*(a.n[v*3+2]<0?-1:1)
   for(const x of [a.p[v*3]*k,a.p[v*3+1]*k,a.p[v*3+2]*k,w,a.n[v*3]/127,a.n[v*3+1]/127,a.uv[v*2]/65535,a.uv[v*2+1]/65535])d[at++]=half(x)
  }
 })
 const t=new T.DataTexture(d,LONG,H,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return lists[l]={t,per}
}
const manes=heads.map(h=>new T.Vector4(...(h.mane||[.1,.1,.1]),h.mane?1:0))
export const headSheet=()=>({sheet:sheet??=blank(),manes})
export function crowdHeads(l,book,caps,lifts){
 const {t,per}=soup(l),geometry=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(per*3),3)
 geometry.setAttribute('position',points);geometry.setAttribute('normal',points)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),1e6)
 const material=new T.MeshStandardMaterial({name:'Head · crowd',metalness:0})
 material.defines={...material.defines,KW_FIGURE:1}
 material.kw=crowdFace(book,t,per,LONG,sheet,manes,caps,lifts)
 return {geometry,material,head:{far,level:l,sheet,manes,caps,lifts,keys:[]}}
}
