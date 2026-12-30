import {peopleNear} from './citizens.js'
import {workerKey,absent,child} from '../shared/citizens.js'
import {weapon,attack,fighterKit,arrowIn,entryOf,fitsSlot,inPack,merit,piece,slots,labelOf,refillRack} from '../shared/kitOut.js'
import {draw,gearOf,racked,stow} from '../shared/gear.js'
import {arrows} from '../shared/weapons.js'
import {chestSize,fits,nearby,shipLoad,holdLimit} from '../shared/goods.js'
import {manages,holdAt} from '../shared/stores.js'
import {townPlaces} from '../shared/townRoom.js'
import {gunDivisions,gunDetail,shipLife,orders,changeWatch,makeRoom,cabinWatch,companyLife} from '../shared/shipLife.js'
import {shipLocal} from '../shared/cabins.js'
import {specs} from '../shared/navy.js'
import {pay,store} from './goods.js'

// Pay only when a shot really leaves the weapon.
export function useRound(world,c,q,hit){
 if(!hit.weapon)return true
 const o=q.kit?.[hit.at]
 if(!o||o.key!==hit.weapon)return false
 if(hit.kind==='melee')return true
 if(o.loaded>0){
  o.loaded--;q.kitRev=(q.kitRev||0)+1
  if(q.id!=null)c.dirty?.add(q)
  return true
 }
 const supply=store(world.w,c.h)
 if(hit.kind==='firearm')return pay(supply,{powder:1,shot:1})
 const k=arrowIn(c.d.stock)
 return !!k&&pay(supply,{[k]:1})
}
// A store can have only one copy on display. Keep the other pieces
// individually, with their condition, for the next person to equip.
function putBack(d,o){
 const rack=d.rack??={}
 if(rack[o.key])(d.spares??=[]).push(o)
 else rack[o.key]=entryOf(o)
}
export function returnKit(world,c,q){
 if(!q.kit)return
 for(const o of Object.values(q.kit))putBack(c.d,o)
 delete q.kit
 q.kitRev=(q.kitRev||0)+1
 c.dirty?.add(q)
}

