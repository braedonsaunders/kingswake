import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
import {meetingAt} from '../shared/waterMeetings.js'
import {openLake} from './deep.js'
import {keelHit} from './navy.js'
import {overTheSide,prepareDeck} from './boarders.js'
import {dens} from '../shared/greatBeasts.js'
import {refuge} from '../shared/encounters.js'
import {awake,sentry,watches} from './watch.js'
import {fly} from './wingbeat.js'
import {deckhand} from './stations.js'
import {castOffDeck} from './decks.js'
import {pay,hold,pack} from './goods.js'
import {duel,outlawOps} from './combat.js'
import {distance} from '../shared/rules.js'
import {shelter} from '../shared/combat.js'
import {DAY} from '../shared/skies.js'
import {earn} from '../shared/regard.js'
import {inRoom,inEngine} from '../shared/cabins.js'
import {offset,specs} from '../shared/navy.js'
import {spotOn} from '../shared/skiffs.js'
import {bearingIce} from '../shared/ice.js'

const {abs,sin,cos,max}=Math
const safe=(w,p)=>p.skyPass>w.time||p.standing?.krell>=20
const water=(world,v)=>world.atlas.water(v.x,v.z)&&!shelter(world.w.province,v)&&!refuge(world,v,true)&&!bearingIce(world.atlas,v.x,v.z)
const inside=(s,v)=>distance(s,v)<s.settle.watch.patrol
const moving=(e,now)=>e.flight??={drop:true,since:now-2,stroke:0,spread:1,bank:0,speed:14,vy:0}
const change=(e,phase,now)=>{e.shadow.phase=phase;e.shadow.at=now}

// One encounter per company, even if two friends are in separate canoes.
// An open skiff always gets just one. The second bird keeps above the mast.
export function shadow(world,v){
 const {w}=world,land=w.province
 const site=watches.find(s=>inside(s,v))
 const lift=v.isShip&&v.p.ship.lift
 if(!site||v.members.some(p=>!awake(world,p)))return false
 if(lift?lift<70||v.p.ship.ballast||refuge(world,v,true):!water(world,v)||v.members.some(p=>safe(w,p)))return false
 if(land.enemies.some(e=>e.shadow&&(e.shadow.key===v.key||distance(e,v)<300)))return true
 const p=v.members.find(p=>!p.travel?.seat&&!deckhand(world,p))||v.p
 const count=!lift&&v.isShip&&v.members.length>1?2:1
 for(let i=0;i<count;i++){
  const at=offset(v,i?35:-35,-55)
  if(refuge(world,at,true)){if(!i)return false;break}
  const e=sentry(land,site,{...at,y:max((lift||0)+39,world.atlas.height(at.x,at.z)+22)},'sky:'+v.key)
  if(lift){e.wyvern=true;e.name='Ridge wyvern'}
  e.index=i;e.angle=Math.atan2(e.x-v.x,e.z-v.z)
  e.shadow={key:v.key,site:site.id,who:p.id,at:w.time,phase:'circle'}
  moving(e,w.time)
 }
 return true
}

function boat(world,p,m){
 if(!awake(world,p)||world.helms?.get(p.id)?.paused||p.race||p.travel?.cave||p.travel?.swim)return
 const id=p.travel?.row,s=p.ship
 if(id)return m.key==='R:'+id?world.w.province.skiffs?.[id]:null
 if(!p.travel&&s?.active&&!s.board&&!s.yard&&!s.pilotage&&!s.passage&&m.key==='S:'+s.id)return s
}

export function tribute(world,p,id){
 const {w}=world,e=w.province.enemies.find(e=>e.shadow?.who===p.id&&'sky.'+e.id===id)
 if(!e||e.wyvern||e.index||e.hp<=0||!['circle','warn'].includes(e.shadow.phase))return
 const v=boat(world,p,e.shadow),site=watches.find(s=>s.id===e.shadow.site)
 if(!v||!site||!inside(site,v)||!water(world,v)||distance(v,e)>120)return
 if(!pay(v===p.ship?[pack(p),hold(v)]:p,{fish:1}))return world.msg('You need a fish to hang out.','',p.id)
 earn(p,{krell:5})
 p.skyPass=w.time+3*DAY
 world.msg('The Krell take your fish. Three days of clear sky.','',p.id)
 delete e.shadow.stone
 change(e,'take',w.time)
}

