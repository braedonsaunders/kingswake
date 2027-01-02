// Meetings with the monsters of open water: when one happens, what it does to
// a ship and the people on her, and what they carry home. A monster never
// sinks a ship itself. It takes her strength, and a ship with none left goes
// down the way any other does. Only one is ever about, and with none about
// this costs a look at the depth once a second.
import {monsters,often,rest,firstWater,sighting,likely,nearTown,shoal,open,krakenHealth,armHealth,hullSize,toShip,toWorld} from '../shared/monsters.js'
import {armPath,armCount,windup,slam,lie,lift,radius,headCentre,reared,body,deckAt,alive,headRadius,dragTime,reachAft,headTurn} from '../shared/kraken.js'
import {specs,range,offset,wrap,fittings} from '../shared/navy.js'
import {shipLocal} from '../shared/cabins.js'
import {crewDeck} from '../shared/crewDeck.js'
import {arms as weapons,edgeFactor} from '../shared/weapons.js'
import {iceState} from '../shared/ice.js'
import {owns} from '../shared/kit.js'
import {helmsman} from './mates.js'
import {reward as award} from './goods.js'
import {giveTrophies} from './workshop.js'
import {loseHands} from './shipHands.js'
import {watchSize} from '../shared/shipLife.js'

const {min,max,hypot,round,random,abs,sin,cos,sign}=Math
const dt=.1,offBeam=23,reach=2.5,regrow=45,breathe=24,swim=3.6
export function initMonsters(world){delete world.w.monster}
// The Kraken is written out below. Any other kind of monster brings its own
// {clear,rise,tick,shot,action} here and is handed the frame they all share, so
// that the meeting, the warning, the breaking off and the carrying home are one.
const others={}
const record=p=>p.monsters??={sea:0,rest:0,seen:{},slain:{},told:{}}
const afloat=s=>s?.active&&s.hp>0&&!s.lost&&!s.wreck&&!s.lift
const ships=world=>[...new Set([...world.active.values()].map(p=>p.ship))].filter(afloat)
const shipOf=(world,id)=>ships(world).find(s=>s.id===id)
const people=(world,s)=>[...world.active.values()].filter(p=>p.ship===s)
const tell=(world,s,text,sound='')=>{for(const p of people(world,s))world.msg(text,sound,p.id)}
const harbour=s=>nearTown(s.x,s.z,700)
const shallow=(world,s)=>world.atlas.sounding(s.x,s.z)<shoal
// Where each ship was when last looked at.
const trail=new WeakMap()
// Where somebody aboard is standing, in her frame, or nothing if they are not aboard.
function standingOn(world,p,s=p.ship){
 const q=p.travel
 if(q){
  if(!q.aboard)return null
  const l=shipLocal(s,q)
  return {x:l.x,y:q.y,z:l.z,yaw:q.yaw-s.yaw}
 }
 const d=world.helms.get(p.id)?.deck
 if(d&&d.ship===s.id)return {x:d.x,y:d.y,z:d.z,yaw:d.yaw}
 const post=crewDeck(s.hull).posts.find(o=>o.job==='wheel')
 return {...post.at,yaw:0}
}

