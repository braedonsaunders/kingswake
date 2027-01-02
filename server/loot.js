import {amountOf,exactCoin,plusCoin} from '../shared/purse.js'
import {regionTier,bundle} from '../shared/ladder.js'
import {signature} from '../shared/heavy.js'
import {trafficNear} from './marine.js'
import {fighters} from '../shared/combat.js'
import {newItem} from '../shared/kit.js'
import {isGun,gunUpgradeInfo} from '../shared/arms.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {free,toWorld} from '../shared/galleyDeck.js'
import {hullPlan,shipOfDeck} from '../shared/hullDeck.js'
import {overRailCheck} from '../shared/deckFall.js'
import {siteById,floatPose} from '../shared/sites.js'
import {walkable} from '../shared/lakeside.js'
import {DAY} from '../shared/holds.js'
import {settle,sorted,arrange,place as placeInPack,lift,square} from '../shared/slots.js'
import {fits} from '../shared/goods.js'
import {deliver} from './goods.js'
import {reach} from '../shared/fling.js'

const {hypot,cos,sin}=Math
const gearOf=e=>e.weapon||e.gun||fighters[e.kind]?.gun||(e.kind==='archer'?e.close?'knife':'bow':e.kind==='mauler'?'maul':e.kind==='captain'||e.kind==='vanguard'?'steel':e.kind==='brute'?'boardingaxe':'sword')
const odds={archer:['broadhead','bodkin','berries'],watch:['dressing','stew','food'],crew:['fish','cloth','oil'],captain:['gunparts','oil','tools'],civilian:['sugar','berries','grain','food','cloth'],bandit:['throwknife','wedge','food','furs']}
function spoils(e,id){
 // Draw once, on the lake. Reopening a bag cannot reroll it.
 let seed=Math.imul(id,2654435761)
 const roll=n=>Math.floor((((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n)
 const rank=e.kind==='captain'?3:e.maxHp||e.kind==='vanguard'||e.gun?2:1
 const captain=e.danger||e.leader&&e.group?.startsWith('den-')
 const k=e.civilian?null:captain?signature(e.kind,e.danger):gearOf(e),goods={gold:rank*2+roll(4*rank)}
 // Loose change on ordinary hands. Roll after the equipment so the same
 // body still yields its original kit.
 const tier=regionTier(e.x,e.z)
 if(!e.civilian)Object.assign(goods,bundle(tier,2))
 const pool=isGun(k)?['ammo']:odds[e.civilian?'civilian':e.kind==='captain'?'captain':e.deck?'crew':e.maxHp?'watch':e.kind==='archer'?'archer':'bandit']
 const i=roll(pool.length)
 goods[pool[i]]=1+roll(rank)
 if(pool.length>1&&(rank>1||roll(2)))goods[pool[(i+1)%pool.length]]=1+roll(rank)
 let weapon
 if(k&&(captain||roll(5))){
  weapon={key:k,tier:Math.min(15,tier+(captain||rank===3?1:0)),condition:46+rank*10+roll(23)}
  goods[k]=1
 }
 if(rank===1)goods.gold=plusCoin(goods.gold,amountOf(1+roll(99)))
 if(!e.civilian){
  if(rank===3||captain){
   goods.captainPouch=1
   goods.goldPiece=1
   if(roll(12)===0)goods.goldBar=1
  }else{
   if(roll(4)===0)goods[rank===2?'pursePouch':'coinPouch']=1
   if(roll(5)===0)goods.silverPiece=1+roll(3)
  }
 }
 return {goods,weapon}
}

function deckPose(world,d){
 const id=String(d.id||'')
 if(d.site||id.startsWith('site:')){
  const s=siteById.get(d.site||id.slice(5))
  return s&&floatPose(s,world.w.time,world.w.province?.sites?.state)
 }
 if(d.hull||id.startsWith('e:')||id.startsWith('p:')){
  const foe=shipOfDeck(world.w.fleet,id)
  if(foe)return foe
  const num=id.startsWith('p:')?+id.slice(2):+id
  for(const p of world.active?.values()||[]){
   if(p.ship?.id===num)return p.ship
   const s=p.ships?.find(o=>o.id===num)
   if(s)return s
  }
  const b=world.w.province?.berths?.find(o=>o.ship?.id===num)
  return b?.ship||null
 }
 const s=shipOf.get(d.id)
 return s&&galleyAt(world.atlas,s,world.w.time,world.w.province.galley?.[d.id])
}
function place(world,e,bags){
 const d=e.deck,base=d||e,stand=d&&(d.hull?hullPlan(d.hull).free:free)
 const pose=d&&deckPose(world,d)
 let fallback
 for(let i=0;i<52;i++){
  const r=i===51?0:.37*Math.sqrt(i+2),x=base.x+r*sin(i*2.4),z=base.z+r*cos(i*2.4)
  let pos
  if(d&&pose){
   const f=stand(x,z,d.y)
   if(!f)continue
   pos={...toWorld(pose,x,z),y:f[0],deck:{id:d.id,hull:d.hull,site:d.site,x,z,y:f[0]}}
  }else{
   const q={x:e.x,y:e.y,z:e.z}
   if(!walkable(world.atlas,q,x,z,world.w.province))continue
   pos={x,z,y:q.swim?q.pool:q.y,wet:q.swim}
  }
  fallback??=pos
  if(!bags.some(b=>hypot(pos.x-b.x,pos.y-b.y,pos.z-b.z)<.65))return pos
 }
 return fallback||{x:e.x,y:e.y,z:e.z}
}
// One id names the body and its inventory. The inventory closes immediately
// when emptied. The body has its own lifetime and remains visible afterwards.
// Whoever has been run down comes to lie a good way on, as far as there is
// ground to land on and nothing in between.
function landing(world,e){
 const {x,z,fling,ride}=e.wound,q={x:e.x,y:e.y,z:e.z,ride},far=reach(fling)
 let to=null
 for(let r=.4;r<=far+.01;r+=.4){
  if(!walkable(world.atlas,q,e.x+x*r,e.z+z*r,world.w.province)||q.swim)break
  to={x:e.x+x*r,y:q.y,z:e.z+z*r}
 }
 return to
}
// What a fighter is dressed by. The living and the fallen are built from the same facts.
const dress=['id','kind','name','sailor','as','danger','people','worn','gear','keeps','chief','faction','leader','weapon','tier','handler','special','index','group','den','keel','command','boss','helm','plate']
const dressed=e=>Object.fromEntries(dress.flatMap(k=>e[k]===undefined?[]:[[k,e[k]]]))
export const layDown=(world,e)=>leaveLoot(world,e,null)
export function leaveLoot(world,e,goods){
 const {w}=world,v=w?.province;if(!v)return null
 const bags=v.loot??=[]
 // Several systems can report the same death. A later life may reuse an id.
 if(e.id!=null){
  const prior=v.bodies?.find(b=>b.actor===e.id&&b.at===w.time)
  if(prior)return bags.find(b=>b.id===prior.id)||{id:prior.id}
 }
 const foe=!e.beast&&v.enemies?.includes(e)?dressed(e):undefined
 let from
 if(e.wound?.fling&&!e.deck&&!e.boat&&!(e.y<0)){
  const to=landing(world,e)
  if(to){from=[e.x,e.y,e.z];e={...e,...to}}
 }
 const id=++w.serial
 const by=e.name||fighters[e.kind]?.name||'Watchman',d=e.deck
 const wet=!d&&e.y<0
 const position={x:e.x,y:wet?0:e.y,z:e.z,wet,boat:e.boat}
 if(d)position.deck={id:d.id,x:d.x,y:d.y,z:d.z,hull:d.hull,...(d.site?{site:d.site}:{})}
 const kind=e.beast?(e.kind==='deer'?e.index?'doe':'buck':e.kind):e.civilian?'settler':e.maxHp?'vanguard':e.kind||'bandit'
 const deck=d&&deckPose(world,d)
 const over=d&&overRailCheck(d,e.wound,deck?.yaw||0)
 const b={id,by,kind,actor:e.id,bearing:deck?.yaw,wound:e.wound,at:w.time,scale:e.scale,as:e.as,seed:e.seed,port:e.maxHp?e.port:undefined,
  beast:e.beast,angle:e.beast?-e.yaw:(e.angle||0)+(deck?.yaw||0),...(foe?{foe}:{}),...(e.people?{people:e.people}:{}),...(over?{overRail:over}:{}),...position}
 if(from)b.from=from.map(n=>Math.round(n*100)/100)
 if(goods===null){(v.bodies??=[]).push(b);return b}
 const surface=wet||e.beast?position:place(world,e,bags)
 const bag={id,by,body:true,beast:e.beast,until:w.time+DAY,...(e.boat?position:surface),...(goods?{goods}:spoils(e,id))}
 bags.push(bag)
 const bodies=v.bodies??=[]
 bodies.push(b)
 return bag
}
function carryBody(world,b){
 if(b.boat){
  const s=trafficNear(world,b).find(o=>o.key===b.boat.id)
  if(s)Object.assign(b,toWorld(s,b.boat.x,b.boat.z),{turn:b.boat.yaw-s.yaw})
  else{delete b.boat;b.y=0;b.wet=true}
  return
 }
 const d=b.deck
 if(!d)return
 const s=world.w.province.damageAtSea?.['s'+d.id]?.sunk!=null?null:deckPose(world,d)
 // Over-rail bodies clear the bulwark and detach into the lake once wet.
 if(b.overRail&&world.w.time-b.at>=.85){
  if(s)Object.assign(b,toWorld(s,d.x+b.overRail.dx,d.z+b.overRail.dz))
  delete b.deck;delete b.overRail;b.y=0;b.wet=true
  return
 }
 if(s)Object.assign(b,toWorld(s,d.x,d.z))
 else{delete b.deck;b.y=0;b.wet=true}
}
// Seconds of the lake, which are seconds for whoever is on it.
const LIE=900
const nearby=(world,b)=>{
 for(const p of world.active.values()){
  const q=p.travel||p.ship
  if(q&&hypot(q.x-b.x,q.z-b.z)<90)return true
 }
 return false
}
export function tickLoot(world){
 const {w}=world,{loot:bags,bodies}=w.province
 if(!bags?.length&&!bodies?.length)return
 for(let i=(bags?.length||0)-1;i>=0;i--){
  const b=bags[i]
  if(world.alone)b.until+=.1
  // What was fished out of the lake for the town goes back to the town.
  if(!b.body&&b.until<=w.time){const h=b.hold&&w.province.holds?.find(h=>h.id===b.hold);if(h)deliver(w,h,b.goods);bags.splice(i,1);continue}
  carryBody(world,b)
 }
 if(!bodies?.length)return
 const unsearched=new Map(bags.map(b=>[b.id,b]))
 for(let i=0;i<bodies.length;){
  const b=bodies[i]
  // A replacement must never arrive on top of their predecessor, even
  // when a night's rest or a clock jump crosses the whole absence at once.
  if(!world.alone&&typeof b.actor==='string'&&b.kind==='settler'&&w.time-b.at>=2*DAY){
   const bag=unsearched.get(b.id)
   if(bag)bags.splice(bags.indexOf(bag),1)
   bodies.splice(i,1);continue
  }
  carryBody(world,b)
  if(world.alone)b.at+=.1
  const bag=unsearched.get(b.id)
  // A searched body goes once nobody is near. Nobody lies for longer than a
  // quarter of an hour, whoever is about, and what they carried goes with them.
  const lain=w.time-b.at
  if(b.carryAt<=w.time||lain>=LIE||lain>=240&&(!bag||bodies.length>96)&&!nearby(world,b)){
   // A crowded lake gives up the body early, never what it carried.
   if(bag&&lain<LIE){delete bag.body;delete bag.beast;bag.until=b.at+LIE}
   else if(bag)bags.splice(bags.indexOf(bag),1)
   bodies.splice(i,1)
  }else i++
 }
}

// A purse and a recovered weapon occupy ordinary cells while in the bag.
// They go to the purse and gear slots, never into the cargo ledger.
export function takeLoot(world,p,a,list,give,fail){
 const bags=world.w.province.loot,b=bags?.find(o=>o.id===a.id)
 if(!b||!list.some(c=>c.at==='loot'&&c.id===a.id))return fail('The bag is empty or out of reach.')
 const items=b.goods,lay=settle(b.lay,items)
 if(a.op==='sort'){b.lay=sorted(items);return}
 if(a.op==='arrange'){
  if(lay[a.from]?.[0]===a.key&&arrange(lay,a.from,a.to,a.n))b.lay=lay
  return
 }
 if(a.from!=='loot'||a.to!=='pack'||!['move','all'].includes(a.op))return
 if(a.slot!=null&&!square(a.slot))return
 const all=a.op==='all',keys=all?a.keys:[a.key]
 if(keys!==undefined&&!Array.isArray(keys))return
 const stale='Somebody already took that.'
 const coins=a.key==='gold'
 if(!all&&((coins?!exactCoin(a.n)||a.n<=0:!Number.isSafeInteger(a.n)||a.n<1)||!Object.hasOwn(items,a.key)||a.n>items[a.key]||
    a.cell!=null&&(lay[a.cell]?.[0]!==a.key||lay[a.cell][1]<a.n)))return fail(stale)
 let left=false
 for(const k of Object.keys(items)){
  if(keys&&!keys.includes(k))continue
  const n=all?items[k]:a.n
  if(b.weapon?.key===k){
   const {tier,condition}=b.weapon,old=+p.gear[k]||0
   if(tier>old||tier===old&&condition>(p.condition?.[k]??100)){
    if(!old&&!fits(p,k)){left=true;continue}
    const gunInfo=isGun(k)?gunUpgradeInfo(p,k,tier,condition):null
    p.gear[k]=tier;(p.condition??={})[k]=condition;newItem(p,k)
    if(gunInfo){const bi=p.belt?.indexOf(k)??-1;if(bi>=0){gunInfo.onBelt=true;gunInfo.slot=bi}world.emit({type:'gunFind',only:p.id,...gunInfo})}
   }else{
    const part=k==='musket'||k==='pistol'?'gunparts':'tools'
    if(!give(p,{[part]:1})){left=true;continue}
    world.msg('You already have a better weapon. You recovered '+(part==='tools'?'tools':'gun parts')+'.','',p.id)
   }
   if(!all&&p.gear[k]===tier&&p.condition?.[k]===condition&&a.slot!=null)placeInPack(p.lay,k,1,a.slot)
   delete b.weapon
  }else{
   const count=all&&k!=='gold'?Math.min(n,fits(p,k)):n
   if(!count||!give(p,{[k]:count})){left=true;continue}
   if(count<n)left=true
   if(!all&&k!=='gold'){
    if(a.cell!=null)lift(lay,a.cell,k,count)
    if(a.slot!=null)placeInPack(p.lay,k,count,a.slot)
   }
   items[k]=k==='gold'?plusCoin(items[k],-count):items[k]-count
   if(items[k])continue
  }
  delete items[k]
 }
 b.lay=settle(lay,items)
 if(!b.lay.length)bags.splice(bags.indexOf(b),1)
 if(left)fail('Your pack is full. The rest is still in the bag.')
}
