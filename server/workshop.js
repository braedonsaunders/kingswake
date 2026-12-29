import {gunGoods} from '../shared/arms.js'
import {materials as resources,pay as debit,reward,canBuild} from './goods.js'
import {cabinBase,inRoom,shipLocal} from '../shared/cabins.js'
import {deckhand} from './stations.js'
import {newItem,supplies} from '../shared/kit.js'
import {armour,isArmour,gradeOf,titleOf} from '../shared/armour.js'
import {isWeapon,isAmmo,weaponGrade} from '../shared/weapons.js'
import {atStation,comfort,costOf,duration,furniture,learned,materials,placementError,prerequisites,
 reach,recipes,snap,baseOf,storeyOf,tech,usable,useError} from '../shared/workshop.js'

export function initWorkshop(world){
 world.w.workshop??={known:{},made:{}}
}

const has=(obj,key)=>typeof key==='string'&&Object.hasOwn(obj,key)
const pay=(w,p,cost)=>debit(resources(w,p),cost)

function produce(world,p,b,id){
 const {w}=world,[,,,,key,n]=recipes[id],cost=costOf(p,id),ws=w.workshop
 if(!pay(w,p,cost))return false
 const kit=p.workshop??={}
 const end=w.time+duration(b,n)
 if(has(materials,key)||key==='gold'||has(gunGoods,key))reward(world,p,{[key]:n})
 else if(has(supplies,key)||isAmmo(key)){
  reward(world,p,{[key]:n})
  newItem(p,key)
 }else if(key==='meal'){
  p.hp=Math.min(100,p.hp+60)
  p.food=100
 }else if(key==='fed'||key==='rest'){
  if(key==='rest'){
   p.hp=Math.min(100,p.hp+30+comfort(b)*5)
   kit.rest=w.time+60
  }
  p.fed=Math.max(p.fed||0,end)
 }else if(['both','tools','edge'].includes(key)){
  if(key!=='tools')kit.edge=Math.max(kit.edge||0,end)
  if(key!=='edge')kit.tools=Math.max(kit.tools||0,end)
 }else if(isArmour(key)){
  // Straight on, if there was nothing there before.
  const {at}=armour[key];p.gear[key]=gradeOf(p,key)+1;p.worn??={};if(!p.worn[at])p.worn[at]=key
 }else{
  p.gear[key]=isWeapon(key)?weaponGrade(p,key)+1:true
  if(p.condition)delete p.condition[key]
  newItem(p,key)
 }
 if(!ws.made[id])p.skills.building++
 ws.made[id]=(ws.made[id]||0)+1
 return true
}

export function workshopAction(world,p,a){
 const {w}=world,ws=w.workshop
 const fail=message=>world.msg(message,'',p.id)
 const s=p.ship,ship=typeof a.base==='string'&&a.base.startsWith('cabin:')
 if(p.hp<=0||p.fishing||(!ship&&!p.travel))return fail('Stand near the station first.')
 const local=o=>o.travel?shipLocal(s,o.travel):deckhand(world,o)
 const q=ship?local(p):p.travel
 if(ship&&(!inRoom(s,q)||s.board||s.lost||cabinBase(s).id!==a.base))return fail('Go inside your ship’s cabin first.')
 const [id,level]=ship?[]:baseOf(a.base),bay=!ship&&w.province.builds.find(j=>j.id===id),b=ship?cabinBase(s):bay&&storeyOf(bay,level)
 if(!b)return fail('Stand near a completed hall or deck')
 if(ship&&!s.furniture&&s.id===p.id)b.furniture=s.furniture=b.furniture.map(f=>({...f}))
 if(!reach(b,q))return fail('Stand near a completed hall or deck')
 const item=b.furniture?.find(f=>f.id===a.id)
 const k=a.kind
 if(a.op==='study'){
  if(!has(tech,k)||learned(ws,k))return
  if(prerequisites(ws,k).length)return fail('Study the preceding trades first')
  if(!pay(w,p,tech[k].cost))return fail('More materials needed')
  ws.known[k]=true
  return world.msg(p.name+' discovered '+tech[k].name,'success')
 }
 if(a.op==='craft'){
  if(!item||!has(recipes,k)||!atStation(item.kind).includes(k))return fail('Select a matching station')
  if(!usable(b,item,q))return fail('Step closer to '+furniture[item.kind].name)
  const error=useError(w,p,b,k)
  if(error)return fail(error)
  if(!produce(world,p,b,k))return fail('More materials needed')
  return world.msg((isArmour(recipes[k][4])?titleOf(p,recipes[k][4]):recipes[k][1])+'  ·  Complete','build',p.id)
 }

 if(ship?s.id!==p.id||!b.span:!canBuild(w,p,b))return fail('You cannot change this building.')
 // Moves and packing are conditional on the exact revision selected. Two
 // crew members editing the same room cannot overwrite each other's moves.
 if(a.op==='move'||a.op==='store'){
  if(!item||a.rev!==item.rev)return fail('The crew changed this piece')
  if(a.op==='store'){
   p.stores[item.kind]=(p.stores[item.kind]||0)+1
   b.furniture.splice(b.furniture.indexOf(item),1)
   return world.msg(furniture[item.kind].name+' returned to stores','page',p.id)
  }
 }else if(a.op!=='place')return
 const kind=a.op==='move'?item.kind:k
 if(!has(furniture,kind)||!learned(ws,furniture[kind].need))return fail('Study this design first')
 if(!Number.isFinite(a.x)||!Number.isFinite(a.z)||!Number.isInteger(a.r)||a.r<0||a.r>3)return
 const f={kind,x:snap(a.x),z:snap(a.z),r:a.r}
 if(a.op==='move')f.id=item.id
 const crew=[...world.active.values()].map(player=>ship?player.ship===s&&local(player):player.travel)
 const error=placementError(b,f,crew)
 if(error)return fail(error)
 const design=furniture[kind]
 if(a.op==='move')Object.assign(item,f,{rev:item.rev+1})
 else{
  if((b.furniture?.length||0)>=24)return fail('No more space on this floor')
  if(a.source==='stores'){
   if(!(p.stores[kind]>0))return fail('None left in stores')
   p.stores[kind]--
  }else{
   if(!['buy','make'].includes(a.source))return
   const cost=a.source==='buy'?{gold:design.price}:design.cost
   if(!pay(w,p,cost))return fail('More materials needed')
  }
  ;(level?(bay.upper??={})[level]??=[]:b.furniture??=[]).push({...f,id:++w.serial,rev:0})
 }
 world.msg(p.name+' placed '+design.name,'build')
}
