import {workCollision} from './works.js'
import {footRoom} from './footRoom.js'
import {whereIs,onSurface} from './holds.js'
import {structureCollision} from './rules.js'
import {floorAt,approachFloor} from './foundation.js'
import {absent,workerKey} from './citizens.js'
const {abs,max,hypot,ceil}=Math

// Let a walker go round somebody at work without changing the path they
// were sent along. The next snapshot needs only the original path and time.
export function townPlaces(h,d,w,chart,players=[]){
 const spots=new Map(),v=w.province,t=w.time
 const camp=v.builds.find(b=>b.id===h.id&&b.kind==='camp'&&b.done)
 const blocked=(x,z)=>camp&&abs(x-h.x)<4&&abs(z-h.z)<4&&(hypot(x-h.x,z-h.z)<1.04||workCollision(camp,x,camp.y,z,.22))
 const guests=d.call?.k==='thieves'?d.call.who:[]
 for(const q of [...d.folk,...d.kids||[],...guests||[]]){
  if(q.st==='boat'||q.st==='fallen'||q.a==='sleep'||q.a==='aboard'||q.a==='skiff'||absent(w,workerKey(h.id,q.id)))continue
  const p=whereIs(q,t)
  p.rank=q.held?.e>t||q.dazed?0:q.a==='sit'?1:p.walking?3:2
  spots.set(q,p)
 }
 const room=footRoom((x,z,u,toZ)=>{
  if(blocked(u,toZ))return false
  const near=v.builds.filter(b=>b.done&&onSurface(b)&&abs(x-b.x)<16+(b.jetty||0)+(b.stage?30:0)&&abs(z-b.z)<16+(b.jetty||0)+(b.stage?30:0))
  const level=(x,z)=>{
   let y=chart.height(x,z)
   // People at the foot of a ladder are still on the bank below it.
   const feet=max(0,y)+.4
   for(const b of near){
    const deck=max(floorAt(b,x,z,feet),approachFloor(b,x,z))
    if(deck<=feet+.6)y=max(y,deck)
   }
   return y
  }
  const y=level(x,z),n=ceil(hypot(x-u,z-toZ)/.25)
  for(let i=n;i;i--){
   const p={x:x+(u-x)*i/n,z:z+(toZ-z)*i/n}
   p.y=level(p.x,p.z)
   // A fisher already standing in the shallows may step up the bank.
   if(p.y<Math.min(-.12,y-.01)||abs(y-p.y)>.5)return false
   if(hypot(p.x-h.x,p.z-h.z)<Math.min(1.1,hypot(x-h.x,z-h.z)))return false
   // The path can graze a corner's clearance. That doesn't give the
   // sidestep permission to cut through the rest of the same building.
   for(const b of near)if(structureCollision(b,p,.2))return false
  }
  return true
 })
 // The renderer and the raid both use the space occupied by a mounted
 // animal. Account for the length of the horse, not just the saddle.
 const animal=q=>{
  if(q&&!q.riding&&abs(q.x-h.x)<150&&abs(q.z-h.z)<150)room.reserve(q.x,q.z)
 }
 for(const o of players){
  const p=o.travel
  if(p&&!p.ride&&!p.swim&&hypot(p.x-h.x,p.z-h.z)<180&&abs(p.y-chart.height(p.x,p.z))<2)room.visitor(p.x,p.z)
  animal(o.companion)
  if(o.flock)for(const q of o.flock.heads)animal(q)
 }
 for(const id in v.vehicles){
  const m=v.vehicles[id]
  if(m.kind!=='horse'||abs(m.x-h.x)>150||abs(m.z-h.z)>150)continue
  const x=.75*Math.sin(m.yaw),z=.75*Math.cos(m.yaw)
  room.reserve(m.x,m.z);room.reserve(m.x+x,m.z-z);room.reserve(m.x-x,m.z+z)
 }
 // A charging settler must see the same gap between raiders as the sword does.
 for(const e of v.enemies||[])if(e.hp>0&&e.group==='raid:'+h.id)room.reserve(e.x,e.z)
 for(const p of [...spots.values()].sort((a,b)=>a.rank-b.rank)){
  const {x,z}=p
  if(blocked(x,z))room.reserve(x,z)
  room.place(p,p.walking,p.rank===1)
  if(p.rank===1&&(x!==p.x||z!==p.z))p.stand=true
 }
 return spots
}
