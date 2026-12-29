import {district} from './streets.js'
import {homeAt} from './farms.js'
import {lotAt} from './farmland.js'
import {isPen,gate,pairPrice} from './pens.js'
import {manages,holdAt} from './stores.js'

// The same selectors back the prompt, the screen and the server check.
export function yardsNear(chart,q,range,hens=false){
 const land=chart.source||chart,out=[]
 for(const p of land.ports)if(Math.hypot(p.landX-q.x,p.landZ-q.z)<420+range){
  const d=district(land,p)
  for(const b of d.pens)if(Math.hypot(b.x-q.x,b.z-q.z)<range+9)out.push(b)
 }
 if(land.country){
  const {i,j}=lotAt(q.x,q.z)
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
   const h=homeAt(land,u,v)
   if(!h)continue
   for(const b of h.pens)if(Math.hypot(b.x-q.x,b.z-q.z)<range+9)out.push(b)
   if(hens){
    const p=h.at(-13*h.m,-6)
    if(Math.hypot(p.x-q.x,p.z-q.z)<range+9)out.push({...p,kind:'henHouse',id:h.id+'.henHouse',a:h.a,y:land.height(p.x,p.z+h.c*5.72),run:true})
   }
  }
 }
 return out
}
export const sellers=(chart,q)=>yardsNear(chart,q,8,true)
export const offer=(chart,q,id)=>q&&sellers(chart,q).find(o=>o.id===id&&isPen(o)&&within(q,o))
export const managed=(v,p,b)=>b?.done&&isPen(b)&&manages(holdAt(v,b.x,b.z),p)

// The merchant stands off the latch, leaving the way clear to tend the pen.
export function counter(b){
 const q=gate(b,5.8)
 q.x+=1.65*Math.cos(q.a);q.z-=1.65*Math.sin(q.a)
 return q
}
export function within(q,b){
 const at=counter(b)
 return Math.hypot(at.x-q.x,at.z-q.z)<3.1&&Math.abs(q.y-at.y)<2.6
}
export function trading(time){
 const t=(time%2400+2400)%2400
 return t>=2380||t<1380 // 6 am to 8 pm
}
export const bid=b=>Math.floor(pairPrice(b.kind,b.id)/3)
