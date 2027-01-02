import {bowLike} from '../shared/weapons.js'
import {resident} from '../shared/regard.js'
import {dweller} from '../shared/peoples.js'
import {eventPeople} from '../shared/eventPeople.js'
import {prisonerAt,rogueAt} from '../shared/squarePeople.js'
import {indoorsAt} from '../shared/indoorPeople.js'
import {buildsOf} from '../shared/holds.js'
import {roadTargets} from './wayfarers.js'
import {visible} from './combat.js'
import {yardKeepers} from '../shared/yardKeepers.js'
import {minerAt} from '../shared/mineWorks.js'
import {shipsOf} from './flotilla.js'
import {deckTargets} from '../shared/deckPeople.js'
import {provoke} from './rovers.js'
import {packetPlan} from '../shared/packetPeople.js'
import {laneBoats} from '../shared/traffic.js'
import {approachWard} from '../shared/lotPeople.js'
import {castPeople} from '../shared/population.js'
import {gone,back} from '../shared/flight.js'
import {protectionAt} from './kitOut.js'
import {townAt,inDig} from '../shared/lakeside.js'
import {ours} from '../shared/clans.js'
import {siteBlocked} from '../shared/sites.js'
import {isGun} from '../shared/arms.js'
import {townPlaces} from '../shared/townRoom.js'
import {quayRoom} from '../shared/quayRoom.js'
import {ballImpact} from '../shared/ballImpact.js'
import {reaction} from './reactions.js'
import {passengers,struckAboard} from './passengers.js'
import {unwalled} from '../shared/galleyDeck.js'
import {family} from '../shared/farmFolk.js'
import {familyPose} from '../shared/farmRounds.js'
import {homeNear} from '../shared/farms.js'
import {seats} from '../shared/seats.js'
import {toWorld} from '../shared/galleyDeck.js'
import {trafficNear} from './marine.js'
import {company} from '../shared/greatFolk.js'
import {vendorsOf,profileOf,child,streetKey,townKey,workerKey,absent,reactionAt,streetClock} from '../shared/citizens.js'
import {whereIs,DAY} from '../shared/holds.js'
import {rounds,flightAt} from '../shared/rounds.js'
import {atPost} from '../shared/attend.js'
import {errandPose,streetPose} from '../shared/streetPose.js'
import {attend} from '../shared/attend.js'
import {streetPlan} from '../shared/streetLife.js'
import {leaveLoot,layDown} from './loot.js'
import {reportCrime} from './reputation.js'