// ---- The meeting ------------------------------------------------------------
// Sailing over their water is what counts. Nobody meets one in their first
// hours, twice running, in sight of a town or in the middle of other trouble.
function roll(world){
 const {w}=world
 for(const s of ships(world)){
  // A passage covers ground fast, so it is the ground that is counted. A ship
  // set down somewhere else has not sailed there.
  const was=trail.get(s),moved=was?min(400,range(was,s)):0
  trail.set(s,{x:s.x,z:s.z})
  const p=world.active.get(helmsman(world,s)??s.id)||world.active.get(s.id)
  if(!p||s.anchor||abs(s.speed)<1||s.board||s.pilotage||s.racing||s.winterCamp||s.tow||world.still.has(p.id))continue
  const q=likely(world.atlas,w.time,s.x,s.z)
  if(!q)continue
  const book=record(p)
  book.sea++
  if((s.total||0)<firstWater&&book.sea<5400)continue
  if(people(world,s).some(o=>record(o).rest>w.time)||Math.random()>=q.weight*moved/often)continue
  if(w.fleet.enemies.some(e=>e.hp>0&&!e.quiet&&range(e,s)<700)||!monsters[q.kind].winter&&iceState(world.atlas)?.level>.3)continue
  return begin(world,s,q.kind)
 }
}
function begin(world,s,kind,testing=false){
 const {w}=world
 if(w.monster||!afloat(s))return false
 w.monster={kind,phase:'signs',at:w.time,dur:testing?12:sighting-8+random()*16,ship:s.id,yaw0:s.yaw,x:s.x,z:s.z,side:1,testing,turned:0,hunters:{},arms:[],hp:1,max:1,n:1}
 for(const p of people(world,s))world.emit({type:'monster',op:'signs',kind,only:p.id})
 return true
}
// It goes back down. Nobody is asked to face it again for a while.
function leave(world,m,text){
 if(m.phase==='leave'||m.phase==='dying')return
 const s=shipOf(world,m.ship)
 if(s&&text)tell(world,s,text,'anchor')
 if(m.phase==='signs')return done(world,m,rest/3)
 delete m.drag
 Object.assign(m,{phase:'leave',at:world.w.time,dur:5})
 for(const a of m.arms)if(a.act==='hold'||a.act==='grab'){a.act='recoil';a.t0=world.w.time}
}
function done(world,m,wait=rest){
 for(const s of ships(world))if(s.id===m.ship||m.with?.includes(s.id))for(const p of people(world,s))record(p).rest=world.w.time+(m.testing?0:wait)
 delete world.w.monster
}
function signs(world,m,s){
 const now=world.w.time
 // It keeps station under the keel. A captain who puts the helm right over and
 // holds it there, or finds shoal water or a harbour, has got away.
 m.x=s.x;m.z=s.z
 m.turned=abs(wrap(s.yaw-m.yaw0))>2&&s.speed>2?m.turned+dt:0
 const own=others[m.kind]
 // Each has its own water, and getting out of it is getting away.
 if(!m.testing&&(m.turned>2.5||harbour(s)||(own?own.clear(world,m,s,frame):shallow(world,s))))return leave(world,m,'Whatever it was lets you go.')
 if(now-m.at<m.dur)return
 if(own)return own.rise(world,m,s,frame)
 const deep=side=>{const q=offset(s,side*offBeam,0);return world.atlas.sounding(q.x,q.z)}
 m.side=deep(1)>=deep(-1)?1:-1
 Object.assign(m,{phase:'rise',at:now,dur:5},offset(s,m.side*offBeam,-2))
 tell(world,s,monsters[m.kind].name+' · Coming up alongside.','toll')
 for(const p of world.active.values()){
  const at=p.travel||p.ship
  if(at&&range(at,m)<500)record(p).seen[m.kind]??=round(now)
 }
}
function engage(world,m,s){
 const now=world.w.time,full=krakenHealth(s)
 Object.assign(m,{phase:'fight',at:now,hp:full,max:full,next:now+1.5,grabAt:now+5,dragAt:now+14,up:0,upAt:0,peek:now+26,cuts:0,since:0,beat:0,with:[s.id],
  arms:Array.from({length:armCount},(_,id)=>{const hp=armHealth(s);return {id,hp,max:hp,ship:s.id,act:'idle',t0:now,lx:0,lz:0,side:m.side,thick:id%2?1:.86}})})
 tell(world,s,'Arms over the rail! Cut them away.','bell')
}

