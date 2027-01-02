import {peoples} from '../shared/peoples.js'
import {loseHands} from './shipHands.js'
import {warrantSight} from './warrants.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {crowns} from '../shared/purse.js'
import {musterPoint} from '../shared/clanWars.js'
import {struck} from './clanWars.js'
import {helmsman} from './mates.js'
import {forming,refuge} from '../shared/encounters.js'
import {challengeAt} from './encounters.js'
import {rovers,roverById,rigs} from '../shared/rovers.js'
import {hulls,vessel,range,nearest,specs,offset,wrap,bearing,clamp,boardable,grapple,supply,loft,windAt} from '../shared/navy.js'
import {bearingIce,iceState} from '../shared/ice.js'
import {pay,reward} from './goods.js'
import {canHunt} from './anchorages.js'
import {shipless} from '../shared/start.js'

const {abs,min}=Math
const near=(q,people,d)=>people.some(p=>range(q,p.travel||p.ship)<d)
const courseOf=r=>({x:r.x,z:r.z,yaw:bearing(r,r.stops[1]),speed:0,to:1})
const station=(q,i)=>i?offset(q,i===1?-72:72,58):q
// Old saves have a fraction of the ordinary ship left. Keep that
// fraction, including on ships which have sailed out of sight.
const ratings={needle:570,snip:550,match:625,press:1320,bellows:1320,ox:780,tongs:900,gate:780,assize:2430}
export function reinforce(e){
 if(!e.raidFit||!roverById.has(e.hunt))return
 const rating=!e.post&&ratings[e.hunt]
 if(!rating||rating===e.rating)return
 e.hp=e.hp>0?Math.max(1,Math.round(e.hp*rating/(e.rating||specs(e).hp))):0
 e.rating=rating
}
const wanted=p=>p?.justice?.level===6&&!p.travel&&p.ship?.active&&p.ship.hp>0
// A six-star warrant brings the court. A friend close by may
// accept the same challenge without taking the warrant as well.
function summoned(world,s){
 for(const p of world.active.values())if(wanted(p)&&(p.ship===s||range(p.ship,s)<680))return true
 return false
}
function livery(world,r){
 if(r.id==='tongs')return {colour:peoples.vesk.dye,trim:peoples.vesk.trim}
 return world.factions?.[r.faction]
}
function launch(world,r,state,i,at){
 const f=world.w.fleet,q=at||state.course,role=i?'pack':r.role,{hull,order,...fit}=rigs[role]
 const e=vessel(-++f.seq,at||station(q,i),i?hull:r.hull),company=livery(world,r)
 Object.assign(e.fit,fit,{crest:'star'})
 if(r.id==='gate')e.fit.battery='basilisk'
 if(!i&&r.id==='ox')e.relics={siege:'ox'}
 supply(e)
 Object.assign(e,{hunt:r.id,raidFit:role,post:i,faction:r.faction,colour:company?.colour,raidTrim:company?.trim,
  active:true,name:i?r.wing[i-1]||'Second Wind':r.name,company:1,order,quiet:true,yaw:q.yaw,speed:q.speed,
  anchor:!q.speed,sail:q.speed?2:0,canvas:q.speed?.67:0},state.saved[i])
 reinforce(e)
 if(seaPrizes[r.id]&&state.returning&&!state.saved[i])e.hp=Math.round(e.hp*.75)
 delete state.saved[i]
 f.enemies.push(e)
 return e
}
// A course outlives the models sailing it. Pick a different errand on the
// water each time, then bring the catch home. No time passes on an empty lake.
function underway(r,state,time,dt){
 const q=state.course
 if(q.wait>time)return
 const dest=r.stops[q.to],d=range(q,dest)
 if(d<36){
  if(!q.to){
   q.wait=time+45;q.speed=0;q.calls=0
  }else q.calls=(q.calls||0)+1
  if(r.circuit){q.to=(q.to+1)%r.stops.length;return}
  const n=r.stops.length-1,pick=1+Math.floor(time*17+r.bounty)%n
  q.to=q.calls>=3?0:pick===q.to?1+pick%n:pick
  return
 }
 const angle=wrap(bearing(q,dest)-q.yaw)
 q.yaw=wrap(q.yaw+clamp(angle,-.082*dt,.082*dt))
 q.speed=abs(angle)>.4?2:r.role==='cutter'?12:7
 Object.assign(q,offset(q,0,-q.speed*dt))
}
export function musterRovers(world,people,ice,last){
 const {w,atlas}=world,{fleet:f,time}=w
 for(const r of rovers){
  let a=f.hunts[r.id]??={lost:{},saved:{},course:courseOf(r)}
  const live=f.enemies.filter(e=>!e.warrant&&e.hunt===r.id),b=f.battle,posts=b?.roster.filter(o=>o.hunt===r.id)
  if(!posts?.length&&a.due<=time&&!live.length&&!near(r,people,1950))a=f.hunts[r.id]={lost:{},saved:{},course:courseOf(r),grudge:a.grudge,returning:true}
  for(const e of live)if(!e.lock&&(e.battle?!b?.visible:!near(e,people,2280))){
   if(e.battle&&posts){
    const o=posts.find(r=>r.post===e.post)
    o.seen=b.age
    if(e.battle.saved)o.saved={x:e.x,z:e.z,yaw:e.yaw}
   }
   a.saved[e.post]={id:e.id,hp:e.hp,rating:e.rating,second:e.second,crew:e.crew,rig:e.rig,mag:e.mag,missing:e.missing||0,haul:e.haul,refit:time+60+range(e,r)/9}
   f.enemies.splice(f.enemies.indexOf(e),1)
  }
  if(w.factions?.[r.faction]?.gone)continue
  if(posts?.length){
   if(b.visible&&!b.ice)for(const o of posts){
    if(o.lost||live.some(e=>e.post===o.post))continue
    const at=musterPoint(b,o,time-b.start)
    const e=launch(world,r,a,o.post,at)
    // A late arrival sees the damage since the last sighting, not
    // another opening broadside. A boat already towed out stays out.
    e.battle={side:o.side,slot:o.slot, ...o.saved&&{saved:true}}
    if(o.saved){Object.assign(e,o.saved);continue}
    const elapsed=Math.max(0,b.age-Math.max(60,o.seen||0))
    e.hp=Math.max(1,e.hp-Math.floor(elapsed/13)*(o.slot?22:12))
    const cut=o.side?o.slot===1:!o.slot
    if(cut&&b.age>=140&&b.roster.some(r=>r.side!==o.side&&r.slot===(o.side?1:2)&&!r.lost))e.rig=Math.min(e.rig,10)
    if(b.age>6)e.battle.warned=true
    if(b.age>60)e.battle.next=time+o.slot*1.6
   }
   continue
  }
  const q=a.course
  if((ice||bearingIce(atlas,q.x,q.z))&&r.id!=='ox')continue
  if(!live.length)underway(r,a,time,last==null?0:clamp(time-last,0,2))
  if(!live.length&&r.rank===4&&!people.some(p=>wanted(p)&&range(q,p.ship)<2100))continue
  if(!forming(q,people,2100,last==null?0:1700)||refuge(world,q,true))continue
  const wings=r.wing.length||Number(!!a.grudge)
  for(let i=0;i<=wings;i++){
   if(a.saved[i]?.refit<=time)delete a.saved[i]
   if(a.lost[i]||live.some(e=>e.post===i)||near(station(q,i),people,110))continue
   launch(world,r,a,i)
  }
 }
}
export function cruise(world,e,r){
 const {w,atlas}=world,a=w.fleet.hunts[r.id],q=a.course
 if(e.hunt==='ox'&&!e.post)e.winterRun=!!iceState(atlas)?.level
 if(!specs(e).breaker&&(bearingIce(atlas,e.x,e.z)||bearingIce(atlas,q.x,q.z))){
  e.iced=true;e.speed=e.turn=e.sway=e.sail=e.aimAt=0;e.anchor=true;return
 }
 if(e.iced){delete e.iced;e.free=true}
 const company=livery(world,r)
 if(company){e.colour=company.colour;e.raidTrim=company.trim}
 if(a.at!==w.time){underway(r,a,w.time,.1);a.at=w.time}
 if(e.free||boardable(e)||e.lock)return
 const at=station(q,e.post),d=range(at,e)
 if(d>25){e.free=true;return}
 sailStation(e,at,q)
}
export function sailStation(e,at,q){
 const x=at.x-e.x,z=at.z-e.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw)
 e.speed=10*(s*x-c*z);e.sway=10*(c*x+s*z);e.turn=10*wrap(q.yaw-e.yaw)
 Object.assign(e,{x:at.x,z:at.z,yaw:q.yaw,anchor:!q.speed,sail:q.speed?2:0,canvas:q.speed?.67:0,tactic:q.speed?'On passage':'Unloading'})
}
// Permission to attack belongs to one crew and one captain. A second ship
// crossing a line of fire does not inherit the first ship's warning.
const watches=new WeakMap()
export function exposed(world,id,s){
 const at=watches.get(s)?.get(id),t=world.w.time,p=world.active.get(s.id)
 return !!p&&!p.travel&&at&&(!at.invited||at.accepted)&&!at.sheltered(world,s)&&at.ready<=t&&at.until>=t&&canHunt(world,s)&&!s.board&&!s.pilotage&&!(world.factionStanding?.(p,at.faction)?.truce>t)
}
// Only a deliberate, aimed shot at the marked three-decker accepts the
// invitation. A passing frigate can fire at another ship in peace.
export function challenged(s){
 const at=watches.get(s)?.get('assize')
 return at&&(!at.invited||at.accepted)
}
export function callOut(world,s,id,target){
 const at=watches.get(s)?.get('assize'),now=world.w.time
 if(!at?.invited||at.accepted||at.offered+1>now||at.until<now||!summoned(world,s)||!target)return
 const e=world.w.fleet.enemies.find(o=>o.id===id&&o.hunt==='assize')
 if(!e||range(e,target)>60||range(e,s)>405||!canHunt(world,s)||at.sheltered(world,s))return
 at.accepted=true
 world.msg('Challenge accepted. Cut her sails or rake the stern.','bell',s.id)
}
// A new crew is of little interest to a hunter. The decision to fight
// belongs to each boat, even when friends are firing from alongside.
const quarrels=new WeakMap(),lookouts=new WeakMap()
export function smallFry(s){
 const h=hulls[s.hull]
 return s.hull==='swift'||(s.victories||0)<2&&(h.guns<=3||h.kind==='cargo')
}
function company(w,e){
 const f=w.w.fleet
 return (e.hunt?f.hunts?.[e.hunt]:e.haven?f.havens?.[e.haven]:null)||e
}
function grievance(e,key){
 if(e.haven)return 'cove.'+e.haven+'.'+key.round
 return 'fight.'+(e.hunt||'boat')+'.'+key.quarrel
}
export function provoke(w,e,s){
 if(e.warrant)return
 if(e.battle)return struck(w,e,w.active.get(helmsman(w,s)))
 if(e.hunt==='assize'&&!smallFry(s)&&!challenged(s))return
 if(s.outsailed)delete s.outsailed[e.hunt||e.name]
 // Returning fire does not invite the rest of the squadron. Firing
 // first at a different ship, taking a chest or calling a duel does.
 const leg=s.pursuit
 if(leg?.id===e.id&&leg.last+45>=w.w.time){
  leg.fighting=w.w.time
  return
 }
 const key=company(w,e)
 let ids=quarrels.get(key)
 if(!ids)quarrels.set(key,ids=new Set())
 if(ids.has(s.id))return
 ids.add(s.id)
 if(!e.watch)e.quiet=false
 // The public watch knows which ship began this fight. Only the
 // character's private book records who fired or took the chest.
 const p=w.active.get(s.id)
 if(p){
  if(!e.haven)key.quarrel??=e.id
  const tag=grievance(e,key),prefix=tag.slice(0,tag.lastIndexOf('.')+1),book=p.tales??=[]
  // Replace a relieved watch, but remember every independent boat
  // until she leaves the lake. A restart must not pardon the shooter.
  for(let i=book.length-1;i>=0;i--)if(book[i].startsWith(prefix)){
   if(book[i]===tag)return
   if(e.hunt||e.haven||!w.w.fleet.enemies.some(o=>prefix+o.id===book[i]))book.splice(i,1)
  }
  book.push(tag)
 }
}
export function invited(w,e,s){
 const key=company(w,e)
 if(quarrels.get(key)?.has(s.id))return true
 if((e.haven||key.quarrel)&&w.active.get(s.id)?.tales?.includes(grievance(e,key))){
  provoke(w,e,s)
  return true
 }
 return false
}
// One ship may follow through brief losses of sight. The clock lives
// on the player's boat so changing attacker or rejoining cannot reset it.
export function resting(w,e,s){
 const leg=s.pursuit,now=w.w.time
 if(!(leg?.next>now)||leg.id===e.id&&leg.last+45>=now)return false
 // The invitation is safe to hear even on a quiet crossing. The
 // Assize still needs an aimed shot before she can join the fight.
 if(e.hunt==='assize'&&summoned(w,s))return false
 return !invited(w,e,s)
}
export function spared(w,e,s){
 if(e.warrant)return e.quarry!==s.id||!e.chasing||e.withdraw||!w.active.has(e.warrant)
 if(s.outsailed?.[e.hunt||e.name]>w.w.time)return true
 return e.smuggler||smallFry(s)?!invited(w,e,s):resting(w,e,s)
}
// Take a look and sheer away. A sentry fires into empty water ahead
// of the bow. The warning ball can never hit another crew.
export function lookOver(w,e,s,step){
 const {time,fleet}=w.w,d=range(e,s)
 if(e.post||e.watch||e.iced||e.lock||e.merchant||boardable(e)||e.pie!==undefined&&!e.fat)return false
 let watch=lookouts.get(e)
 if(!watch)lookouts.set(e,watch={seen:new Set()})
 const close=e.haven?210:174
 if(d<close&&!watch.seen.has(s.id)){
  watch.seen.add(s.id)
  watch.until=time+10
  watch.yaw=wrap(bearing(s,e)+.54)
  e.aimAt=e.lowerAt=e.hookAt=0;e.quiet=true
  if(e.hunt)e.free=true
  if(e.haven){
   const q=offset(s,0,-specs(s).L*.5-19),r=range(e,q)
   fleet.shots.push({id:e.id,n:++fleet.seq,bank:'deck',kind:'round',warning:true,i:0,x:e.x,y:3,z:e.z,yaw:bearing(e,q),v:94,age:0,life:r/94+.06,arc:loft('round',r),dmg:0})
  }
  // The smuggler's invitation went out on first sight.
  if(!e.smuggler)w.msg(e.name+(e.haven?' · Leave the chest and sail on!':' · Nothing aboard worth the powder.'),'toll',s.id)
 }
 if(watch.until>time){
  steer(w,e,step,watch.yaw,2,'Turning away')
  return true
 }
 if(!e.hunt&&!e.haven&&e.pie===undefined){
  e.quiet=true
  const pass=watch.seen.has(s.id)
  steer(w,e,step,pass?bearing(s,e):bearing(e,s),pass?3:2,pass?'Sailing on':'Looking you over')
  return true
 }
 return false
}
// A warning is addressed to one ship. Her mates hear the same words,
// even when an escort was the first to see them.
export function hail(world,r,s,line){
 const {fleet:f,time}=world.w
 f.events.push({n:++f.seq,t:time,id:s.id,x:s.x,z:s.z,kind:'hail',captain:r.id,line})
}
function challenge(world,r,s,sheltered){
 const p=world.active.get(s.id),now=world.w.time
 // A full smoke screen buys time to sail clear. Firing through it
 // breaks concealment and lets a pursuer pick up the chase again.
 const trail=watches.get(s)?.get(r.id)
 if(trail&&s.shroud>0&&s.shroud<.3){trail.clear=now+18;trail.until=now}
 if(trail?.clear>now){
  if(Math.max(s.ready.left,s.ready.right,s.ready.deck)<=now)return false
  trail.clear=0
 }
 if(!p||p.travel||shipless(p)||!canHunt(world,s)||s.board||s.pilotage)return false
 if(sheltered(world,s))return false
 const joined=quarrels.get(world.w.fleet.hunts[r.id])?.has(s.id)
 if(!joined&&r.rank!==4){
  if(r.rank>1&&s.victories<4&&specs(s).guns<4)return false
  if(r.rank>=3&&s.victories<8&&specs(s).guns<6)return false
 }
 const invited=r.rank===4&&summoned(world,s)
 if(r.rank===4&&!joined&&!invited)return false
 const standing=world.factionStanding?.(p,r.faction),grudge=world.w.fleet.hunts[r.id].grudge===p.id
 if(world.w.factions?.[r.faction]?.gone||standing?.gone||standing?.ally||standing?.truce>now||!grudge&&standing?.mood>=25){
  watches.get(s)?.delete(r.id)
  return false
 }
 let book=watches.get(s)
 if(!book)watches.set(s,book=new Map())
 let at=book.get(r.id)
 if(!at||at.until<now||invited!==at.invited&&!at.accepted){
  const again=grudge||at||p.seaFlags?.[r.id]!=null
  book.set(r.id,at={sheltered,invited,faction:r.faction,offered:now,hostile:standing?.mood<=-25,ready:joined?now:now+9,until:now+12})
  if(!world.w.fleet.hunts[r.id].lost[0])hail(world,r,s,again?'again':'hail')
  if(invited)world.msg(s.hp<=s.rating*.2?'The Sovereign’s Debt will only fight if you fire.':'The Sovereign’s Debt. Aim and fire to fight. Sail past to decline.','toll',s.id)
  else{
   s.passage=false
   for(const o of world.active.values())if(o.ship===s&&!o.travel)world.msg(r.name+(grudge?' remembers you. ':at.hostile?' is hunting you. ':' · ')+r.story,'toll',o.id)
  }
 }
 at.until=now+12
 return (!at.invited||at.accepted)&&at.ready<=now
}
function steer(world,e,step,yaw,sail,tactic){
 const rel=wrap(yaw-e.yaw),ahead=offset(e,0,-60)
 e.sail=abs(rel)>1.4?1:sail;e.oars=e.warrant&&hulls[e.hull].oared?1:0;e.anchor=false;e.tactic=tactic
 const turn=world.atlas.height(ahead.x,ahead.z)>-3?1:clamp(rel*2.5-e.turn*.7,-1,1)
 step(world,e,specs(e),turn)
}
// Neither smoke nor changing targets in a convoy resets the clock.
const pursuits=new WeakMap()
export function landed(e,s,time){
 const leg=pursuits.get(e)
 if(leg?.target===s.id)leg.hit=time
}
export function turnAway(world,e,s,step){
 pursuits.delete(e)
 e.quiet=true;e.burst=false
 e.chasing=e.aimAt=e.hookAt=e.lowerAt=e.rush=0
 if(e.hunt)e.free=true
 // Get the bow clear before trying to turn across another hull.
 if(range(e,s)<(hulls[e.hull].L+hulls[s.hull].L)*.5+6&&Math.cos(bearing(e,s)-e.yaw)>.3){
  e.tactic='Backing clear';e.anchor=false;e.sail=0;e.oars=-1
  return step(world,e,specs(e),0)
 }
 steer(world,e,step,bearing(s,e),3,'Breaking off')
}
export function giveUp(world,e,s,d,step){
 const now=world.w.time
 let leg=pursuits.get(e)
 if(!leg||now-leg.last>45){
  leg={start:now,hit:now,closed:now,best:d}
  pursuits.set(e,leg)
 }
 leg.last=now;leg.target=s.id
 if(d<leg.best-20){leg.best=d;leg.closed=now}
 const willing=invited(world,e,s)
 if(!willing){
  // At most three two-minute pursuits in a rolling hour. Leave at
  // least twelve minutes after even a long exchange of fire.
  if(s.pursuit?.id!==e.id||s.pursuit.next<=now)s.pursuit={id:e.id,start:now}
  const q=s.pursuit
  q.last=now
  q.next=Math.max(q.start+1200,now+720)
  leg.start=min(leg.start,q.start)
 }
 if(willing||s.pursuit?.fighting>now-30){
  const outrun=now-Math.max(leg.hit,leg.closed,e.hitAt||0)>=120
  if(!outrun&&now-min(leg.hit,leg.closed)<(e.hunt||e.company===5?300:240))return false
 }else if(now-leg.start<120)return false
 return breakOff(world,e,s,step)
}
// The second minute can end while the fleeing ship is hidden in smoke.
export function breakOff(world,e,s,step){
 const now=world.w.time
 // Record the captain on the boats, so leaving sight and mustering
 // fresh escorts cannot undo a successful escape.
 const key=e.hunt||e.name
 for(const p of world.active.values()){
  const q=p.ship
  if(!q?.active||q.hp<=0||q!==s&&(p.travel||range(q,s)>400))continue
  const book=q.outsailed??={}
  book[key]=book.next=now+720
  if(q.pursuit?.id===e.id)q.pursuit.id=0
  if(e.hunt)watches.get(q)?.delete(e.hunt)
  world.msg(e.name+' · Bring her round. Even our wake’s out of breath!','toll',p.id)
 }
 turnAway(world,e,s,step)
 return true
}
function cutter(world,e,s,step,d){
 const now=world.w.time
 // Lay the chain where the bow is headed. Both crews see the same
 // patch of water. Turning or slowing after the tell can dodge it.
 if(e.hunt==='snip'){
  e.chasing=s.id
  if(d>205||e.chainMark?.id!==s.id||s.shroud){e.aimAt=0;delete e.chainMark}
  if(!e.aimAt&&d<185&&!s.shroud&&e.ready.deck<=now){
   const lead=offset(s,0,-s.speed*(1.25+d/96))
   e.chainMark={id:s.id,x:lead.x,z:lead.z}
   e.aimAt=now+1.25;e.aimBank='deck';e.aimShot='Chain shot'
  }else if(e.aimAt&&now>=e.aimAt){
   const f=world.w.fleet,mark=e.chainMark,span=range(e,mark)
   f.shots.push({id:e.id,n:++f.seq,raid:e.hunt,bank:'deck',kind:'chain',i:0,x:e.x,y:3,z:e.z,yaw:bearing(e,mark),
    age:0,v:96,life:span/96+.06,arc:loft('chain',span),dmg:9})
   e.ready.deck=now+12;e.aimAt=0;delete e.chainMark
  }
 }
 if(d>38||e.hooksFor!==s.id)e.hookAt=0
 if(d<32&&!e.hookAt){
  e.hookAt=now+(e.second?1.8:4);e.hooksFor=s.id
  world.msg('Hooks out! Make smoke or pull away.','bell',s.id)
 }
 if(e.hookAt&&now>=e.hookAt){
  const p=world.active.get(s.id),gold=min(8,Math.floor(p.gold/5))
  if(gold&&pay(p,{gold}))e.haul={gold,id:p.id}
  e.hookAt=0;e.run=true
  world.msg(e.haul?'She took '+crowns(gold)+'! Bring her down to get them back.':'Nothing to steal. She’s off.','toll',p.id)
  return
 }
 steer(world,e,step,bearing(e,offset(s,0,19)),d<32?1:3,e.hookAt?'Throwing hooks':'Coming up astern')
}
// Once the tube flashes, the ball is committed to its landing place.
function pitch(world,e,s,d){
 const {fleet:f,time}=world.w,raft=e.raidFit==='fire',fuse=raft&&d<28,v=fuse?e.second?1.6:1:raft?39:84
 const at=fuse?e:offset(s,0,-s.speed*d/v),distance=fuse?3:range(e,at)
 e.ready.deck=time+(raft?e.second?8:9:e.second?6:12)
 f.shots.push({id:e.id,n:++f.seq,raid:e.hunt,bank:'deck',kind:'pot',i:0,x:e.x,y:3,z:e.z,yaw:bearing(e,at),
  age:0,v,life:distance/v+.06,arc:fuse?3:loft('pot',distance),dmg:fuse?105:raft?92:42,radius:fuse?33:raft?18:21})
 world.msg(fuse?'Fuse lit! Get 35 m clear.':raft?'Burning pitch! Turn away.':'Mortar away! Change course.','bell',s.id)
}
function closeAction(world,e,s,step,d){
 const now=world.w.time
 if(e.raidFit==='ram'){
  // After a strike the tug has to clear the other keel to have
  // another run. Turn hard across the wake instead of pinning her.
  if(d<28&&!(e.clearAt>now)&&(!(e.rush>now)||e.ramAt>now-2)){
   e.clearAt=now+8;e.rush=now
   e.line=wrap(e.yaw+(wrap(bearing(e,s)-e.yaw)>0?-1:1)*2.12)
  }
  if(e.clearAt>now+4){
   e.sail=0;e.oars=-1;e.tactic='Full astern'
   return step(world,e,specs(e),0)
  }
  if(e.clearAt>now)return steer(world,e,step,e.line,3,'Clearing the bow')
  if(e.rush>now)return steer(world,e,step,e.line,3,'Charging straight ahead')
  const line=bearing(e,offset(s,0,-s.speed*d/20))
  if(d<170&&abs(wrap(e.yaw-line))<.24&&!(e.rush+(e.second?3:7)>now)){
   e.rush=now+(e.second?5:8);e.line=line;e.burst=true
   world.msg('Ram committed! Turn now.','bell',s.id)
  }
  return steer(world,e,step,line,3,'Lining up the ram')
 }
 if(e.raidFit==='mortar'){
  if(d>=120&&d<=560&&e.ready.deck<=now)pitch(world,e,s,d)
  // Turn back to load after each stand at long range.
  const off=d<(e.second?139:162)
  return steer(world,e,step,off?bearing(s,e):bearing(e,s),d>460||off?3:1,d<120?'Too close to fire':'Keeping mortar range')
 }
 if(e.raidFit==='fire'){
  if(d<28){
   pitch(world,e,s,d);e.run=true
   return
  }
  if(d<172&&e.ready.deck<=now)pitch(world,e,s,d)
  return steer(world,e,step,bearing(e,s),3,'Bringing fire alongside')
 }
 if(d>116||e.hooksFor!==s.id||e.crew<16)e.hookAt=0
 if(d<102&&!e.hookAt&&e.crew>=16&&!(e.again>now)){
  e.hookAt=now+(e.second?2:4);e.hooksFor=s.id
  world.msg('Boarders! Pull away or load grape.','bell',s.id)
 }
 if(e.hookAt&&now>=e.hookAt){
  const f=world.w.fleet
  f.events.push({id:e.id,n:++f.seq,kind:'grapple',t:now,x:e.x,z:e.z,ex:s.x,ez:s.z})
  if(s.order!=='steel'){
   s.fouled=6
   // The boats at the rail leave a burning pot at the waterline.
   f.shots.push({id:e.id,n:++f.seq,raid:e.hunt,bank:'deck',kind:'pot',i:0,x:e.x,y:3,z:e.z,yaw:bearing(e,s),
    age:0,v:74,life:d/74+.06,arc:loft('pot',d),dmg:65,radius:16})
   s.ready.left=Math.max(now+5,s.ready.left);s.ready.right=Math.max(now+5,s.ready.right)
  }
  loseHands(world,s,s.order==='steel'?1:3,true)
  e.hookAt=0;e.again=now+13
  world.msg(s.order==='steel'?'Marines drove the boarders back!':'Hooks in the rigging! Fire at the rail!','bell',s.id)
 }
 steer(world,e,step,bearing(e,offset(s,0,-s.speed*min(6,d/18))),d<35?1:3,e.hookAt?'Boarding':e.crew<16?'Too few to board':'Closing to board')
}
const secondCall={
 cutter:'Hooks again! Keep your distance.',fire:'Short fuse! Turn away.',boarders:'Second watch on deck! Load grape.',
 pack:'Hot shot! Brace for the broadside.',ram:'Ram turning! Aim for the flank.',
 mortar:'Faster mortar fire! Change course.',dread:'Lower ports open! Rake the stern.'
}
// Put the damaged side out of reach, favour a beam wind and leave
// enough water to complete the turn. Never tack into a shoal to do it.
function breakAway(world,e,s){
 const side=wrap(bearing(e,s)-e.yaw)>0?1:-1,wind=windAt(world.w.time).yaw
 const out=bearing(s,e),room=e.raidFit==='dread'?235:96
 let best=-Infinity,yaw=out
 for(const a of [out+side*.86,out-side*.86,out,e.yaw+side*1.4,e.yaw-side*1.4]){
  const q=offset({...e,yaw:a},0,-room),depth=-world.atlas.height(q.x,q.z)
  const score=(depth<4?-10:0)+Math.cos(a-out)+.8*Math.abs(Math.sin(a-wind))+.6*side*Math.sin(a-out)
  if(score>best){best=score;yaw=a}
 }
 return yaw
}
function rally(world,e,s,step){
 const {time,fleet}=world.w,role=e.raidFit
 if(!e.post&&!e.second&&e.hp<=e.rating*.53){
  e.second=true;e.aimAt=e.lowerAt=e.hookAt=e.rush=0
  e.wear=breakAway(world,e,s)
  e.repair=role==='pack'?6:5;e.fire=0
  e.smokeUntil=time+e.repair+2;e.brace=9
  for(const o of world.active.values())if(!o.travel&&o.ship?.active&&range(e,o.ship)<650)
   world.msg(e.name+' repairs under smoke. '+secondCall[role],'bell',o.id)
  // Throw the pots clear of the rail facing the pursuer. A cloud
  // started on the centreline disappears inside a three-decker.
  const {B,L}=hulls[e.hull],side=wrap(bearing(e,s)-e.yaw)>0?1:-1
  for(const along of role==='dread'?[-.28,.28]:[.18]){
   const p=offset(e,side*(B*.5+3),along*L)
   fleet.events.push({n:++fleet.seq,t:time,id:e.id,kind:'smoke',...p})
  }
 }
 if(e.smokeUntil>time){
  e.burst=e.rig>55
  steer(world,e,step,e.wear,3,'Turning under smoke to repair')
  return true
 }
 return false
}
export function roverOrders(world,e,targets,step,sheltered){
 const r=roverById.get(e.hunt),a=world.w.fleet.hunts[e.hunt],now=world.w.time
 const mortar=e.raidFit==='mortar'
 e.burst=e.rush>now
 const s=!e.run&&e.hp>e.rating*.2&&nearest(e,targets.filter(o=>range(o,e)<(mortar?820:600)&&challenge(world,r,o,sheltered)&&challengeAt(world,o,'fleet:'+r.id,!!e.hitAt)))
 const hunt=s&&(e.free||s.id===a.grudge||watches.get(s).get(r.id).hostile)
 if(s&&range(e,s)<(mortar?570:hunt?510:360)){
  e.free=true;e.quiet=e.anchor=false
  const d=range(s,e)
  if(giveUp(world,e,s,d,step))return []
  if(!e.post){
   const watch=watches.get(s).get(r.id)
   if(!e.second&&e.hp<=e.rating*.53){
    hail(world,r,s,'hurt')
    watch.pause=now+7
   }else if(!watch.taunted&&now>watch.ready+3&&!(watch.pause>now)){
    hail(world,r,s,'taunt');watch.taunted=now
   }else if(watch.taunted&&!watch.answered&&now>watch.taunted+12&&!(watch.pause>now)&&(r.role!=='dread'||e.second)){
    hail(world,r,s,'taunt2');watch.answered=true
   }
  }
  if(rally(world,e,s,step))return []
  // One hard pull to close before the second broadside. Chain shot
  // stops it and a cutter cannot sprint away with the purse as well.
  if(!mortar&&e.raidFit!=='pack'&&e.raidFit!=='dread'){
   if(!(e.pull+30>now))e.pull=now+7
   if(e.pull>now&&e.rig>60)e.burst=true
  }
  if(e.raidFit==='cutter'){e.quarry=s.id;cutter(world,e,s,step,d);return []}
  if(e.raidFit!=='pack'&&e.raidFit!=='dread'){closeAction(world,e,s,step,d);return []}
  if(r.role==='dread'&&e.post){
   const lead=world.w.fleet.enemies.find(q=>q.hunt===e.hunt&&!q.post)
   if(lead&&!lead.second&&lead.hp>0){
    const to=offset(lead,e.post===1?-115:115,90)
    steer(world,e,step,bearing(e,to),range(e,to)>55?2:1,'Screening the flagship')
    return []
   }
  }
  if(e.post&&d>(r.id==='gate'?225:120)){
   const to=offset(s,e.post===1?-68:68,e.post===1?72:-60)
   steer(world,e,step,bearing(e,to),3,e.post===1?'Crossing astern':'Cutting across the bow')
   return []
  }
  return [s]
 }
 if(e.quarry&&targets.some(o=>o.id===e.quarry&&o.shroud>0)){
  e.run=true
 }
 e.aimAt=e.hookAt=e.lowerAt=e.rush=0;e.burst=false
 if(!e.free&&e.hp>e.rating*.52)return []
 e.free=true
 e.quiet=true
 const back=e.run||e.hp<=e.rating*.52,home=station(back?{...r,yaw:a.course.yaw}:a.course,e.post),d=range(e,home)
 if(back&&e.last>0)a.grudge=e.last
 if(back&&!e.post&&e.tactic!=='Running for home'&&e.tactic!=='Refitting'){
  const chased=targets.find(s=>s.id===(e.quarry||e.last)&&range(s,e)<620)
  if(chased)hail(world,r,chased,'away')
 }
 if(back&&d<42){
  e.anchor=true;e.speed=e.sway=e.turn=e.sail=e.canvas=0;e.tactic='Refitting'
  e.dock??=now+60
  if(e.dock<=now){
   supply(e);e.dock=null;e.run=false;e.quarry=0;e.second=false;e.oars=0;e.haul=null;e.missing=0;e.last=0
  }
 }else if(!back&&d<2&&abs(wrap(a.course.yaw-e.yaw))<.3)e.free=false
 else steer(world,e,step,bearing(e,home),back||d>70?3:1,back?'Running for home':'Rejoining the fleet')
 return []
}
export function returnPurse(world,e){
 const p=e.haul&&world.active.get(e.haul.id)
 if(p){reward(world,p,{gold:e.haul.gold});world.msg('Your purse came back.','coin',p.id)}
}

