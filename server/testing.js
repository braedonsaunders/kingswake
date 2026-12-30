import {amounts,testingItems} from '../shared/testing.js'
import {BEST} from '../shared/armour.js'
import {guns,isGun} from '../shared/arms.js'
import {newItem} from '../shared/kit.js'
import {specs,range} from '../shared/navy.js'
import {deckId} from '../shared/hullDeck.js'
import {rendezvous,soundings} from '../shared/flotilla.js'
import {build,shipsOf} from './flotilla.js'
import {haven,spawn} from './navy.js'
import {vehicle,ahead,machines} from '../shared/transport.js'
import {loadedTrunk} from '../shared/trunks.js'
import {boiler,restFloats} from '../shared/floatplane.js'
import {burden,weights,shipLoad} from '../shared/goods.js'
import {gearWeight,hasGear} from '../shared/equipment.js'
import {cure} from './conditions.js'
import {give} from './goods.js'
import {vehicleSite} from './dealers.js'
import {issueGear} from './workshop.js'
import {kitAction} from './kit.js'
import {soarAction} from './soar.js'
import {seasonAction} from './season.js'
import {paidOff,pauseWarrant} from './reputation.js'
import {findSpawnSpot,putAnimal,putFighter} from './jobs.js'
import {bolt} from './hunt.js'
import {holdAt,manages} from '../shared/stores.js'
import {open as openHold} from './holds.js'
import {raid,standDown} from './raids.js'

