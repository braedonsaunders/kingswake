import {ships,galleyAt} from './galleys.js'
import {toShip,L,beam,wheel,guardX} from './galleyDeck.js'

// Distances along a cast in metres. Keep the tip, float and the line
// itself clear, including a line that would land beyond the other rail.
export function castRoom(from,dx,dz,range,boats){
 for(const s of boats){
  const {x,z}=toShip(s,from.x,from.z)
  const u=dx*Math.cos(s.yaw)+dz*Math.sin(s.yaw)
  const v=dz*Math.cos(s.yaw)-dx*Math.sin(s.yaw)
  const clip=(w,l)=>{
   let lo=0,hi=range
   if(Math.abs(u)<1e-6){if(Math.abs(x)>w)return}
   else{const a=-x/u,b=w/Math.abs(u);lo=Math.max(lo,a-b);hi=Math.min(hi,a+b)}
   if(Math.abs(v)<1e-6){if(Math.abs(z)>l)return}
   else{const a=-z/v,b=l/Math.abs(v);lo=Math.max(lo,a-b);hi=Math.min(hi,a+b)}
   if(hi>=lo)range=Math.min(range,Math.max(0,lo-.55))
  }
  clip(beam,L/2)
  clip(guardX,10.6)
  clip(wheel.x1,wheel.box)
 }
 return range
}
export function nearbyGalley(t,w,q){
 const boats=[]
 if(!w.province||!t?.ports)return boats
 for(const ship of ships){
  if(w.province.damageAtSea?.['s'+ship.id]?.sunk!=null)continue
  const s=galleyAt(t,ship,w.time,w.province.galley?.[ship.id])
  if(Math.hypot(s.x-q.x,s.z-q.z)<54)boats.push(s)
 }
 return boats
}
export function crossed(t,w,q,f){
 const dx=f.x-q.x,dz=f.z-q.z,d=Math.hypot(dx,dz)
 return d>.01&&castRoom(q,dx/d,dz/d,d,nearbyGalley(t,w,q))<d
}