// ---- What it does to a ship -------------------------------------------------
const heft=s=>max(.75,min(1.3,1.3-hullSize(s)/900))
function maul(world,m,s,amount,at){
 const {w}=world,now=w.time,f=w.fleet
 if(!amount||!afloat(s))return
 const guard=(s.steady>now?.5:1)*(s.brace>7?.5:1)*(s.fit.frame==='krakenplate'?.75:1)
 const n=max(1,round(amount*heft(s)*guard))
 s.hp=max(0,s.hp-n);s.hitAt=now;s.passage=false
 s.flood=min(16,(s.flood||0)+n*.2)
 s.hitSide=at.x>=0?1:-1;s.hitZ=+at.z.toFixed(2)
 const q=toWorld(s,at.x,at.z)
 f.events.push({n:++f.seq,t:now,id:s.id,kind:'hit',x:q.x,z:q.z,damage:n,kindOf:'ram',beast:true})
 if(s.hp<=0){
  s.doom={by:m.kind,x:s.x,z:s.z,t:now}
  tell(world,s,'She is going under.','toll')
 }
}
// An arm that comes down across the deck takes whoever is under it off their feet.
function knock(world,s,a){
 const d=deckAt(s.hull,0,a.lz)
 for(const p of people(world,s)){
  const q=standingOn(world,p,s)
  if(!q||p.down||p.hp<=0||abs(q.z-a.lz)>1.7||a.side*q.x<-d.half*.9)continue
  p.hp=max(6,p.hp-14)
  world.emit({type:'monster',op:'struck',kind:'kraken',only:p.id,side:a.side})
 }
}
function harm(world,m,n,pid){
 if(m.phase!=='fight')return
 m.hp=max(0,m.hp-n)
 if(pid)m.hunters[pid]=1
 if(m.hp>0)return
 delete m.drag
 Object.assign(m,{phase:'dying',at:world.w.time,dur:7,up:world.w.time+9,upAt:world.w.time-2})
 for(const a of m.arms)if(a.act!=='cut'){a.act=a.act==='hold'||a.act==='grab'?'recoil':'idle';a.back=false;a.t0=world.w.time}
 for(const id of m.with){const s=shipOf(world,id);if(s)tell(world,s,monsters[m.kind].name+' goes down.','success')}
 spoils(world,m)
}
function hurtArm(world,m,a,n,pid){
 if(m.phase!=='fight'&&m.phase!=='rise'||!alive(a))return
 a.hp-=n;a.flash=world.w.time
 if(pid)m.hunters[pid]=1
 if(a.hp>0)return
 a.hp=0;a.act='cut';a.t0=world.w.time
 m.cuts++;m.since++
 const s=shipOf(world,a.ship)
 if(s)tell(world,s,'An arm comes away!','hit')
 harm(world,m,m.max*.025,pid)
}

function attack(world,m,s){
 const now=world.w.time,h=specs(s),local=body(m,s,now),side=sign(local.x)||m.side
 // The two nearest her are the first to reach over.
 const idle=[0,7,1,6,2,5,3,4].map(i=>m.arms[i]).filter(a=>a.act==='idle')
 const a=idle[random()<.7?0:min(idle.length-1,1+(random()*3|0))]
 if(!a)return
 const grips=m.arms.filter(o=>o.ship===s.id&&(o.act==='hold'||o.act==='grab')).length
 const grab=grips<min(3,s.steady>now?1:3)&&now>=m.grabAt&&range(s,m)<40
 if(!grab&&m.arms.filter(o=>o.act==='lash').length>1)return
 const half=h.L/2
 let lz=(random()*1.4-.65)*half
 // Half the time it goes for somebody.
 const them=people(world,s).map(p=>standingOn(world,p,s)).filter(Boolean)
 if(!grab&&them.length&&random()<.55)lz=them[random()*them.length|0].z
 lz=min(lz,reachAft(s.hull))
 Object.assign(a,{ship:s.id,act:grab?'grab':'lash',back:false,t0:now,side,lz:+lz.toFixed(2),lx:+(side*deckAt(s.hull,0,lz).half*.3).toFixed(2),hit:false})
 if(grab)m.grabAt=now+(grips?6.5:11)
 for(const p of people(world,s))world.emit({type:'monster',op:a.act,kind:m.kind,only:p.id,side,arm:a.id})
}

// An arm that has had hold a while takes one of the hands. Hurt that arm badly
// enough before it has them at the side, or lose them.
function haul(world,m,near){
 const now=world.w.time,d=m.drag
 if(!d){
  if(now<m.dragAt)return
  const a=m.arms.find(q=>q.act==='hold'&&now-q.t0>2),o=a&&near.find(q=>q.id===a.ship)
  if(!o||o.crew<3)return
  const seats=min(3,min(o.crew,watchSize(o))-1)
  m.drag={ship:o.id,arm:a.id,seat:1+(random()*seats|0),t0:now,hp:a.hp};m.dragAt=now+45
  return tell(world,o,'It has one of the hands! Cut that arm away!','bell')
 }
 const a=m.arms[d.arm],o=near.find(q=>q.id===d.ship)
 if(o&&a.act==='hold'&&a.hp>d.hp-a.max*.3){
  if(now-d.t0<dragTime)return
  if(loseHands(world,o,1)){
   tell(world,o,'A hand is over the side.','toll')
   m.gone={ship:o.id,seat:d.seat,until:now+30}
   const at=toWorld(o,a.side*specs(o).B/2,a.lz)
   for(const p of people(world,o))world.emit({type:'monster',op:'overboard',kind:m.kind,only:p.id,at:{x:at.x,y:0,z:at.z}})
  }
 }else if(o)tell(world,o,'Got them! Back on their feet.','success')
 delete m.drag
}