function ground(e,v,now){
 change(e,'ground',now)
 delete e.flight
 e.stun=now+1.8;e.wind=0;e.next=now+2.5
 e.guard=false
 Object.assign(e,spotOn(v,1.05,0),{y:v.y||0})
}

function rake(world,e,p,v){
 const {w,marches}=world,now=w.time
 const say=text=>world.msg(text,'knock',p.id)
 if(e.wyvern){
  if(v.brace>7)return say('The claws glance off the stays.')
  v.rig=max(15,v.rig-12)
  return say('Claws cut the bridle. Repair the rig.')
 }
 if(p.travel?.row){
  const q=p.travel,from={x:q.x+sin(e.angle)*2,y:e.y+1,z:q.z+cos(e.angle)*2}
  const result=outlawOps.defend(marches,q,e,8,'cut',from)
  if(result==='parry'){
   ground(e,v,now)
   return say('Down in the bows! The Krell has lost the wind.')
  }
  if(result||p.down||p.hp<=0)return
 }else{
  if(v.brace>7)return say('The crew duck under the talons.')
  const d=deckhand(world,p),h=specs(v)
  if(d&&abs(d.x)>h.B*.32){
   castOffDeck(world,p,v,{...d,lift:d.lift||0},{vx:Math.sign(d.x)*4.8,vz:0,vy:2})
   return say('Over the rail! Swim for the ladder.')
  }
  if(v.sail>0&&v.rig>15){v.rig=max(15,v.rig-9);return say('Claws tear a strip from the sail.')}
 }
 // A sack is ordinary cargo. A weapon, a keepsake and the last meal stay.
 const from=p.travel?.row?p:hold(v)
 for(const k of ['grain','furs','food'])if(from.goods[k]>1&&pay(from,{[k]:1})){
  e.load=true;e.taken=k
  return say('A sack goes up in the claws.')
 }
}

function follow(world,e){
 const {w,atlas}=world,m=e.shadow,now=w.time,age=now-m.at
 const site=watches.find(s=>s.id===m.site),p=world.active.get(m.who)
 const v=boat(world,p,m)
 if(e.hp<=0||!site)return false
 if(m.phase==='leave'){
  if(age>14)return false
  fly(e,{...site,y:site.y+45},'glide',atlas,now)
  return true
 }
 const ship=v&&v===p.ship,d=ship&&deckhand(world,p)
 const covered=d&&(inRoom(v,d)||inEngine(v,d))||v&&w.province.fields?.some(f=>f.mist&&f.until>now&&distance(f,v)<f.mist)
 const hurt=e.hp<e.full&&m.phase!=='ground'
 const drivenOff=e.wyvern?!(v?.lift>=70)||v.ballast||refuge(world,v,true)||refuge(world,e,true):!v||v.lift||!water(world,v)||safe(w,p)&&m.phase!=='take'
 if(!v||covered||hurt||!inside(site,v)||drivenOff||distance(e,v)>145||age>35){
  e.calm=true;e.wind=e.target=0
  change(e,'leave',now);moving(e,now)
  return true
 }
 if(m.phase==='ground'){
  Object.assign(e,spotOn(v,1.05,0),{y:v.y||0})
  if(e.hp<e.full*.6||age>7){
   if(!e.surrendered)world.msg('“Enough. I am a poor swimmer.”','',p.id)
   e.surrendered=true;e.calm=true;e.act='surrender';e.wind=e.target=0
   if(age>10){change(e,'leave',now);moving(e,now)}
  }else if(e.stun<=now){
   duel(world.marches,e,p.travel,{gap:distance(e,p.travel),same:true,chase:()=>{},shift:()=>{}})
  }
  return true
 }
 const h=ship&&specs(v),high=ship?(v.lift||0)+h.H+30:18
 const aim={x:v.x,z:v.z,y:high+8*e.index,radius:17+9*e.index}
 if(e.index&&(!w.province.enemies.some(o=>o.group===e.group&&!o.index&&o.hp>0&&o.shadow?.phase!=='leave')||age>24))change(e,'leave',now)
 if(!e.index&&m.phase==='circle'&&age>9){
  change(e,'warn',now)
  if(e.wyvern){
   for(const q of world.active.values())if(q.ship===v)world.msg('A wyvern banks for a dive. Turn, brace or shoot the bow.','',q.id)
   return true
  }
  const fall=Math.sqrt(2*e.y/9.81)
  m.stone={x:e.x,y:e.y,z:e.z,dx:(v.x+2-e.x)/fall,dz:(v.z+2-e.z)/fall,fall}
  world.msg('A cry overhead. A stone follows. Hang out a fish or face the dive and guard.','krell-cry',p.id)
 }else if(m.phase==='warn'){
  if(m.stone&&age>=m.stone.fall){delete m.stone;world.msg('A stone strikes the water beside you.','splash',p.id)}
  if(age>6){change(e,'dive',now);e.calm=false;e.target=p.id}
 }
 if(m.phase==='take'||m.phase==='dive'){
  const down=m.phase==='dive',to=down?(d?offset(v,d.x,d.z):v):spotOn(v,ship?h.L*.27:1.35,0)
  const y=ship?(v.lift||0)+(d?.y??h.H)+.4:.23
  if(!down)m.fish={x:to.x,y:y+.18,z:to.z}
  fly(e,{x:to.x,z:to.z,y},'stoop',atlas,now)
  if(distance(e,to)<2.6&&abs(e.y-y)<1.85){
   if(down)rake(world,e,p,v)
   else e.taken='fish'
   if(m.phase==='ground')return true
   if(down){e.swung=now;e.move='cut'}
  }else if(now-m.at<5)return true
  e.calm=true;e.target=e.wind=0
  change(e,'leave',now)
 }else fly(e,aim,'circle',atlas,now)
 return true
}

