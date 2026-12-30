// Two hulls do not fit where one was meant to go. Before anybody is poled off a
// pier or brought in to one, somebody looks to see who else will be there.
import {ships,steamAt,hull as steam} from '../shared/steamers.js'
import {laneBoats,whereAt,craft} from '../shared/traffic.js'
import {pose,lasts} from '../shared/pilotage.js'
import {specs,beamOf,offset} from '../shared/navy.js'
import {makeWay,heave} from './steamers.js'
const {abs,cos,sin,hypot,max}=Math,out={}
// The first thing in the way of a plan, or null. Everything else on the lake
// keeps to a timetable, so where it is going to be is known.
export function foul(world,s,plan){
 if(!world.atlas.source)return null
 const h=specs(s),half=beamOf(h)/2,book=world.w.province?.steam||{},now=plan.at,all=lasts(plan),near=[]
 const add=(L,B,at,o)=>{for(let t=0;t<=all+6;t+=4){const q=at(now+t);if(q&&q.x!=null&&hypot(q.x-s.x,q.z-s.z)<150){near.push({L,B,at,...o});return}}}
 for(const o of ships)add(steam.L,steam.W,t=>steamAt(world.atlas,o,t,book[o.id],out),{ship:o})
 for(const o of laneBoats(world.atlas))if(o.k==='packet')add(craft.packet.L,craft.packet.B,t=>whereAt(o,t,out),{packet:o})
 if(!near.length)return null
 for(let t=0;t<=all;t+=.5){
  const q=pose(plan,now+t);if(plan.runs[q.run]?.[0]===2)continue
  for(const o of near){
   const e=o.at(now+t);if(!e||e.x==null)continue
   const c=cos(e.yaw),n=sin(e.yaw),x=e.x,z=e.z
   for(const k of [-.48,-.24,0,.24,.48]){const p=offset(q,0,k*h.L),dx=p.x-x,dz=p.z-z;if(abs(dx*c+dz*n)<o.B/2+half+.1&&abs(dz*c-dx*n)<o.L/2+half+.1)return o}
  }
 }
 return null
}
// lay(n,foul): the plan, if it is begun (or drawn out) n seconds later, and past
// whatever foul(plan) says is in the way of it. A steamer that
// is tied up in the way is asked to go; one that is on her way in, to wait. No
// plan at all if there is no getting past her for now.
export function inTurn(world,s,port,lay){
 const not=p=>!!foul(world,s,p);let plan=lay(0,not);if(!plan)return {}
 let o=foul(world,s,plan);if(!o)return {plan}
 const first=o,trial=plan
 if(o.ship){
  const at=steamAt(world.atlas,o.ship,world.w.time,world.w.province?.steam?.[o.ship.id],{})
  if(at.port===port.id)makeWay(world,o.ship.id)
  // An inbound ship retries every two seconds. Asking the same steamer
  // to stop at every retry holds her across the berth indefinitely.
  else if(!s.turnIn)heave(world,o.ship.id,max(4,lasts(plan)-8),'way')
 }
 for(let n=0;n<=40;n+=n<16?2:4){plan=lay(n,not);if(plan&&!foul(world,s,plan))return {plan,first,late:n}}
 // Estimate once, from the same harbour timetable. Only an actual
 // clear run on a later check can bring the ship in.
 if(trial.kind==='in'&&!s.turnIn)for(let wait=50;wait<=240;wait+=10){
  const clearAt=trial.at+wait
  if(!foul(world,s,{...trial,at:clearAt}))return {first,clearAt}
 }
 return {first}
}