function fight(world,m,s){
 const now=world.w.time
 // Whoever sails close enough to help is in it, and it grows to match.
 const near=ships(world).filter(o=>o===s||range(o,m)<48)
 for(const o of near)if(!m.with.includes(o.id)){
  m.with.push(o.id)
  const more=krakenHealth(s,m.with.length)-m.max
  m.max+=more;m.hp+=more
 }
 let gripped=false
 for(const o of near){
  const grips=m.arms.filter(a=>a.act==='hold'&&a.ship===o.id)
  if(!grips.length){
   // Torn free, she has time to get way on before it can take hold again.
   if(o.seized)m.grabAt=max(m.grabAt,now+breathe)
   delete o.seized;continue
  }
  gripped=true
  // Held fast. She goes nowhere until the arms are off her.
  const held=o.seized??={x:o.x,z:o.z,yaw:o.yaw,since:now}
  o.x=held.x;o.z=held.z;o.yaw=held.yaw;o.speed=0;o.sway=0;o.gripped=now+.35
  if(!(o.steady>now))o.heel=(o.heel||0)*.8+grips[0].side*min(3,grips.length)*.024
  if(!(m.beat%10)){
   const under=grips.length>=3&&now-held.since>18
   maul(world,m,o,specs(o).hp*.0005*grips.length*(under?2:1),{x:grips[0].side*specs(o).B/2,z:grips[0].lz})
   if(under&&!(held.warned>now)){held.warned=now+9;tell(world,o,'It is dragging her under. Cut the arms!','toll')}
  }
  // The hands hack at whatever has hold of her, and are slower at it than you.
  if(o.crew>0)hurtArm(world,m,grips[0],min(o.crew,12)*.32*dt,0)
 }
 for(const a of m.arms){
  const age=now-a.t0,o=near.find(q=>q.id===a.ship)
  if(a.act==='lash'){
   if(!a.hit&&age>=windup.lash+slam*.8&&o){
    a.hit=true
    if(range(o,m)<45){maul(world,m,o,specs(o).hp*.008,{x:a.side*specs(o).B/2,z:a.lz});knock(world,o,a)}
   }
   if(age>windup.lash+slam+lie+lift){a.act='idle';a.t0=now}
  }else if(a.act==='grab'){
   if(age>=windup.grab){
    if(o&&range(o,m)<44){a.act='hold';a.t0=now;tell(world,o,'It has her by the rail.','bell')}
    else{a.act='idle';a.t0=now}
   }
  }else if(a.act==='recoil'&&age>1.2){a.act='idle';a.t0=now}
  // There is always another where that one came from, given time.
  else if(a.act==='cut'&&age>regrow){Object.assign(a,{act:'idle',t0:now,hp:a.max,back:true,ship:s.id})}
  if((a.act==='hold')&&(!o||range(o,m)>46)){a.act='recoil';a.t0=now}
  if(!o&&alive(a)&&a.act==='idle')a.ship=s.id
 }
 haul(world,m,near)
 const left=m.arms.filter(alive).length
 // With arms lost it lifts its head to see what is doing this.
 if(left<=2){if(!(m.up>now+2)){m.upAt=m.up>now?m.upAt:now;m.up=now+6}}
 else if(m.since>=3){m.since=0;m.upAt=now;m.up=now+17;for(const o of near)tell(world,o,'Its head is up. Broadside now!','bell')}
 else if(now>m.peek&&!(m.up>now)){m.peek=now+32;m.upAt=now;m.up=now+8}
 if(!gripped){
  // It swims after her, slower than anything under a fair sail.
  const want=offset(s,m.side*offBeam,-2),d=range(m,want),go=min(d,swim*dt)
  if(d>.1){m.x+=(want.x-m.x)/d*go;m.z+=(want.z-m.z)/d*go}
  if(range(s,m)>180||shallow(world,s)||harbour(s))return leave(world,m,'You are clear of it.')
 }
 if(now>=m.next&&left){
  const o=near[random()*near.length|0]
  if(range(o,m)<45)attack(world,m,o)
  m.next=now+(left>5?3.4:left>2?2.9:2.4)+random()*.8
 }
 if(now-m.at>900)leave(world,m,'It loses interest and goes down.')
}