const {sin,cos,abs,hypot,max,min,atan2}=Math
const cache=new WeakMap()
function census(d){
 d=d.surveyPlan||d
 if(cache.has(d))return cache.get(d)
 const day=rounds(d),shops=vendorsOf(d),profiles=[]
 for(let i=0;i<d.npc.length+d.paths.length+shops.length;i++){
  const k=i-d.npc.length,v=shops[k-d.paths.length]
  const kind=d.paths[k]?.kind||(v?.host?'smith':v?.guest||v?.angler?'settler':'merchant')
  const npc=d.npc[i],[x,z]=d.paths[k]?.points[0]||[0,0]
  const people=npc?resident(d.port.id,npc.role):dweller(d.port,v||{x,z},(Math.imul((i+109)^d.seed,2654435761)>>>0)/4294967296)
  profiles.push({...profileOf(d,npc,kind,i,v),people,index:i,key:townKey(d.port.id,i),saved:!!(d.npc[i]||v&&!v.guest&&!v.angler||v?.rival)})
 }
 const c={profiles,day,shops,work:streetPlan(d)}
 cache.set(d,c);return c
}
// Amortise pathfinding while the player approaches. Complete on demand for
// somebody who starts a fight on the very tick they arrive.
export function survey(d,finish=false){
 const c=census(d)
 if(!c.plan){
  const end=performance.now()+1.5
  do{const step=c.work.next();if(step.done){c.plan=step.value;c.work=null;break}}while(finish||performance.now()<end)
 }
 return c
}
export function streetPeople(d,w,players=[],crowd=false){
 const {profiles,day,shops,plan}=survey(d,true),now=w.time,out=[]
 attend(d,now,'',w.province.justice)
 const room=quayRoom(d,w,shops,players)
 const prisoner=prisonerAt(d,w,players)
 if(prisoner)out.push(prisoner)
 for(const r of w.province.rogues||[]){
  const at=rogueAt(r)
  if(at&&at.key!==prisoner?.key&&hypot(r.x-d.port.landX,r.z-d.port.landZ)<470)out.push(at)
 }
 for(const [i,n] of d.npc.entries())out.push({...profiles[i],x:n.x,y:n.y,z:n.z,angle:-n.yaw})
 for(const {index,k,kind} of day.who){
  const key=profiles[index].key
  const p=errandPose(d,w,key,day,k,index,profiles[index].as,kind==='guard')
  if(!p||!room.place(p,!!p.walk)||kind==='guard')continue
  out.push({...profiles[index],...d.world(p.x,p.z),y:d.level(p.x,p.z),angle:p.a-d.yaw})
 }
 const inn=d.lots.find(p=>p.room)
 for(const [i,s] of shops.entries()){
  if(!atPost(s,now)||s.shop&&w.shops?.[s.shop]?.until>now)continue
  const bar=s.host&&inn.room.bar,table=s.guest&&inn.room.table
  const counter=bar?{...bar,x:inn.x+bar.x,z:inn.z+bar.z,d:.81}:table?{...table,x:inn.x+table.x,z:inn.z+table.z,d:2.13,a:0}:s.angler?null:s
  const shift=s.reach??(counter===s||s.host ? .51 : 0)
  out.push({...profiles[d.npc.length+d.paths.length+i],...d.world(s.x-shift*sin(s.a),s.z-shift*cos(s.a)),y:s.y-(s.guest?.36:0),angle:s.a-d.yaw,counter})
 }
 for(const [i,q] of plan.list.entries()){
  const key=streetKey(d.port.id,i)
  const at=streetPose(d,w,key,q,i)
  if(!at||absent(w,key)||!room.place(at,at.walking,at.clip==='sit')||!crowd&&child(q))continue
  const p=d.world(at.x,at.z),run=reactionAt(w,key)
  if(run){p.x+=run.x;p.z+=run.z}
  out.push({...p,key,y:d.level(at.x,at.z)+(at.rise||0),as:q.as,kid:child(q),drink:at.clip==='sup',angle:run?.a??at.a-d.yaw,walk:true})
 }
 const lot=d.lots.find(b=>b.great)
 if(lot)for(const [id,name,as,,x,z,lx,lz,,,more={}] of company[d.port.id]||[]){
  out.push({...d.world(lot.x+x,lot.z+z),y:lot.y+(more.y||0),key:'great-'+d.port.id+'.'+id,as,name,size:more.size,angle:atan2(x-lx,z-lz)-d.yaw,saved:true})
 }
 const moved={}
 for(const t of out)if(flightAt(w.province.justice?.flights?.[t.key],streetClock(w,t.key,now),moved)){
  Object.assign(t,d.world(moved.x,moved.z))
  t.y=d.level(moved.x,moved.z);t.angle=moved.a-d.yaw
  if(moved.clip==='run'||moved.clip==='walk')delete t.counter
 }
 return out.filter(t=>(crowd||!child(t))&&!absent(w,t.key))
}

