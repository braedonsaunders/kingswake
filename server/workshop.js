import {learn,maxHealth,perk} from '../shared/growth.js'
import {offset} from '../shared/navy.js'
import {keepsakes,trophyKey} from '../shared/huntTrophies.js'
import {townAt} from '../shared/lakeside.js'
import {patterns,icePlans,rigs,planFor,planSale,nearFire} from '../shared/iceFleet.js'
const icePatterns=patterns()
import {hutFloors,insideHut} from '../shared/iceRig.js'
import {valuables} from '../shared/goods.js'
import {stock} from '../shared/materials.js'
import {gunGoods} from '../shared/arms.js'
import {materials as resources,pay as debit,reward,canBuild} from './goods.js'
import {ours} from '../shared/clans.js'
import {packFitting,unpackFitting} from './shipRooms.js'
import {shipRoom} from '../shared/shipRooms.js'
import {shipLocal} from '../shared/cabins.js'
import {deckhand} from './stations.js'
import {newItem,supplies} from '../shared/kit.js'
import {armour,isArmour,armourTier,titleOf} from '../shared/armour.js'
import {isWeapon,isAmmo,weaponTier} from '../shared/weapons.js'
import {landOf,DAY} from '../shared/holds.js'
import {roadThreat} from '../shared/marches.js'
import {resyncHold} from './holds.js'
import {seats,atStation,comfort,costOf,tiered,nextTier,duration,furniture,learned,materials,placementError,prerequisites,
 reach,within,recipes,snap,baseOf,storeyOf,tech,usable,useError} from '../shared/workshop.js'

// Mark the award on the gift
// itself so a trophy placed in somebody else's hall never duplicates.
export function giveTrophies(p){
 for(const key in p.gifts){
  const won=p.gifts[key]
  if(!won||won.trophy||!Object.hasOwn(keepsakes,key))continue
  const id=trophyKey(key),stores=p.stores
  stores[id]=(stores[id]||0)+1
  p.gifts[key]={...won,trophy:true}
 }
}
function learnRig(p,k){
 const kit=p.workshop??={}
 ;(kit.icePlans??={})[k]=true
}
const has=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key)
const pay=(w,p,cost)=>debit(resources(w,p),cost)

// A newly made piece goes straight on if its place is empty.
export function issueGear(p,key,tier,pack=false){
 if(isArmour(key)){
  const {at}=armour[key]
  if(!armour[key].free)p.gear[key]=tier??armourTier(p,key)+1
  if(!pack&&!p.worn[at])p.worn[at]=key
 }else{
  p.gear[key]=tier??(isWeapon(key)?weaponTier(p,key)+1:true)
  if(p.condition)delete p.condition[key]
  newItem(p,key)
 }
}

