import {footRoom} from './footRoom.js'
import {atPost} from './attend.js'
const {abs,sin,cos,hypot}=Math

// Keep the same order on the quay and in the server's census. Positions
// here are local to the harbour, including the paving on the piers.
export function quayRoom(d,w,shops,players=[]){
 const room=footRoom((x,z,u,v)=>{
  const y=d.level(x,z),paved=d.paved(x,z),n=Math.ceil(hypot(x-u,z-v)/.24)
  for(let i=n;i;i--){
   const a=x+(u-x)*i/n,b=z+(v-z)*i/n,p=d.world(a,b)
   if(paved&&!d.paved(a,b)||abs(d.level(a,b)-y)>.35)return false
   if(d.blocked(p.x,p.z)){
    // An errand can start within the collision margin of its counter.
    if(i===n||hypot(a-x,b-z)>.42)return false
    const start=d.world(x,z)
    if(!d.blocked(start.x,start.z))return false
   }
  }
  return true
 })
 for(const {travel:p} of players)if(p&&!p.ride&&!p.swim&&hypot(p.x-d.port.landX,p.z-d.port.landZ)<470){
  const at=d.local(p.x,p.z)
  if(abs(d.level(at.x,at.z)-p.y)<1.3)room.visitor(at.x,at.z)
 }
 for(const s of shops)if(atPost(s,w.time)&&!(s.shop&&w.shops?.[s.shop]?.until>w.time)){
  const shift=s.reach??(s.guest||s.angler?0:.51)
  room.reserve(s.x-shift*sin(s.a),s.z-shift*cos(s.a))
 }
 for(const n of d.npc){
  const p=d.local(n.x,n.z),{x,z}=p
  p.a=d.yaw-n.yaw
  room.place(p,!!n.walk)
  if(x!==p.x||z!==p.z)Object.assign(n,d.world(p.x,p.z),{y:d.level(p.x,p.z)})
 }
 return room
}
