import {iceState} from '../shared/ice.js'
import {specs,beamOf} from '../shared/navy.js'
import {craftOf} from '../shared/traffic.js'
import {hull as galley} from '../shared/galleys.js'
import {hull as skiff} from '../shared/skiffs.js'
// Ships following the real timetable cannot sail on somebody else's winter.
export const privateIce=g=>!!g.p?.preview&&iceState(g.shore)?.level>.055
// Whoever lies or moves in the ice: nothing floats inside a hull, and a lane of
// dark water closes slowly behind whoever goes. The nearest twelve, no more.
const {sin,cos,abs,hypot,min}=Math,most=12
export function makeIceHulls(g){
 const near=Array.from({length:most+1},()=>({x:0,z:0,yaw:0,L:0,B:0,trail:0,d:0}))
 let n=0,ex=0,ez=0
 function add(x,z,yaw,L,B,trail,own=false,swim=false){
  // Something as long as this is still looked at from a long way off.
  const d=swim?-Infinity:own?-1:hypot(x-ex,z-ez)-L*8;if(!(d<1400))return
  let i=n<most?n++:most
  if(i===most&&near[most-1].d<=d)return
  const q=near[i===most?most-1:i];if(i===most)i=most-1
  Object.assign(q,{x,z,yaw,L,B,trail,d,swim})
  for(;i&&near[i-1].d>near[i].d;i--){const t=near[i];near[i]=near[i-1];near[i-1]=t}
 }
 const ship=(s,x=s.x,z=s.z,yaw=s.yaw,own)=>{
  const h=specs(s)
  // No travelling bow cut or wake under a refrozen collar.
  if(s.pale)add(x,z,yaw,h.L,8.4,18,own,2)
  else if(s.winterCamp)add(x,z,yaw,h.L*.76,h.B*.67,0,own)
  else add(x,z,yaw,h.L*.94,beamOf(h),abs(s.speed||0)*9,own)
 }
 return (helm,hull,size,x,z)=>{
  n=0;ex=x;ez=z
  const q=g.walker
  if(!g.p?.preview)for(const f of g.w?.province?.floes||[]){
   if(hypot(f.x-x,f.z-z)<300)add(f.x,f.z,0,64,64,0,false,-4)
  }
  for(const p of g.players||[])if(p.fishing?.keel&&Number.isFinite(p.fishing.x))add(p.fishing.x,p.fishing.z,0,1,1,0,false,-2)
  const v=g.w?.province,c=v?.fracture
  if(!g.p?.preview&&(v?.barrow||v?.breathing?.length)){
   if(c&&g.w.time<c.until&&hypot(c.x-x,c.z-z)<100)add(c.x,c.z,0,c.r*2,c.r*2,0,false,g.w.time<c.at?-3:-2)
   for(const h of v.breathing||[])if(hypot(h.x-x,h.z-z)<85)add(h.x,h.z,0,1.68,1.68,0,false,-2)
   for(const id in v.tracks){
    if(!id.startsWith('den:underice:'))continue
    const e=v.tracks[id]
    if(e.den!=='underice'||hypot(e.x-x,e.z-z)>85)continue
    if(e.submerged)add(e.x,e.z,e.yaw,3.8,1.5,0,false,-1)
   }
  }
  if(g.swimmer?.active&&q&&!q.pool&&!q.cave&&q.depth<.5)add(q.x,q.z,0,4,2,0,false,true)
  for(const l of g.galleys?.list||[])if(l.damage?.sunk==null&&l.d<2600)add(l.at.x,l.at.z,l.at.yaw+(l.at.way<0?Math.PI:0),galley.L,galley.W,40+abs(l.at.speed||0)*34)
  const mine=g.p?.ship
  if(!helm.ashore&&helm.vessel)ship(helm.vessel,helm.x??helm.vessel.x,helm.z??helm.vessel.z,helm.yaw??helm.vessel.yaw,true)
  else if(mine&&mine.hp>0)ship(mine)
  const winter=privateIce(g)
  for(const p of g.players||[])if(p.ship&&(!winter||!p.ship.active)&&p.ship.id!==mine?.id&&p.ship.hp>0)ship(p.ship)
  for(const s of g.w?.province?.berths||[])if(s.id!==mine?.id)ship(s)
  if(!winter)for(const e of g.w?.province?.breakers||[])ship(e)
  if(!winter)for(const e of g.w?.fleet?.enemies||[])if(e.hp>0)ship(e)
  for(const l of g.traffic?.near||[]){const c=craftOf(l.o);if(c&&!l.s.ice&&l.x!=null&&l.damage?.sunk==null){
   // The ice has grown right up to whoever is laid up in it.
   const held=l.s.laid&&!l.s.speed;add(l.x,l.z,l.yaw,c.L*(held?.8:1),c.B*(held?.66:1),held?0:(l.v||0)*7)
  }}
  for(const id in g.w?.province?.skiffs||{}){const s=g.w.province.skiffs[id];if(!s.y)add(s.x,s.z,s.yaw,skiff.L,skiff.B,0)}
  for(let i=0;i<most;i++){
   const q=near[i];if(i>=n){size[i].x=0;continue}
   hull[i].set(q.x-x,q.z-z,sin(q.yaw),-cos(q.yaw));size[i].set(q.L/2,q.B/2,min(420,q.trail),Number(q.swim))
  }
 }
}
