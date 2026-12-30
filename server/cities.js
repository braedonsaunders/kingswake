import {railPosition,seatPassenger} from '../shared/cities/station.js'
import {machines} from '../shared/transport.js'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {nearbyGround} from '../shared/lakeside.js'
import {siteBlocked} from '../shared/sites.js'
import {plans,size} from '../shared/rules.js'
import {berthOf} from '../shared/works.js'
import {shipsOf} from './flotilla.js'
import {pressed} from '../shared/bodies.js'

const {hypot,ceil,PI,sin,cos}=Math
// This revision is independent of roadside stops. A new street must never
// re-run the old vehicle move or retire somebody's existing stop.
export function settleCities(world,saved){
 const land=world.w.province
 if(!cities.length||land.cityPlan>=3)return
 // Only newly added districts can displace somebody. Returning to a
 // settled town must not move a guest standing upstairs or on a landing.
 const added=cities.filter(c=>(land.cityPlan||0)<c.revision)
 const free=new Set(land.wayGone)
 if(saved){
  const owned=[...Object.values(land.vehicles),...land.holds||[]]
  for(const e of world.earth||[])owned.push({...e,radius:(e.r||0)+4})
  for(const set of [land.graves,land.buoys,land.chests,land.crops,land.camps,land.slips])if(set)owned.push(...Object.values(set))
  for(const b of land.builds){
   const [w,d]=plans[b.kind]?size(b):[b.w||8,b.d||8]
   owned.push({...b,radius:hypot(w,d)/2+3})
   if(b.stage){
    const [x,z,a,len]=b.stage,r=(len+2)/2
    owned.push({x:x+sin(a)*r,z:z+cos(a)*r,radius:r+6})
   }
  }
  // Keep even an empty slip, and the water between it and its shore.
  for(const b of land.builds)if(b.kind==='harbour'||b.kind==='wharf'){
   const q=berthOf(b)
   owned.push({...q,radius:45},{x:(b.x+q.x)/2,z:(b.z+q.z)/2,radius:hypot(q.x-b.x,q.z-b.z)/2+10})
  }
  for(const [,s] of shipsOf(world))owned.push({x:s.x,z:s.z,radius:45})
  for(const city of added)for(const b of [...city.lots,...city.quays,...city.terrace,...city.squares,...city.walks,...city.gardens]){
   const r=b.d?hypot(b.w,b.d)/2+(b.landing?12:5):b.plot.r
   if(owned.some(o=>hypot(o.x-b.plot.x,o.z-b.plot.z)<r+(o.radius??hypot(o.w||8,o.d||8))))free.add(b.id)
  }
 }
 land.wayGone=[...free]
 leavePlots(free)
 if(saved)for(const p of Object.values(world.people)){
  const q=p.travel
  if(!q||q.ride||q.row||q.deck||q.swim||q.aboard||q.cave||q.gang||q.rung)continue
  if(!added.some(s=>s.lots.concat(s.squares,s.gardens,s.quays).some(b=>!b.plot.gone&&hypot(q.x-b.plot.x,q.z-b.plot.z)<b.plot.r)))continue
  if(!siteBlocked(q.x,q.y,q.z,land.sites)&&!siteBlocked(q.x,world.atlas.height(q.x,q.z),q.z,land.sites))continue
  out:for(let r=.5;r<30;r+=.5)for(let j=0,n=ceil(2*PI*r/.55);j<n;j++){
   const x=q.x+r*sin(j*2*PI/n),z=q.z+r*cos(j*2*PI/n)
   const y=nearbyGround(world.atlas,{...q,y:world.atlas.height(x,z)+.2},x,z,land)
   if(y<.2||siteBlocked(x,y,z,land.sites)||pressed(land,x,z,y)>0)continue
   Object.assign(q,{x,y,z});break out
  }
 }
 land.cityPlan=3
}

