import {galleyHit} from './galleyDeck.js'
import {shipHullHit} from './hullDeck.js'
// Only deviations from a scheduled voyage are saved. A frightened crew
// rows hard, then gradually falls back to the timetable.
export const wreck=(province,key)=>province?.damageAtSea?.[key]
export function escapeTime(d,time){
 if(!d||d.sunk!=null)return d?.sunk??time
 const t=time-(d.fled??d.hit)
 return time+Math.max(0,Math.min(t*.75,12,(80-t)*.2))
}
export function founder(d,time,depth=4){
 if(!d)return {drop:0,roll:0}
 const k=d.sunk==null?0:Math.max(0,Math.min(1,(time-d.sunk)/9)),lean=d.side*(d.damage/d.max)
 return {drop:depth*(.065*d.damage/d.max+1.8*k*k),roll:lean*(.13+k*.88)}
}
// Intersect a finite shot segment with an oriented hull including the sides
// above the water. The result is the first contact on the segment.
export function hullHit(a,b,s,pad=0){
 if(s.type==='galley')return galleyHit(a,b,s,pad)
 if(s.hull)return shipHullHit(a,b,s,pad)
 const f=Math.cos(s.yaw),g=Math.sin(s.yaw),x=a.x-s.x,z=a.z-s.z,dx=b.x-a.x,dz=b.z-a.z
 let near=0,far=1
 for(const [v,step,r] of [[x*f+z*g,dx*f+dz*g,s.B*.5+pad],[z*f-x*g,dz*f-dx*g,s.L*.5+pad],[(a.y||0)-(s.y||0)-s.H*.46,(b.y||0)-(a.y||0),s.H*.54+pad]]){
  if(Math.abs(step)<1e-6){if(Math.abs(v)>r)return null;continue}
  const u=(-r-v)/step,w=(r-v)/step
  near=Math.max(near,Math.min(u,w));far=Math.min(far,Math.max(u,w))
  if(near>far)return null
 }
 return near
}

// Crew swim clear on the side away from the blow.
export function survivors(d,time){
 const age=time-d.sunk,gap=-(d.B*.6+Math.min(12,age*.75))*d.side
 return {x:d.x+gap*Math.cos(d.yaw),z:d.z+gap*Math.sin(d.yaw)}
}

// Resolve from the time and position of the sinking. A spectator arriving
// later sees the same jump, swim and drift, even after the route has moved on.
export function castaway(d,time,i){
 const age=Math.max(0,time-d.sunk),p=d.people?.[i],start=(i*13%17)*.073
 const side=-d.side,c=Math.cos(d.yaw),s=Math.sin(d.yaw)
 const u=p?.x??side*d.B*.26,z=p?.z??((i+.5)/d.crew-.5)*(d.L||3)*.7
 const y=p?.y??d.H??.9
 const a=!d.max?{drop:0,roll:0}:founder(d,d.sunk+Math.min(start,age),d.type==='galley'?10:4)
 const x0=u*Math.cos(a.roll)-y*Math.sin(a.roll),y0=y*Math.cos(a.roll)+u*Math.sin(a.roll)-a.drop
 const t=Math.max(0,age-start),flight=(2.6+Math.sqrt(6.76+19.6*Math.max(0,y0+1.28)))/9.8
 const jump=Math.min(1,t/flight),swim=Math.min(1,Math.max(0,t-flight)/14)
 const o=i%2?1:-1,r=i<2?.32:.5+Math.sqrt(i)*.68
 const gap=side*(d.B*.6+Math.min(12,age*.75))+Math.sin(i*2.4)*r*swim
 const x=x0+(gap-x0)*jump,b=z+(o*r-z)*swim
 return {x:d.x+c*x-s*b,z:d.z+s*x+c*b,y:jump<1?Math.max(-1.28,y0+2.6*t-4.9*t*t):-1.28,clip:age<start?'crouch':jump<1?'jump':swim<1||i%3?'swim':'wave'}
}
