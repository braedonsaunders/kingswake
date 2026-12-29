// Query the same built hearths and campfires on both sides of the socket.
import {at} from './foundation.js'
import {fittings} from './homes.js'
import {townAt} from './lakeside.js'
import {marches} from './marches.js'
import {campPoint} from './combat.js'
import {usable} from './workshop.js'

export function cookFire(chart,v,q){
 if(!q||q.swim||q.deck||q.row||q.aboard)return null
 const near=(o,y=o.y)=>Math.hypot(q.x-o.x,q.z-o.z)<=2.85&&Math.abs(q.y-y)<1.9
 for(const b of v.builds){
  if(!b.done||Math.abs(q.x-b.x)>12||Math.abs(q.z-b.z)>12)continue
  if(b.kind==='camp'&&near(b))return b
  if(b.kind==='kitchen'&&near(at(b,-1.45,-.5),b.y))return {...at(b,-1.45,-.5),y:b.y+.85}
  if(fittings[b.kind]?.hearth){
   const [x,z]=fittings[b.kind].hearth,o=at(b,x,z)
   if(near(o,b.y)&&(b.kind==='cottage'?usable(b,o,q):Math.hypot(q.x-b.x,q.z-b.z)<5))return {...o,y:b.y}
  }
  for(const f of b.furniture||[])if((f.kind==='brazen'||f.kind==='pot')&&usable(b,f,q))return {...f,y:b.y+.88}
 }
 const d=townAt(chart,q.x,q.z)
 if(d)for(const lot of d.lots){
  // The baskets of fire along the street are for light. Cooking is done at the
  // inn, by whoever is in it, and not through its wall.
  const h=lot.room?.hearth;if(!h)continue
  const p=d.local(q.x,q.z);if(Math.abs(p.x-lot.x)>lot.w/2||Math.abs(p.z-lot.z)>lot.d/2)continue
  const o=d.world(lot.x+h.x,lot.z+h.z)
  const y=lot.y??d.level(lot.x,lot.z)
  if(near(o,y))return {...o,y}
 }
 for(const c of marches)if(Math.abs(q.x-c.x)<5&&Math.abs(q.z-c.z)<5){
  const o=campPoint(c,.45,.84)
  const y=chart.height(o.x,o.z)
  if(near(o,y))return {...o,y}
 }
 return null
}
