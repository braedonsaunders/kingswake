import {dispatch} from './warrants.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {crowns} from '../shared/purse.js'
import {battleClock,exchange} from './clanWars.js'
import {forming,refuge} from '../shared/encounters.js'
import {challengeAt} from './encounters.js'
import {sailStation,musterRovers,cruise,roverOrders,returnPurse} from './rovers.js'
import {hunts,onWatch,captains,huntById,patrolAt,formation,nextCaptain,challengeFrom} from '../shared/patrols.js'
import {rovers} from '../shared/rovers.js'
import {day,laidUp} from '../shared/traffic.js'
import {bearingIce,iceState} from '../shared/ice.js'
import {vessel,range,nearest,specs,offset,wrap,bearing,clamp,boardable,loft,supply,flagship} from '../shared/navy.js'
import {prize,reward} from './goods.js'
import {takePrint} from './longSlip.js'
import {trafficNear,damageBoat} from './marine.js'
import {orders} from './warden.js'
import {shipless} from '../shared/start.js'
import {canHunt} from './anchorages.js'

const pace=new WeakMap()
// The captain keeps the colours on changing ships. Older pennants
// earned before there was a book of flags keep their place on the cord.
function hangFlags(p){
 const s=p.own||p.ship
 if(!s||!p.seaFlags)return
 const flags=Object.values(p.seaFlags),old=s.pennants||[]
 if(flags.every((c,i)=>old.at(i-flags.length)===c))return
 let shared=Math.min(flags.length,old.length)
 while(shared&&!flags.slice(0,shared).every((c,i)=>old.at(i-shared)===c))shared--
 s.pennants=[...old.slice(0,old.length-shared),...flags].slice(-9)
}
const near=(q,people,d)=>people.some(p=>range(q,p.travel||p.ship)<d)
function sail(f,r,i,q,memory,returning){
 const guard=r.id==='warden',e=vessel(-++f.seq,q,i?guard?'brig':i===1?'swift':'gunscow':r.hull)
 Object.assign(e.fit,{paint:r.id==='gold'?'human':'dwarf',crest:'star',deck:'falcon',battery:r.id==='queen'?'basilisk':'saker',
  frame:r.id==='queen'?'beak':'cedar',rig:i?'lateen':'square'})
 if(r.id==='queen')Object.assign(e.fit,{paint:'pie',crest:'star'})
 if(r.pale){
  e.pale=true
  Object.assign(e.fit,{paint:'elf',crest:'fir'})
 }
 if(guard){
  Object.assign(e.fit,{paint:i?'orc':'warden',crest:'fir',...!i&&{frame:'iron',battery:'basilisk',hold:'hammocks'}})
  supply(e)
 }
 Object.assign(e,q,{hunt:r.id,post:i,active:true,anchor:!q.speed,name:i?guard?i===1?'The Bailiff':'The Turnkey':i===1?'Farthing':'Florin':r.name,
  company:i?2:1,quiet:true,unlit:r.id==='night',sail:q.speed?2:0,canvas:q.speed?.67:0,order:'steel'},memory)
 if(returning&&!memory&&seaPrizes[r.id])e.hp=Math.round(e.hp*.75)
 f.enemies.push(e)
 return e
}
// Keep the opening formation within hail, without stopping distant patrols.
export const waitingForCrew=(f,e)=>f.holdFire&&range(f.holdFire,e)<900
// Only ships in sight or about to enter it need a full crew and a gunnery simulation.
// A loaded save must never put a new ship in the middle of somebody's view.
export function tickPatrols(world,players,spawn){
 const {w,atlas}=world,{fleet:f,time}=w
 if(!atlas.source)return
 // A standing lake keeps its clock without maintaining a combat fleet.
 if(!world.active.size){
  if(!world.alone)return
  const last=pace.get(world)
  if(last<=time&&time-last<1)return
  pace.set(world,time)
  const ice=laidUp(atlas,time),was=f.battle
  f.hunts??={}
  battleClock(world,[],ice)
  if(was?.visible||was!==f.battle||f.enemies.some(e=>e.battle))musterRovers(world,[],ice,last)
  return
 }
 const people=[...world.active.values()].filter(p=>p.travel||p.ship)
 const last=pace.get(world)
 if(!(last<=time&&time-last<1)){
  pace.set(world,time)
  if(f.salutes){
   f.salutes=f.salutes.filter(q=>q.until>time)
   if(!f.salutes.length)delete f.salutes
  }
  const ice=laidUp(atlas,time),all=f.hunts??={}
  battleClock(world,people,ice)
  musterRovers(world,people,ice,last)
  if(spawn&&!ice)dispatch(world,players,spawn)
  for(const base of hunts){
   let state=all[base.id]??={lost:{},saved:{}}
   const live=f.enemies.filter(e=>e.hunt===base.id)
   // Never move a visible ship or reset a win on a change of season.
   if(base.winter&&!live.length)state.winter=(iceState(atlas)?.level||0)>.05
   const r=onWatch(f,base),q=patrolAt(r,time)
   const pale=r===base.winter
   if(state.due<=time&&!near(q,people,2400)&&!live.length)state=all[r.id]={lost:{},saved:{},returning:true,winter:state.winter}
   for(const e of live)if(!near(e,people,2500)&&!e.lock){
    state.saved[e.post]={id:e.id,hp:e.hp,rig:e.rig,crew:e.crew,mag:e.mag,missing:e.missing||0}
    f.enemies.splice(f.enemies.indexOf(e),1)
   }
   if(ice&&!pale||!forming(q,people)||refuge(world,q,true))continue
   for(let i=0;i<formation(r);i++){
    const at=patrolAt(r,time,i)
    if(state.lost[i]||live.some(e=>e.post===i)||!pale&&bearingIce(atlas,at.x,at.z))continue
    sail(f,r,i,at,state.saved[i],state.returning);delete state.saved[i]
   }
  }
  for(const p of people){
   hangFlags(p)
   const q=p.travel||p.ship,book=p.hunts??={}
   if(p.answerAt&&time>=p.answerAt){
    delete p.answerAt
    const next=nextCaptain(w,p)
    if(next){
     book[next.id]=true
     world.msg(challengeFrom(next)+' Course marked.','toll',p.id)
    }
   }
   for(const e of f.enemies)if(!e.warrant&&e.hunt&&!book[e.hunt]&&range(q,e)<620){
    book[e.hunt]=true
    if(!p.travel&&q.hp<=q.rating*.2)continue
    world.msg(onWatch(f,huntById.get(e.hunt)).name+' sighted. Course marked on the chart.','toll',p.id)
   }
   if(shipless(p)||p.huntNotice>time||p.lastNotice>time+day-90||!atlas.ports.some(o=>range(q,o)<180))continue
   patrolTip(world,p)
  }
 }
 for(const e of f.enemies)if(!e.warrant&&e.hunt&&e.hp>0&&!e.lock){
  if(waitingForCrew(f,e))continue
  if(e.battle){exchange(world,e,players,skirmish,sailStation);continue}
  const r=onWatch(f,huntById.get(e.hunt))
  if(r.stops){
   cruise(world,e,r)
   if(!e.ruse&&!e.iced&&!e.post&&!e.free&&!(e.nextRaid>time)&&!w.factions?.[e.faction]?.gone&&!boardable(e)&&players.some(s=>range(s,e)<900&&canHunt(world,s)))ambush(world,e)
   continue
  }
  const at=patrolAt(r,time,e.post)
  if(!e.pale&&(bearingIce(atlas,e.x,e.z)||bearingIce(atlas,at.x,at.z))){
   e.iced=true;e.speed=e.turn=e.sway=e.sail=e.aimAt=0;e.anchor=true;continue
  }
  if(e.iced){delete e.iced;e.free=true}
  if(e.free||boardable(e))continue
  if(range(at,e)>6){e.free=true;continue}
  Object.assign(e,at,{anchor:!at.speed,sail:at.speed?2:0,canvas:at.speed?.67:0,tactic:r.id==='night'&&!at.speed?'Lying low':'On passage'})
  if(r.id==='raid'&&players.some(s=>canHunt(world,s)&&range(s,e)<900))ambush(world,e)
 }
}
// A pirate's warning gun has a named target. A rower cutting across the
// shot and a passenger on a packet can never become collateral damage.
function skirmish(world,e,v,prey,{kind='round',warning=false,damage}={}){
 const f=world.w.fleet,d=range(e,v),speed=110,aim=offset(v,0,-v.speed*d/speed)
 f.shots.push({id:e.id,n:++f.seq,...prey?{prey:v.key}:{rival:v.id},bank:'deck',kind,...e.battle&&{battle:true,warning},i:0,x:e.x,y:2,z:e.z,
  yaw:bearing(e,aim),age:0,v:speed,life:range(e,aim)/speed+.06,arc:loft(kind,d),dmg:damage??(prey?14:22)})
}
// One fight, even if two escorts and a flagship all open fire.
// After two missed volleys the ships have parted company.
const exchanges=new WeakMap()
export function rivals(world,a,b){
 if(!a?.faction||!b?.faction||a.faction===b.faction)return false
 const pact=world.companyStanding?.(a.faction,b.faction)
 if(pact)return !(pact.truce>world.w.time)&&pact.grudge>0
 return world.factions?.[a.faction]?.rival===b.faction||world.factions?.[b.faction]?.rival===a.faction
}
function exchangeFire(world,a,b){
 if(!world.companyEvent||!b.faction)return
 let fights=exchanges.get(world)
 if(!fights)exchanges.set(world,fights=new Map())
 const pair=[a.hunt,b.hunt].sort().join('/')
 if(!(fights.get(pair)>world.w.time))world.companyEvent(a.faction,b.faction,'fight')
 fights.set(pair,world.w.time+18)
}
function ambush(world,e){
 const {w}=world
 if(e.nextRaid>w.time)return
 e.nextRaid=w.time+2
 if(e.raidFit){
  const v=nearest(e,w.fleet.enemies.filter(q=>q!==e&&!q.battle&&!q.warrant&&q.hp>0&&!q.lock&&!q.iced&&!boardable(q)&&range(q,e)<265&&
   (q.company===5||rivals(world,e,q))))
  if(v){
   exchangeFire(world,e,v)
   e.nextRaid=w.time+8;e.tactic='Engaging '+v.name
   skirmish(world,e,v,false)
   if(!v.free){skirmish(world,v,e,false);v.nextRaid=w.time+8}
   return
  }
  if(!['boarders','pack','dread'].includes(e.raidFit))return
 }
 const v=nearest(e,trafficNear(world,e).filter(q=>!q.own&&['trader','barge','galley'].includes(q.type)&&q.speed>0))
 if(!v||range(v,e)>245)return
 e.victim=v.key;e.nextRaid=w.time+9;e.tactic='Firing on '+v.name
 skirmish(world,e,v,true)
 for(const p of world.active.values())if(range(p.travel||p.ship,e)<700&&p.raidCall!==v.key){
  p.raidCall=v.key;world.msg(v.name+' calls for help! Stop '+e.name+' for '+crowns(30)+'.','bell',p.id)
 }
}
export function pirateShot(world,b){
 if(b.alt>5)return false
 const v=trafficNear(world,b).find(s=>s.key===b.prey)
 if(!v||range(v,b)>v.B*.6)return false
 if(v.type==='galley'){
  for(const p of world.active.values())if(p.travel?.deck?.id===v.id||p.ship?.tow===v.id)return true
  if(world.w.province.damageAtSea?.[v.key]?.damage>=450)return true
 }
 return damageBoat(world,null,{s:v,x:b.x,z:b.z,pirate:true},b.dmg)
}
export function huntPrize(world,e,s,divide=n=>prize(world,s,n),crew){
 const {w}=world,state=w.fleet.hunts[e.hunt],r=onWatch(w.fleet,huntById.get(e.hunt))
 if(e.haul)returnPurse(world,e)
 state.lost[e.post]=true;state.due??=w.time+day*3
 if(!s||s.id<0||e.post)return
 const p=world.active.get(s.id)
 if(!p)return
 for(const hand of crew?.length?crew:[p]){
  takePrint(hand,e.hunt)
  if(e.hunt==='queen'&&hand.jobs&&!hand.jobs.drum){hand.jobs.drum=true;hand.jobs.rev++}
 }
 const paid=divide(r.bounty)
 if(r.stops){
  state.grudge=p.id
  w.fleet.lastCaptain=r.id
  const salute={at:w.time+2,until:w.time+10,x:e.x,z:e.z,colour:e.colour??0xcc4522}
  ;(w.fleet.salutes??=[]).push(salute)
  const team=crew?.length?crew:[p],cargo=3+Math.floor(w.time/day)%4
  for(const [i,o] of team.entries()){
   if(!e.battle)world.factionEvent?.(o,r.faction,'win')
   const tools=Math.floor(cargo/team.length)+Number(i<cargo%team.length)
   if(tools)reward(world,o,{tools})
   const mine=o.own||o.ship,flags=o.seaFlags??={}
   if(flags[r.id]==null){
    flags[r.id]=salute.colour
    o.lastCaptain=r.id
    const next=nextCaptain(w,o)
    if(next){(o.hunts??={})[next.id]=true;o.answerAt=w.time+7}
    if(!salute.shores&&rovers.every(q=>flags[q.id]!=null)){
     // All nine colours rise together over each occupied stretch of water.
     salute.shores=[]
     for(const hand of world.active.values()){
      const at=hand.air||hand.travel||hand.ship
      if(at&&!salute.shores.some(q=>range(q,at)<180))salute.shores.push({x:at.x,z:at.z})
     }
     salute.colours=Object.values(flags)
     salute.until=w.time+28
     world.msg('All nine captains beaten! Watch the sky over the lake.','bell')
    }
    hangFlags(o)
   }
   if(e.raidFit==='dread')mine.figurehead='eagle'
   const gold=paid.get(o)||0
   world.msg(r.name+' defeated. '+crowns(gold)+(tools?' and '+tools+(tools===1?' tool':' tools'):'')+'. '+(e.raidFit==='dread'?'Eagle and flag won.':'Flag in your cabin.'),'haul',o.id)
  }
  world.rumour?.(r.name+' is beaten.')
 }else{
  reward(world,p,{[e.hunt==='gold'?'ore':e.hunt==='night'?'cloth':'tools']:3+Math.floor(w.time/day)%4})
  for(const [hand,gold] of paid)world.msg(r.name+' defeated. '+crowns(gold)+(hand===p?' and cargo.':'.'),'haul',hand.id)
 }
 if(flagship(e)&&!s.owned.includes('warden')){
  s.owned.push('warden')
  world.msg('Warden colours unlocked at the shipyard.','success',p.id)
 }
 if(e.victim&&w.province.damageAtSea?.[e.victim]?.sunk==null){
  reward(world,p,{gold:30,food:6})
  world.msg('The rescued crew signals thanks and sends '+crowns(30)+' and six rations.','success',p.id)
 }
}
export function patrolOrders(world,e,targets,step,sheltered){
 if(e.iced)return []
 if(boardable(e))return targets
 if(e.raidFit)return roverOrders(world,e,targets,step,sheltered)
 const {time,fleet}=world.w,r=onWatch(fleet,huntById.get(e.hunt)),h=specs(e)
 const nearby=targets.filter(q=>canHunt(world,q)&&range(e,q)<370&&!sheltered(world,q)&&!(e.hunt==='toll'&&q.tollUntil>time)&&challengeAt(world,q,'fleet:'+r.id,!!e.hitAt))
 const s=nearest(e,nearby)
 if(e.hunt==='toll'&&s&&!e.warned){
  for(const q of nearby)world.msg('Martha Gate demands '+crowns(12)+'. Pay, turn back or fight.','toll',q.id)
  e.warned=time+6
 }
 // Martha still offers passage to both helms while her guns are held.
 if(waitingForCrew(world.w.fleet,e))return []
 const hurt=!flagship(e)&&e.hp<h.hp*.55,run=e.hunt==='night'||e.hunt==='gold'&&!e.post
 if(s&&(range(s,e)<(e.hunt==='night'?115:245)||e.hitAt||e.free)&&!(e.warned>time)){
  e.free=true;e.anchor=e.quiet=false
  if(e.hunt==='warden'){
   const escaping=range(s,e)>204&&s.speed>2&&Math.cos(s.yaw-bearing(e,s))>.72
   if(escaping)e.turnBack=time+16
   if(e.turnBack>time&&range(s,e)>195){
    e.aimAt=e.lowerAt=0;e.tactic='Returning to formation';e.sail=1
    step(world,e,h,clamp(wrap(bearing(e,patrolAt(r,time,e.post))-e.yaw)*2,-1,1))
    return []
   }
  }
  if(!run&&!hurt){
   if(flagship(e))orders(world,e,s)
   return [s]
  }
 }
 if(!e.free)return []
 e.lowerAt=0;e.hookAt=e.stillSince=0
 e.aimAt=0
 const home=patrolAt(r,time+2,e.post),d=range(e,home)
 const harbour=offset(r,0,-r.len)
 if(hurt&&range(e,harbour)<35){
  Object.assign(e,{quiet:true,anchor:true,sail:0,speed:0,turn:0,sway:0,rig:20,tactic:'At anchor'})
  return []
 }
 const fleeing=s&&(run||hurt)
 if(!fleeing&&d<2&&Math.abs(wrap(e.yaw-home.yaw))<.35){e.free=false;e.quiet=true;return []}
 const aim=hurt?bearing(e,harbour):fleeing?bearing(s,e):bearing(e,home)
 const forward=offset({...e,yaw:aim},0,-65)
 let a=world.atlas.height(forward.x,forward.z)<-3?aim:bearing(e,home)
 if(!hurt&&e.hunt==='gold'&&!e.post)a=home.yaw
 e.tactic=hurt?'Running for home':fleeing?'Trying to escape':'Returning to the lane'
 e.anchor=false;e.sail=fleeing||d>65?3:1;e.oars=0
 step(world,e,h,clamp(wrap(a-e.yaw)*2.5,-1,1))
 return []
}

// A spoken tip and the quay notice enter the same captain on the chart.
// A second greeting cannot empty the whole book in an afternoon.
export function patrolTip(world,p,speaker){
 const {w}=world,q=p.travel||p.ship
 if(!q||shipless(p)||speaker&&p.patrolTold>w.time)return
 const book=p.hunts??={},fleet=w.fleet
 const r=nearest(q,captains.map(r=>onWatch(fleet,r)).filter(o=>!book[o.id]&&!w.factions?.[o.faction]?.gone&&!fleet.hunts?.[o.id]?.lost?.[0]))
 if(!r)return
 book[r.id]=true
 if(speaker)p.patrolTold=w.time+day
 else p.huntNotice=w.time+day
 world.msg((speaker?speaker+' · ':'')+r.name+' · '+crowns(r.bounty)+'. '+r.story,'toll',p.id)
}