// Only a delay travels over the wire. A car which sees a foot or hoof
// ahead holds its place on the same clock for everybody, including riders.
const station=cities.find(s=>s.rails)
function occupied(p,line,q,r){
 if(!q||q.rail||q.aboard||q.deck||q.cave||q.air||q.row||q.y>p.y+4.76||q.y<p.y-3)return false
 const x=q.x-p.x,z=q.z-p.z
 if(Math.abs(x)>line.half+r+3||Math.abs(z)>line.half+r+3)return false
 const u=x*cos(p.yaw)+z*sin(p.yaw),v=(x*sin(p.yaw)-z*cos(p.yaw))*p.dir
 return Math.abs(u)<line.width+r&&v<line.half+2+r&&v>-(line.half+r)
}
function stopFor(world,line,p){
 for(const o of world.active.values())if(occupied(p,line,o.travel,.52))return true
 for(const q of Object.values(world.w.province.vehicles)){
  if(Math.abs(q.x-p.x)>34||Math.abs(q.z-p.z)>34)continue
  const spec=machines[q.kind]
  if(occupied(p,line,q,spec?hypot(Math.max(spec.front,spec.back),spec.width):3))return true
 }
 return false
}
function step(world,p){
 p.walkAt=world.w.time;p.walkCredit=1
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
}
export function offRail(q){
 if(!q?.rail)return
 Object.assign(q,q.rail.foot)
 delete q.rail
}
export function railAction(world,p,a){
 if(a.type==='site'&&a.site==='glasshouse'&&a.mark==='step-off'){
  offRail(p.travel)
  step(world,p)
 }else if(a.type==='expedition'&&a.op==='move'){
  if(Number.isFinite(a.yaw))p.travel.yaw=a.yaw
  if(Number.isFinite(a.pitch))p.travel.pitch=Math.max(-1.45,Math.min(1.45,a.pitch))
 }
}
function carryPassenger(world,p,line,pos){
 const q=p.travel
 seatPassenger(q,pos)
 const along=(q.rail.seat-1.5)*.82
 const x=pos.x+cos(pos.yaw)*line.step+sin(pos.yaw)*along,z=pos.z+sin(pos.yaw)*line.step-cos(pos.yaw)*along
 const y=nearbyGround(world.atlas,{...q,y:pos.y+.1},x,z,world.w.province)
 if(Math.abs(y-pos.y)<.8&&!siteBlocked(x,y,z,world.w.province.sites)&&pressed(world.w.province,x,z,y)<=0)q.rail.foot={x,y,z}
}
export function rideRail(world,p,m){
 const {time,province}=world.w,q=p.travel
 if(q.rail||q.rung||q.ride||q.swim||q.row||q.cart||q.deck||q.aboard||q.cave||p.down||p.doing||p.flight)return
 const line=station.rails[m.line],pos=railPosition(line,time,province.rail)
 if(pos.end!==m.end||pos.wait<.15)return world.msg('Wait here for the next car.','',p.id)
 let seat=0
 for(;seat<4;seat++){
  if(![...world.active.values()].some(o=>o.travel?.rail?.id===m.line&&o.travel.rail.seat===seat))break
 }
 if(seat===4)return world.msg('All four seats are taken.','',p.id)
 q.rail={id:m.line,seat,from:m.end,foot:{x:q.x,y:q.y,z:q.z}}
 q.yaw=pos.yaw+(m.end?PI:0)
 q.pitch=0;q.depth=0
 carryPassenger(world,p,line,pos)
 step(world,p)
}
export function tickRails(world){
 if(!station||station.ledge.plot.gone)return
 const {time,province:v}=world.w
 for(const line of Object.values(station.rails)){
  const id=line.id
  if(id==='tram'&&station.track[0].plot.gone)continue
  let pos=railPosition(line,time,v.rail)
  const record=v.rail?.[id]
  // Test the next step from a standstill too. Looking only at the
  // parked car would release the brake every other tick.
  const next=record?.held==null?pos:railPosition(line,record.held-record.late+.1)
  if(stopFor(world,line,next)){
   if(record?.held==null){
    const state=v.rail??={}
    state[id]={late:record?.late||0,held:time-.1}
    pos=railPosition(line,time,state)
   }
  }else if(record?.held!=null){
   v.rail[id]={late:record.late+time-record.held}
  }
  for(const p of world.active.values()){
   const q=p.travel
   if(q?.rail?.id!==id)continue
   carryPassenger(world,p,line,pos)
   if(pos.end===1-q.rail.from||p.hp<=0||p.down){
    offRail(q)
    step(world,p)
   }
  }
 }
}
