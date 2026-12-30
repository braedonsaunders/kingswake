// Flying eases towards the requested velocity at 5.5 per second. The
// remaining travel on releasing the keys is the tail of the same series
// used by step(). In that stopping position the next movement follows
// the controls exactly, independently of the speed chosen by height.
export const response=5.5
export function destination(body,vx,vy,vz,w,dt,height){
 const tail=dt/Math.expm1(response*dt)
 const x=body.x+tail*vx,z=body.z+tail*vz,y=body.y+tail*vy
 if(w[1]>=0){
  if(w[0]||w[1]||w[2]||Math.hypot(vx,vy,vz)<1)return null
  return {x,z}
 }
 const dx=w[0]/-w[1],dz=w[2]/-w[1]
 // A shallow cruise can point far beyond the survey. Don't request
 // a landing until the heading actually intersects the visible lake.
 if(Math.hypot(dx,dz)*Math.max(0,y)>18000)return null
 const h=Math.max(0,y)
 const floor=Math.max(0,height(x+h*dx,z+h*dz))
 const drop=Math.max(0,y-floor)
 return {x:x+dx*drop,z:z+dz*drop}
}
