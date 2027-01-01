import {closed} from '../shared/layUp.js'
import {laneBoats,onLane} from '../shared/traffic.js'
import {iceState,channelGap,iceHeight,bearingIce,freezeAt} from '../shared/ice.js'
import {lakeDay} from '../shared/season.js'
import {winterWild} from '../shared/winter.js'
import {freezeWatch} from '../shared/iceLock.js'
import {toWorld} from '../shared/galleyDeck.js'
import {aboard,underfoot,stories,offer,deck,gang,heldAt} from '../shared/icebound.js'
import {founders,peoples} from '../shared/peoples.js'
import {earn} from '../shared/regard.js'
import {pay,reward} from './goods.js'

// The first frost finds these four ketches under way. They drop anchor
// on their actual run. In spring their timetables pass that point again.
function anchor(world,{from,until}){
 const {w,atlas:t}=world,v=w.province,ice=iceState(t)
 const ships=[],kinds=Object.keys(stories)
 let expires=until
 const candidates=[]
 for(const o of laneBoats(t)){
  if(o.k!=='trader')continue
  const d=v.damageAtSea?.['t'+o.id]
  if(d?.sunk!=null||d?.plundered||d?.seized||d?.burn>w.time||v.yielding?.[o.id])continue
  // Look along the remainder of her last passage, never past her next berth.
  for(let delay=0;delay<o.run;delay+=64){
   const q=onLane(o,from+delay)
   if(q.stop)break
   if(q.way<.9||channelGap(ice,q.x,q.z)<38||!winterWild(t,v,q.x,q.z,160)||t.height(q.x,q.z)>-4)continue
   candidates.push({o,q,stop:from+delay})
  }
 }
 // Spread the lights along the length of the lake, off the packet tracks.
 for(const x of [-22900,-5600,12600,24000]){
  candidates.sort((a,b)=>Math.abs(a.q.x-x)-Math.abs(b.q.x-x))
  for(const {q,o,stop} of candidates){
   if(ships.some(b=>b.id===o.id||Math.hypot(q.x-b.x,q.z-b.z)<1100))continue
   if(freezeAt(t,ice,q.x,q.z)>.6)continue
   const watch=freezeWatch(t,w,q)
   const depart=stop+Math.ceil((until-stop)/o.P)*o.P
   // Keep the exception until even her unused harbour berth would
   // have emptied. Otherwise the last ship can jump back to port.
   expires=Math.max(expires,until+o.P+o.stay)
   ships.push({id:o.id,kind:kinds[ships.length],x:q.x,z:q.z,yaw:q.yaw,wind:Math.sin(q.yaw)>0?1:-1,sink:0,
    from:stop,at:watch.at,until:watch.until,depart,home:founders(t.ports.find(p=>p.id===o.a)||{})})
   break
  }
 }
 return {from,ships,expires}
}

