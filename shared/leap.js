// Seconds from takeoff. The server calculates the feet from the same parabola
// as the camera. Neither a claimed height nor a shifted landing floor buys lift.
export const launch=7.35,aloft=launch/9
// The knees come up, and a hand helps: what is this far above the feet in the
// air is stepped onto or over, as it looks like it should be.
export const tuck=.22
export const launchSpeed=q=>launch*(1-.55*Math.min(1,q.wade||0))
export const rise=(speed,t)=>Math.max(0,t*(speed-9*t))
export function jump(q,dt,pressed){
 if(pressed&&!q.airTime&&!q.swim){
  q.takeoff=q.y
  q.spring=launchSpeed(q)
  q.airTime=0
 }
 if(!q.spring)return 0
 q.airTime+=dt
 q.lift=Math.max(0,q.takeoff+rise(q.spring,q.airTime)-q.y)
 if(q.swim||q.airTime>=q.spring/9||!q.lift){
  q.lift=0
  delete q.airTime;delete q.spring;delete q.takeoff
  return 0
 }
 return q.spring-18*q.airTime
}
// The head has met a roof: no higher than that, and down again from there. The
// clock moves on to the same height on the way down, so that the lake, which
// reckons the arc from that clock alone, has the feet in the same place.
export function bump(q,room){
 if(!(q.lift>room))return false
 q.lift=Math.max(0,room)
 const peak=q.spring/18
 if(q.airTime<peak)q.airTime=2*peak-q.airTime
 return true
}
