import {easternLimit} from '../shared/mattawa.js'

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

// The speed depends on the height at the start of each step. Integrate
// the climb and the glide on the same clock, even across a missed frame.
export const tick=1/240
const ease=1-Math.exp(-tick*response)
export function advance(body,v,w,dt,floor,still){
 v.rest+=dt
 let ground=floor(body.x,body.z)
 while(v.rest+1e-10>=tick){
  v.rest-=tick
  const pace=9+Math.max(0,body.y+1.6-ground)*.62
  v.x+=(w[0]*pace-v.x)*ease
  v.y+=(w[1]*pace-v.y)*ease
  v.z+=(w[2]*pace-v.z)*ease
  body.z=Math.max(-20500,Math.min(20500,body.z+v.z*tick))
  body.x=Math.max(-47000,Math.min(easternLimit(body.z,47000),body.x+v.x*tick))
  ground=floor(body.x,body.z)
  const low=Math.max((still(body.x,body.z)??0)-.8,ground-(ground>.05?.9:.2))
  body.y=Math.max(low,Math.min(3600,body.y+v.y*tick))
  if(body.y===low&&v.y<0)v.y=0
 }
 return body.y+1.6-ground
}