const offcuts={
 pins:['pinBark',{cloth1:1}],cast:['castCoal',{forgeCoal:1}],spin:['loomRag',{dressing:1}],
 recast:['recastPeg',{peg:2}],parts:['powderCase',{ammo:3}],mat:['loomThread',{cloth:1}]
}
function produce(world,p,b,id,t=nextTier(p,id),binding=t,splints=false){
 const {w}=world,[,,,,key,n]=recipes[id],cost=costOf(p,id,t,binding,splints),ws=w.workshop
 if(!pay(w,p,cost))return false
 const kit=p.workshop??={}
 const end=w.time+duration(b,n)
 if(key==='forgeCoal')reward(world,p,{[key]:n})
 else if(Object.hasOwn(icePatterns,key))kit[key]=(kit[key]||0)+1
 else if(has(valuables,key)||has(stock,key)||has(materials,key)||key==='gold'||has(gunGoods,key))reward(world,p,{[key]:n})
 else if(has(supplies,key)||isAmmo(key)){
  reward(world,p,{[key]:n})
  newItem(p,key)
 }else if(key==='meal'){
  p.hp=Math.min(maxHealth(p),p.hp+60)
  p.food=100
 }else if(key==='fed'||key==='rest'){
  if(key==='rest'){
   p.hp=Math.min(maxHealth(p),p.hp+30+comfort(b)*5)
   kit.rest=w.time+60
  }
  p.fed=Math.max(p.fed||0,end)
 }else if(['both','tools','edge'].includes(key)){
  if(key!=='tools')kit.edge=Math.max(kit.edge||0,end)
  if(key!=='edge')kit.tools=Math.max(kit.tools||0,end)
 }else{
  issueGear(p,key,tiered(key)?t:undefined)
  if(id==='elfbow')p.elfbow=true
 }
 const [station]=recipes[id]
 if(id==='sharpen'&&perk(p,'honeBoth'))kit.edge=Math.max(kit.edge||0,end)
 if(isWeapon(key)&&perk(p,'bladeHone'))kit.edge=Math.max(kit.edge||0,w.time+180)
 const extra=offcuts[id]
 if(extra&&perk(p,extra[0]))reward(world,p,extra[1])
 if(isArmour(key)&&perk(p,'armourLining'))reward(world,p,{dressing:1})
 if(station==='pot'||station==='still'||supplies[key]?.skill==='Medicine'){
  learn(world,p,'provisioning',36,'brew:'+key)
 }else if(Object.values(cost).some(n=>n>0)){
  learn(world,p,id==='ribs'?'shipwright':'crafting',tiered(key)||id==='ribs'?50:14,'make:'+id)
 }
 ws.made[id]=(ws.made[id]||0)+1
 return true
}