export function tickMonsters(world){
 const {w}=world,m=w.monster
 if(!m){
  if(round(w.time*10)%10)return
  gossip(world)
  return roll(world)
 }
 const now=w.time
 m.beat=(m.beat||0)+1
 const s=shipOf(world,m.ship)
 if(m.phase==='leave'||m.phase==='dying'){if(now-m.at>=m.dur)done(world,m);return}
 if(!s){
  if(m.phase==='signs')return done(world,m,rest/3)
  // The ship it came for is gone. It keeps hold a moment and follows her down.
  m.lost??=now
  if(now-m.lost>9)leave(world,m,'')
  return
 }
 delete m.lost
 if(m.phase==='signs')return signs(world,m,s)
 if(others[m.kind])return others[m.kind].tick(world,m,s,frame)
 if(m.phase==='rise'){
  Object.assign(m,offset(s,m.side*offBeam,-2));s.speed*=.975
  if(now-m.at>=m.dur)engage(world,m,s)
  return
 }
 fight(world,m,s)
}

// ---- Steel and shot ---------------------------------------------------------
// A ball or a bolt on its way. True when the beast has stopped it.
export function monsterShot(world,b){
 const m=world.w.monster
 if(others[m?.kind])return others[m.kind].shot(world,m,b,frame)
 if(!m||m.phase!=='fight'&&m.phase!=='rise')return false
 const now=world.w.time,y=b.alt,pid=b.gunner||b.id,grape=b.kind==='grape'?2.2:b.kind==='chain'?2.6:1
 for(const id of m.with||[m.ship]){
  const s=shipOf(world,id)
  if(!s||range(s,b)>70)continue
  const q=toShip(s,b.x,b.z)
  for(const a of m.arms){
   if(a.ship!==id||!alive(a))continue
   const path=armPath(m,s,a,now)
   for(let i=path.length>>3;i<path.length;i++){
    const o=path[i],r=radius(i/(path.length-1),a)+.75
    if((o.x-q.x)**2+(o.y-y)**2+(o.z-q.z)**2<r*r){hurtArm(world,m,a,b.dmg*grape,pid);return true}
   }
  }
  const h=headCentre(m,s,now),r=headRadius+.4
  if(((q.x-h.x)/r)**2+((y-h.y)/(r+.5))**2+((q.z-h.z)/r)**2<1){
   const up=reared(m,now)
   harm(world,m,b.dmg*(b.kind==='grape'||b.kind==='chain'?.5:1)*(.35+1.25*up),pid)
   return true
  }
  // The mantle lies out behind the head, thick enough to stop a ball.
  const from=body(m,s,now),way=Math.atan2(-from.x,-from.z)+headTurn,ax=-sin(way),az=-cos(way),dx=q.x-from.x,dz=q.z-from.z
  if(((dx*ax+dz*az-12)/9)**2+((dx*az-dz*ax)/4.4)**2+((y-1.5)/3.4)**2<1){harm(world,m,b.dmg*(b.kind==='grape'||b.kind==='chain'?.15:.35),pid);return true}
 }
 return false
}
const ready=new WeakMap()
const blade=(p,tool)=>weapons[tool]&&!['crossbow','wand','staff'].includes(tool)?weapons[tool].damage:tool==='sword'?(p.gear.steel?46:29):tool==='axe'?24:6
// A stroke from the deck. The arm must be within reach and in front.
export function monsterAction(world,p,a){
 const m=world.w.monster,s=p.ship,now=world.w.time
 if(others[m?.kind])return others[m.kind].action?.(world,p,a,m,frame)
 if(a.op!=='cut'||!m||m.phase!=='fight'&&m.phase!=='rise'||!afloat(s)||p.down||p.hp<=0||!Number.isFinite(a.yaw))return
 const q=standingOn(world,p,s)
 if(!q||ready.get(p)>now)return
 const tool=typeof a.tool==='string'&&owns(p,a.tool)?a.tool:'hands'
 ready.set(p,now+(weapons[tool]?.delay??.6)*.85)
 const fx=sin(a.yaw),fz=-cos(a.yaw)
 let best=null,near=reach+(weapons[tool]?.reach??2.4)-2.4
 for(const arm of m.arms){
  if(arm.ship!==s.id||!alive(arm))continue
  const path=armPath(m,s,arm,now)
  for(let i=path.length>>3;i<path.length;i++){
   const o=path[i],dx=o.x-q.x,dz=o.z-q.z,d=hypot(dx,dz),gap=d-radius(i/(path.length-1),arm)
   if(gap<near&&o.y-q.y>-1&&o.y-q.y<3.4&&(gap<.7||(dx*fx+dz*fz)/d>.4)){best={arm,o};near=gap}
  }
 }
 if(!best)return
 hurtArm(world,m,best.arm,blade(p,tool)*edgeFactor(p,tool),p.id)
 const at=toWorld(s,best.o.x,best.o.z)
 world.emit({type:'monster',op:'bite',kind:m.kind,at:{x:at.x,y:best.o.y,z:at.z},by:p.id})
}

