import {actorDelay} from '../shared/citizens.js'
// News of somebody else comes ten times a second. Whoever runs after it surges
// and stalls at every piece. Here they go evenly from where they were last seen
// to where the news puts them, and get there as the next piece comes in.
const {hypot,min,max}=Math
export function tread(o,q,w,leap=3,lift=0){
 let s=o.tread
 if(!s||hypot(q.x-s.x,q.z-s.z)>leap||w.time<s.seen-1)s=o.tread={x:q.x,y:q.y||0,z:q.z,fx:q.x,fy:q.y||0,fz:q.z,X:q.x,Y:q.y||0,Z:q.z,at:w.time,seen:w.time,gap:.1,v:0,w,stamp:w.stamp,yaw:q.yaw||0,from:q.yaw||0,turn:0,lift,low:lift,high:lift}
 if(s.w!==w){
  if(w.stamp>s.stamp)s.gap+=(min(.3,max(.06,w.stamp-s.stamp))-s.gap)*.3
  s.w=w;s.stamp=w.stamp;s.at=s.seen;s.fx=s.x;s.fy=s.y;s.fz=s.z;s.X=q.x;s.Y=q.y||0;s.Z=q.z
  const turn=(q.yaw||0)-s.yaw
  s.from=s.yaw;s.turn=Math.atan2(Math.sin(turn),Math.cos(turn))
  s.low=s.lift;s.high=lift
  s.v+=(hypot(s.X-s.fx,s.Z-s.fz)/s.gap-s.v)*.5
 }
 // A little past it when the next is late, so that nobody stops dead.
 const k=min(1.15,max(0,(w.time-s.at)/s.gap));s.seen=w.time
 s.x=s.fx+(s.X-s.fx)*k;s.z=s.fz+(s.Z-s.fz)*k;s.y=s.fy+(s.Y-s.fy)*min(1,k)
 s.yaw=s.from+s.turn*min(1,k)
 s.lift=s.low+(s.high-s.low)*min(1,k)
 return s
}

// Guards, bandits and tracked animals have server samples. Draw the same
// instant on both clients, independently of when either packet was heard.
// Keep two previous intervals for a fast link, and predict at most 80 ms
// on a slow one. The local player's movement still uses the live clock.
export function actorStep(o,q,w){
 const stamp=w.stamp
 if(!Number.isFinite(stamp))return q
 const past=o.samples??=[],last=past.at(-1)
 if(!last||stamp!==last.at){
  if(last&&(stamp<last.at||stamp-last.at>.45||hypot(q.x-last.x,q.z-last.z)>3))past.length=0
  past.push({at:stamp,x:q.x,y:q.y??0,z:q.z,a:q.angle??q.yaw??0})
  if(past.length>4)past.shift()
 }
 const t=w.time-actorDelay
 let i=past.length-1
 while(i>1&&past[i-1].at>=t)i--
 const b=past[i],a=past[i-1]||b,span=b.at-a.at
 const k=span?max(0,min(1+.08/span,(t-a.at)/span)):0
 const at=o.sampled??={}
 at.x=a.x+(b.x-a.x)*k;at.z=a.z+(b.z-a.z)*k
 at.y=a.y+(b.y-a.y)*min(1,k)
 const turn=b.a-a.a
 at.angle=a.a+Math.atan2(Math.sin(turn),Math.cos(turn))*min(1,k)
 return at
}
