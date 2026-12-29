import {landOnDeck} from './decks.js'
import {launchSpeed,rise} from '../shared/leap.js'
import {footPace,posture} from '../shared/posture.js'
import {roomToRise} from '../shared/lakeside.js'
import {takeShip} from './flotilla.js'
import {gangway,dockStep,besidePier} from '../shared/gangway.js'
import {townAt,walkable,nearbyGround} from '../shared/lakeside.js'
import {burden} from '../shared/goods.js'
import {rungOf,climb,dismount} from '../shared/ladders.js'
import {welcomeAboard} from './firstLight.js'

// A late server tick must not slow down a player. Use one clock per session,
// never client timestamps, and carry any small rounding debt forward. Once a
// tick catches up, the seconds already credited cannot be spent again.
const clocks=new WeakMap()
export function allowance(world,p,rate,boat=false){
 const now=world.w.time,cap=boat?9:14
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
//
// The browser has walked before the server hears of it, and the two never step
// on quite the same spots: frames differ, messages come late and all at once.
// So nobody is put back for being late, and a step that fails is looked at
// again, closer, before anybody is: a wall stops every try.
const jumps=new WeakMap(),pace=.19,closer=.06
function tread(dock,chart,land,from,X,Z,toDepth,locked,stride,up=0){
 const q={...from},u=q.x,v=q.z,depth=q.depth||0
 // Standing still is allowed everywhere.
 if(X===u&&Z===v&&toDepth===depth)return q
 const dx=X-u,dz=Z-v,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/stride))
 if(up)q.lift=(q.lift||0)+up
 for(let i=1;i<=steps;i++){
  q.depth=depth+(toDepth-depth)*i/steps
  const xx=i===steps?X:u+dx*i/steps,zz=i===steps?Z:v+dz*i/steps
  if(!dockStep(dock,q,xx,zz,locked)&&!walkable(chart,q,xx,zz,land))return null
 }
 if(up)q.lift-=up
 return q
}
// Round a corner that the straight line cuts.
function round(dock,chart,land,from,X,Z,depth,locked,up){
 const dx=X-from.x,dz=Z-from.z,far=Math.hypot(dx,dz);if(far<.02)return null
 for(const s of [.12,-.12,.28,-.28,.5,-.5]){
  const mid=tread(dock,chart,land,from,from.x+dx/2-dz/far*s,from.z+dz/2+dx/far*s,depth,locked,closer,up)
  const q=mid&&tread(dock,chart,land,mid,X,Z,depth,locked,closer,up)
  if(q)return q
 }
 return null
}
// Which floor: a jump that ended on a step for the one may end beside it for
// the other. The browser's floor counts if there is one there, within reach.
function footing(chart,land,q,y,leapt){
 if(!Number.isFinite(y)||q.swim||q.gang||q.aboard)return
 const up=y-q.y
 if(Math.abs(up)<.04||up>(leapt?1.4:.7)||up<-1.4)return
 const at={...q,y,lift:0}
 if(Math.abs(nearbyGround(chart,at,q.x,q.z,land)-y)<.04&&walkable(chart,at,q.x,q.z,land)&&!at.swim)Object.assign(q,{y:at.y,wade:at.wade})
 if(q.wade===undefined)delete q.wade
}
export function walkTo(world,p,a,locked){
 if(p.travel.rung)return rung(world,p,a)
 if(a.rung!==undefined)return correct(world,p,a,'ladder')
 const q=p.travel,{x,z,yaw,pitch,path=[]}=a,chart=world.atlas
 // The animals have moved on since the browser stepped round them.
 const land=Object.create(world.w.province,{tracks:{value:{}}})
 const reject=k=>correct(world,p,a,k)
 if(![x,z,yaw,pitch].every(Number.isFinite)||!Array.isArray(path)||path.length>24)return reject('invalid')
 const target=posture({...q,posture:a.posture})
 if(target<posture(q)&&!roomToRise(chart,land,q,target))return reject('ceiling')
 const {slow}=burden(p),rate=target?footPace({posture:target})*1.2:slow>=.5?4.8*(1-slow*.5)*1.2:10*(1-slow*.45)
 const credit=allowance(world,p,p.dodgeAt>world.w.time-.4?13:rate)
 let next={...q,posture:target}
 const ship=besidePier(chart,land,p,q,p.ships),dock=gangway(chart,land,ship)
 const now=world.standing?performance.now()*.001:world.w.time
 let arc=jumps.get(q),d=0
 for(let j=0;j<=path.length;j++){
  const entry=j===path.length?[x,z,a.depth??0,a.air??0]:path[j]
  if(!Array.isArray(entry)||entry.length>4||!entry.every(n=>n===null||Number.isFinite(n))||!Number.isFinite(entry[0])||!Number.isFinite(entry[1]))return reject('invalid')
  const X=entry[0],Z=entry[1],h=entry[2]??0,t=entry[3]??0
  if(t<0||t>.8)return reject('jump')
  if(t>0&&!target&&!next.swim){
   // Seconds since the feet left the ground, by the clock of whoever jumped.
   // Less than before is another jump. The height is worked out here, always
   // from the ground they stood on, so there is nothing to gain by it.
   if(!arc||t<arc.t||now-arc.start>3)arc={start:now-t,y:next.y,speed:launchSpeed(next),t:0}
   arc={...arc,t}
   next.lift=Math.max(0,arc.y+rise(arc.speed,t)-next.y)
  }else{next.lift=0;if(arc)arc={...arc,t:1}}
  d+=Math.hypot(X-next.x,Z-next.z)
  if(d>credit.limit+.12)return reject('speed')
  const toDepth=next.swim?Math.min(10,Math.max(0,h)):0
  if(toDepth-(q.depth||0)>credit.limit+.6)return reject('depth')
  const up=arc&&now-arc.start<1.6?.16:0
  const to=tread(dock,chart,land,next,X,Z,toDepth,locked,pace)||tread(dock,chart,land,next,X,Z,toDepth,locked,closer,up)||round(dock,chart,land,next,X,Z,toDepth,locked,up)
  if(!to)return reject('collision')
  next=to
  if(Math.hypot(next.x-X,next.z-Z)>.08)return reject('gangway')
 }
 if(arc&&arc.t>.38&&arc.t<.8&&!next.aboard&&!next.gang&&!next.swim&&
  landOnDeck(world,p,{...next,y:arc.y+rise(arc.speed,arc.t),yaw,pitch}))return
 footing(chart,land,next,a.y,arc&&now-arc.start<1.6)
 if(ship!==p.ship&&(next.aboard||next.gang)&&(locked||!takeShip(world,p,ship)))return reject('gangway')
 if(arc&&now-arc.start<3)jumps.set(q,arc);else jumps.delete(q)
 delete next.lift
 credit.spend(d)
 if(!next.gang&&!next.aboard){delete q.gang;delete q.aboard}
 if(next.aboard)welcomeAboard(world,p)
 if(next.swim){p.guard=p.aim=false;next.posture=0}
 Object.assign(q,next,{yaw,pitch:Math.max(-1.45,Math.min(1.45,pitch)),steps:q.steps+d})
 p.district=townAt(chart,x,z)?.port.id||''
}
