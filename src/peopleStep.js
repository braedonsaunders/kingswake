// The clock supplies a destination, not permission to teleport. Spend at
// most one frame's stride towards it. Keep this point on the live record
// so a new pose, a talk or a change of rig can pick up the same feet.
const {min,max,hypot,atan2}=Math
export function peopleStep(q,clock){
 const last=q.feet
 if(!last){
  q.feet={x:q.x,y:q.y,z:q.z,clock,run:0}
  return
 }
 const dt=min(.15,max(0,clock-last.clock))
 const dx=q.x-last.x,dz=q.z-last.z
 const d=hypot(dx,dz),fast=q.clip==='run'||d>.8
 // A night's rest or a long wait in another window is not a walk.
 if(d>40){Object.assign(last,{x:q.x,y:q.y,z:q.z,clock});return}
 const step=dt*(fast?5.4:2.85),ground=q.person?.ground
 let walking=false
 if(d>step&&d>.00001){
  q.x=last.x+dx*step/d;q.z=last.z+dz*step/d
  if(d>.055){
   walking=true
   q.a=atan2(-dx,-dz);q.clip=fast?'run':'walk'
   q.run=last.run+=step
  }
 }
 // A stride can still be on the square long after the destination
 // has reached the quay. Take the seat or step offset only on arrival.
 q.y=walking&&ground?ground(q.x,q.z):last.y+min(4*dt,max(-4*dt,q.y-last.y))
 last.x=q.x;last.y=q.y;last.z=q.z;last.clock=clock
}