export function workshopAction(world,p,a){
 const {w}=world,ws=w.workshop
 const fail=message=>world.msg(message,'',p.id)
 const s=p.ship,ship=typeof a.base==='string'&&a.base.startsWith('cabin:')
 if(p.hp<=0||p.fishing||(!ship&&!p.travel))return fail('Stand near the station first.')
 if(a.op==='icePlan'||a.op==='campCraft'){
  const q=p.travel,k=a.kind
  if(!q||q.ride||q.row||q.deck||q.aboard||q.swim||p.preview||p.down||p.flight)return
  if(a.op==='icePlan'){
   if(!has(icePlans,k)||!planSale(p,k,townAt(world.atlas,q.x,q.z)?.port.id))return
   if(!debit(p,{gold:icePlans[k].price}))return fail('Bring the price of the plans.')
   learnRig(p,k)
   return world.msg('Plans learned · '+rigs[k].name,'page',p.id)
  }
  const fire=nearFire(w,q)
  if(!fire||planFor(k)!=='runner')return
  const issue=useError(w,p,fire,k)
  if(issue)return fail(issue)
  if(produce(world,p,fire,k))world.msg(recipes[k][1]+' · Complete','build',p.id)
  return
 }
 const local=o=>o.travel?shipLocal(s,o.travel):deckhand(world,o)
 const q=ship?local(p):p.travel
 const room=ship&&shipRoom(s,q)
 if(ship&&(!room||s.board||s.lost||room.id!==a.base))return fail('Stand on the same deck as the station.')
 const [id,level]=ship?[]:baseOf(a.base),bay=!ship&&(w.province.builds.find(j=>j.id===id)||hutFloors(w.province).find(h=>h.id===id&&insideHut(h,q))),b=ship?room:bay&&storeyOf(bay,level)
 if(!b)return fail('Stand near a completed hall or deck')
 if(ship&&!ours(s.id,p))return fail('Only the captain and clan can use these fittings.')
 if(ship){
  const key=b.key
  if(!s[key])b.furniture=s[key]=b.furniture.map(f=>({...f}))
 }
 if(!(['place','move','store'].includes(a.op)?within:reach)(b,q))return fail('Stand near a completed hall or deck')
 const item=b.furniture?.find(f=>f.id===a.id)
 const k=a.kind
 if(a.op==='sit'&&ship){
  if(p.travel||!item||!seats.includes(item.kind)||!usable(b,item,q))return fail('Stand closer to the seat while under way.')
  if([...world.helms.values()].some(c=>c.deck?.seated?.id===item.id))return fail('Someone is sitting there.')
  q.seated={id:item.id,x:item.x,z:item.z,top:(item.rise||0)+.49,yaw:Math.PI-item.r*Math.PI/2}
  return
 }
 if(a.op==='study'){
  if(!has(tech,k)||learned(ws,k))return
  if(prerequisites(ws,k).length)return fail('Study the preceding trades first')
  if(!pay(w,p,tech[k].cost))return fail('More materials needed')
  ws.known[k]=true
  learn(world,p,'crafting',55,'study:'+k)
  return world.msg(p.name+' discovered '+tech[k].name,'success')
 }
 if(a.op==='sleep'){
  if(!item||!['cot','bed'].includes(item.kind))return fail('Select a bed')
  if(!usable(b,item,q))return fail('Step closer to '+furniture[item.kind].name)
  if(!ship&&roadThreat(w,q))return fail('Not with steel drawn on you')
  const tod=((w.time%DAY)+DAY)%DAY,left=((34-tod)%DAY+DAY)%DAY
  if(left<120)return fail('It is as good as morning already')
  const h=!ship&&landOf(w.province,b),holdId=ship?'ship:'+s.id:h?h.id:'bed:'+(bay?.id||b.id)
  p.hp=maxHealth(p);p.resting=holdId
  const up=[...world.active.values()].filter(o=>!o.resting&&!world.still?.has(o.id))
  if(up.length)world.msg(p.name+' has turned in. The night will pass when '+up.map(o=>o.name).join(' and ')+' does the same.','')
  else{world.rest={till:w.time+left,hold:holdId};world.emit({type:'rest',on:true,till:world.rest.till,from:w.time,hold:holdId})}
  return
 }
 if(b.kind==='iceHut'&&(a.op==='bed'||item?.fixed&&['move','store'].includes(a.op)))return fail('This stays with the hut.')
 if(a.op==='bed'){
  if(!item||!['cot','bed'].includes(item.kind)||ship)return
  if(!canBuild(w,p,b))return fail('You cannot change this building.')
  const h=landOf(w.province,b)
  if(a.keep){
   item.keep=true;delete item.for;item.rev=(item.rev||0)+1
   if(h)resyncHold(world,bay||b)
   return world.msg('Kept this '+furniture[item.kind].name.toLowerCase()+' for yourself','page',p.id)
  }
  if(a.for){
   const folk=h&&w.province.hearths?.[h.id]?.folk,who=folk?.find(o=>o.id===a.for)
   if(!who)return fail('Choose someone who lives here')
   for(const o of w.province.builds)if(o.kind==='deck'&&landOf(w.province,o)===h){
    for(const f of [...(o.furniture||[]),...Object.values(o.upper||{}).flat()])if(f!==item&&f.for===who.id){delete f.for;f.rev=(f.rev||0)+1}
   }
   delete item.keep;item.for=who.id;item.rev=(item.rev||0)+1
   resyncHold(world,bay||b)
   return world.msg('Gave this '+furniture[item.kind].name.toLowerCase()+' to '+who.n,'page',p.id)
  }
  delete item.keep;delete item.for;item.rev=(item.rev||0)+1
  if(h)resyncHold(world,bay||b)
  return world.msg(furniture[item.kind].name+' is open to any resident','page',p.id)
 }
 if(a.op==='craft'){
  if(!item||!has(recipes,k)||!atStation(item.kind).includes(k))return fail('Select a matching station')
  if(!usable(b,item,q))return fail('Step closer to '+furniture[item.kind].name)
  const error=useError(w,p,b,k,a.tier,a.binding,a.splints)
  if(error)return fail(error)
  if(!produce(world,p,b,k,a.tier,a.binding,a.splints))return fail('More materials needed')
  return world.msg((isArmour(recipes[k][4])?titleOf(p,recipes[k][4]):recipes[k][1])+'  ·  Complete','build',p.id)
 }

 if(ship?!b.span:!canBuild(w,p,b))return fail('You cannot change this building.')
 function mountSound(f,sound){
  const {x,z}=ship?offset(s,f.x,f.z):f
  world.emit({type:'shoreHit',local:true,sound,v:.74,at:{x,y:b.y+(f.rise||0)+1,z}})
 }
 // Moves and packing are conditional on the exact revision selected. Two
 // crew members editing the same room cannot overwrite each other's moves.
 if(a.op==='move'||a.op==='store'){
  if(!item||item.id<0||a.rev!==item.rev)return fail('The crew changed this piece')
  if(ship&&[...world.helms.values()].some(c=>c.deck?.seated?.id===item.id))return fail('Someone is sitting there.')
  if(ship&&s.id!==p.id&&item.maker!==p.id)return fail('Ask the captain to move that piece.')
  if(a.op==='store'){
   if(ship)packFitting(Object.values(world.people).find(o=>o.id===item.maker)||p,item)
   else p.stores[item.kind]=(p.stores[item.kind]||0)+1
   b.furniture.splice(b.furniture.indexOf(item),1)
   if(!ship&&b.kind!=='iceHut')resyncHold(world,bay||b)
   if(furniture[item.kind].trophy)mountSound(item,'lift')
   return world.msg(furniture[item.kind].name+' returned to stores','page',p.id)
  }
 }else if(a.op!=='place')return
 const kind=a.op==='move'?item.kind:k
 if(!has(furniture,kind)||!learned(ws,furniture[kind].need))return fail('Study this design first')
 if(!Number.isFinite(a.x)||!Number.isFinite(a.z)||!Number.isInteger(a.r)||a.r<0||a.r>3)return
 const f={kind,x:snap(a.x),z:snap(a.z),r:a.r}
 if(a.hung||item?.hung)f.hung=a.hung===true
 if(a.rise||item?.rise)f.rise=a.rise||0
 if(ship&&Math.hypot(f.x-q.x,f.z-q.z)>11)return fail('Move closer to the spot.')
 if(a.op==='move')f.id=item.id
 const crew=[...world.active.values()].map(player=>ship?player.ship===s&&local(player):player.travel)
 const error=placementError(b,f,crew)
 if(error)return fail(error)
 const design=furniture[kind]
 if(a.op==='move')Object.assign(item,f,{rev:item.rev+1})
 else{
  if(!ship&&(b.furniture?.length||0)>=24)return fail('No more space on this floor')
  if(a.source==='stores'){
   if(!(p.stores[kind]>0))return fail('None left in stores')
   if(!ship&&p.stores[kind]<=p.packedFittings?.filter(f=>f.kind===kind).length)return fail('Unpack this locker aboard and empty it first.')
   p.stores[kind]--
  }else{
   if(design.gift)return fail('Earn this from the hunt first.')
   if(design.trophy)return fail(kind.startsWith('replica-')?'Release this fish first':'Earned from a stronghold strongroom chest')
   if(!['buy','make'].includes(a.source))return
   const cost=a.source==='buy'?{gold:design.price}:design.cost
   if(!pay(w,p,cost))return fail('More materials needed')
   if(a.source==='make'||ship)learn(world,p,ship?'shipwright':'crafting',24,'furnish:'+kind)
  }
  if(ship){
   if(p.id!==s.id)f.maker=p.id
   unpackFitting(p,f,a.source==='stores')
  }
  ;(level?(bay.upper??={})[level]??=[]:b.furniture??=[]).push({...f,id:++w.serial,rev:0})
 }
 if(!ship&&b.kind!=='iceHut')resyncHold(world,bay||b)
 if(design.trophy)mountSound(f,'knock')
 world.msg(p.name+' placed '+design.name,design.trophy?'':'build')
}