// Keep the undo list with the session. Never take an object back from a new
// owner or remove a seat while somebody is still in it.
const placed=new WeakMap()
function remember(p,undo){
 const list=placed.get(p)||[]
 list.push(undo);placed.set(p,list)
}
function remove(p,all){
 const list=placed.get(p)||[]
 let n=0,kept=false
 for(let i=list.length-1;i>=0;i--){
  const result=list[i]()
  if(result===false)kept=true
  else list.splice(i,1)
  if(result)n++
  if(!all&&(kept||n))break
 }
 return kept?'Leave the vehicle or ship and empty its storage first.':n?'Removed '+n+'.':'Nothing to remove.'
}
function boat(world,p,o,q){
 if(p.mate||!p.ships)return 'Return to your own crew first.'
 const s=build(p,{name:o.name,hull:o.key},haven(world,q))
 const free=soundings(world.atlas,s,{land:world.w.province})
 const others=[...Array.from(shipsOf(world),pair=>pair[1]),...world.w.fleet.enemies]
 const at=rendezvous(world.atlas,s,q,t=>free(t)&&others.every(b=>range(b,t)>(specs(b).L+specs(s).L)/2+3))
 if(!at)return 'Move closer to open water.'
 Object.assign(s,at,{waiting:true})
 p.ships.push(s)
 // Changing ships swaps their contents. The permanent id follows the
 // hull, while the original object follows whoever is at the helm.
 const uid=s.uid
 remember(p,()=>{
  if(p.ship.uid===uid||p.own?.uid===uid)return false
  const stored=p.ships.find(h=>h.uid===uid)
  if(!stored)return
  if(stored.active||stored.eta||stored.bill||stored.tow||stored.pilotage||shipLoad(stored)||stored.gold)return false
  p.ships.splice(p.ships.indexOf(stored),1)
  return true
 })
 return o.name+' · '+Math.round(range(at,q))+' m away'
}
function dismiss(world,e){
 const {fleet}=world.w,i=fleet.enemies.indexOf(e)
 if(i<0)return
 if(e.lock||[...world.active.values()].some(q=>q.travel?.deck?.id===deckId(e)||q.ship?.board?.enemy===e.id))return false
 fleet.enemies.splice(i,1)
 return true
}
function foe(world,p,o){
 if(!p.ship?.active||p.mate||p.travel&&!p.travel.deck)return 'Take your ship out to open water first.'
 const e=spawn(world,p.ship,true,undefined,o.key)
 if(!e)return 'No room for another ship here.'
 remember(p,()=>dismiss(world,e))
 return o.name+' · '+Math.round(range(e,p.ship))+' m away'
}
function attack(world,p,q){
 const h=holdAt(world.w.province,q.x,q.z)
 if(!manages(h,p)||!p.travel)return 'Stand in your settlement first.'
 const c=openHold(world,h)
 if(c.call||c.d.boat||h.warning)return 'Wait for the current visit to end.'
 if(!raid(world,c))return 'No raiding party can reach this settlement.'
 const {call}=c
 call.testing=p.id
 remember(p,()=>{
  if(c.call!==call)return
  standDown(world,c)
  return true
 })
 return 'Raid on '+h.name
}
function encounter(world,p,o,q){
 const {w,atlas}=world,v=w.province,{hunt}=world.marches
 const at=ahead(q,10),kind=o.key,n=kind==='wolf'?3:1
 const spots=Array.from({length:n},(_,i)=>findSpawnSpot(world,at.x,at.z,2,7,q.yaw+i*2.1))
 if(spots.some(t=>atlas.height(t.x,t.z)<.2||atlas.solid(t.x,t.y+1,t.z)))return 'Face open ground first.'
 const group='testing:'+ ++w.serial
 if(o.op==='fighter'){
  const testCamp={...at,id:group,radius:35,facing:q.yaw}
  const e=putFighter(world,kind,spots[0],group,0,{testing:p.id,testCamp,target:p.id,alert:w.time+15})
  remember(p,()=>{
   const i=v.enemies.indexOf(e)
   if(i<0)return
   v.enemies.splice(i,1)
   return true
  })
 }else{
  const herd={...at,id:group,kind,n,r:35,seed:w.serial}
  const pack=spots.map((t,i)=>putAnimal(world,herd,t,i,{testing:p.id}))
  remember(p,()=>{
   if(!pack.some(e=>hunt.animals[e.id]))return
   for(const e of pack){delete hunt.animals[e.id];delete v.tracks[e.id];hunt.herds.delete(e.id)}
   return true
  })
 }
 return o.name+' ahead'
}
function peace(world,p,q){
 const {w}=world,v=w.province,{hunt}=world.marches
 for(const e of [...w.fleet.enemies]){
  if(!e.haven&&!e.hunt&&!e.merchant&&!e.quiet&&range(e,q)<400)dismiss(world,e)
 }
 const h=holdAt(v,q.x,q.z)
 if(manages(h,p)){
  const c=openHold(world,h)
  if(c.call?.k==='raid')standDown(world,c)
 }
 for(const e of Object.values(hunt.animals))if(range(e,q)<80){
  if(e.testing){delete hunt.animals[e.id];delete v.tracks[e.id];hunt.herds.delete(e.id)}
  else if(e.target===p.id)bolt(e,q,w.time)
 }
 v.enemies=v.enemies.filter(e=>{
  if(range(e,q)>80)return true
  if(e.testing&&!e.group?.startsWith('raid:'))return false
  if(e.target===p.id&&e.wild&&!e.contact&&!e.deck&&!e.boss&&!e.post)Object.assign(e,{fled:true,wind:0,target:0})
  return true
 })
 return 'Nearby enemies dispersed'
}
function* inFront(world,q,plane){
 for(let d=plane?5:3;d<=(plane?85:18);d+=plane?4:2){
  for(const angle of [0,-.48,.48,-.94,.94]){
   const yaw=q.yaw+angle,{x,z}=ahead({...q,yaw},d)
   yield {x,z,y:world.atlas.height(x,z),yaw:plane?yaw:yaw+Math.PI/2}
  }
 }
}
function launch(world,spots){
 const {atlas,w}=world,others=Object.values(w.province.vehicles)
 for(const q of spots){
  if(q.y>-.7||others.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<10))continue
  const clear=(d,r)=>{const a=ahead(q,d,r);return atlas.water(a.x,a.z)&&atlas.height(a.x,a.z)<-.5}
  if(clear(0,0)&&clear(4,0)&&clear(-4,0)&&clear(0,5)&&clear(0,-5))return q
 }
}
function put(world,p,o){
 const q=p.soar?.air||p.travel||p.ship
 if(!q)return 'Stand outside first.'
 const {w}=world,land=w.province
 const plane=o.key==='plane',spots=inFront(world,q,plane)
 const at=plane?launch(world,spots):vehicleSite(world,spots,o.key)
 if(!at)return plane?'Face clear water and try again.':'Face open ground and try again.'
 const v=vehicle(++w.serial,o.key,p.id,at)
 if(plane)restFloats(world.atlas,v)
 land.vehicles[v.id]=v
 remember(p,()=>{
  if(land.vehicles[v.id]!==v||v.owner!==p.id)return
  if([...world.active.values()].some(o=>o.travel?.ride===v.id)||loadedTrunk(land,v))return false
  delete land.vehicles[v.id]
  if(land.trunks)delete land.trunks[v.id]
  return true
 })
 return machines[o.key].name+' · '+Math.round(Math.hypot(q.x-v.x,q.z-v.z))+' m ahead'
}
function grant(world,p,o,n,grade,wear){
 const k=o.key,v=world.w.province.vehicles[p.travel?.ride]
 const full='No room in your pack.'
 if(o.op==='gear'||o.pieces){
  const {weight,most}=burden(p)
  const added=(o.pieces||[k]).reduce((n,key)=>n+(hasGear(p,key)?0:gearWeight(key)),0)
  if(weight+added+(isGun(k)?10*(weights.powder+weights.shot):0)>most)return full
 }
 const q=p.soar?.air||p.travel||p.ship
 if(['vehicle','ship','enemy','fighter','animal','raid'].includes(o.op)&&(placed.get(p)?.length||0)>=40)return 'Clear previous placements first.'
 switch(o.op){
  case 'ship':return boat(world,p,o,q)
  case 'enemy':return foe(world,p,o)
  case 'animal':
  case 'fighter':return encounter(world,p,o,q)
  case 'raid':return attack(world,p,q)
  case 'peace':return peace(world,p,q)
  case 'go':{
   if(p.flight||p.travel?.rail||p.travel?.ride||p.travel?.row||p.travel?.aboard||p.ship?.board||p.mate)return 'Step off first.'
   if(p.ship?.bill)return 'Deliver or release your cargo first.'
   const flying=p.soar
   if(!flying)soarAction(world,p,{op:'up'})
   if(!p.soar)return
   soarAction(world,p,{op:'land',x:o.x,z:o.z,yaw:0})
   if(!p.soar)return o.name
   if(!flying)soarAction(world,p,{op:'down'})
   return
  }
  case 'month':seasonAction(world,p,{op:'preview',month:Number(k)});return k==='0'?null:o.name+' preview'
  case 'sky':delete p.testSky;return 'Live sky'
  case 'time':(p.testSky??={}).time=k;return o.name+' preview'
  case 'weather':(p.testSky??={}).front=o.front;return o.name+' preview'
  case 'points':p.skills[k]+=n;return o.name+' +'+n
  case 'talent':
   p.skills[o.skill]=Math.max(p.skills[o.skill],o.rank)
   p.perks[k]=true
   return o.name+' learned'
  case 'pardon':{
   const j=p.justice
   if(j?.until>world.w.time)return 'Finish serving your sentence first.'
   if(j){
    for(const t of Object.values(j.towns||{}))t.fine=0
    p.justice={...paidOff(j),level:0,fine:0}
    pauseWarrant(p)
   }
   return 'Wanted level cleared'
  }
  case 'vehicle':return put(world,p,o)
  case 'goods':
  case 'rounds':
   if(!give(p,o.op==='rounds'?{powder:n,shot:n}:{[k]:n}))return full
   if(o.op==='goods')newItem(p,k)
   return o.name+' × '+n
  case 'gear':
   if(isGun(k)){
    if(!give(p,{powder:10,shot:10}))return full
    ;(p.loaded??={})[k]=guns[k].holds
   }
   issueGear(p,k,o.graded?grade:undefined)
   return o.name+' added'
  case 'set':
  case 'piece':
   if(wear&&p.travel?.swim)return 'Leave the water to put it on.'
   for(const key of o.pieces){
    issueGear(p,key,grade,true)
    if(wear)kitAction(world,p,{type:'wear',kind:key,on:true})
   }
   return o.name+(wear?' equipped':' added')
  case 'heal':
   p.hp=100;cure(p,'cold',...Object.keys(p.ills||{}))
   return 'Full health'
  case 'feed':p.food=100;return 'Fed'
  case 'fuel':
   if(v?.kind!=='plane'||v.owner!==p.id)return 'Get in your floatplane first.'
   v.fuel=boiler;return 'Boiler full'
  case 'repair':{
   if(v?.kind==='plane'&&v.owner===p.id){v.hp=100;return 'Floatplane repaired'}
   const s=p.ship
   if(!s?.active||s.lost||p.mate||p.travel&&!p.travel.deck)return 'Board your ship or floatplane first.'
   s.hp=specs(s).hp;s.rig=100;s.fire=0
   return 'Ship repaired'
  }
 }
}
export function testingAction(world,p,a){
 if(!p.god||p.hp<=0||p.down)return
 const {id,n=1,grade=1,wear=false}=a
 if(id==='undo'||id==='clear')return world.msg(remove(p,id==='clear'),'',p.id)
 const o=testingItems.get(id)
 if(!o||!amounts.includes(n)||!o.stack&&n!==1||!Number.isInteger(grade)||grade<1||grade>(o.graded?BEST:1)||typeof wear!=='boolean'||wear&&!o.pieces)return
 const text=grant(world,p,o,n,grade,wear)
 if(text)world.msg(text,'',p.id)
}
