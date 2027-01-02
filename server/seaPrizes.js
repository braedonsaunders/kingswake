import {trainedGun} from '../shared/hullDeck.js'
import {fitLegends,legendUse} from '../shared/legendParts.js'
import {seaPrizes,shipParts,ownsPart,prizeOffer,targetOf,bellLine,netEnds,rigged,witness} from '../shared/seaPrizes.js'
import {trafficNear} from './marine.js'
import {hail} from './rovers.js'
import {bearingIce,channelGap,iceState} from '../shared/ice.js'
import {refuge} from '../shared/encounters.js'
import {offset,bearing,wrap,range,specs,clamp,boardable,loft,windAt,draught,channel} from '../shared/navy.js'

// A challenge belongs to the existing hunt. No other party can be
// caught in this net, even if they cross it with the quarry.
function say(w,e,id,line){
 const s=w.active.get(id)?.ship
 if(s)hail(w,{id:seaPrizes[e.hunt].voice},s,line)
}
const safe=(w,q)=>refuge(w,q,true)||q.winterCamp||q.boundUntil>w.w.time
export function lostChase(w,s){
 for(const e of w.w.fleet.enemies){
  const q=e.ruse
  if(!q?.hands?.includes(s.id))continue
  ;(s.rematch??={})[e.hunt]=w.w.time+600
  const why=seaPrizes[e.hunt].threat?.[q.stage]|| (e.hunt==='night'?s.fire?'Burning oil. Turn away from the falling cage.':'Raked by Wick. Brace as the shutters open.':
   s.snaredUntil>w.w.time?'Caught in the net. Steer outside the hooks.':'Crushed by Bell. Set marines and clear the jaws.')
  w.msg(why+' Hail again within ten minutes.','toll',s.id)
  q.hands=q.hands.filter(id=>id!==s.id)
  if(!q.hands.length){
   e.hp=q.hp;finish(w,e)
  }
 }
}
function finish(w,e){
 for(const o of w.w.fleet.enemies)if(o.hunt===e.hunt&&o.ruse){
  if(o.ruse.name)o.name=o.ruse.name
  delete o.ruse
  delete o.aimAt
  o.unlit=o.hunt==='night'
  o.hookAt=o.aimAt=0
 }
}
export function earnFitting(w,e,crew){
 const part=shipParts[e.hunt]
 if(!part||e.battle||e.warrant)return
 if(seaPrizes[e.hunt]){
  if(!e.ruse?.broken)return
  for(const ship of new Set(crew.map(p=>p.ship)))say(w,e,ship.id,'beaten')
  finish(w,e)
 }
 // The Lock and the pay barge have no challenge phases, but their
 // escorts should break off on defeat just like the Tongs' wings.
 for(const o of w.w.fleet.enemies)if(o.hunt===e.hunt&&o.post&&o.hp>0&&!o.battle&&!o.warrant&&!o.lock){
  o.run=o.free=true
  o.retreat=w.w.time+120
  o.hookAt=o.aimAt=o.lowerAt=0
 }
 if(e.hunt==='ox')for(const s of new Set(crew.map(p=>p.ship))){
  if(!s.winterCamp&&!(s.boundUntil>w.w.time))s.cutUntil=Math.max(s.cutUntil||0,w.w.time+100)
 }
 for(const p of crew){
  // The summer hunt earns the cage and drawing. Only the ghost gives the light.
  const summer=e.hunt==='night'&&!e.pale
  const upgrade=e.pale&&p.seaPrizes?.night==='cage'
  if(ownsPart(p,e.hunt)&&!upgrade)continue
  ;(p.seaPrizes??={})[e.hunt]=summer?'cage':true
  fitLegends(p)
  const mine=p.own||p.ship
  if(!upgrade)(mine.relics??={})[part.end]=e.hunt
  const extra=!summer&&legendUse[e.hunt]
  w.msg((upgrade?'':part.name+' fitted · ')+(extra||part.use+' See Orders.'),'bell',p.id)
 }
 if(seaPrizes[e.hunt])w.rumour?.(part.after||(e.hunt==='night'?'Little coats are washing up in cork boxes. Every one has a name sewn in.':'They opened the prison hatches. Even the turnkey went over the side.'))
}
// A sounding is a direction, never permission to pass through a plate.
export function soundTrack(chart,s){
 const ice=iceState(chart),need=draught(specs(s))
 if(!ice)return
 for(let d=20;d<=360;d+=20)for(let i=0;i<32;i++){
  const p=offset({...s,yaw:s.yaw+i*Math.PI/16},0,-d)
  if(channelGap(ice,p.x,p.z)<=0&&!bearingIce(chart,p.x,p.z)&&channel(chart,s,p,need))return p
 }
}
export function useFitting(w,p,key,fx){
 const s=p.ship,{time,fleet}=w.w
 if(typeof key!=='string'||!Object.hasOwn(shipParts,key)||!ownsPart(p,key)||s.id!==p.id)return
 const part=shipParts[key]
 if(!rigged(s,key)){
  ;(s.relics??={})[part.end]=key
  return w.msg(part.name+' fitted.','success',p.id)
 }
 if(p.nextRelic?.[key]>time)return w.msg('Ready in '+Math.ceil(p.nextRelic[key]-time)+' s','',p.id)
 const nearby=()=>[...new Set([...w.active.values()].map(o=>o.ship))].filter(o=>o?.active&&o.hp>0&&!o.lift&&!o.lost&&!o.winterCamp&&range(s,o)<=110)
 if(key==='gold'){
  const dest=nearby().filter(o=>o!==s&&!o.kits).sort((a,b)=>range(s,a)-range(s,b))[0]
  if(!dest||!s.kits)return w.msg('Bring a kit within 110 m of a ship without one.','',p.id)
  s.kits--;dest.kits=1
  w.msg('Repair kit from '+s.name+'.','haul',dest.id)
  w.msg('Kit sent to '+dest.name+'.','haul',p.id)
 }else if(key==='toll'){
  for(const o of nearby())o.tollUntil=Math.max(o.tollUntil||0,time+300)
  w.msg('Martha waves you through · 5 min','bell',p.id)
 }else if(key==='gate'){
  if(s.lift||s.fire)return w.msg('Smoke needs a clear deck on the water.','',p.id)
  fx(w,s,'smoke')
  s.shroud=Math.max(s.shroud||0,6)
  w.msg('Smoke · Hold fire for six seconds.','canvas',p.id)
 }else if(key==='press'){
  // The drum gives the same two seconds of protection without locking a friend’s guns.
  for(const o of nearby())o.drumUntil=time+2
  w.msg('Drum · Nearby ships braced.','haul',p.id)
 }else if(key==='snip'){
  const torn=nearby().filter(o=>o.rig<100).sort((a,b)=>a.rig-b.rig)[0]
  if(!torn)return w.msg('No torn sail within 110 m.','',p.id)
  torn.rig=100
  w.msg('Sails mended on '+torn.name+'.','haul',p.id)
 }else if(key==='night'){
  for(const o of w.active.values())if(o.ship?.active&&!o.travel&&range(s,o.ship)<=320)o.ship.wakesUntil=time+22
  w.msg('Wakes lit for nearby ships · 22 s','bell',p.id)
 }else if(key==='ox'){
  const at=soundTrack(w.atlas,s)
  for(const o of w.active.values())if(o.ship?.active&&!o.travel&&range(o.ship,s)<320){
   o.ship.sounding={until:time+22,at}
  }
  w.msg(at?'Sounded track · Check ice ahead.':'No open track within 360 m. Sounding for hulls.','bell',p.id)
 }else if(key==='warden'){
  const boat=p.ships?.filter(o=>o.waiting&&!o.eta&&!o.active&&!o.board&&o.hp>0&&range(s,o)<90).sort((a,b)=>range(s,a)-range(s,b))[0]
  if(!boat||s.hawser||s.tow||s.lift||s.pilotage||boat.winterCamp||boat.boundUntil>time)return w.msg('Come within 90 m of a waiting fleet ship.','',p.id)
  s.hawser=boat.uid
  w.msg(boat.name+' in tow · Anchor to release.','haul',p.id)
 }else if(key==='match'){
  const target=[...w.active.values()].map(o=>o.ship).filter(a=>a?.active&&a.fire>0&&range(s,a)<85&&!a.lift).sort((a,b)=>b.fire-a.fire)[0]
  if(!target)return w.msg('No burning deck within 85 m.','',p.id)
  target.fire=0
  fleet.events.push({kind:'splash',n:++fleet.seq,id:target.id,t:time,x:target.x,z:target.z})
  w.msg('Fire out on '+target.name+'.','haul',p.id)
 }else if(key==='bellows'){
  for(const o of w.active.values())if(o.ship?.active&&!o.travel&&range(o.ship,s)<320)o.ship.birdUntil=time+28
  w.msg('Lookout aloft · 28 s','bell',p.id)
 }else if(key==='needle'){
  const piers=w.atlas.ports.filter(o=>range(o,s)<66)
  for(let i=0;i<24;i++){
   const a={...s,yaw:s.yaw+i*Math.PI/12}
   for(let d=8;d<=56;d+=6){
    const q=offset(a,0,-d)
    if(w.atlas.height(q.x,q.z)<-.2)continue
    piers.push(q);break
   }
  }
  const at=piers.sort((a,b)=>range(a,s)-range(b,s))[0]
  if(!at||s.anchor||s.lift)return w.msg('Sail within 55 m of rock or pier.','',p.id)
  s.spindle={x:at.x,z:at.z,until:time+3,side:wrap(bearing(s,at)-s.yaw)>0?1:-1}
  w.msg('Turning line fast · 3 s','haul',p.id)
 }else if(key==='queen'){
  const foe=fleet.enemies.filter(e=>!e.lock&&!e.battle&&!e.warrant&&boardable(e)&&(!e.ruse||e.ruse.hands.includes(s.id))&&range(s,e)<140&&!safe(w,e)).sort((a,b)=>range(a,s)-range(b,s))[0]
  if(!foe||s.lift)return w.msg('No disabled ship within 140 m.','',p.id)
  s.winch={id:foe.id,until:time+16}
  w.msg('Hauling '+foe.name+' alongside.','haul',p.id)
 }else if(key==='raid'){
  const mark={...offset(s,0,160),until:time+16}
  if(safe(w,mark)||w.atlas.height(mark.x,mark.z)>=0)return w.msg('Keep open water astern.','',p.id)
  const foes=fleet.enemies.filter(e=>!e.ruse&&!e.battle&&!e.warrant&&!e.merchant&&!e.quiet&&!e.iced&&!boardable(e)&&!e.lock&&e.hp>0&&range(e,s)<320&&!safe(w,e))
  if(!foes.length)return w.msg('No pursuers within 320 m.','',p.id)
  for(const e of foes){e.free=true;e.decoy=mark}
  w.msg('False rally raised astern · 16 s','bell',p.id)
 }else if(key==='assize'){
  const mark=fleet.enemies.filter(e=>!e.merchant&&!e.lock&&!e.quiet&&!boardable(e)&&e.hp>0&&range(e,s)<460&&!safe(w,e)).sort((a,b)=>range(s,a)-range(s,b))[0]
  const friends=p.ships?.filter(o=>o.escort===p.id&&!o.limp&&!o.board&&range(o,s)<350)
  if(!mark||!friends?.length)return w.msg('Bring fleet guns within 350 m of you and a foe within 460 m.','',p.id)
  const bank=wrap(bearing(s,mark)-s.yaw)>0?'right':'left'
  if(s.ready[bank]>time)return w.msg('Wait for the bank to load.','',p.id)
  s.ready[bank]=time+11;s.hoist='Attack';s.flagAt=time
  for(const a of friends)Object.assign(a,{signal:'Attack',flagAt:time,quarry:mark.id,aimAt:0})
  w.msg('Fleet guns · '+mark.name,'bell',p.id)
 }else{
  let cut=false
  for(const o of w.active.values()){
   const a=o.ship
   if(!a?.active||o.travel||range(s,a)>95)continue
   for(const e of fleet.enemies){
    if(e.hookAt>time&&(e.hooksFor===a.id||e.quarry===a.id)){
     e.hookAt=0;e.run=true;cut=true
    }
    if(e.ruse?.hook===a.id&&e.ruse.hold>time){e.ruse.hold=0;cut=true}
    if(e.ruse?.hands?.includes(a.id)&&e.hunt==='tongs'&&!e.post){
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
const pace=11
function tell(w,q,text,kind='toll'){
 for(const id of q.hands)w.msg(text,kind,id)
}
function stage(w,e,n){
 const q=e.ruse
 q.stage=n;q.left=8;q.openUntil=0;q.strike=w.w.time+5
 delete q.float;delete q.slack
 for(const a of w.w.fleet.enemies)if(a.hunt===e.hunt&&a.ruse)a.ruse.stage=n
 tell(w,q,seaPrizes[e.hunt].stages[n]+' · Wait for the volley.','bell')
}
export function chaseAction(w,s,a,credit){
 const {fleet:f,time}=w.w,offer=prizeOffer(f,s,time)
 if(!offer||a.id!==offer.id||offer.op!==a.op||safe(w,s))return
 const e=f.enemies.find(o=>o.id===offer.id)
 if(safe(w,e)||boardable(e))return
 if(a.op==='pursue'){
  if(!e.ruse){
   e.ruse={name:e.name,id:s.id,start:time,hp:e.hp,hands:[],pass:0,scored:{},fires:[]}
   for(const o of f.enemies)if(o.hunt===e.hunt&&!o.warrant&&!o.battle&&!o.lock&&!o.iced&&!(o.retreat>time)){
    o.free=true;o.anchor=false;o.hookAt=o.aimAt=0
    if(o.post)o.ruse={lead:e.id}
   }
   if(seaPrizes[e.hunt].ship)e.name=seaPrizes[e.hunt].ship
   if(e.hunt==='raid')e.ruse.paint=s.fit.paint
   e.ruse.hands.push(s.id)
   stage(w,e,0)
  }else e.ruse.hands.push(s.id)
  if(f.holdFire?.host===s.id)delete f.holdFire
  say(w,e,s.id,'hail');credit(w,e,s)
  return
 }
 const q=e.ruse
 if(safe(w,targetOf(f,e,time).at))return
 credit(w,e,s)
 if(e.hunt==='raid'&&!q.stage&&q.left&&e.aimAt>time){
  q.answer=q.pass+1
  const trader=trafficNear(w,e).find(v=>!v.own&&['trader','barge','galley'].includes(v.type)&&range(e,v)<600)
  if(trader){
   e.victim=trader.key
   tell(w,q,trader.name+' answers from '+Math.round(range(s,trader))+' m.','bell')
  }
  return tell(w,q,'Two short calls · The trader answers. Shoot the high flag.','bell')
 }
 if(q.left){
  if(e.hunt==='needle'&&q.stage===1&&!q.pinned)return
  if(e.hunt==='raid'&&!q.stage&&q.answer!==q.pass)return
  return score(w,e,s,1)
 }
 for(const id of q.hands)say(w,e,id,q.stage?'last':e.hunt==='tongs'?'key':'fire')
 stage(w,e,q.stage+1)
}
// Each crew can knock one fastening off each time the shutter comes up.
// A rower can reach it by hand but needs two passes to saw through.
function score(w,e,s,n){
 const q=e.ruse
 if(!q.left||q.scored[s.id]===q.pass)return
 n=Math.min(q.left,n)
 q.scored[s.id]=q.pass
 q.left=Math.max(0,q.left-n)
 e.hp=Math.max(1,Math.ceil(q.hp*(1-(8*q.stage+8-q.left)/26)))
 if(!q.left&&q.stage===2){
  q.broken=true;q.lowered=w.w.time+3;e.sail=0;e.anchor=true;e.speed=0;e.unlit=false
  e.skipper=seaPrizes[e.hunt].captain
  for(const id of q.hands)say(w,e,id,'stand')
  delete q.float;q.fires=[]
  tell(w,q,e.skipper+' holds the deck. Board or sink her.','bell')
 }else if(!q.left)tell(w,q,seaPrizes[e.hunt].calls[q.stage]+' · Close to 36 m.','bell')
 else tell(w,q,'Line cut · '+Math.ceil(q.left/2)+' left.','haul')
}
export function chaseHit(w,v,s,kind,credit){
 const f=w.w.fleet,e=v.post?f.enemies.find(o=>o.id===v.ruse.lead):v
 const q=e?.ruse
 // The key, net or signal can be hit on a guard's deck. The planks
 // underneath still take the shot. If she sinks, netEnds transfers
 // her station to the lead ship so the remaining passes stay possible.
 if(v.post){
  if(!q)return false
  if(!q.hands.includes(s?.id))return true
  if(!q.broken&&kind!=='ram'&&q.openUntil>w.w.time&&targetOf(f,e,w.w.time).at===v){
   credit(w,e,s);score(w,e,s,2)
  }
  return false
 }
 if(!q||q.broken)return q?.lowered>w.w.time||!!q&&!q.hands.includes(s?.id)
 if(!s||!q.hands.includes(s.id)||kind==='ram'||q.openUntil<=w.w.time)return true
 if(e.hunt==='raid'&&!q.stage&&q.answer!==q.pass)return true
 if(e.hunt==='assize'&&q.stage===2&&Math.cos(bearing(e,s)-e.yaw)>-.2)return true
 if(e.hunt==='needle'&&q.stage===1&&!q.pinned)return true
 if(e.hunt==='warden'&&q.stage===2&&Math.abs(Math.cos(bearing(e,s)-e.yaw))<.48)return true
 if(e.hunt==='bellows'&&q.stage===1&&range(s,e)>120)return true
 if(targetOf(f,e,w.w.time).at!==v||q.stage===2&&range(s,e)>115)return true
 credit(w,e,s);score(w,e,s,2)
 return true
}
export function floatHit(w,b,s,floats){
 if(b.alt>3||!s)return false
 for(const e of floats){
  const q=e.ruse
  if(!q?.float||!q.hands.includes(s.id)||range(q.float,b)>5||q.openUntil<=w.w.time||safe(w,q.float)||safe(w,s))continue
  score(w,e,s,2)
  return true
 }
 return false
}
function overLine(s,a,b){
 const x=b.x-a.x,z=b.z-a.z,d=x*x+z*z
 if(!d)return false
 const u=((s.x-a.x)*x+(s.z-a.z)*z)/d
 return u>0&&u<1&&Math.hypot(s.x-a.x-u*x,s.z-a.z-u*z)<10
}
// A volley carries its intended quarry even if another boat sails through.
function rake(w,e,s,power){
 const {fleet:f}=w.w,v=106,d=range(e,s),flight=d/v
 const lead=offset(s,0,-s.speed*flight)
 const across=Math.abs(s.turn)*d
 // The second shaft clears a low gunwale if the rowers duck in time.
 const low=specs(s).oared&&s.brace>7&&!s.anchor
 const count=low?1:Math.abs(s.speed)<1.5||across<.35?3:2
 // A single cup serves the whole encounter. Alternate between helms,
 // replacing the lead shaft with pitch on the already marked lane.
 const ox=e.hunt==='ox',q=e.ruse
 const mark=ox&&q.hands[(q.pass-1)%q.hands.length]===s.id&&q.bubbles?.find(b=>b.id===s.id)
 if(mark){
  const h=specs(e),release=trainedGun(e,h,'deck',0,mark),distance=range(release,mark)
  f.shots.push({id:e.id,n:++f.seq,quarry:s.id,bank:'deck',kind:'pot',i:0,...release,
   age:0,v:h.gun.v,life:Math.max(.15,distance/h.gun.v)+.06,arc:loft('pot',distance),radius:8.5,dmg:power})
 }
 for(let i=mark?1:0;i<count;i++){
  const from=offset(e,0,(i-1)*2),to=offset({...lead,yaw:s.yaw},0,i===0?0:i===1?-2:2)
  f.shots.push({id:e.id,n:++f.seq,quarry:s.id,bank:i===0&&!ox?'deck':'left',kind:'bolt',i:0,...from,y:specs(e).H+1,
   yaw:bearing(from,to),age:-i*.11,v,life:Math.max(.15,range(from,to)/v)+.06,arc:loft('bolt',d),dmg:power})
 }
}
function attack(w,e,ships,hit){
 const q=e.ruse,{time:t,fleet:f}=w.w,night=e.hunt==='night'
 q.pass++;q.openUntil=t+7;q.strike=t+pace
 if(night&&q.stage===1)q.float=bellLine(e)
 if(q.stage===1&&e.hunt==='ox')q.float=offset(e,q.pass%2?-21:21,1)
 if(q.stage===1&&e.hunt==='warden'){
  const end=netEnds(f,e)[1]
  // The line pays out round a buoy on the outside of the turn.
  q.float=offset(end,31,23)
 }
 if(q.stage===1&&q.left){
  if(e.hunt==='needle')q.slack=offset(e,24,-15)
  if(e.hunt==='queen')q.slack=q.chain||offset(ships[0],38,-19)
 }
 if(e.hunt==='raid'&&q.stage===2&&e.victim){
  const ally=trafficNear(w,e).find(o=>o.key===e.victim&&range(o,e)<360)
  if(ally){
   f.events.push({n:++f.seq,t,id:ally.id,kind:'gun',x:ally.x,z:ally.z,y:2,yaw:bearing(ally,e),weapon:'bolt'})
   e.fouled=4
   tell(w,q,ally.name+' has snagged Pike’s rudder.','haul')
  }
 }
 if(e.hunt==='raid'&&q.stage===1)q.float=offset(e,q.pass%2?30:-30,11)
 if(e.hunt==='assize'&&q.stage===1)q.float=offset(e,q.signal===1?-19:19,specs(e).L*.38)
 const [a,b]=e.hunt==='tongs'?netEnds(f,e):[]
 if(a?.ruse)a.ruse.openUntil=q.openUntil
 for(const s of ships){
  if(s.shroud||s.board)continue
  const d=range(s,e)
  if(d>420)continue
  if(e.hunt==='ox'){
   rake(w,e,s,e.winterRun?6:10)
   if(q.bubbles?.some(a=>a.id===s.id&&range(s,a)<8.5)){
    hit(w,s,e,e.winterRun?9:15,'ram')
    w.msg('Caught over the horns · Turn off the bubbles.','toll',s.id)
   }
   if(q.stage===1&&d<40)hit(w,s,e,5,'hot')
  }else if(e.hunt==='warden'){
   const guard=netEnds(f,e)[q.stage]||e
   rake(w,guard,s,q.stage?9:10)
   if(q.stage>0)rake(w,e,s,3)
   if(q.stage<2&&guard!==e&&overLine(s,e,guard)){
    hit(w,s,e,10,'ram');s.fouled=3
    w.msg('In the tow · Turn round the outside.','anchor',s.id)
   }
  }else if(e.hunt==='match'){
   rake(w,e,s,4)
   for(let j=-q.stage;j<=q.stage;j+=2){
    const at=offset(s,j*6,-Math.max(4,s.speed*1.8))
    q.fires.push({...at,from:{x:e.x,z:e.z},arm:t+1.2,until:t+11})
   }
  }else if(e.hunt==='bellows'){
   rake(w,e,s,11)
   for(const mark of q.falls||[])if(mark.id===s.id){
    const distance=range(e,mark)
    f.shots.push({id:e.id,quarry:s.id,n:++f.seq,bank:'deck',kind:'pot',i:0,x:e.x,y:5,z:e.z,
     yaw:bearing(e,mark),age:0,v:Math.max(6,distance/1.95),life:2.01,arc:Math.max(29,loft('pot',distance)),dmg:16,radius:12})
   }
  }else if(e.hunt==='needle'){
   if(d<116&&s.order!=='steel'&&!q.pinned){
    s.fouled=4.6
    hit(w,s,e,9,'boarders')
    w.msg('Rudder caught · Order marines or use smoke.','anchor',s.id)
   }
   rake(w,e,s,q.stage===2?7:5)
  }else if(e.hunt==='queen'){
   if(!q.stage)s.rig=Math.max(12,s.rig-(s.brace>7?3:11))
   if(q.stage===1&&overLine(s,e,q.slack)){
    hit(w,s,e,2,'hot')
    w.msg('Chain alight · Order carpenters.','toll',s.id)
   }
   if(q.stage===2&&d<126){
    const a=bearing(s,e)-s.yaw
    s.sway+=Math.sin(a)*4;s.speed+=Math.cos(a)*4
   }
   rake(w,e,s,7)
  }else if(e.hunt==='raid'){
   const answered=q.answer===q.pass
   rake(w,e,s,!q.stage&&!answered?6:q.stage===2?3:2)
   if(q.stage===2&&d<38&&s.order!=='steel')hit(w,s,e,6,'boarders')
  }else if(e.hunt==='assize'){
   const witnessShip=witness(f,e)
   rake(w,q.stage===2?e:witnessShip,s,20)
   if(q.stage===1)q.sentence=t+5
   if(q.stage===2&&Math.cos(bearing(e,s)-e.yaw)>0)hit(w,s,e,22,'round')
  }else if(night){
   rake(w,e,s,q.stage===2?3:2)
   if(q.stage===1||q.stage===2&&q.pass%2===0){
    const at=offset(s,0,-Math.max(6,s.speed*2.6))
    q.fires.push({...at,from:bellLine(e),arm:t+1.2,until:t+10})
   }
  }else{
   const trapped=overLine(s,a,b)&&!(q.cut>t)
   if(trapped&&!(specs(s).oared&&s.brace>7&&s.order==='steel')){
    s.snaredUntil=t+5;s.rig=Math.max(1,s.rig-14)
    hit(w,s,e,s.order==='steel'?12:24,'ram')
    w.msg('Net tight · 14 rig lost. Turn outside the hooks.','anchor',s.id)
   }
   const jaw=range(a,s)<range(b,s)?a:b
   if(range(jaw,s)<52&&!(q.cut>t)){
    jaw.ruse.hook=s.id;jaw.ruse.hold=t+(s.order==='steel'?1.2:4.8)
    if(s.order!=='steel')s.fouled=5
    hit(w,s,jaw,s.order==='steel'?(specs(s).oared?3:9):17,'boarders')
    w.msg('Hooks aboard · Order marines to cut them.','anchor',s.id)
   }else rake(w,jaw,s,9)
   if(q.stage===2&&d<42&&!(specs(s).oared&&s.brace>7))hit(w,s,e,16,'ram')
  }
 }
}
function guide(w,e,lead,s,step){
 const q=lead.ruse,t=w.w.time,d=range(s,e),night=e.hunt==='night'
 const open=q.openUntil>t,side=e.post===1?-1:1
 const sweep=night?Math.sin((t-q.start)*.16)*.78:0
 const reach=clamp((q.strike-t)*5,12,61)
 const aim=e.hunt==='ox'?e.aimAt&&q.bubbles?.length?bearing(e,q.bubbles[0]):d<40?bearing(s,e):bearing(e,s):
  e.hunt==='warden'?e.post?bearing(e,offset(lead,side*(e.post<=q.stage?155:58),31)):q.stage===2?bearing(e,s):bearing(e,s)+1.16:
  e.hunt==='match'?windAt(t).yaw+Math.PI/2+(d>96?wrap(bearing(e,s)-windAt(t).yaw-Math.PI/2):0):
  e.hunt==='bellows'?d<60?bearing(s,e):bearing(e,s)+1.07:
  e.hunt==='needle'?bearing(e,offset(s,(q.pass%2?1:-1)*43,46)):
  e.hunt==='queen'?bearing(e,s)+(q.stage===1?1.54:q.stage===2?0:.76):
  e.hunt==='raid'?bearing(e,s)+(q.stage===2?0:(q.pass%2?1:-1)*1.15):
  e.hunt==='assize'?e.post?bearing(e,offset(lead,side*68,40)):q.stage===2?bearing(s,e):bearing(e,s)+.9:
  night?d<58?bearing(s,e)+sweep:bearing(e,s)+sweep:
  bearing(e,offset(s,e.post?side*reach:0,e.post?q.stage===1?0:24:q.stage===2?-24:-76))
 e.quiet=false;e.unlit=(night||e.hunt==='ox')&&!open;e.sail=d>140?3:1
 e.tactic=seaPrizes[e.hunt].threat?.[q.stage]||(night?open?'Shutters open':'Running dark':e.post===1?'Crossing astern':e.post?'Paying out the net':'Closing the jaws')
 e.speed=Math.min(e.speed,d>140?11:e.post?7:open?2.4:5.6)
 step(w,e,specs(e),clamp(wrap(aim-e.yaw)*1.7,-1,1))
}
export function chaseStep(w,e,step,hit){
 const {fleet:f,time:t}=w.w,lead=e.post?f.enemies.find(o=>o.id===e.ruse.lead):e,q=lead?.ruse
 if(!q){delete e.ruse;return false}
 if(q.broken&&lead.lock){e.speed=e.sail=e.turn=0;return true}
 const ships=[]
 for(const id of q.hands){
  const p=w.active.get(id),s=p?.ship
  if(!s?.active||s.id!==id||p.travel||s.hp<=0||s.lift||s.pilotage||safe(w,s)||range(s,lead)>620)continue
  ships.push(s)
 }
 if(!ships.length||safe(w,e)||e.iced){
  for(const id of q.hands){
   const s=w.active.get(id)?.ship
   if(!s)continue
   say(w,lead,s.id,'away')
   ;(s.rematch??={})[e.hunt]=t+360
   w.msg(seaPrizes[e.hunt].ship?seaPrizes[e.hunt].captain+' escaped · '+seaPrizes[e.hunt].threat[q.stage]+'. Hail again.':e.hunt==='night'?'Wick escaped · Brace for the rake. Hail again.':'Bell escaped · Keep outside the jaws. Hail again.','toll',id)
  }
  lead.hp=q.hp
  finish(w,lead)
  return false
 }
 if(q.broken){e.speed=e.sail=e.turn=0;return true}
 const s=ships[(q.pass+(e.post||0))%ships.length]
 if(!e.post){
  q.hands=ships.map(o=>o.id)
  if(e.hunt==='tongs')q.spare=netEnds(f,e)[0]===e
  if(t>=q.strike-3.5&&!e.aimAt){
   if(e.hunt==='ox'){
    q.bubbles=ships.flatMap(o=>(q.stage===2?[-12,12]:[0]).map(x=>({id:o.id,...offset(o,x,-o.speed*3.2)})))
   }
   if(e.hunt==='bellows'){
    q.falls=ships.flatMap(o=>(q.stage===1?[0,24]:[0]).map(x=>({id:o.id,...offset(o,x,-o.speed*(q.stage===2?5:3))})))
   }
   if(e.hunt==='queen'&&q.stage===1&&q.left)q.chain=offset(s,q.pass%2?-38:38,-Math.max(20,s.speed*4))
   if(e.hunt==='assize'){
    q.signal=1+(q.pass%2)
    tell(w,q,witness(f,e).name+' signals · '+(q.signal===1?'Port':'Starboard'),'bell')
   }
   e.aimAt=q.strike
   if(e.hunt==='night')tell(w,q,'Bell · Watch the shutters.','bell')
   if(!q.pass)for(const ship of ships)say(w,e,ship.id,'call')
  }
  if(t>=q.strike){
   attack(w,e,ships,hit)
   e.aimAt=0
  }
  if(e.hunt==='needle'&&q.stage===1&&!q.pinned&&ships.some(o=>(o.shroud||e.fouled||o.order==='steel'&&range(o,e)<30)&&range(o,e)<155)){
   q.pinned=true;e.fouled=10
   tell(w,q,'Hooks caught in the pontoon · Shoot the spar.','bell')
  }
  if(q.sentence&&t>=q.sentence){
   if(q.left&&!q.broken&&q.stage===1)for(const boat of ships)if(q.scored[boat.id]!==q.pass&&!boat.board&&!boat.shroud){
    hit(w,boat,e,36,'round')
    w.msg('Sentence · Hit the lit pan before five seconds.','toll',boat.id)
   }
   delete q.sentence
  }
  if(q.fires.length)q.fires=q.fires.filter(a=>{
   if(a.until<t)return false
   if(e.hunt==='match'&&t>=a.arm)Object.assign(a,offset({...a,yaw:windAt(t).yaw},0,-.19))
   if(t>=a.arm)for(const ship of ships)if(range(ship,a)<3.4&&!ship.board&&!safe(w,a)){
    const burning=ship.fire||0
    hit(w,ship,e,1,'hot',a.x,a.z)
    ship.fire=Math.max(burning,Math.min(4,ship.fire))
    w.msg('Burning oil · Set the carpenters to work.','toll',ship.id)
    return false
   }
   return true
  })
 }
 guide(w,e,lead,s,step)
 return true
}
