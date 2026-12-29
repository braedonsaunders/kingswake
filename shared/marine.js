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