// The casualty book and the conversation both refer to this same worker.
// Never copy an inventory onto the short-lived figure in a hit test.
export function protectionAt(world,key,kind,gun){
 const v=world.w.province,worker=key.startsWith('worker.'),[,id,i]=key.split('.')
 const q=worker?v.hearths?.[id]?.folk.find(q=>q.id===+i):v.outfits?.[key]
 if(!q?.kit)return
 const f=fighterKit(q)
 return {
  share:gun||['head','arrow','pierce','shot'].includes(kind)?f.shot:f.guard,
  fallen(){
   const owner=!worker&&Object.values(world.people).find(p=>p.id===q.owner)
   const d=v.hearths?.[worker?id:q.home]||owner?.own||owner?.ship
   if(!d)return
   returnKit(world,{d},q)
   if(worker)world.emit({type:'hold',op:'folk',id:+id,list:[q]})
  }
 }
}
const away=(w,h,q)=>q.kid||q.dazed||q.st||absent(w,workerKey(h.id,q.id))
const reach=3.6,visits=new WeakMap(),stale='That has changed hands. Have another look.'
let divisions
function number(s,i){
 if(s.hull==='dreadnought'&&i>=6)return (divisions??=gunDivisions())[i-6]?.number
 if(i<Math.min(9,Math.floor(specs(s).hands/2)+(s.fit.hold==='hammocks'?2:0)))return i+1
}
export function recoverCrew(s){
 for(const i in s.outfits){
  if(s.hp>0&&number(s,+i)<=s.crew)continue
  for(const o of Object.values(s.outfits[i].kit||{}))putBack(s,o)
  delete s.outfits[i]
 }
}
function handAt(s,t,i,feet){
 const o=orders(s,t),division=s.hull==='dreadnought'
 if(division&&i>=6){
  const post=divisions[i-6]
  if(!post.row||o.fight)return gunDetail(post,t,s,o)
  return
 }
 // A hand may be changing watch, making way on a stair or below in the cabin.
 const n=Math.min(division?6:9,s.crew,Math.floor(specs(s).hands/2)+(s.fit.hold==='hammocks'?2:0))
 const watch=Array.from({length:n},(_,j)=>shipLife(s,t,j,o))
 cabinWatch(s,t,watch,o,[feet])
 changeWatch(s,t,watch,o)
 makeRoom(s.hull,watch,[feet],s)
 companyLife(s,t,watch,o)
 return watch[i]
}
// A named ally may be a long way from a store. Only a town they are
// defending supplies ammunition. Until then they have what is in the gun.
function friendAt(world,p,key,sources,place){
 const {w}=world,v=w.province,at=p.travel
 if(!at||typeof key!=='string'||key.length>160||!key.includes('.')||absent(w,key))return
 const t=peopleNear(world,at,reach).find(o=>o.friend&&o.key===key)
 if(!t||child(t)||!(Math.hypot(t.x-at.x,t.z-at.z,t.y-at.y)<=reach))return
 if(t.worker)return where(world,p,{op:'open',hold:t.hold.id,index:t.worker.id})
 const h=holdAt(v,t.x,t.z),d=h&&manages(h,p)&&v.hearths[h.id]
 const q=v.outfits?.[key]||{owner:p.id}
 if(q.owner!==p.id&&(!d||h.id!==q.home)&&Object.keys(q.kit||{}).length)return
 if(d&&place.some(b=>b.at==='store'&&b.hold===h.id&&b.mayTake))sources.push({key:'store',name:'Town store',owner:d})
 return {q,key,sources,home:d?h.id:null,stock:d?.stock||{},name:t.name||'A friend',place:d?h.name:'Away from town',field:!d}
}
// Visiting allies stay at their posts. No extra roster or movement clock.
export function visitingWatch(world,c,now){
 const v=world.w.province,book=v.outfits
 if(!book||now<c.call.nextVisit)return []
 c.call.nextVisit=now+.25
 const out=[]
 for(const t of peopleNear(world,c.h,120)){
  const q=book[t.key]
  if(!t.friend||!q?.kit||child(t)||q.ready>now||absent(world.w,t.key)||holdAt(v,t.x,t.z)!==c.h)continue
  const owner=Object.values(world.people).find(p=>p.id===q.owner)
  if(!manages(c.h,owner))continue
  const hit=fighterKit(q,c.d.stock)
  if(hit.weapon)out.push({q,t,hit})
 }
 return out
}
function where(world,p,a){
 const {w}=world,v=w.province,i=a.index
 if(!(p.hp>0)||p.flight||p.soar||p.down||p.travel?.swim)return
 const place=nearby(w,p),sources=[{key:'pack',name:'Your pack',owner:p}]
 for(const b of place)if(b.at==='chest'&&!b.vehicle&&b.mayTake){
  sources.push({key:'chest'+b.id,name:'Chest',owner:v.builds.find(o=>o.id===b.id)})
  break
 }
 if(a.key!=null)return friendAt(world,p,a.key,sources,place)
 if(!Number.isSafeInteger(i)||i<0)return
 const visit=visits.get(p),same=a.op!=='open'&&visit&&visit.serial===a.serial&&visit.ship===a.ship&&visit.hold===a.hold&&visit.index===i
 if(a.ship!=null){
  const s=p.ship
  if(!s||p.mate||s.id!==a.ship||!(number(s,i)<=s.crew)||s.hp<=0||s.lost)return
  const feet=p.travel?.aboard?shipLocal(s,p.travel):!p.travel&&world.helms.get(p.id)?.deck
  if(!feet)return
  if(!same||visit.hull!==s.hull||Math.hypot(feet.x-visit.x,feet.z-visit.z)>=1.5||w.time>visit.until){
   const post=handAt(s,w.time,i,feet)
   if(!post||post.hidden||!(Math.hypot(post.x-feet.x,post.z-feet.z,post.y-feet.y)<=reach))return
   visits.set(p,{ship:a.ship,index:i,serial:a.serial,hull:s.hull,x:feet.x,z:feet.z,until:w.time+60})
  }
  sources.push({key:'hold',name:'Ship’s hold',owner:s})
  const q=(s.outfits??={})[i]??={}
  return {q,sources,stock:s.goods||{},name:'Crew member '+number(s,i),place:s.name}
 }
 const h=v.holds?.find(o=>o.id===a.hold),d=h&&v.hearths[h.id],q=d?.folk.find(o=>o.id===i),at=p.travel
 if(!q||!manages(h,p)||!at||away(w,h,q))return
 const pos=townPlaces(h,d,w,world.atlas).get(q),storeHere=place.some(b=>b.at==='store'&&b.hold===h.id&&b.mayTake)
 const armoury=storeHere&&v.builds.some(b=>b.done&&b.kind==='store'&&Math.hypot(b.x-at.x,b.z-at.z)<=7)
 if(!armoury&&(!pos||!(Math.hypot(pos.x-at.x,pos.z-at.z)<=reach)))return
 if(storeHere)sources.push({key:'store',name:'Town store',owner:d})
 return {q,h,d,sources,stock:d.stock,armoury,name:q.n,place:h.name}
}
function pieces(source){
 const {key,owner}=source
 const list=key==='pack'?gearOf(owner).map(k=>inPack(owner,k)):racked(owner).map(k=>piece(k,owner.rack[k]))
 return list.concat(owner.spares||[]).filter(o=>Object.keys(slots).some(at=>fitsSlot(o.key,at)))
}
const equal=(o,p)=>o&&p&&o.key===p.key&&o.grade===p.grade&&o.condition===p.condition&&o.issued===p.issued&&o.loaded===p.loaded
// Stage only the inventory fields. A failed swap changes neither the
// pack nor the worker, even if the old piece would exceed the weight limit.
const fields=['gear','issued','worn','condition','belt','tool','stowed','guard','aim','loaded','rack','spares']
function transfer(q,at,source,o){
 if(!source||!Object.hasOwn(slots,at)||o&&!fitsSlot(o.key,at))return stale
 const old=q.kit?.[at],{owner,key}=source
 if(!old&&!o)return stale
 const bag={goods:owner.goods}
 for(const k of fields)if(owner[k]!=null)bag[k]=structuredClone(owner[k])
 if(o){
  if(key==='pack'){
   if(!equal(o,inPack(owner,o.key))||stow(bag,{},o.key))return stale
  }else if(bag.rack?.[o.key]&&equal(o,piece(o.key,bag.rack[o.key])))delete bag.rack[o.key]
  else{
   const j=bag.spares?.findIndex(v=>equal(v,o))??-1
   if(j<0)return stale
   bag.spares.splice(j,1)
  }
 }
 if(o&&key!=='pack')refillRack(bag,o.key)
 if(old){
  const k=old.key
  if(key==='pack'){
   if(!fits(bag,k))return 'Your pack is full.'
   if(bag.gear?.[k]||bag.issued?.[k])return 'You have one already. Choose another place for it.'
   const error=draw(bag,{rack:{[k]:entryOf(old)}},k);if(error)return error
  }else{
   if(key!=='store'&&bag.rack?.[k])return 'There is one of those in there already.'
   if(key==='hold'&&shipLoad(bag)>=holdLimit(owner))return 'The hold is full.'
   if(key.startsWith('chest')&&!fits(bag,k,chestSize(owner)))return 'The chest is full.'
   putBack(bag,old)
  }
 }
 for(const k of fields)if(bag[k]!==undefined)owner[k]=bag[k]
 if(o)(q.kit??={})[at]=o
 else delete q.kit[at]
 q.kitRev=(q.kitRev||0)+1
 return ''
}
function best(c,q){
 let count=0
 for(const at in slots){
  // A blade in reserve still works when the store is out of shot.
  const ranged=at==='second'&&q.kit?.hand&&attack(q.kit.hand,c.stock).kind!=='melee'
  const rank=o=>merit(o,c.stock)+(ranged&&o&&weapon(o.key)&&attack(o,c.stock).kind==='melee'?300:0)
  let value=rank(q.kit?.[at]),take,from
  for(const s of c.sources)for(const o of pieces(s)){
   if(!fitsSlot(o.key,at))continue
   const score=rank(o)
   if(score>value){value=score;take=o;from=s}
  }
  if(take&&!transfer(q,at,from,take))count++
 }
 return count
}
export function kitOut(world,p,a){
 const c=where(world,p,a)
 const answer=extra=>world.emit({type:'kitOut',only:p.id,serial:a.serial,...extra})
 if(!c)return answer({error:'Get closer to the person or the store.'})
 const {q,h,d,stock,place,name,sources,armoury}=c,empty=!Object.keys(q.kit||{}).length
 let message='',reply
 const changed=[]
 if(a.op!=='open'&&a.rev!==(q.kitRev||0))message=stale
 else if(a.op==='all'&&armoury||a.op==='best'){
  let count=0
  for(const hand of a.op==='all'?d.folk:[q]){
   if(h&&away(world.w,h,hand))continue
   const n=best(c,hand)
   if(n){changed.push(hand);count+=n}
  }
  message=count?count+(count===1?' piece fitted.':' pieces fitted.'):'No better gear here.'
 }else if(a.op==='take'||a.op==='give'){
  const from=sources.find(s=>s.key===a.source)
  const o=a.op==='give'&&from&&Number.isSafeInteger(a.item)?pieces(from)[a.item]:null
  const old=q.kit?.[a.slot]
  message=a.op==='give'&&!equal(o,a.piece)?stale:transfer(q,a.slot,from,o)
  if(!message){
   changed.push(q)
   message=labelOf(o||old)+(o?' equipped.':' returned.')
   if(o)reply=o.key==='musket'?'musket':a.slot==='head'?'hat':o.key==='axe'&&o.condition<75?'rusty':undefined
  }
 }
 if(c.key&&changed.length){
  if(empty)q.owner=p.id
  q.home=c.home
  ;(world.w.province.outfits??={})[c.key]=q
 }
 if(h&&changed.length)world.emit({type:'hold',op:'folk',id:h.id,list:changed})
 const ammo={powder:stock.powder||0,shot:stock.shot||0}
 let n=0
 for(const k of arrows)if(k!=='plain'&&stock[k]){ammo[k]=stock[k];n+=stock[k]}
 answer({name,place,field:c.field,ship:a.ship,armoury,rev:q.kitRev||0,kit:q.kit||{},stock:ammo,arrows:n,message,reply,sources:sources.map(s=>({key:s.key,name:s.name,pieces:pieces(s)}))})
}
