import {plusCoin} from './purse.js'
// Read-only town and player balances. Kept independent of plan definitions
// because plans also use these to check their material costs.
import {ours} from './clans.js'
// People live and work within reach of their fire. The town's own may build
// on all of its land, which goes on to the next fire or a good walk out.
export const reach=120,lands=1500
function nearest(v,x,z,far){
 let best
 for(const h of v.holds||[]){const d=Math.hypot(h.x-x,h.z-z);if(d<far){far=d;best=h}}
 return best
}
export const holdAt=(v,x,z,pad=0)=>nearest(v,x,z,reach+pad)
export const landAt=(v,x,z)=>nearest(v,x,z,lands)
// What was put up out on the land says which town it belongs to.
export const landOf=(v,b)=>holdAt(v,b.x,b.z)||(b.land?v.holds?.find(h=>h.id===b.land):undefined)
// The town owns the choice. A plan drawn before its fire was lit follows it too.
export const buildersOf=(v,b)=>landOf(v,b)?.builders||'human'
export const manages=(h,p)=>!!h&&!!p&&(ours(h.owner,p)||!!h.with?.includes(p.name))
// Seconds until a tree stands again that is not to come back.
export const forever=1e9
export const clearedAt=(v,p,n)=>manages(landAt(v,n.x,n.z),p)
// Inside a town its own people decide. Anywhere else it is whoever built it.
export const mayBuild=(v,p,b)=>{const h=holdAt(v,b.x,b.z);return h?manages(h,p):ours(b.owner,p)||!!b.land&&manages(landOf(v,b),p)}
export const townHere=(w,p,at=p?.travel)=>{
 if(!at||!w.province)return
 const h=landOf(w.province,at)
 if(h)return h
 const far=landAt(w.province,at.x,at.z)
 return manages(far,p)?far:undefined
}
export const stockOf=(w,h)=>w.province?.hearths?.[h.id]?.stock||h.stock
export const purse=(p,k)=>k==='gold'?p?.gold||0:p?.goods?.[k]||0
export const carried=p=>({...p?.goods,gold:p?.gold||0})
export function suppliesAt(w,p,at=p?.travel){
 const h=townHere(w,p,at),all=carried(p)
 if(manages(h,p)){
  const stock=stockOf(w,h)
  for(const k in stock)all[k]=k==='gold'?plusCoin(all[k]||0,stock[k]):(all[k]||0)+stock[k]
 }
 return all
}
export const roomFor=(k,stores)=>k==='gold'?Infinity:100+500*stores
export const storesOf=(v,h)=>v.builds.reduce((n,b)=>n+(b.done&&(b.kind==='store'||b.kind==='rootCellar')&&(!h||landOf(v,b)?.id===h.id)?(b.kind==='rootCellar'?.5:1+(b.level||0)*.5):0),0)
