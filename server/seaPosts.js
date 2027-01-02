import {maxHealth} from '../shared/growth.js'
import {crowns} from '../shared/purse.js'
import {alongsidePost,rovers,served,guards,roverById} from '../shared/rovers.js'
import {atPost,postDecks} from '../shared/seaDecks.js'
import {floatingPoint,floatingStep} from '../shared/floatingDeck.js'
import {allowance,correct} from './footsteps.js'
import {day} from '../shared/traffic.js'
import {nextCaptain} from '../shared/patrols.js'
import {range,nearest,missing,specs} from '../shared/navy.js'
import {pay,reward,hold,pack,prize} from './goods.js'
import {hands,aboard,tell} from './mates.js'

// Make fast on the near side. Everybody who came out together can go
// ashore together. Casting off takes the whole party back to the ship.
export function callAt(world,p,id){
 const s=p.ship,post=alongsidePost(s),now=world.w.time
 if(!post||post.id!==id||!s.anchor||Math.abs(s.speed)>1||s.passage||s.pilotage||s.aground)return
 if(world.w.fleet.enemies.some(e=>e.hp>0&&!e.quiet&&!e.struck&&range(e,s)<270))return tell(world,s,'Lose your pursuers first.')
 const crew=hands(world,s)
 if(crew.some(o=>!aboard(o)||o.hp<=0)||s.fire||s.flood||s.hawser||s.lock)return tell(world,s,'Get the ship and crew ready first.')
 const deck=postDecks.get(id),bank=s.x<deck.x?-1:1,h=specs(s),x=deck.x+bank*(deck.berth+h.B/2),z=deck.z
 for(const o of world.active.values()){
  const ship=o.ship
  if(ship===s||!ship?.active)continue
  const other=specs(ship)
  if(Math.abs(ship.x-x)<(other.B+h.B)/2+2&&Math.abs(ship.z-z)<(other.L+h.L)/2+3)return tell(world,s,'Berth taken. Try the other side.')
 }
 Object.assign(s,{x,z,yaw:0,anchor:true,oars:0,sail:0,turn:0,heel:0,speed:0,sway:0,rudder:0,canvas:0,pilot:false,route:[],rev:s.rev+1})
 delete s.turnIn
 for(const o of crew){
  o.travel={...floatingPoint(deck,bank*(deck.berth-.52),0,now),floatPost:id,bank,yaw:-bank*Math.PI/2,pitch:-.09,steps:0}
  o.walkAt=now;o.walkCredit=2;o.guard=o.aim=o.atYard=false;o.district=''
  world.emit({type:'expedition',only:o.id,travel:o.travel,district:'',atYard:false})
 }
 tell(world,s,({tap:'Ale at the bow. Smugglers in the back.',float:'Chain shot forward. Grape shot aft.',gaol:'The keys hang aft.',keep:'Magazine on the landing.',boom:'The chain winch is by the tower.',bones:'Look for the ironbound chest.'})[id])
}
function returnToShip(world,p){
 const s=p.ship
 p.travel=null;p.atYard=!s.active
 world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:p.atYard,sailed:s.active?s:undefined})
}
export function carryPost(world,p){
 const q=p.travel,deck=postDecks.get(q.floatPost)
 if(!deck||!p.ship.active||range(p.ship,deck)>40)return returnToShip(world,p)
 q.y=floatingPoint(deck,q.x-deck.x,q.z-deck.z,world.w.time).y
}
function rumour(world,p){
 const list=rovers.filter(r=>!world.w.factions?.[r.faction]?.gone&&!world.w.fleet.hunts?.[r.id]?.lost[0])
 // The same conversation can give two shipmates different news.
 for(const o of hands(world,p.ship)){
  const last=roverById.get(world.w.fleet.lastCaptain||o.lastCaptain)
  const news=world.readRumour?.(o)??(last?last.name+' is beaten.':'')
  const tip=nextCaptain(world.w,o)||nearest(o.ship,list.filter(r=>!o.hunts?.[r.id]))||nearest(o.ship,list)
  const all=o.seaFlags&&rovers.every(r=>o.seaFlags[r.id]!=null)
  if(!all&&tip)(o.hunts??={})[tip.id]=true
  const line=all?'Nine flags! Even the smugglers drink to you.':tip?tip.name+' marked. '+tip.story:'Quiet water for once.'
  world.msg((news?news+' ':'')+line,all?'bell':'toll',o.id)
 }
}
export function postAction(world,p,a){
 const q=p.travel,s=p.ship,id=q.floatPost,deck=postDecks.get(id),now=world.w.time,f=world.w.fleet
 if(a.op==='move'){
  if(![a.x,a.z,a.yaw,a.pitch].every(Number.isFinite))return
  const credit=allowance(world,p,9),to={...q},path=Array.isArray(a.path)?a.path.slice(0,20):[]
  let d=0
  for(const point of [...path,[a.x,a.z]]){
   if(!Array.isArray(point)||!Number.isFinite(point[0])||!Number.isFinite(point[1]))return
   const [x,z]=point
   d+=Math.hypot(x-to.x,z-to.z)
   if(d>credit.limit||!floatingStep(deck,to,x,z,now))return correct(world,p,'deck')
  }
  credit.spend(d)
  Object.assign(q,to,{steps:q.steps+d,yaw:a.yaw,pitch:Math.max(-1.45,Math.min(1.45,a.pitch))})
  return
 }
 if(a.op!=='visit'||!s.active||!s.anchor||range(s,deck)>40||p.hp<=0)return
 const offer=atPost(q,s,f,now)
 if(!offer||offer.key!==a.key)return
 if(a.key==='leave'){
  for(const o of hands(world,s))if(o.travel?.floatPost===id)returnToShip(world,o)
  s.grace=Math.max(s.grace||0,now+12)
  return
 }
 if(a.key==='tip')return rumour(world,p)
 if(a.key==='hint')return world.msg('A ring of keys hangs aft, behind the cells.','',p.id)
 if(a.key==='keys'){
  q.keys=true
  world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false})
  return world.msg('Back to the bars by the plank.','coin',p.id)
 }
 if(served(deck,s,f,now))return
 if(id==='float'){
  const grape=a.key==='grape',shot=grape?'grape':'chain'
  if(missing(s,shot)<4)return tell(world,s,'Make room for four '+shot+' shot.')
  if(!pay([pack(p),hold(s)],grape?{ore:1}:{cloth:1}))return tell(world,s,grape?'Bring one ore.':'Bring a bolt of cloth.')
  s.mag[shot]+=4;s.boughtAt=now+90
  world.factionEvent?.(p,'gull','trade')
  return tell(world,s,'Four '+shot+' shot. Come back in a minute and a half.','haul')
 }
 if(id!=='tap'){
  const guard=roverById.get(guards[id])
  if(guard&&!world.w.factions?.[guard.faction]?.gone&&!f.hunts?.[guard.id]?.lost[0]){
   ;(p.hunts??={})[guard.id]=true
   return tell(world,s,'Defeat '+guard.name+' first. Course marked.','toll')
  }
  ;(f.posts??={})[id]=now+day*3
  if(id==='gaol'){
   const n=Math.max(0,Math.min(8,specs(s).hands-s.crew))
   s.crew+=n;prize(world,s,75)
   world.factionEvent?.(p,'chain','rescue')
   return tell(world,s,'Prisoners freed. '+(n?n+' joined you. ':'')+crowns(75)+'.','haul')
  }
  if(id==='keep'){
   for(const k of ['hot','grape','chain'])s.mag[k]+=missing(s,k)
   if(!s.owned.includes('basilisk'))s.owned.push('basilisk')
   return tell(world,s,'Powder room full. Long basilisks unlocked.','haul')
  }
  if(id==='boom'){
   prize(world,s,95)
   return tell(world,s,'The gate is open. '+crowns(95)+' from the traders.','haul')
  }
  prize(world,s,45);reward(world,p,{ore:4,tools:3})
  return tell(world,s,'Strongbox raised. '+crowns(45)+', four ore and three tools.','haul')
 }
 if(!pay(p,{gold:3}))return tell(world,s,crowns(3)+' for the whole crew.')
 s.roundAt=now+day
 for(const o of hands(world,s))if(o.travel?.floatPost===id){
  o.hp=Math.min(maxHealth(o),o.hp+35)
  reward(world,o,{food:2})
 }
 tell(world,s,'Ale, hot stew and two rations each. Ask in the back room for news.','haul')
}
