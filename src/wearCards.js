// The little pictures of clothes and hats, in the colours they would really be
// in: what is there with every dye black, and on top of it what each dye adds.
import {wardrobe,dyeCells} from '../shared/looks.js'
import {vatsFor} from './cloth.js'
import {nextTask} from './landing.js'
import {asset} from './asset.js'
const S=176,cells=dyeCells(),names=Object.keys(wardrobe),kept=new Map(),lin=Float32Array.from({length:256},(_,i)=>(i/255)**2.2),half=.3
const sheets={},open=n=>sheets[n]??=new Promise((yes,no)=>{const i=new Image();i.onload=()=>yes(i);i.onerror=no;i.src=asset('/folk/'+n+'.webp')})
const pencil=document.createElement('canvas');pencil.width=pencil.height=S
const ink=pencil.getContext('2d',{willReadFrequently:true})
const cut=(sheet,i,nx,size)=>{ink.clearRect(0,0,S,S);ink.drawImage(sheet,i%nx*size,Math.floor(i/nx)*size,size,size,0,0,S,S);return ink.getImageData(0,0,S,S)}
const out=v=>255*Math.min(1,v)**(1/2.2)
const rgb=h=>h==null?[1,1,1]:[lin[h>>16&255],lin[h>>8&255],lin[h&255]]
async function garment(n,look){
 const mine=cells.map((c,i)=>[...c,i]).filter(c=>c[0]===n),vats=vatsFor(look,[1,1,1]),dye={top:vats[1],bottom:vats[2],second:vats[3],fixed:vats[5]},[wear,dyes]=await Promise.all([open('wear'),open('dyes')])
 const d=cut(wear,names.indexOf(n),8,S),sum=new Float32Array(S*S*3),leather=mine.some(c=>c[1]==='fixed')&&look.fixed!=null
 for(let k=0;k<S*S;k++)for(let c=0;c<3;c++)sum[k*3+c]=leather&&mine.length===1?0:lin[d.data[k*4+c]]
 for(const [,slot,i] of mine){const v=dye[slot];if(slot==='fixed'&&look.fixed==null)continue;const r=cut(dyes,i,8,S),q=[v.x/half,v.y/half,v.z/half];for(let k=0;k<S*S;k++)for(let c=0;c<3;c++)sum[k*3+c]+=lin[r.data[k*4+c]]*q[c]}
 for(let k=0;k<S*S;k++)for(let c=0;c<3;c++)d.data[k*4+c]=out(sum[k*3+c]);return d
}
async function hat(i,tint){
 const d=cut(await open('hats'),i,5,144),q=rgb(tint)
 for(let k=0;k<S*S;k++)for(let c=0;c<3;c++)d.data[k*4+c]=out(lin[d.data[k*4+c]]*q[c]);return d
}
// Dye a few at a time. A shop can request an individual tint just after
// ordering the whole rail, so only the newest order may paint each card.
const orders=new WeakMap()
export async function paintCards(root,look){
 const cards=root.querySelectorAll('canvas[data-w],canvas[data-h]'),order={}
 for(const c of cards)orders.set(c,order)
 let until=performance.now()+4
 for(const c of cards){
  if(!c.isConnected||orders.get(c)!==order)continue
  const n=c.dataset.w,tint=c.dataset.t?+c.dataset.t:null,key=n?n+[look.top,look.bottom,look.second,look.fixed].join('/'):c.dataset.h+'/'+tint
  const put=d=>{if(c.width!==S)c.width=c.height=S;c.getContext('2d').putImageData(d,0,0)}
  if(kept.has(key)){put(kept.get(key));continue}
  try{
   const d=await (n?garment(n,look):hat(+c.dataset.h,tint))
   if(kept.size>140)kept.clear()
   kept.set(key,d)
   if(c.isConnected&&orders.get(c)===order)put(d)
  }catch{/* Missing art leaves just the name. */}
  if(performance.now()>=until){await nextTask();until=performance.now()+4}
 }
}
