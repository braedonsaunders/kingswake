import {reel} from '../shared/growth.js'
import {distance} from '../shared/rules.js'
import {bearingIce} from '../shared/ice.js'
import {reserveAt} from '../shared/reserves.js'
import {mill,plug,witness,braces,boards,millSeason,millTask} from '../shared/millwright.js'

function sound(world,at,sound){
 world.emit({type:'shoreHit',at:{...at,y:1},sound})
}
export function watchMill(game,local,clear){
 const {world,w}=game,t=w.time
 let s=w.encounters?.millwright
 if(!local.length&&!s?.here)return
 const working=s?.hands.some(id=>local.some(p=>p.id===id&&distance(p,mill)<40))
 if(!local.length||!clear(game,mill)||!millSeason(world.w,working||s?.home)){
  if(s?.here){s.here=false;delete s.open;delete s.swing}
  return
 }
 if(!s||s.home&&t>s.home+36&&millSeason(world.w,false)&&local.some(q=>!world.active.get(q.id)?.gifts?.raftwood)){
  s=w.encounters.millwright={turn:0,hands:[]}
 }
 s.here=true
 if(s.home)return
 if(!working){delete s.open;delete s.swing;return}
 if(s.swing&&t>=s.swing){
  const at=braces[s.turn]
  let caught=false
  for(const q of local){
   if(!s.hands.includes(q.id)||distance(at,q)>2.65||game.combat.stances.get(q.id)?.evadeUntil>t||q.guard)continue
   reel(q,t,1.5)
   world.msg('The spar knocks you back. Step clear when the wood splits.','wood',q.id)
   caught=true
  }
  if(!caught){s.turn++;s.sawn=false;s.cutAt=t}
  s.fell=t
  sound(world,at,'wood')
  delete s.swing;delete s.open
 }
 if(s.open&&t>s.open+(s.wedged?16:6.2)&&!s.swing){
  sound(world,plug,'plop')
  s.fell=t;delete s.open
 }
}
export function handleMill(world,p,op,clear,finish){
 const q=p.travel,s=world.w.province.encounters?.millwright,t=world.w.time
 if(!q||q.swim||q.deck||q.row||q.ride||q.cart||q.cave||q.aboard||q.stagger>t||!s?.here||s.home||
  !clear(world.marches,mill)||!millSeason(world.w,s.hands.length)||Math.abs(q.y-world.atlas.height(q.x,q.z))>.85)return
 if(op==='join'){
  if(distance(q,witness)<3.5&&!s.hands.includes(p.id))s.hands.push(p.id)
  return
 }
 const task=millTask(s,{id:p.id,x:q.x,z:q.z},t)
 if(!task?.ready||op!==task.op||distance(q,task.at)>2.35||s.lock>t)return
 s.lock=t+.45
 if(op==='pry'){
  if(!s.open||!s.away)s.away=t
  s.open=t;s.wedged=false
  sound(world,plug,'plop')
 }else if(op==='wedge'){
  s.wedged=true;s.open=t
  sound(world,plug,'knock')
 }else if(op==='cut'){
  sound(world,task.at,'wood')
  if(s.sawn)s.swing=t+2.4
  else{s.sawn=true;s.next=t+1.85}
 }else if(op==='lower'){
  s.home=t
  sound(world,task.at,'plop')
  finish('millwright',s.hands)
 }
}

export function callRaft(world,p,until,clear){
 const q=p.travel,t=world.atlas
 if(!q||q.swim||q.deck||q.row||q.cart||q.ride||q.cave||q.aboard||q.fall||q.y<0||q.y>.8||t.height(q.x,q.z)<0)return false
 const fx=Math.sin(q.yaw),fz=-Math.cos(q.yaw)
 if(!clear(world.marches,{x:q.x,z:q.z,r:boards+2}))return false
 let afloat=0
 for(let i=0;i<=boards;i++){
  const x=q.x+fx*i,z=q.z+fz*i,h=t.height(x,z)
  if(h>.88||h< -4||reserveAt(x,z)||bearingIce(t,x,z))return false
  if(h<-.3)afloat++
 }
 if(afloat<4)return false
 const all=world.w.province.encounters.rafts??={}
 all[p.id]={x:q.x,z:q.z,fx,fz,until}
 sound(world,q,'wood')
 return true
}
