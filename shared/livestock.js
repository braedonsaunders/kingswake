import {district} from './streets.js'
import {homeAt,homeNear} from './farms.js'
import {lotAt} from './farmland.js'
import {isPen,nearGate} from './pens.js'
import {manages,holdAt} from './stores.js'

// The same selectors back the prompt, the screen and the server check.
export function yardsNear(chart,q,range){
 const land=chart.source||chart,out=[]
 for(const p of land.ports)if(Math.hypot(p.landX-q.x,p.landZ-q.z)<420+range){
  const d=district(land,p)
  for(const b of d.pens)if(Math.hypot(b.x-q.x,b.z-q.z)<range+9)out.push(b)
 }
 if(land.country){
  const {i,j}=lotAt(q.x,q.z)
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
   const h=homeAt(land,u,v)
   if(h)for(const b of h.pens)if(Math.hypot(b.x-q.x,b.z-q.z)<range+9)out.push(b)
  }
 }
 return out
}
export function sellers(chart,q){
 const sites=yardsNear(chart,q,8),land=chart.source||chart
 // The existing farm hens scratch behind the house. Buy from the
 // outside of their run, leaving the family's own chores accessible.
 const h=land.country&&homeNear(land,q.x,q.z)
 if(h){
  const p=h.at(-13*h.m,-6)
  sites.push({...p,kind:'henHouse',id:h.id+'.henHouse',a:h.a,y:land.height(p.x,p.z+h.c*5.72)})
 }
 return sites
}
export const offer=(chart,q,id)=>q&&sellers(chart,q).find(o=>o.id===id&&isPen(o)&&nearGate(q,o))
export const managed=(v,p,b)=>b?.done&&isPen(b)&&manages(holdAt(v,b.x,b.z),p)