// The same helmsman that breaks off a rover chase takes the watch home.
// Only the approach differs. The navy still handles the broadside, brace,
// boarding fight and every movement of these ships.
export function warrantOrders(world,e,targets,step){
 const s=targets.find(q=>q.id===e.quarry),now=world.w.time
 const order=warrantSight(world,e,s)
 if(order!=='fight')delete e.hooks
 if(order==='leave'){
  e.withdraw=true;e.aimAt=0;e.quiet=true
  if(s)return turnAway(world,e,s,step)
  return steer(world,e,step,e.yaw,2,'Going home')
 }
 if(order==='search'||order==='hail'){
  e.aimAt=0;e.quiet=true
  return steer(world,e,step,order==='search'?e.yaw:bearing(e,s),order==='search'?1:2,order==='search'?'Searching':'Hailing')
 }
 const d=range(e,s)
 // A boarding party needs time alongside. A crew can still cut across
 // the bow or break sight while the hooks are in the air.
 const boat=hulls[s.hull],catching=e.warrant!==s.id||!boat.guns||boardable(s)||!hulls[e.hull].guns
 if(catching||e.stars>=3&&d<grapple&&e.wing===1&&s.hp<s.rating*.6){
  e.chasing=s.id;e.quiet=false;e.aimAt=0
  if(d<grapple){
   if(!e.hooks){
    e.hooks=now+2.8
    world.msg(e.name+' · Hooks out! Pull clear of '+grapple+' m.','bell',e.warrant)
   }else if(e.hooks<=now)e.take=true
  }else delete e.hooks
  const mark=offset(s,0,-Math.max(0,Math.min(d*.45,s.speed*2)))
  return steer(world,e,step,bearing(e,mark),3,e.hooks?'Hooks out':'Coming alongside')
 }
 delete e.hooks
 // The crossing patrol regroups on short sail if the quarry breaks
 // through its line. The heavy wings have a second pair already astern.
 if(e.stars===3&&d>155&&abs(wrap(bearing(s,e)-s.yaw))>2.2){
  e.chasing=s.id;e.quiet=false;e.aimAt=0
  return steer(world,e,step,bearing(e,s),1,'Reforming the line')
 }
 if(e.wing&&d>155&&e.stars>=3){
  const side=e.wing%2?-1:1
  const foot=offset(s,side*(e.wing>2?118:68),e.wing>2?80:-Math.min(130,48+Math.abs(s.speed)*4))
  e.chasing=s.id;e.quiet=false;e.aimAt=0
  return steer(world,e,step,bearing(e,foot),3,e.wing>2?'Closing astern':'Crossing the bow')
 }
 return s
}
