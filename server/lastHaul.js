import {reel} from '../shared/growth.js'
import {clearSight} from '../shared/sight.js'
import {distance} from '../shared/rules.js'
import {sameCompany} from '../shared/jobs.js'
import {bearingIce} from '../shared/ice.js'
import {haul,haulTask,haulSeason,lineEnd,turns} from '../shared/lastHaul.js'
import {correct} from './footsteps.js'

const standing=q=>q&&!q.swim&&!q.row&&!q.deck&&!q.cart&&!q.ride&&!q.aboard&&!q.cave&&!q.rung&&!q.fall
function cast(s,t){
 s.paid=s.hitched=false
 s.pull=t+7.4+1.35*Math.sin(s.turn*4.6)
}
export function watchHaul(game,local,clear){
 const {world,w}=game,t=w.time
 let s=w.encounters?.lasthaul
 if(!local.length&&!s?.here)return
 const working=s?.here&&s.pull&&local.some(q=>s.hands.includes(q.id))
 if(!local.length||!clear(game,haul)||!haulSeason(game.t,world.w,working||s?.home)){
  if(s?.here){s.here=false;delete s.pull}
  return
 }
 if(!s||s.home&&t>s.home+18&&haulSeason(game.t,world.w,false)&&local.some(q=>!world.active.get(q.id)?.gifts?.lifeline)){
  s=w.encounters.lasthaul={turn:0,hands:[]}
 }
 s.here=true
 if(s.home)return
 if(!s.pull){
  if(s.hands.some(id=>local.some(q=>q.id===id)))cast(s,t)
  return
 }
 if(!working){delete s.pull;return}
 if((!s.paid&&t>s.pull+.5)||(s.turn>=6&&t>s.pull+8.6)){
  // A missed pull costs one turn of the floats. Never unwind the net.
  if(!s.paid)for(const q of local)if(s.hands.includes(q.id)&&distance(q,lineEnd)<2){
   reel(q,t,1.25)
   world.msg('The rope jerks you off balance. Give it slack.','rope',q.id)
  }
  cast(s,t)
 }
}
export function handleNet(world,p,op,clear,finish){
 const q=p.travel,s=world.w.province.encounters?.lasthaul,t=world.w.time
 if(!standing(q)||!s?.here||s.home||!clear(world.marches,haul)||!haulSeason(world.atlas,world.w,s.pull)||Math.abs(q.y)>.6)return
 if(op==='join'){
  if(distance(q,haul)>3.5||s.hands.includes(p.id))return
  s.hands.push(p.id)
  if(!s.pull)cast(s,t)
  return
 }
 const task=haulTask(s,{id:p.id},t)
 if(!task?.ready||task.op!==op||distance(q,task.at)>2.35||t<s.lock)return
 s.lock=t+.42
 world.emit({type:'shoreHit',sound:op==='hitch'?'knock':'rope',at:{...task.at,y:.35}})
 if(op==='pay')s.paid=p.id
 if(op==='hitch')s.hitched=p.id
 if(op!=='pull')return
 if(++s.turn<turns){
  if(s.turn===3||s.turn===6)s.spoke=t
  cast(s,t)
 }else{
  s.home=t
  delete s.pull
  finish('lasthaul',s.hands)
 }
}

// A swimming stranger must choose to take the end. Someone down cannot
// answer, so only a member of their company can move them.
function soundFooting(world,p){
 const q=p?.travel
 return standing(q)&&p.hp>0&&!p.down&&!p.soar&&!p.flight&&
  (bearingIce(world.atlas,q.x,q.z)||world.atlas.height(q.x,q.z)>.06)
}
function canReach(world,p,o){
 const a=p.travel,b=o.travel
 if(!b||o===p||o.flight||o.soar||b.row||b.aboard||b.deck||b.cave||b.rung||b.ride||b.cart||
  !(o.down?sameCompany(world.w,p,o):b.swim&&o.hp>0)||distance(a,b)>18||Math.abs(a.y-b.y)>3)return false
 const v=world.w.province
 return clearSight(world.atlas,a.x,a.y+1.25,a.z,b.x,b.y,b.z,1.35,v.felled,v.builds)
}
function land(world,p,o){
 const a=p.travel,b=o.travel
 Object.assign(b,{x:a.x,y:a.y,z:a.z,swim:false,depth:0,lift:0})
 correct(world,o,'line')
 world.emit({type:'shoreHit',sound:'rope',at:{x:a.x,y:a.y,z:a.z}})
}
export function throwLine(world,p,until){
 if(!soundFooting(world,p))return false
 const a=p.travel
 let best=.86,target
 for(const o of world.active.values())if(canReach(world,p,o)){
  const b=o.travel,dot=((b.x-a.x)*Math.sin(a.yaw)-(b.z-a.z)*Math.cos(a.yaw))/distance(a,b)
  if(dot>best){best=dot;target=o}
 }
 if(!target)return false
 if(target.down)land(world,p,target)
 else{
  const lines=world.w.province.encounters.lifelines??={}
  lines[p.id]={to:target.id,until}
  world.msg('A line from '+p.name+'. Take it to be hauled ashore.','rope',target.id)
 }
 return true
}
export function takeLine(world,p,from){
 const lines=world.w.province.encounters.lifelines,o=world.active.get(from),s=lines?.[from]
 if(s?.to!==p.id||s.until<=world.w.time||!soundFooting(world,o)||!canReach(world,o,p))return
 delete lines[from]
 land(world,o,p)
}
