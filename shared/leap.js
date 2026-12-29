// Seconds from takeoff. The server calculates the feet from the same parabola
// as the camera. Neither a claimed height nor a shifted landing floor buys lift.
export const launchSpeed=q=>6.85*(1-.55*Math.min(1,q.wade||0))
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
