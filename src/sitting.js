import {damp} from 'three/src/math/MathUtils.js'
const {sin,max,min,atan2,cos}=Math

// Sitting down anywhere there is a seat. The view settles onto it, looks round
// freely, and gets up again when the feet want to move.
export function makeSitting(g,{send}){
 const o={seat:null,get busy(){return !!o.seat}}
 const leave=()=>{o.seat=null;g.resting=false;send('doing')}
 // top: how high the board of the seat is.
 function sit({x,z,top,yaw,table,done}){
  if(o.seat||!g.walker)return false
  o.seat={at:g.clock,k:0,x,z,yaw,top,y:top-.42,free:table?1.75:2.5,table,done,hp:g.p.hp}
  g.walker.yaw=yaw;g.walker.pitch=table?-.12:-.03
  g.sound?.play('step-wood',.45)
  send('doing',{k:'sit',x,y:top,z,yaw,table})
  return true
 }
 // True while the seat has the feet.
 function step(input){
  const s=o.seat
  if(!s)return false
  if(g.p.hp<s.hp-1||g.clock-s.at>.9&&(input.fwd||input.right||input.jump))s.up??=g.clock
  return true
 }
 function interact(){
  const s=o.seat
  if(!s)return false
  if(g.clock-s.at>.9)s.up??=g.clock
  return true
 }
 function pose(camera,q,dt){
  const s=o.seat
  if(!s)return
  const t=g.clock-s.at,at=camera.position
  s.k=damp(s.k,s.up?0:1,s.up?5:2.6,dt)
  const turn=atan2(sin(q.yaw-s.yaw),cos(q.yaw-s.yaw))
  q.yaw=s.yaw+max(-s.free,min(s.free,turn))
  at.x+=(s.x-at.x)*s.k;at.z+=(s.z-at.z)*s.k
  at.y+=(s.y+1.13+.012*sin(t*1.15)*s.k-at.y)*s.k
  camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
  document.body.classList.toggle('resting',!s.up&&t>(s.table?7:3.4))
  g.resting=!s.up&&t>1.2
  if(s.up&&s.k<.03){leave();s.done?.()}
 }
 function update(){
  if(!o.seat)document.body.classList.remove('resting')
  else if(!g.walker||g.p.hp<=0)leave()
 }
 return Object.assign(o,{sit,step,interact,pose,update})
}
