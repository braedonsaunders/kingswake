// Two hulls do not fit where one was meant to go. Before anybody is poled off a
// pier or brought in to one, somebody looks to see who else will be there.
import {ships,galleyAt,hull as galley} from '../shared/galleys.js'
import {around,laneBoats,whereAt,craft,craftOf} from '../shared/traffic.js'
import {pose,lasts,outwards} from '../shared/pilotage.js'
import {specs,beamOf,offset} from '../shared/navy.js'
import {shape,touching} from '../shared/fending.js'
import {wreck,escapeTime} from '../shared/marine.js'
import {makeWay,heave} from './galleys.js'
const {abs,cos,sin,hypot,max}=Math,out={}
// A crossing after the turn still counts. Follow the timetable through
// the first 150 metres. Reuse each half second for all the proposed turns.
function departures(world,s){
 const {atlas,w}=world,land=w.province,h=specs(s),boats=[]
 const add=(L,B,at,info)=>{
  const q=at(w.time)
  if(!q||q.x==null||hypot(q.x-s.x,q.z-s.z)>1000)return
  boats.push({L,keel:shape({L,B}),at,track:new Map(),...info})
 }
 for(const o of ships)if(land.galley?.[o.id]?.sunk==null)add(galley.L,galley.W,t=>galleyAt(atlas,o,t,land.galley?.[o.id],{}),{ship:o})
 for(const o of around(atlas,w.time,s.x,s.z,950)){
  const d=wreck(land,'t'+o.id)
  if(d?.sunk!=null||d?.seized||d?.plundered)continue
  const h=craftOf(o)
  add(h.L,h.B,t=>whereAt(o,escapeTime(d,t),{}),{packet:o})
 }
 // Another player's ship can be backing out at the same time.
 for(const peer of new Set([...world.active.values()].map(p=>p.ship))){
  if(!peer?.active||peer===s||peer.hp<=0)continue
  const b=specs(peer)
  add(b.L,beamOf(b),t=>{
   if(peer.pilotage)return pose(peer.pilotage,t)
   const dt=t-w.time
   return {...offset(peer,peer.sway*dt,-peer.speed*dt),yaw:peer.yaw}
  },{peer})
 }
 return plan=>{
  const all=lasts(plan)
  function met(q,t){
   const k=Math.round((t-w.time)*2)
   for(const boat of boats){
    let e=boat.track.get(k)
    if(!e){e=boat.at(w.time+k/2);boat.track.set(k,e)}
    // On a galley gone is distance under way. Only lane traffic sets a boolean.
    if(e.x==null||e.gone===true||abs(q.x-e.x)+abs(q.z-e.z)>h.L+boat.L+12)continue
    // Use the same tapered bows and paddle boxes as the fenders.
    if(touching([{...e,keel:boat.keel,r:boat.L/2+1}],q,h,q.yaw,.8))return boat
   }
  }
  if(!boats.length)return
  for(let t=plan.wait||0;t<=all;t+=.5){
   const q=pose(plan,plan.at+t)
   if(plan.runs[q.run]?.[0]===2)continue
   const o=met(q,plan.at+t)
   if(o)return o
  }
  if(plan.still)return
  let far=0,hit
  outwards(s,h,plan,(q,b,t)=>{
   far+=hypot(q.x-b.x,q.z-b.z)
   hit=met({...b,yaw:q.yaw},t)
   return !hit&&far<150
  })
  return hit
 }
}
function foul(world,s,plan){
 if(!world.atlas.source)return null
 if(plan.kind==='off')return departures(world,s)(plan)
 const h=specs(s),half=beamOf(h)/2,book=world.w.province?.galley||{},now=plan.at,all=lasts(plan),near=[]
 const add=(L,B,at,o)=>{for(let t=0;t<=all+6;t+=4){const q=at(now+t);if(q&&q.x!=null&&hypot(q.x-s.x,q.z-s.z)<150){near.push({L,B,at,...o});return}}}
 for(const o of ships)add(galley.L,galley.W,t=>galleyAt(world.atlas,o,t,book[o.id],out),{ship:o})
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
// whatever foul(plan) says is in the way of it. A galley that
// is tied up in the way is asked to go; one that is on her way in, to wait. No
// plan at all if there is no getting past her for now.
export function inTurn(world,s,port,lay){
 let out,crossing
 const look=p=>p.kind==='off'&&world.atlas.source?(out??=departures(world,s))(p):foul(world,s,p)
 const not=p=>{
  const o=look(p)
  if(o&&p.kind==='off'&&!crossing){
   crossing=o
   if(o.ship&&galleyAt(world.atlas,o.ship,world.w.time,world.w.province?.galley?.[o.ship.id],{}).port===port.id){
    makeWay(world,o.ship.id);out=null
    return !!look(p)
   }
  }
  return !!o
 }
 let plan=lay(0,not);if(!plan)return {first:crossing}
 const o=look(plan)
 if(plan.kind==='off')return o?{first:o}:{plan,first:crossing,late:plan.wait}
 if(!o)return {plan}
 const first=o,trial=plan
 if(o.ship){
  const at=galleyAt(world.atlas,o.ship,world.w.time,world.w.province?.galley?.[o.ship.id],{})
  if(at.port===port.id)makeWay(world,o.ship.id)
  // An inbound ship retries every two seconds. Asking the same galley
  // to stop at every retry holds her across the berth indefinitely.
  else if(!s.turnIn)heave(world,o.ship.id,max(4,lasts(plan)-8),'way')
 }
 for(let n=0;n<=40;n+=n<16?2:4){plan=lay(n,not);if(plan&&!look(plan))return {plan,first,late:n}}
 // Estimate once, from the same harbour timetable. Only an actual
 // clear run on a later check can bring the ship in.
 if(trial.kind==='in'&&!s.turnIn)for(let wait=50;wait<=240;wait+=10){
  const clearAt=trial.at+wait
  if(!foul(world,s,{...trial,at:clearAt}))return {first,clearAt}
 }
 return {first}
}