export function tickShadows(world){
 const land=world.w.province
 for(let i=land.enemies.length-1;i>=0;i--){
  const e=land.enemies[i]
  if(e.shadow&&!follow(world,e))land.enemies.splice(i,1)
 }
}

// A second kind of shadow on the same watch. The barge keeps to the ground
// it first claimed. A swimmer, a sleeping captain or a change of boat ends it.

const dim=(t,q)=>isNight(t)||fogAt(t,q.x,q.z).inside>.42
const clear=(world,v)=>openLake(world,v,28)&&world.atlas.height(v.x,v.z)<-7&&distance(v,dens.ironjaw)>260&&distance(v,dens.drowned)>155
const crew=(world,m)=>m.hands.map(id=>world.active.get(id)).filter(p=>boat(world,p,m))
const tellAll=(world,people,line,sound='')=>{for(const p of people)world.msg(line,sound,p.id)}
export function below(world,v,st,willing){
 const t=world.w.time
 if(v.members.some(p=>!boat(world,p,v)||p.skyRest>t||p.fishing||p.ship?.passage)||!clear(world,v))return false
 const standing=Math.max(...v.members.map(p=>p.standing?.gral||0))
 const raid=standing<20&&dim(t,v)&&!(v.isShip&&specs(v.p.ship).sealed)
 const kind=raid?'keel':'sturgeon'
 if(willing&&!willing(kind,raid?65:6))return false
 if(!raid&&(v.speed>2.65||st.rng()>.36))return false
 const p=v.members.find(p=>!p.travel?.seat&&!deckhand(world,p))||v.p
 const m={id:'wm'+(++st.seq),kind,key:v.key,who:p.id,hands:v.members.map(o=>o.id),
  t0:t,ttl:raid?28:24,pt:t,x:v.x,z:v.z,x0:v.x,z0:v.z,yaw:v.yaw,state:raid?'knock':'swim',
  side:v.isShip?specs(p.ship).B/2+2:2.7,ship:v.isShip}
 if(raid){
  m.hostile=standing< -20&&v.isShip
  m.pike=!!(st.seq%2)
  m.stringer=v.isShip&&p.ship.goods?.fish>1
  m.yaw+=2.24
  for(let i=0;i<=12;i++)if(!clear(world,meetingAt(m,t+i)))return false
  if(m.hostile)prepareDeck(p.ship.hull)
  tellAll(world,v.members,"Two knocks, then one.  ·  '  Answer  ·  Shift + '  Throw food  ·  Or leave.")
 }
 st.live.set(m.id,m);st.dirty=true
 for(const q of v.members)q.skyRest=t+420
 return m
}
function leave(st,m,t,state='leave'){
 st.live.set(m.id,{...m,state,actAt:t,ttl:t-m.t0+9});st.dirty=true
}
export function knockBack(world,p,m,food){
 const st=world.waterMeetings,t=world.w.time,v=boat(world,p,m)
 if(!v||!m.hands.includes(p.id)||m.state!=='knock'||t-m.t0>12||distance(v,m)>46||!clear(world,v))return
 const people=crew(world,m)
 if(food&&!pay(v===p.ship?[pack(p),hold(v)]:p,{food:1}))return world.msg('No food to spare. Knock back.','',p.id)
 for(const q of people)earn(q,{gral:food?5:2})
 tellAll(world,people,food?'A hand comes up for supper.':'Two quick, one slow. They let you pass.',food?'splash':'')
 leave(st,m,t,food?'fed':'reply')
}
export function followBelow(world,st,m,t){
 const p=world.active.get(m.who),v=boat(world,p,m),age=t-m.t0
 const drop=()=>{st.live.delete(m.id);st.dirty=true}
 if(m.kind==='sturgeon'){
  if(!v||!openLake(world,v,12)||world.atlas.height(v.x,v.z)>-3)return drop()
  if(t-m.pt<.47||m.state==='leave')return
  const speed=m.ship?v.speed:v.v
  if(abs(speed)>3.4)return leave(st,m,t)
  st.live.set(m.id,{...m,x0:v.x,z0:v.z,yaw:v.yaw,speed,pt:t});st.dirty=true
  return
 }
 const at=meetingAt(m,t)
 if(!openLake(world,at,18)||world.atlas.height(at.x,at.z)>-2)return drop()
 if(m.actAt!=null)return
 if(!v||m.ship&&(specs(v).sealed||!awake(world,world.active.get(v.id))||world.helms?.get(v.id)?.paused)||!clear(world,v)||!dim(t,v)||distance(m,v)>46||p.standing?.gral>=20)return leave(st,m,t)
 if(age<12)return
 const people=crew(world,m)
 if(!people.length)return drop()
 if(!m.hostile){
  const cut=m.ship&&v.anchor
  if(cut)v.anchor=false
  const sack=m.stringer&&v.goods.fish>1&&pay(hold(v),{fish:1})
  tellAll(world,people,(cut?'The anchor line parts. ':'')+(sack?'One fish gone from the stringer.':'The hooks come up empty.'),'splash')
  return leave(st,m,t)
 }
 if(m.state==='knock'||t>=m.strike){
  // The drover will not send a fish across a protected strip or a reef.
  const nose=offset(at,1.84,-13.08)
  const end=m.mark||v
  for(let i=0;i<=9;i++){
   const q={x:nose.x+(end.x-nose.x)*i/9,z:nose.z+(end.z-nose.z)*i/9}
   if(!openLake(world,q,8)||world.atlas.height(q.x,q.z)>-2)return leave(st,m,t)
  }
 }
 if(m.state==='knock'){
  tellAll(world,people,(m.pike?'The pike slips its traces.':'The drover looses the sturgeon.')+' Turn aside or brace!','bell-ship')
  st.live.set(m.id,{...m,state:'ram',mark:{x:v.x,z:v.z},strike:t+3.8});st.dirty=true
 }else if(t>=m.strike){
  if(distance(v,m.mark)<4.2&&!(v.brace>7)&&v.hp>0){
   keelHit(world,v,m.mark,9);v.heaveAt=t
   overTheSide(world,v,people)
  }else tellAll(world,people,m.pike?'The pike dives under the keel.':'The sturgeon slides past.','splash')
  leave(st,m,t)
 }
}
