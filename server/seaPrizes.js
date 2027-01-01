import {seaPrizes,prizeOffer,targetOf,netEnds,rigged} from '../shared/seaPrizes.js'
import {hail} from './rovers.js'
import {refuge} from '../shared/encounters.js'
import {offset,bearing,wrap,range,specs,clamp,boardable} from '../shared/navy.js'

// A challenge belongs to the existing hunt. No other party can be
// caught in this net, even if they cross it with the quarry.
function say(w,e,s,line){
 hail(w,{id:e.hunt==='night'?'wick':'bell'},s,line)
}
const safe=(w,q)=>refuge(w,q,true)||q.winterCamp||q.boundUntil>w.w.time
function finish(w,e){
 for(const o of w.w.fleet.enemies)if(o.hunt===e.hunt){
  delete o.ruse
  if(o.hunt==='night')o.unlit=true
  if(!o.post)continue
  o.hookAt=o.aimAt=0
 }
}
export function earnFitting(w,e,crew){
 const part=seaPrizes[e.hunt]
 if(!part)return
 // Bram still answers an ordinary attack. Bell commands the morning chase.
 if(e.ruse||e.hunt==='night')for(const ship of new Set(crew.map(p=>p.ship)))say(w,e,ship,'beaten')
 finish(w,e)
 for(const p of crew){
  if(p.seaPrizes?.[e.hunt])continue
  ;(p.seaPrizes??={})[e.hunt]=true
  const mine=p.own||p.ship
  ;(mine.relics??={})[part.end]=e.hunt
  w.msg(part.name+' fitted · '+part.use+' See Orders.','bell',p.id)
 }
 w.rumour?.(e.hunt==='night'?'Little coats are washing up in cork boxes. Every one has a name sewn in.':'They opened the prison hatches. Even the turnkey went over the side.')
}
export function useFitting(w,p,key){
 const s=p.ship,{time,fleet}=w.w
 if(typeof key!=='string'||!Object.hasOwn(seaPrizes,key)||!p.seaPrizes?.[key]||s.id!==p.id)return
 const part=seaPrizes[key]
 if(!rigged(s,key)){
  ;(s.relics??={})[part.end]=key
  return w.msg(part.name+' fitted.','success',p.id)
 }
 if(p.nextRelic?.[key]>time)return w.msg('Ready in '+Math.ceil(p.nextRelic[key]-time)+' s','',p.id)
 if(key==='night'){
  for(const o of w.active.values())if(o.ship?.active&&!o.travel&&range(s,o.ship)<=320)o.ship.wakesUntil=time+22
  w.msg('Wakes lit for nearby ships · 22 s','bell',p.id)
 }else{
  let cut=false
  for(const o of w.active.values()){
   const a=o.ship
   if(!a?.active||o.travel||range(s,a)>95)continue
   for(const e of fleet.enemies){
    if(e.hookAt>time&&(e.hooksFor===a.id||e.quarry===a.id)){
     e.hookAt=0;e.run=true;cut=true
    }
    if(e.ruse?.id===a.id&&e.hunt==='tongs'&&!e.post){
     e.ruse.cut=time+16;cut=true
    }
   }
   if(a.fouled>0){a.fouled=0;cut=true}
   if(a.snaredUntil>time){delete a.snaredUntil;cut=true}
  }
  if(!cut&&s.hawser){delete s.hawser;cut=true}
  if(!cut)return w.msg('No prize tow, net or hooks within 95 m.','',p.id)
  w.msg('Lines cut. Sail clear.','bell',p.id)
 }
 ;(p.nextRelic??={})[key]=time+40
}
export function chaseAction(w,s,a,defeat,credit){
 const {fleet:f,time}=w.w,offer=prizeOffer(f,s,time)
 if(!offer||a.id!==offer.id||offer.op!==a.op||safe(w,s))return
 const e=f.enemies.find(o=>o.id===offer.id)
 if(safe(w,e)||boardable(e))return
 if(a.op==='snatch'||a.op==='unlock'){
  const at=targetOf(f,e,time).at
  if(safe(w,at))return
  credit(w,e,s)
  if(a.op==='snatch'&&e.hunt==='tongs'){
   for(const o of f.enemies)if(o.hunt==='tongs'&&o.ruse)o.ruse.keyUntil=time+32
   say(w,e,s,'key')
   w.msg('Key aboard · Reach The Tongs and open the hatches within 32 s.','bell',s.id)
   return
  }
  return defeat(w,e,s,true,false,0,true)
 }
 const ruse={id:s.id,start:time}
 for(const o of f.enemies)if(o.hunt===e.hunt&&!o.lock&&!o.iced){
  o.free=true;o.ruse={...ruse};o.anchor=false;o.hookAt=o.aimAt=0
 }
 say(w,e,s,'hail');credit(w,e,s)
}
function overLine(s,a,b){
 const x=b.x-a.x,z=b.z-a.z,d=x*x+z*z
 if(!d)return false
 const u=((s.x-a.x)*x+(s.z-a.z)*z)/d
 return u>0&&u<1&&Math.hypot(s.x-a.x-u*x,s.z-a.z-u*z)<7
}
// The ordinary sailing step still owns the rudder, depth and collision.
export function chaseStep(w,e,step){
 const {fleet:f,time:t}=w.w,q=e.ruse,s=w.active.get(q.id)?.ship
 const night=e.hunt==='night',age=t-q.start
 if(!s?.active||s.id!==q.id||s.hp<=0||s.lift||e.iced||safe(w,e)||safe(w,s)||range(s,e)>650||age>105||boardable(e)){
  if(s&&e.post===0)say(w,e,s,'away')
  finish(w,e);return false
 }
 const {phase,open,lock}=targetOf(f,e,t)
 if(!e.post){
  if(!night)q.spare=netEnds(f,e)[0]===e
  if(open&&!q.open&&!lock)say(w,e,s,'call')
  if(q.keyUntil&&q.keyUntil<=t){delete q.keyUntil;w.msg('The turnkey has changed the lock. Take the new key.','toll',s.id)}
  q.open=open
  if(!night&&phase>=12&&age>5&&!(q.cut>t)&&overLine(s,...netEnds(f,e))&&!(q.caught>t)){
   q.caught=t+12;s.snaredUntil=t+3.5;s.rig=Math.max(1,s.rig-8)
   w.msg('Caught in the net · steer clear of the next pass.','anchor',s.id)
  }
 }
 const aim=night?bearing(s,e)+.58*Math.sin(age*.41):bearing(e,offset(s,e.post===1?-34:e.post===2?34:0,e.post?phase<8?38:-43:lock?-14:-95))
 e.quiet=false;e.unlit=night&&!open;e.sail=1
 e.tactic=night?'Running dark':e.post===1?'Crossing astern':e.post?'Paying out the net':'Closing the jaws'
 e.speed=Math.min(e.speed,night?open?2.3:5.4:e.post?7:3)
 step(w,e,specs(e),clamp(wrap(aim-e.yaw)*1.7,-1,1))
 return true
}