const frame={record,afloat,ships,shipOf,people,tell,harbour,shallow,standingOn,maul,heft,leave,done,spoils,blade,ready}

// ---- What is carried home ---------------------------------------------------
function spoils(world,m){
 const kind=monsters[m.kind],ids=new Set(Object.keys(m.hunters).map(Number)),crews=m.with.map(id=>shipOf(world,id)).filter(Boolean)
 for(const s of crews)for(const p of people(world,s))ids.add(p.id)
 for(const id of ids){
  const p=world.active.get(id)
  if(!p)continue
  const book=record(p)
  book.seen[m.kind]??=round(world.w.time);book.slain[m.kind]=(book.slain[m.kind]||0)+1
  if(kind.gift&&!p.gifts?.[kind.gift]){
   ;(p.gifts??={})[kind.gift]={at:world.w.time}
   p.blood??=kind.gift
   giveTrophies(p)
   world.emit({type:'monster',op:'gift',kind:m.kind,only:p.id,gift:kind.gift})
  }
 }
 // The cargo and the plating go to the captains: one owner for each thing.
 for(const s of crews){
  const p=world.active.get(s.id)
  if(!p)continue
  const goods=Object.fromEntries(Object.entries(kind.goods).map(([k,n])=>[k,max(1,round(n/crews.length))]))
  award(world,p,goods)
  const own=p.own||p.ship
  for(const [slot,part] of kind.parts||[kind.part])if(own.owned&&!own.owned.includes(part)){own.owned.push(part);world.msg(fittings[slot][part].name+' is yours. Fit it at any shipyard.','build',p.id)}
 }
}
// Said once on the quay to whoever has not yet seen it.
function gossip(world){
 for(const p of world.active.values()){
  const port=p.travel&&!p.travel.deck&&!p.travel.aboard&&p.district
  if(!port)continue
  for(const [kind,q] of Object.entries(monsters)){
   if(q.heard!==port)continue
   const book=record(p)
   if(book.told[kind]||book.seen[kind])continue
   book.told[kind]=1
   const [who,line]=q.rumour
   world.msg(who+': '+line,'',p.id)
  }
 }
}
// A tester calls one up under their own ship.
export function summon(world,p,kind){
 const s=p.ship,m=world.w.monster
 if(kind==='away'){
  if(!m)return 'Nothing is about.'
  delete world.w.monster
  return 'It has gone.'
 }
 if(p.mate||!afloat(s)||p.travel&&!p.travel.aboard)return 'Take your ship out first.'
 if(m)return 'One is already about.'
 if(world.atlas.sounding(s.x,s.z)<open)return 'Find deeper water first.'
 return begin(world,s,kind,true)?monsters[kind].name+' · Watch the water':'Not here.'
}
