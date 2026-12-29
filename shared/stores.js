// Read-only town and player balances. Kept independent of plan definitions
// because plans also use these to check their material costs.
import {ours} from './clans.js'
export const reach=120
export const holdAt=(v,x,z,pad=0)=>v.holds?.find(h=>Math.hypot(h.x-x,h.z-z)<reach+pad)
export const manages=(h,p)=>!!h&&!!p&&(ours(h.owner,p)||!!h.with?.includes(p.name))
// Inside a town its own people decide. Anywhere else it is whoever built it.
export const mayBuild=(v,p,b)=>{const h=holdAt(v,b.x,b.z);return h?manages(h,p):ours(b.owner,p)}
export const townHere=(w,p,at=p?.travel)=>at&&w.province&&holdAt(w.province,at.x,at.z)
export const stockOf=(w,h)=>w.province?.hearths?.[h.id]?.stock||h.stock
export const purse=(p,k)=>k==='gold'?p?.gold||0:p?.goods?.[k]||0
export const carried=p=>({...p?.goods,gold:p?.gold||0})
export function suppliesAt(w,p,at=p?.travel){
 const h=townHere(w,p,at),all=carried(p)
 if(manages(h,p)){
  const stock=stockOf(w,h)
  for(const k in stock)all[k]=(all[k]||0)+stock[k]
 }
 return all
}
export const roomFor=(k,stores)=>k==='gold'?Infinity:100+500*stores
export const storesOf=(v,h)=>v.builds.reduce((n,b)=>n+(b.done&&(b.kind==='store'||b.kind==='rootCellar')&&(!h||holdAt(v,b.x,b.z)?.id===h.id)?(b.kind==='rootCellar'?.5:1+(b.level||0)*.5):0),0)