// A balloon that has just gone up took its pilot with it.
function aloft(world,t){
 const age=t.key.endsWith('.pilot')&&world.w.time-world.flown?.get(t.key.slice(0,-6))
 return age>0&&age<gone+back
}
export function neighbours(world,q,crowd=false,reach=210){
 const w=world.w,v=w.province,out=[...eventPeople(world,q,reach),...yardKeepers(world,q,reach),...passengers(world,q,reach),...castPeople(world,q,reach).filter(t=>!aloft(world,t))]
 if(world.traffic?.size)out.push(...roadTargets(world,q,'company'))
 const home=homeNear(world.atlas.source,q.x,q.z)
 if(home&&hypot(home.x-q.x,home.z-q.z)<150){
  const f=family(home)
  for(const id of ['man','wife','elder','kid']){
   const at=familyPose(home,id,w,f,world.active.values()),key=home.id+'.'+id
   if(!at)continue
   const run=reactionAt(w,key),x=at.x+(run?.x||0),z=at.z+(run?.z||0)
   out.push({x,z,y:at.y??world.atlas.height(x,z),kid:id==='kid',armed:id==='man'||id==='elder',as:at.as,angle:run?.a??at.a,key,name:f[id],saved:true,walk:true})
  }
 }
 for(const s of trafficNear(world,q)){
  const type=seats[s.type]
  if(!type||hypot(q.x-s.x,q.z-s.z)>155)continue
  const stations=type[s.seed%type.length]||type[0]
  const aboard=s.own?stations.filter((_,i)=>s.leg==='home'?i===2:i===0||i===3):stations
  for(const [i,[as,x,y,z,a]] of aboard.entries()){
   const packet=s.type==='packet'&&i>=2&&laneBoats(world.atlas).find(o=>'t'+o.id===s.key)
   let passenger
   if(packet){
    const plan=packetPlan(world.atlas),m=stations.length-2
    if(plan.busy(packet,w.time,i-2,m))continue
    passenger=plan.sitter(packet,i-2,m,plan.past(packet,w.time))
   }
   const boat={id:s.key,x,z,y:Math.max(.04,y),yaw:s.yaw}
   out.push({...toWorld(s,x,z),y:boat.y,key:passenger?.key||s.key+'.'+i,as:passenger?.as||as,angle:a-s.yaw,boat,friend:!!s.own,saved:!!s.own})
  }
 }
 out.push(...deckTargets(world,shipsOf(world),q,reach))
 for(const h of v.holds||[]){
  if(hypot(h.x-q.x,h.z-q.z)>350)continue
  const d=v.hearths?.[h.id];if(!d)continue
  const places=townPlaces(h,d,w,world.atlas,world.active.values())
  const aid=['line','talk','war'].includes(d.call?.st)&&d.call.aid
  if(aid)out.push({key:'aid.'+h.id,x:aid.x,y:aid.y,z:aid.z,angle:aid.angle,as:'archer',role:'soldier',saved:true,friend:true,hold:h,hearth:d})
  let buildings
  for(const f of crowd&&d.kids?.length?[...d.folk,...d.kids]:d.folk){
   const key=workerKey(h.id,f.id)
   if(!crowd&&child(f)||absent(w,key)||f.a==='aboard'||f.a==='sleep'&&!f.in)continue
   const track=f.j&&v.mineRails?.find(t=>t.crew?.h===h.id&&t.crew.q===f.id)
   const miner=track&&minerAt(track,v.shafts?.find(l=>l.id===track.crew.lift),w.time)
   let room
   if(f.a==='sleep'&&!miner){
    buildings??=buildsOf(v,h,world.atlas)
    room=indoorsAt(f,buildings.find(b=>b.id===f.in),d.folk)
    if(!room)continue
   }
   const at=miner||room||places.get(f)||whereIs(f,w.time),run=reactionAt(w,key)
   const x=at.x+(run?.x||0),z=at.z+(run?.z||0)
   out.push({key,x,z,y:miner?.y??room?.y??world.atlas.height(x,z),angle:run?.a??at.a,name:f.n,kid:f.kid,as:f.k,role:f.militia?'soldier':f.k,worker:f,hold:h,hearth:d,friend:true,saved:true,walk:!room&&!miner})
  }
 }
 return out.filter(t=>(crowd||!child(t))&&!absent(w,t.key))
}