export function remember(p,b){
 const log=p.iceLog??={}
 log[b.kind]=b.id
}
export function summerLine(p,id){
 const what=Object.keys(p.iceLog||{}).find(k=>p.iceLog[k]===id)
 return {wood:'I know you! We made it home on that last armful of wood.',trade:'We did business out on the ice. Dry feet this time!',
  silent:'We walked home that winter. Glad somebody found the stores.',trap:'You found the wire. We’d have lost the ship to the wreckers.'}[what]
}
function cargo(world,b,goods){
 const {w}=world
 b.done=true
 ;(w.province.loot??=[]).push({id:++w.serial,...toWorld(b,-.32,gang),y:deck,by:stories[b.kind].name,goods,until:Math.min(w.time+lakeDay,b.until)})
}
function company(world,b){
 return [...world.active.values()].filter(p=>!p.preview&&!p.down&&p.hp>0&&!world.still.has(p.id)&&aboard(world.w.province,p.travel)?.b===b)
}
function endFuse(world,b){
 delete b.fuse
 b.done=true;b.burnt=true
 for(const p of company(world,b)){
  p.hp=Math.max(1,p.hp-18)
  world.msg('The powder went up. The hold is burnt out.','cannon',p.id)
 }
}
export function winterFleet(world){
 const {w,atlas:t}=world,v=w.province,season=closed(t,w.time)
 if(!season||!t.source)return
 if(w.time>=season.until){
  if(v.icebound){
   for(const b of v.icebound.ships)b.held=false
   if(w.time>=v.icebound.expires)delete v.icebound
  }
  return
 }
 if(!iceState(t))return
 if(v.icebound?.from!==season.from)v.icebound=anchor(world,season)
 for(const b of v.icebound.ships){
  b.held=heldAt(v,b,w.time)
  if(!b.held)continue
  if(b.fuse<=w.time)endFuse(world,b)
  for(const p of world.active.values()){
   const q=p.travel
   if(!q||p.preview||p.soar||p.down||p.hp<=0||world.still.has(p.id)||q.row||q.ride||q.deck||q.aboard||q.swim)continue
   if(Math.hypot(q.x-b.x,q.z-b.z)>23||p.sawIce?.[b.kind]===b.from)continue
   ;(p.sawIce??={})[b.kind]=b.from
   const s=stories[b.kind]
   world.msg(s.name+' · '+(b.done?'The lamp is still burning.':s.line),'knock',p.id)
  }
 }
}
// A person left on the planks through a thaw gets the same rescue as
// someone who logged off on the plate beside them.
export function deckThaw(world,p){
 const q=p.travel
 if(!q||q.deck||q.aboard||q.ride||q.row||q.swim||p.preview||p.flight||p.soar){delete p.icePlank;return false}
 const at=underfoot(world.w.province,q.x,q.z)
 if(at&&Math.abs(q.y-at.y)<.2){p.icePlank={x:q.x,z:q.z};return true}
 const was=p.icePlank
 delete p.icePlank
 if(!was||Math.hypot(q.x-was.x,q.z-was.z)>.2)return false
 q.y=iceHeight;p.onIce=true;p.lastFloe=was
 if(bearingIce(world.atlas,q.x,q.z))world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false})
 return false
}
export function visitKetch(world,p,b,op){
 const {w}=world,at=offer(w.province,p.travel,w.time)
 if(!at||p.preview||p.down||p.flight||p.soar||world.still.has(p.id)||at.b!==b||op!==at.op||!heldAt(w.province,b,w.time))return
 const say=(s,sound='page')=>world.msg(s,sound,p.id)
 if(op==='trade'){
  return world.emit({type:'hailed',only:p.id,id:b.id,trade:true,ice:b.kind,text:stories.trade.line})
 }
 if(op==='wood'){
  if(!pay(p,{wood:4}))return say('The stove needs four timber.')
  b.done=true
  for(const other of company(world,b)){
   earn(other,{[b.home]:4});remember(other,b)
   reward(world,other,{peasoup:1,fish:2})
   world.msg('“Pull up a box. Plenty for everyone.” Pea soup and two fish · '+peoples[b.home].many+' +4','fire',other.id)
  }
  return
 }
 if(op==='trap'){
  b.fuse=w.time+12
  for(const o of company(world,b))world.msg('A fuse! Cut it at the stern by the lamp or jump off. Twelve seconds.','knock',o.id)
  return
 }
 if(op==='cut'){
  if(w.time>=b.fuse)return endFuse(world,b)
  if(aboard(w.province,p.travel).z<=4)return say('Get to the stern by the lamp!')
  delete b.fuse
  cargo(world,b,{gold:21,ammo:6,tools:2})
  for(const o of company(world,b)){
   remember(o,b)
   world.msg('The spark dies. The wreckers’ chest is by the boarding plank.','success',o.id)
  }
  return
 }
 if(op==='silent'){
  cargo(world,b,{cloth:4,oil:2,wood:6,food:3})
  remember(p,b)
  say('A dry sack under the hatch. Share the stores by the boarding plank.','haul')
 }
}
