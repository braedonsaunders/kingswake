import {sameCompany} from '../shared/jobs.js'

// People who do a thing together have both done it. The clan says who belongs
// together, and the shore says who was there.
export const standing=p=>p.travel||(p.ship?.active?p.ship:null)
export function beside(world,p,r=60,at=standing(p)){
 if(!at)return []
 return [...world.active.values()].filter(o=>{
  const q=o!==p&&o.hp>0&&!o.down&&standing(o)
  return q&&Math.hypot(q.x-at.x,q.z-at.z)<=r&&sameCompany(world.w,p,o)
 })
}
// Who has had a hand in bringing something down. It is kept beside the thing
// and not on it, because none of it is anybody's business on the wire.
const marks=new WeakMap()
export function wounded(e,id){
 if(!(id>0))return
 let s=marks.get(e);if(!s)marks.set(e,s=new Set())
 s.add(id)
}
export const hitBy=e=>[...marks.get(e)||[]]
