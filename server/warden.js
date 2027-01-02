import {loseHands} from './shipHands.js'
import {range,wrap,offset,bearing,flagship,boardable} from '../shared/navy.js'

const {abs,cos,sin}=Math
export function orders(world,e,s){
 const phase=e.hp<=e.rating*.5?'hot':e.rig<=45||e.hp<=e.rating*.81?'guns':'rig'
 if(phase!==e.phase){
  e.phase=phase
  const line=phase==='rig'?'Cut the rigging. Avoid her lower guns.':phase==='guns'?'Break the upper battery with round shot from her bow or stern.':'Upper guns disabled. Use grape and put out fires from hot shot.'
  world.msg(line,'toll',s.id)
  if(phase==='hot')e.lowerReady=0
 }
}
export function lineHit(v,kind,x,z,damage){
 const rake=abs(cos(bearing(v,{x,z})-v.yaw))>.975
 if(kind==='grape')return v.hp>v.rating*.5?1:damage
 if(kind==='chain')return damage
 return damage*(rake?.83:.255)
}
// Each escort makes a pass across the stern. The inshore brig leaves
// station to throw hooks only if her target has stopped making way.
export function screen(w,e,s,turn){
 const lead=w.w.fleet.enemies.find(q=>flagship(q)&&q.hp>0&&!boardable(q))
 const now=w.w.time,d=range(e,s)
 if(!lead||s.board||d>285){e.stillSince=e.hookAt=0;return null}
 const hooks=e.post===1||!w.w.fleet.enemies.some(o=>o.hunt===e.hunt&&o.post===1&&o.hp>o.rating*.55&&!boardable(o))
 if(hooks&&(s.anchor||Math.abs(s.speed)<2)){
  e.stillSince||=now
  if(now-e.stillSince>3){
   e.tactic='Closing to board'
   e.sail=d>42?3:0
   if(d<45){
    if(!e.hookAt){e.hookAt=now+3;w.msg(e.name+' is throwing hooks. Get moving.','toll',s.id)}
    if(e.hookAt<=now){
     e.hookAt=now+6
     loseHands(w,s,5,true)
     s.fouled=4
     w.w.fleet.events.push({id:e.id,n:++w.w.fleet.seq,kind:'grapple',t:now,x:e.x,z:e.z,ex:s.x,ez:s.z})
     w.msg('Boarders on deck. Pull away to break the hooks.','toll',s.id)
     return {turn:0,raid:true}
    }
   }else e.hookAt=0
   return {turn:wrap(bearing(e,s)-e.yaw)}
  }
 }else e.stillSince=e.hookAt=0
 const q=offset(lead,(e.post===1?1:-1)*76*sin(now*.145),e.post===1?55:99)
 e.sail=range(q,e)>42?3:1;e.tactic='Covering the stern'
 const helm=wrap(bearing(e,q)-e.yaw)
 return {turn:range(q,e)>45?helm:turn}
}
// Range and bearing are fixed before the guns fire. Sailing out of
// that line or bracing through the roll of the broadside both work.
export function lowerBattery(w,e,s,fire){
 const now=w.w.time,d=range(e,s),a=wrap(bearing(e,s)-e.yaw),bank=a<0?'left':'right'
 if(d>245||s.board||abs(abs(a)-Math.PI/2)>.62){e.lowerAt=0;return}
 if(e.lowerReady>now)return
 if(!e.lowerAt){
  e.lowerAt=now+2.7;e.lowerSide=bank
  e.mark=offset(s,0,-s.speed*(1.35+d/225))
  return
 }
 if(now<e.lowerAt)return
 e.lowerAt=0
 if(e.lowerSide!==bank)return
 fire(w,e,bank,e.mark,null,true)
 e.lowerReady=now+20
}
