import {launchSpeed,rise} from '../shared/leap.js'
import {footPace,posture} from '../shared/posture.js'
import {roomToRise} from '../shared/lakeside.js'
import {takeShip} from './flotilla.js'
import {gangway,dockStep,besidePier} from '../shared/gangway.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {burden} from '../shared/goods.js'
import {rungOf,climb,dismount} from '../shared/ladders.js'
import {welcomeAboard} from './firstLight.js'

// A late server tick must not slow down a player. Use one clock per session,
// never client timestamps, and carry any small rounding debt forward. Once a
// tick catches up, the seconds already credited cannot be spent again.
const clocks=new WeakMap()
export function allowance(world,p,rate,boat=false){
 const now=world.w.time,cap=boat?9:6
 const real=world.standing?performance.now()*.001:now
 const before=clocks.get(p)
 const same=before&&before.q===p.travel&&before.boat===boat&&before.tick===p.walkAt
 const dt=same?Math.max(0,real-before.at):Math.max(0,now-(p.walkAt??now))
 const limit=Math.min(cap,dt*rate+(boat?p.rowCredit??2:p.walkCredit??3))
 return {limit,spend(d){
  clocks.set(p,{q:p.travel,at:real,tick:now,boat})
  p.walkAt=now
  if(boat)p.rowCredit=Math.min(2.5,limit-d)
  else p.walkCredit=limit-d
 }}
}
const corrections=new WeakMap()
export function correct(world,p,a,reason,boat){
 // Outstanding moves from before a hard correction can all fail at once.
 // Reply once until a fresh pose has had a chance to come back.
 const last=corrections.get(p),seq=Number.isSafeInteger(a.seq)?a.seq:0
 if(seq&&last&&p.travel===last.q&&last.seq>(a.ack||0)&&world.w.time-last.at<.55)return
 corrections.set(p,{q:p.travel,seq,at:world.w.time})
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:p.atYard,
  correction:reason,seq,boat})
}
// On a ladder there is only up and down.
function rung(world,p,a){
 const q=p.travel,land=world.w.province,chart=world.atlas,l=rungOf(land,chart,q)
 if(!l){delete q.rung;return correct(world,p,a,'ladder')}
 if(![a.rung,a.yaw,a.pitch].every(Number.isFinite))return correct(world,p,a,'ladder')
 const credit=allowance(world,p,3.6),d=Math.abs(a.rung-q.y);if(d>credit.limit+.3)return correct(world,p,a,'speed')
 credit.spend(d);p.guard=p.aim=false;climb(q,a.rung-q.y)
 Object.assign(q,{yaw:a.yaw,pitch:Math.max(-1.45,Math.min(1.45,a.pitch)),steps:q.steps+d})
 if(a.off==='top'&&q.y>l.y1-.06||a.off==='foot'&&q.y<l.y0+.06)dismount(chart,land,q,l,a.off)
}
// A curved stride around a post or over the lip of a gangplank cannot always
// be replaced by the chord between consecutive network positions. Validate
// every tread, including depth and height, then commit the move atomically.
const jumps=new WeakMap()
export function walkTo(world,p,a,locked){
 if(p.travel.rung)return rung(world,p,a)
 if(a.rung!==undefined)return correct(world,p,a,'ladder')
 const q=p.travel,{x,z,yaw,pitch,path=[]}=a,land=world.w.province,chart=world.atlas
 const reject=k=>correct(world,p,a,k)
 if(![x,z,yaw,pitch].every(Number.isFinite)||!Array.isArray(path)||path.length>10)return reject('invalid')
 const target=posture({...q,posture:a.posture})
 if(target<posture(q)&&!roomToRise(chart,land,q,target))return reject('ceiling')
 const {slow}=burden(p),pace=target?footPace({posture:target})*1.2:slow>=.5?4.8*(1-slow*.5)*1.2:10*(1-slow*.45)
 const credit=allowance(world,p,p.dodgeAt>world.w.time-.4?13:pace)
 const next={...q,posture:target},ship=besidePier(chart,land,p,q,p.ships),dock=gangway(chart,land,ship)
 const now=world.standing?performance.now()*.001:world.w.time
 let arc=jumps.get(q),d=0
 for(let j=0;j<=path.length;j++){
  const entry=j===path.length?[x,z,a.depth??0,a.air??0]:path[j]
  if(!Array.isArray(entry)||entry.length>4||!Number.isFinite(entry[0])||!Number.isFinite(entry[1])||!Number.isFinite(entry[2]??0))return reject('invalid')
  const [X,Z,h=0,t=0]=entry,u=next.x,v=next.z,depth=next.depth||0
  if(!Number.isFinite(t)||t<0||t>.77)return reject('jump')
  if(t>0&&!target&&!next.swim){
   // A jump that came down early, on a step or uphill, is over, and the next
   // one is a new one. Nobody has to wait for the clock.
   if(!arc||t<arc.t&&(arc.down||arc.t>.5)||now-arc.start>3){
    if(t>.5)return reject('jump')
    arc={start:now-t,y:next.y,speed:launchSpeed(next),t:0}
   }
   // Packets bunch up, and a slow computer takes longer over the same jump.
   // It cannot be ahead of the clock, and it cannot go on for ever.
   if(t<arc.t||t-(now-arc.start)>.34||now-arc.start-t>2)return reject('jump')
   arc={...arc,t}
   next.lift=Math.max(0,arc.y+rise(arc.speed,t)-next.y)
   if(!next.lift&&t>.1)arc.down=true
  }else{next.lift=0;arc=null}
  const dx=X-u,dz=Z-v,part=Math.hypot(dx,dz)
  d+=part
  if(d>credit.limit+.12)return reject('speed')
  const toDepth=next.swim?Math.min(10,Math.max(0,h)):0
  if(toDepth-(q.depth||0)>credit.limit+.6)return reject('depth')
  const steps=Math.max(1,Math.ceil(part/.19))
  for(let i=1;i<=steps;i++){
   next.depth=depth+(toDepth-depth)*i/steps
   const xx=i===steps?X:u+dx*i/steps,zz=i===steps?Z:v+dz*i/steps
   if(!dockStep(dock,next,xx,zz,locked)&&!walkable(chart,next,xx,zz,land))return reject('collision')
  }
  if(Math.hypot(next.x-X,next.z-Z)>.08)return reject('gangway')
 }
 if(ship!==p.ship&&(next.aboard||next.gang)&&(locked||!takeShip(world,p,ship)))return reject('gangway')
 if(arc)jumps.set(q,arc);else jumps.delete(q)
 delete next.lift
 credit.spend(d)
 if(!next.gang&&!next.aboard){delete q.gang;delete q.aboard}
 if(next.aboard)welcomeAboard(world,p)
 if(next.swim){p.guard=p.aim=false;next.posture=0}
 Object.assign(q,next,{yaw,pitch:Math.max(-1.45,Math.min(1.45,pitch)),steps:q.steps+d})
 p.district=townAt(chart,x,z)?.port.id||''
}
