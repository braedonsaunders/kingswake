import {iceState,iceMargin,trackGap} from './ice.js'

// A hull against the ice, worked out in the same way at the helm and on the
// lake. Thin ice breaks before her, slowly. Sound ice stops her where she
// touches it, and she can always turn or go back the way she came. Whoever is
// caught in it is cut out by the crew, a little at a time, towards the track.
const {sin,cos,abs,sign}=Math
const rim=[[0,-.47],[.36,-.3],[-.36,-.3],[.46,0],[-.46,0],[.4,.3],[-.4,.3],[0,.46]]
// How much of it an engine or a press of sail will go through.
const breaks=h=>h.breaker||h.tusk?Infinity:(h.steam||h.kind==='steam'?.13:.035)+.003*(h.iceSkill||0)
export function beset(chart,h,s,ice=iceState(chart)){
 const c=cos(s.yaw),n=sin(s.yaw),push=breaks(h),out={fast:0,thin:0,gap:0}
 if(!ice)return out
 for(const [u,v] of rim){
  const x=s.x+u*h.B*c-v*h.L*n,z=s.z+u*h.B*n+v*h.L*c,m=iceMargin(chart,x,z)
  if(m<0)continue
  if(m<push)out.thin++
  else{out.fast++;out.gap+=trackGap(ice,x,z)}
 }
 return out
}
const crunch=2.4,sawing=1.1
// What the ice leaves of a step from one place to the next: where she really
// comes to lie, and how fast she may go on. Null is open water.
export function throughIce(chart,h,from,to){
 const ice=iceState(chart);if(!ice||ice.level<.055)return null
 const b=beset(chart,h,to,ice)
 if(!b.fast)return b.thin?{x:to.x,z:to.z,yaw:to.yaw,top:crunch,thin:true}:null
 const a=beset(chart,h,from,ice),better=b=>b.fast<a.fast||a.fast&&(b.fast===a.fast&&b.gap<=a.gap+1e-6||trackGap(ice,to.x,to.z)<trackGap(ice,from.x,from.z)-1e-6)
 if(better(b))return {x:to.x,z:to.z,yaw:to.yaw,top:sawing,sawn:true}
 // Straight on without the turn, or round without going on.
 for(const q of [{x:to.x,z:to.z,yaw:from.yaw},{x:from.x,z:from.z,yaw:to.yaw}]){
  const c=beset(chart,h,q,ice)
  const turn=q.x===from.x&&q.z===from.z
  if(!c.fast||better(c)||turn&&a.fast&&c.fast<=a.fast)return {...q,top:turn?0:a.fast?sawing:crunch,stop:turn,thin:true}
 }
 return {x:from.x,z:from.z,yaw:from.yaw,top:0,stop:true}
}
export const slowed=(speed,top,dt)=>abs(speed)<=top?speed:sign(speed)*(top+(abs(speed)-top)*Math.exp(-dt*(top?3.2:9)))
