import {nearbyGround,stride,townAt,walkable} from './lakeside.js'
// A place to stand with room to walk away from it. For anybody who has wedged
// themselves into a corner no mason ever meant a person to see the inside of.
const {sin,cos,PI,abs,hypot}=Math
// How many of sixteen ways lead at least a short step from here.
export function ways(chart,q,w,reach=.55){
 let n=0
 for(let i=0;i<16;i++){
  const c={...q},a=i*PI/8;for(let k=0;k<6;k++)stride(chart,c,sin(a)*4.8,cos(a)*4.8,reach/4.8/6*1.05,w)
  if(!c.swim&&hypot(c.x-q.x,c.z-q.z)>reach*.7)n++
 }
 return n
}
export const wedged=(chart,q,w)=>!q.swim&&!q.deck&&ways(chart,q,w,.3)<4
// The nearest such place, at least `from` away.
export function clearSpot(chart,q,w,{from=.4,far=16,room=[13,9]}={}){
 for(let r=from;r<=far;r+=r<4?.5:1)for(let i=0,n=r<2?12:20;i<n;i++){
  const a=i/n*2*PI+r,x=q.x+sin(a)*r,z=q.z+cos(a)*r,town=townAt(chart,x,z);if(town?.blocked(x,z))continue
  const y=nearbyGround(chart,{x,z,y:q.y+.6},x,z,w),c={x,z,y,swim:false,depth:0,pitch:0,steps:0}
  if(abs(y-q.y)>1.4+r*.25||y<.02||!walkable(chart,c,x,z,w)||c.swim)continue
  if(ways(chart,c,w)>=room[0]&&ways(chart,c,w,1.6)>=room[1])return {x,z,y:c.y}
 }
 return null
}
