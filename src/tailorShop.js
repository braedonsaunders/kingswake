import * as T from 'three'
import {RIG,BUILD} from './rig.js'
import {garments,tall,wide} from './kinds.js'
import {prefixHashes} from './asset.js'
// The front of the shop: takes an order, hands it to the tailor in the back,
// and keeps what was made for whoever comes in wanting the same again.
const parents={hips:null,chest:'hips',head:'chest',thigh:'hips',calf:'thigh',foot:'calf',arm:'chest',elbow:'arm',hand:'elbow',curl:'hand',tip:'curl'}
const rigs={}
// Joints in centimetres, in the shape that the animation has always understood.
export function rigOf(sex){
 if(rigs[sex])return rigs[sex]
 const u=BUILD[sex],o={hips:[null,0,94,0],chest:['hips',0,108,0],head:['chest',0,154,0]}
 for(const s of [-1,1]){
  const side=(n,x,y)=>{const up=parents[n];o[n+s]=[up==='hips'||up==='chest'?up:up+s,x*s*100,y*100,0]}
  for(const n of ['thigh','calf','foot'])side(n,...RIG[n])
  for(const n of ['arm','elbow','hand'])side(n,u.shoulder,RIG[n][1])
  side('curl',u.shoulder,u.curl);side('tip',u.shoulder,u.tip)
 }
 // A jaw on a hinge below the ears, and something for the eyelids to follow.
 o.jaw=['head',0,160,-5];o.lids=['head',0,167,-10];return rigs[sex]=o
}
let worker,asked=0,inline
const waiting=new Map(),page=typeof document!=='undefined'
function hand(job){
 if(!worker&&!inline){try{worker=new Worker(new URL('./tailorWorker.js',import.meta.url),{type:'module'});worker.postMessage({hashes:prefixHashes('/folk/')});worker.onmessage=({data:{id,r,e}})=>{const w=waiting.get(id);waiting.delete(id);e?w[1](Error(e)):w[0](r)};worker.onerror=e=>{worker=null;inline=import('./tailorWorker.js');for(const [id,[ok,no,j]] of waiting){waiting.delete(id);inline.then(m=>m.sew(j)).then(ok,no)}}}catch{inline=import('./tailorWorker.js')}}
 if(inline)return inline.then(m=>m.sew(job))
 return new Promise((ok,no)=>{waiting.set(++asked,[ok,no,job]);worker.postMessage({id:asked,job})})
}
const names=Object.keys(garments),empty=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.4);return g}
// The number of a garment, in every table there is of them. Two are the skins.
export const garmentNo=n=>names.indexOf(n)+2
const made=new Map(),MOST=90
let turn=0
const keyOf=s=>s.sex+'|'+(s.head||'')+'|'+(s.hairStyle||'')+'|'+(s.beard||'')+'|'+s.wear.join()+'|'+Object.keys(s.shape).filter(k=>s.shape[k]).sort().map(k=>k+Math.round(s.shape[k]*100)).join()+(s.crowd?'|crowd':'')
export function tailored(spec){
 const key=keyOf(spec);let c=made.get(key);if(c){c.used=++turn;return c}
 c={key,sex:spec.sex,ready:false,levels:[empty(),empty(),empty()],inverses:null,waiting:[],used:++turn};made.set(key,c);if(!page)return c
 hand({...spec,wear:spec.wear.map(n=>[n,garmentNo(n),{kind:garments[n].kind,tall:tall.has(n),wide:wide.has(n)}])}).then(r=>{
  const put=(g,k,a,w,norm)=>g.setAttribute(k,a),A={position:new T.BufferAttribute(r.position,3),normal:new T.BufferAttribute(r.normal,4,true),uv:new T.BufferAttribute(r.uv,2),skinIndex:new T.BufferAttribute(r.skinIndex,4),skinWeight:new T.BufferAttribute(r.skinWeight,4,true),part:new T.BufferAttribute(r.part,4),blink:new T.BufferAttribute(r.blink,4,true),agape:new T.BufferAttribute(r.agape,4,true)}
  r.levels.forEach((ix,l)=>{const g=c.levels[l];g.deleteAttribute('position');for(const k in A)put(g,k,A[k]);g.setIndex(new T.BufferAttribute(ix,1));g.userData.shared=true})
  // From the way the tailor's dummy stands to the way a skeleton rests.
  const rig=rigOf(spec.sex);c.inverses=Object.entries(rig).map(([n,[,x,y,z]])=>{const m=new T.Matrix4().fromArray(r.rest[n]||r.rest.head);return new T.Matrix4().makeTranslation(-x*.01,-y*.01,-z*.01).multiply(m)})
  c.rest=r.rest;c.marks=r.marks;c.lift=r.lift;c.ready=true;for(const f of c.waiting.splice(0))f(c)
 }).catch(e=>console.warn('The tailor could not make '+key,e.message))
 return c
}
export const touch=c=>{c.used=++turn}
// Nobody keeps clothes for people who have not been seen for a while.
export function tidy(){
 if(made.size<=MOST)return
 const old=[...made.values()].filter(c=>c.ready&&!c.kept&&turn-c.used>40).sort((a,b)=>a.used-b.used)
 for(const c of old.slice(0,made.size-MOST)){made.delete(c.key);c.gone=true;for(const g of c.levels)g.dispose()}
}
