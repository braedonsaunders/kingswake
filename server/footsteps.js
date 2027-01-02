import {onFoot,bendLow} from '../shared/life.js'
import {carryId} from '../shared/longCarry.js'
import {ringLevel} from '../shared/greatBeasts.js'
import {summitWind,windDrift} from '../shared/grove.js'
import {BEDROCK} from '../shared/digging.js'
import {hollow} from '../shared/caves/ground.js'
import {shopAt,openShop} from '../shared/shops.js'
import {willingPace} from '../shared/stitches.js'
import {walkingFactor} from '../shared/medicine.js'
import {landOnDeck} from './decks.js'
import {launchSpeed,rise,aloft} from '../shared/leap.js'
import {footPace,posture} from '../shared/posture.js'
import {takeShip} from './flotilla.js'
import {gangway,dockStep,besidePier} from '../shared/gangway.js'
import {townAt,walkable,nearbyGround} from '../shared/lakeside.js'
import {burden} from '../shared/goods.js'
import {rungOf,climb,dismount,progress,ridePace} from '../shared/ladders.js'
import {crossesGate} from '../shared/roads.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {carryOnMovingSite,syncMovingSiteRide} from '../shared/movingSites.js'

// Whoever walks knows where they are. Their own browser has the ground, the
// walls and the trees, and draws them on every frame without waiting for
// anybody, so what it says is so. The lake works out the floor, the water and
// the district from it, and tells everybody else. Nobody is ever put back for
// being late, for a message that got lost or for a tree the two saw differently.
//
// What is left is how far anybody could have run since they were last heard,
// with half as much again on top. It counts every second, however long the
// line or the lake itself stood still. Only a page that makes places up is
// further than that.
const clocks=new WeakMap(),standstill=60,slack=8
export function allowance(world,p,rate,boat=false){
 const now=world.w.time,real=world.standing?performance.now()*.001:now
 const before=clocks.get(p),pace=rate*1.5,had=boat?p.rowCredit:p.walkCredit
 const same=before&&before.q===p.travel&&before.boat===boat&&before.tick===p.walkAt
 const dt=same?Math.max(0,real-before.at):Math.max(0,now-(p.walkAt??now))
 const limit=Math.min(pace*standstill,dt*pace+(same?had??slack:Math.max(had??0,slack)))
 return {limit,spend(d){
  clocks.set(p,{q:p.travel,at:real,tick:now,boat})
  p.walkAt=now
  if(boat)p.rowCredit=limit-d
  else p.walkCredit=limit-d
 }}
}
// The page starts again from here. What it had already sent from somewhere else
// is thrown away at the door, see server/index.js.
export function correct(world,p,reason,boat){
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:p.atYard,correction:reason,boat})
}
// A rider sends only distance along the line the server built.
function rung(world,p,a){
 const q=p.travel,land=world.w.province,chart=world.atlas,l=rungOf(land,chart,q)
 if(!l){delete q.rung;return correct(world,p,'ladder')}
 if(![a.rung,a.yaw,a.pitch].every(Number.isFinite))return
 const credit=allowance(world,p,ridePace(l)||3.6),d=Math.abs(a.rung-progress(q));if(d>credit.limit+.3)return correct(world,p,'speed')
 credit.spend(d);p.guard=p.aim=false;climb(q,a.rung-progress(q),l)
 if(ridePace(l))l.b.at=progress(q)
 Object.assign(q,{yaw:a.yaw,pitch:Math.max(-1.45,Math.min(1.45,a.pitch)),steps:q.steps+d})
 if(a.off==='top'&&progress(q)>l.y1-.06||a.off==='foot'&&progress(q)<l.y0+.06)dismount(chart,land,q,l,a.off)
}
// Follow them step by step, with depth and height, the way they went: up a
// gangplank, over a lip, into the water. A curved stride around a post is not
// the chord between two messages, so a step that fails is looked at again,
// closer. Where the lake cannot follow at all, see `stand`.
const longest=aloft+.04,jumps=new WeakMap(),pace=.19,closer=.06
function tread(dock,chart,land,from,X,Z,toDepth,locked,stride,up=0,flight){
 const q={...from},u=q.x,v=q.z,depth=q.depth||0
 // The bell steps flood and drain under a stationary hunter. The first
 // dive packet cannot change depth until the server sees them afloat.
 if(!land.tracks[carryId]&&X===u&&Z===v&&toDepth===depth&&(q.tide||0)===ringLevel(X,Z,land.tide))return q
 const dx=X-u,dz=Z-v,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/stride))
 if(up)q.lift=(q.lift||0)+up
 for(let i=1;i<=steps;i++){
  q.depth=depth+(toDepth-depth)*i/steps
  const xx=i===steps?X:u+dx*i/steps,zz=i===steps?Z:v+dz*i/steps
  if(!dockStep(dock,q,xx,zz,locked,flight)&&!walkable(chart,q,xx,zz,land))return null
  if(q.fall)return q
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
// the other. The browser's floor counts wherever there is one.
function footing(chart,land,q,y){
 if(!Number.isFinite(y)||q.swim||q.gang||q.aboard||Math.abs(y-q.y)<.04)return
 const at={...q,y,lift:0}
 if(Math.abs(nearbyGround(chart,at,q.x,q.z,land)-y)<.04&&walkable(chart,at,q.x,q.z,land)&&!at.swim)Object.assign(q,{y:at.y,wade:at.wade})
 if(q.wade===undefined)delete q.wade
}
// Our feet could not follow theirs. They are there all the same. Only what is
// under them has to be worked out.
function stand(chart,land,q,X,Z,y,depth,on){
 const at={...q,x:X,z:Z,y:Number.isFinite(y)?Math.max(BEDROCK,Math.min(200,y)):q.y,depth,lift:0}
 delete at.gang;delete at.aboard
 if(on)return Object.assign(at,{gang:on==='gang',aboard:on==='aboard',swim:false,depth:0})
 walkable(chart,at,X,Z,land)
 return at
}
// A jump belongs to this crossing only. Tell the others how high above
// the floor to draw the boots, without moving the floor or saving the arc.
export function jumpHeight(world,q){
 const arc=jumps.get(q)
 if(!arc||arc.t>=longest||q.swim)return
 const now=world.standing?performance.now()*.001:world.w.time
 if(now-arc.start<longest)return Math.max(0,arc.y+rise(arc.speed,arc.t)-q.y)||undefined
}
export function walkTo(world,p,a,locked){
 const q=p.travel,{x,z,yaw,pitch}=a,chart=world.atlas
 if(![x,z,yaw,pitch].every(Number.isFinite))return
 if(q.bound>world.w.time){
  q.yaw=yaw;q.pitch=pitch
  if(Math.hypot(q.x-x,q.z-z)>.13)correct(world,p,'speed')
  return
 }
 if(q.rung){if(a.rung!==undefined)return rung(world,p,a);delete q.rung}
 else if(a.rung!==undefined)return correct(world,p,'ladder')
 // The animals have moved on since the browser stepped round them.
 const carry=world.w.province.tracks?.[carryId]
 const land=Object.create(world.w.province,{tracks:{value:carry?{[carryId]:carry}:{}},tide:{value:world.w.province.tracks?.['den:drowned/0']?.tide}})
 bridgeClock(world.w,land)
 carryOnMovingSite(q,world.w.time,world.w.province.sites?.state)
 const way=(Array.isArray(a.path)?a.path.slice(0,24):[]).filter(e=>Array.isArray(e)&&Number.isFinite(e[0])&&Number.isFinite(e[1]))
 way.push([x,z,a.depth,a.air])
 const target=posture({...q,posture:a.posture}),slow=willingPace(p,world.w.time,burden(p).slow)
 const rate=target?footPace({posture:target})*1.2:slow>=.5?4.8*(1-slow*.5)*1.2:10*(1-slow*.45)
 const gust=summitWind(world.w.province,chart,q,world.w.time)
 const drift=gust?windDrift(a.air||way.some(e=>e[3]),p.guard||bendLow(p,{posture:target})):0
 const credit=allowance(world,p,(p.dodgeAt>world.w.time-.4?13:rate*walkingFactor(p,world.w.time)*onFoot(p,q))+drift)
 let d=0,from=q;for(const e of way){d+=Math.hypot(e[0]-(from.x??from[0]),e[1]-(from.z??from[1]));from=e}
 if(d>credit.limit+.12)return correct(world,p,'speed')
 // The permissive fallback for a missed step must not put a traveller
 // on the other side of the keeper's arm.
 if(crossesGate(q,{x,z,y:q.y},world.w))return correct(world,p,'bridge')
 let next={...q,posture:target}
 const ship=besidePier(chart,land,p,q,p.ships),dock=gangway(chart,land,ship),on=ship&&['gang','aboard'].includes(a.on)?a.on:''
 const now=world.standing?performance.now()*.001:world.w.time
 let arc=jumps.get(q)
 for(const [X,Z,h,air] of way){
  const t=Math.max(0,Math.min(longest,Number.isFinite(air)?air:0))
  if(t>0&&!target&&!next.swim){
   // Seconds since the feet left the ground, by the clock of whoever jumped.
   // Less than before is another jump. The height is worked out here, always
   // from the ground they stood on, so there is nothing to gain by it.
   if(!arc||t<arc.t||now-arc.start>3)arc={start:now-t,y:next.y,speed:launchSpeed(next),t:0}
   arc={...arc,t}
   next.lift=Math.max(0,arc.y+rise(arc.speed,t)-next.y)
  }else{next.lift=0;if(arc)arc={...arc,t:1}}
  const depth=next.swim&&Number.isFinite(h)?Math.min(10,Math.max(0,h)):0
  const up=arc&&now-arc.start<1.6?.16:0
  const flight=next.aboard&&t&&Array.isArray(a.offRail)?[a.offRail[0],a.offRail[1],t]:null
  const to=tread(dock,chart,land,next,X,Z,depth,locked,pace,0,flight)||tread(dock,chart,land,next,X,Z,depth,locked,closer,up)||round(dock,chart,land,next,X,Z,depth,locked,up)
  if(to?.fall){
   credit.spend(d)
   p.travel={...to,yaw,pitch,steps:q.steps+d}
   p.travel.fall.heard=world.w.time
   p.walkAt=world.w.time;p.district='';p.atYard=false
   return
  }
  if(to&&Math.hypot(to.x-X,to.z-Z)<=.08){next=to;continue}
  if(next.cave||hollow(X,next.y,Z))return correct(world,p,'rock')
  const town=townAt(chart,x,z),shop=shopAt(town,{x,z,y:q.y})
  if(shop&&!openShop(world.w,shop.s)&&shopAt(town,q)?.l!==shop.l)return correct(world,p,'door')
  next=stand(chart,land,next,x,z,a.y,depth,on)
  break
 }
 if(a.offRail)return correct(world,p,'rail')
 // On the ship or beside her: they are standing on it, we are only reckoning.
 if(typeof a.on==='string'&&(next.aboard?'aboard':next.gang?'gang':'')!==on)next=stand(chart,land,next,x,z,a.y,next.depth,on)
 if(arc&&arc.t>aloft/2&&arc.t<longest&&!next.aboard&&!next.gang&&!next.swim&&
  landOnDeck(world,p,{...next,y:arc.y+rise(arc.speed,arc.t),yaw,pitch}))return
 if(!next.cave&&!hollow(x,a.y,z))footing(chart,land,next,a.y)
 // Whose ship she is, is for the lake to say.
 if(ship!==p.ship&&(next.aboard||next.gang)&&(locked||!takeShip(world,p,ship)))return correct(world,p,'gangway')
 if(arc&&now-arc.start<3)jumps.set(q,arc);else jumps.delete(q)
 delete next.lift
 credit.spend(d)
 if(!next.gang&&!next.aboard){delete q.gang;delete q.aboard}
 if(next.swim){p.guard=p.aim=false;next.posture=0}
 if(next.tide===undefined)delete q.tide
 if(next.wade===undefined)delete q.wade
 Object.assign(q,next,{yaw,pitch:Math.max(-1.45,Math.min(1.45,pitch)),steps:q.steps+d})
 syncMovingSiteRide(q,world.w.time,world.w.province.sites?.state)
 p.district=townAt(chart,x,z)?.port.id||''
}
