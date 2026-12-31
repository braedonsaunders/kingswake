import {actorDelay} from '../shared/citizens.js'
const {min,max,hypot,atan2,sin,cos}=Math
const timelines=new WeakMap()
const turn=a=>atan2(sin(a),cos(a))
// Radians a second: about face in a third of a second.
const turnRate=10
// Keep server ticks, including the ones between two frames of a slow browser.
// A deck is a moving coordinate system. Sample the feet on it before adding
// this frame's roll and heave.
function record(past,q,stamp,angle){
 const last=past.at(-1)
 if(last&&stamp===last.at)return
 const reset=last&&(stamp<last.at||stamp-last.at>1||hypot(q.x-last.x,q.z-last.z,(q.y??0)-last.y)>=8)
 if(reset)past.length=0
 past.push({at:stamp,x:q.x,y:q.y??0,z:q.z,a:angle??q.angle??q.yaw??0})
 if(past.length>6)past.shift()
}
export function makeMotion(){
 const rows=new Map()
 let previous,arrival,jitter=0,delay=actorDelay
 return (w,transit=0,now=performance.now()/1000)=>{
  const stamp=w.stamp
  if(previous!=null&&stamp!==previous){
   const gap=stamp-previous
   if(gap<0||gap>1){rows.clear();jitter=0;delay=actorDelay}
   else{
    // Cover one full tick, the transit already added by the lake clock,
    // and recent variation. Change the delay slowly so nobody goes backwards.
    jitter=max(jitter*.94,min(.1,Math.abs(now-arrival-gap)))
    const want=min(.25,max(actorDelay,.105+transit+jitter))
    delay+=max(-.003,min(.008,want-delay))
   }
  }
  if(previous!==stamp){previous=stamp;arrival=now}
  function keep(id,q,angle){
   let past=rows.get(id)
   if(!past)rows.set(id,past=[])
   record(past,q,stamp,angle)
  }
  const v=w.province
  for(const q of v.justice?.guards||[])keep(q.id,q)
  for(const q of v.enemies||[])keep(q.id,q.deck||q,q.angle)
  for(const id in v.tracks)keep(id,v.tracks[id])
  for(const [id,past] of rows)if(past.at(-1).at!==stamp)rows.delete(id)
  timelines.set(w,{rows,delay})
 }
}
export const actorTime=w=>w.time-(timelines.get(w)?.delay??actorDelay)
// A late packet can skip straight to the recovery. Show contact once,
// then catch up without changing the server clock or the next warning.
export function actorAction(o,e,now){
 if(!e.swung||e.wind||e.move==='shot'||e.move==='arrow')return e
 if(o.strike!==e.swung){
  o.strike=e.swung
  const late=now-e.swung
  o.contact=late>0&&late<.4?now:null
 }
 const start=o.contact
 if(start==null||now<start||now>=start+.16)return e
 return {...e,swung:start-(start-e.swung)*(now-start)/.16}
}
export function actorStep(o,q,w,id=q.id){
 const stamp=w.stamp
 if(!Number.isFinite(stamp))return q
 const past=timelines.get(w)?.rows.get(id)??(o.samples??=[])
 if(past===o.samples)record(past,q,stamp)
 const t=actorTime(w)
 let i=past.length-1
 while(i>1&&past[i-1].at>=t)i--
 const b=past[i],a=past[i-1]||b,span=b.at-a.at
 const d=hypot(b.x-a.x,b.y-a.y,b.z-a.z)
 // Never fling a correction past its destination. For an ordinary late
 // report, run on for at most 80 ms, stopping within half a metre.
 const extra=d>0&&d<=span*14?min(.08,.48*span/d):0
 const k=span?max(0,min(1+extra/span,(t-a.at)/span)):0
 const x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*min(1,k),z=a.z+(b.z-a.z)*k
 const at=o.sampled??={x,y,z,time:t}
 const dt=t-at.time,gap=hypot(x-at.x,y-at.y,z-at.z)
 // When the line resumes, pay off the discrepancy once. Following the new
 // target every frame with a fixed lerp would leave them permanently behind.
 if(dt<0||dt>1||gap>=8||stamp-at.stamp>1)o.correction=null
 else if(!o.correction&&gap>.32+dt*12)o.correction={x:at.x-x,y:at.y-y,z:at.z-z,start:t}
 const c=o.correction,part=c?max(0,1-(t-c.start)/.16):0
 const X=part?x+c.x*part:x,Z=part?z+c.z*part:z
 at.speed=dt>0&&dt<.5&&gap<8?min(14,hypot(X-at.x,Z-at.z)/dt):0
 at.x=X;at.y=part?y+c.y*part:y;at.z=Z;at.time=t;at.stamp=stamp
 // A body takes a moment to come round, however suddenly its mind was changed.
 const want=a.a+turn(b.a-a.a)*min(1,k)
 at.angle=at.angle==null||dt<0||dt>.5?want:at.angle+max(-dt*turnRate,min(dt*turnRate,turn(want-at.angle)))
 if(c&&!part)o.correction=null
 return at
}