export function peopleNear(world,q,reach=155){
 const list=neighbours(world,q,true,reach),d=townAt(world.atlas,q.x,q.z)
 if(world.traffic?.size)list.push(...roadTargets(world,q))
 if(d)list.push(...streetPeople(d,world.w,[...world.active.values()],true))
 return list.filter(t=>hypot(t.x-q.x,t.z-q.z)<=reach)
}
const brave=new Set(['guard','soldier','gunsmith','captain','watchman','raider','cutthroat','brute','marine','defender'])
export function frighten(world,q,list,d,canSee,shot=false){
 const now=world.w.time
 for(const t of list){
  if(!t.key||absent(world.w,t.key)||!near(t,q,shot?45:14))continue
  if(t.foe||t.friend&&t.ship&&q.deck?.id===t.deck?.id)continue
  const c=world.w.province.casualties?.[t.key]
  if(c?.alarm>now+3.6&&(!shot||!c.raised))continue
  if(!shot&&!canSee(q,t))continue
  const along=(t.x-q.x)*sin(q.yaw)-(t.z-q.z)*cos(q.yaw)
  const aimed=along>0&&abs((t.x-q.x)*cos(q.yaw)+(t.z-q.z)*sin(q.yaw))<.65
  alarm(world,t,q,d,now,undefined,!shot,aimed)
  if(t.roadParty&&!shot){
   const rider=world.traffic.get(t.id)
   if(rider&&!rider.v.heldBy){
    rider.pause=rider.hands=now+4;rider.v.hands=true;rider.v.v=0
   }
  }
 }
}
export function noticeWeapon(world,p,list,d,canSee){
 if(!p.travel||p.soar||p.down||p.hp<=0||!(isGun(p.tool)||bowLike(p.tool)&&p.aim))return
 frighten(world,p.travel,list,d,canSee)
}
const near=(a,b,r)=>hypot(a.x-b.x,a.z-b.z)<r&&abs(a.y-b.y)<4
function alarm(world,t,q,d,now,off,raised=false,aimed=false){
 const v=world.w.province,book=v.casualties??={},c=book[t.key]??={}
 if(c.alarm>now&&(!c.raised||raised)){
  c.grief=false
  if(raised&&c.raised&&c.alarm<now+3.6)c.alarm=now+6
  return c
 }
 c.grief=false;c.raised=raised;c.brave=brave.has(t.role)||brave.has(t.as)||!!t.foe
 c.face=atan2(t.x-q.x,t.z-q.z)
 c.hit=now+(raised?aimed?0:.18:min(.13,hypot(t.x-q.x,t.z-q.z)/340));// A shot or a blow keeps them down a good while. A gun merely seen does not.
 c.alarm=now+(raised?6:28);c.dx=c.dz=0
 if(t.cast&&!t.mobile){c.ox=t.x;c.oz=t.z}
 if(t.walk&&!raised&&!c.brave){
  const a=off??atan2(t.x-q.x,t.z-q.z)
  for(const delta of [0,.88,-.88,1.6,-1.6]){
   let n=0
   for(let i=.4;i<7.6;i+=.4){
    const x=t.x+sin(a+delta)*i,z=t.z+cos(a+delta)*i
    if(d?d.blocked(x,z)||abs(d.ground(x,z)-t.y)>.45:world.atlas.blocked?.(x,z)||siteBlocked(x,t.y,z,v.sites)||abs(world.atlas.height(x,z)-t.y)>.42)break
    n=i
   }
   if(n>1){c.dx=n*sin(a+delta);c.dz=n*cos(a+delta);break}
  }
 }
 return c
}
export function witnesses(world,p,t,d,list,clear){
 const sees=o=>near(o,t,26)&&(d?clear(d,o,t):!world.marches||visible(world.marches,o,t))&&(!t.deck||o.deck?.id===t.deck.id&&unwalled(t.deck,o.deck))
 let seen=false
 for(const other of world.active.values())if(other!==p&&!ours(other.id,p)&&other.travel&&sees(other.travel))seen=true
 for(const o of list)if(o!==t&&(!t.key||o.key!==t.key)&&o.hp!==0&&(!o.key||!absent(world.w,o.key))&&sees(o)){
  if(o.key&&near(o,t,13))alarm(world,o,p.travel,d,world.w.time)
  seen=true
 }
 return seen
}
// A first mistake belongs to the caster, even if two apprentices hit the same person.
export function warnSpell(world,p,t){
 if(!p?.shipless||p.jobs?.done?.['still.boat']||p.spellWarned||t.foe||t.target)return false
 p.spellWarned=true
 world.msg((t.name||'A friend')+' · “Mind where you point that!” Your spell hurt a friend. Next time the watch will hear.','',p.id)
 return true
}
export function harm(world,p,t,n,d,list,clear,msg){
 const {w}=world,v=w.province,now=w.time,q=p.travel
 if(!q||!t.key||child(t)||absent(w,t.key)||!(n>0))return
 // A spare hull has its own number, even while its owner is on the lake.
 if(t.ship?.id>0&&t.key.startsWith('crew.')&&!world.active.has(t.shipOwner??t.ship.escort??t.ship.id))return
 const fling=msg?.at?.fling,c=alarm(world,t,q,d,now,fling&&atan2(fling.x-fling.side*fling.z,fling.z+fling.side*fling.x))
 const protection=protectionAt(world,t.key,msg?.kind,msg?.gun,t.ship)
 if(protection?.share){
  n=Math.max(1,Math.round(n*(1-protection.share)))
  if(msg)msg.n=n
 }
 const at=msg?.at||{x:t.x,y:t.y+1.25,z:t.z}
 t.wound=c.wound=reaction(t,q,at,n,msg?.kind||p.tool,now,!!msg?.gun)
 if(msg?.gun)Object.assign(c.wound,ballImpact(t,q,at,n,c.wound.part,msg.gun))
 const notify=(fatal=false)=>world.emit({type:'struck',wound:t.wound,impact:!msg,fatal,port:d?.port.id,index:t.index,key:t.key,by:p.id,tool:p.tool,at:{x:t.x,y:t.y,z:t.z},from:{x:q.x,z:q.z}})
 if(!msg?.spellWarning&&t.friend&&!t.foe&&!msg?.gun&&!(c.warnings?.[p.id]>now||c.warn===p.id&&c.until>now)){
  notify();c.until=now+20;(c.warnings??={})[p.id]=c.until
  world.msg('You hit a friend. Another hit will hurt them.','',p.id)
  return
 }
 if(c.back<=now){delete c.back;delete c.at;delete c.returned;delete c.heal}
 const hp=c.full=57
 const before=c.heal>now?min(hp,c.hp):hp
 const brawl=msg?.at?.brawl&&!t.foe
 c.hp=max(msg?.spellWarning||brawl?1:0,before-n);c.heal=now+40
 if(brawl&&c.hp===1){
  msg.n=before-1
  c.wound.hard=c.wound.grave=true
  if(!(c.knockedUntil>now))c.knockedAt=now
  c.knockedUntil=now+4
 }
 notify(!c.hp)
 if(msg?.spellWarning){msg.n=before-c.hp;return c}
 if(t.foe&&t.ship?.id<0){
  t.ship.hitAt=now;t.ship.last=p.id
  if(p.ship?.id>0)provoke(world,t.ship,p.ship)
  if(!c.hp&&t.ship.crew>0)t.ship.crew=max(0,t.ship.crew-1)
 }
 // What happens among your own people is no business of the watch.
 const accident=msg?.kind==='ram'||t.friend&&!!(t.ship||t.hold||t.boat)
 const seen=t.foe||accident?false:witnesses(world,p,t,d,list,clear)
 if(t.token)struckAboard(world,p,t,!c.hp)
 if(!c.hp){
  protection?.fallen()
  c.back=now+DAY;c.by=p.id;c.at=now;c.saved=!!(t.saved||t.mobile||t.name);delete c.returned
  if(t.mobile&&t.key.startsWith('road.')){
   const ride=world.traffic?.get(Number(t.key.split('.')[1]))?.v
   if(ride)t={...t,y:ride.y}
  }
  if(c.saved){
   // Keep their job and journal intact. Returning must not refill a purse.
   const body=layDown(world,{...t,id:t.key,civilian:!t.foe,kind:t.foe?'raider':undefined})
   if(!accident&&!seen&&!t.foe&&!t.key.startsWith('fan.'))c.missing=body.id
   if(t.name)world.msg(t.name+' died.','',p.id)
  }else{
   const bag=leaveLoot(world,{...t,id:t.key,civilian:!t.foe,kind:t.foe?'raider':undefined,name:t.name||(t.token?t.token==='captain'?'Captain':'Passenger':t.boat?'Boat crew':'Townsfolk')})
   if(!accident&&!seen&&!t.foe)c.missing=bag.id
  }
 }
 // Someone who lives to tell the watch is a witness. A lone victim
 // killed outright cannot report their own death.
 // An admirer would be the last to complain, and nobody misses them.
 if(!accident&&!t.foe&&!t.key.startsWith('fan.')&&!inDig(world.atlas,q,2.6)&&(seen||c.hp)){
  const killed=!c.hp
  reportCrime(world,p,t,killed?'killing':'assault',killed?32:8,killed||p.justice?.level>=2?3:2)
  if(killed&&d&&p.justice?.towns?.[d.port.id])p.justice.towns[d.port.id].murder=now+3*DAY
  if(d&&p.justice){p.justice.pursuit=true;p.justice.grace=min(p.justice.grace,now+2.4)}
 }
 return c
}
// Nobody strolls past a body. Whoever comes on one stops short and stares,
// once, and then gives it a wide berth for as long as they remember it.
function mourn(world,now){
 const {w}=world,v=w.province,near=b=>{for(const p of world.active.values())if(p.travel&&hypot(p.travel.x-b.x,p.travel.z-b.z)<120)return true}
 for(const body of v.bodies||[]){
  if(body.beast||body.deck||body.boat||now-body.at>600||!near(body))continue
  for(const t of peopleNear(world,body,7)){
   if(!t.key||t.key===body.actor||absent(w,t.key))continue
   const c=(v.casualties??={})[t.key]??={}
   if(c.alarm>now||c.hp===0||c.mourned>now)continue
   Object.assign(c,{mourned:now+600,grief:true,raised:false,brave:false,face:atan2(t.x-body.x,t.z-body.z),hit:now,alarm:now+16,dx:0,dz:0})
   if(t.cast&&!t.mobile){c.ox=t.x;c.oz=t.z}
  }
 }
}
export function tickCitizens(world,clear,findTown){
 for(const p of world.active.values())if(p.travel&&!p.soar&&!p.travel.swim)approachWard(world.atlas,p,p.travel)
 const {w}=world,v=w.province,book=v.casualties
 if(world.alone||Math.round(w.time*10)%10)return
 mourn(world,w.time)
 if(!book)return
 for(const [key,c] of Object.entries(book)){
  // Match the bandages on the bridge (four health a second). A second
  // hand must be alive to help, and fires and fresh hits come first.
  if(c.hp>0&&c.hp<c.full&&c.heal>w.time&&c.wound?.time<=w.time-5&&key.startsWith('crew.')){
   const id=Number(key.split('.')[1])
   const s=id>0&&[...world.active.values()].find(p=>p.ship?.id===id)?.ship
   if(s?.crew>1&&s.hp>0&&!s.fire&&!(s.hitAt>w.time-5)){
    c.hp=min(c.full,c.hp+4)
    c.alarm=0
    if(c.hp===c.full)delete c.wound
   }
  }
  if(c.missing){
   const b=v.bodies?.find(o=>o.id===c.missing),p=world.active.get(c.by)
   if(!b)delete c.missing
   else if(p){
    const d=findTown(world,b,15),list=d&&!d.precinct?streetPeople(d,w):neighbours(world,b)
    if(witnesses(world,p,{...b,key},d,list,clear)){
     reportCrime(world,p,b,'killing',32,3);delete c.missing
    }
   }
  }
  if(c.back&&!c.returned){
   const body=v.bodies?.find(b=>b.actor===key)
   if(w.time<c.back&&body){
    let seen=false
    for(const p of world.active.values()){
     const q=p.travel||p.ship
     if(q&&hypot(q.x-body.x,q.z-body.z)<110){seen=true;break}
    }
    if(seen)continue
   }
   if(body){
    v.bodies.splice(v.bodies.indexOf(body),1)
    const bag=v.loot?.find(o=>o.id===body.id)
    if(bag){delete bag.body;bag.until=w.time+DAY}
   }
   delete c.missing
   c.back=min(c.back,w.time)
   delete c.hp;delete c.heal;delete c.alarm;delete c.wound
   c.returned=true
   if(!c.saved)(v.successors??={})[key]=++w.serial
  }
  if(w.time>=max(c.back?c.back+(c.saved?DAY:0):0,c.alarm||0,c.heal||0,c.until||0,c.mourned||0))delete book[key]
 }
}
