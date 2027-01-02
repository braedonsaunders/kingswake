import {askKeeper} from './wordOfMouth.js'
import {dealPrice} from '../shared/bargains.js'
import {learn,perk,maxHealth} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {lotShopAt} from '../shared/lotShops.js'
import {lotScreened} from '../shared/lotRules.js'
import {reportCrime} from './reputation.js'
import {ventureAction,tickVentures} from './ventures.js'
import {bankAction} from './banking.js'
import {earn} from '../shared/regard.js'
import {household,peoples} from '../shared/peoples.js'
import {banks,barKeys,metalCounter,metalPrices} from '../shared/banking.js'
import {crowns,amountOf} from '../shared/purse.js'
import {counterReply} from '../shared/orcCounter.js'
import {waypointAction} from './waypoint.js'
import {wagonSite} from './dealers.js'
import {shopPoint,upgrade,forgePrice,greatCaptain,takesOrders} from '../shared/shops.js'
import {rounds as loaded,isGun,powderLesson} from '../shared/arms.js'
import {DAY} from '../shared/holds.js'
import {peopleNear,witnesses} from './citizens.js'
import {jurisdiction,clear,raiseAlarm,fireBack} from './justice.js'
import {rounds,streetTime} from '../shared/rounds.js'
import {exchange,pay,barter,pack,good,move} from './goods.js'
import {townAt} from '../shared/lakeside.js'
import {fits,pouch} from '../shared/goods.js'
import {stowable,hasGear} from '../shared/equipment.js'
import {newItem} from '../shared/kit.js'
import {vendorsOf,absent,townKey} from '../shared/citizens.js'
import {isArmour} from '../shared/armour.js'
import {threatened,clothesOf,ownsClothes,tryOn,shopHours,shopAt,openShop,cost,buyingPrice,shopDay,remaining,counterAt} from '../shared/shops.js'

// Only the count sold has to travel with the lake. A delivery at seven
// replenishes the shelves. The till carries over, even when it is empty.
export function books(w,s){
 const all=w.shops??={},day=shopDay(w.time)
 const book=all[s.id]??={gold:s.large?240:120}
 if(day!==book.day)Object.assign(book,{day,sold:{}})
 return book
}
const bankIds=Object.keys(banks).map(place=>place+'.bank')
const alarms=new WeakMap()
const raised=p=>p.aim&&isGun(p.tool)&&hasGear(p,p.tool)&&loaded(p)&&!p.reload
function holdUp(world,p,town,s,c,key,reply,at){
 const {w}=world
 const t=s.lot?{...at,y:at.y-1,people:s.people}:raiseAlarm(world,p,town,key)
 if(s.lot)reportCrime(world,p,t,'robbery',8)
 if(!t)return
 const book=books(w,s)
 book.until=w.time+DAY
 book.alarm={at:w.time,role:c.role,by:p.id}
 reply(c.armed?12:10)
 if(!alarms.has(world))alarms.set(world,[])
 alarms.get(world).push(()=>{
  if(w.time<book.alarm.at+1.4)return true
  book.alarm.done=true
  const q=p.travel
  if(!q||world.active.get(p.id)!==p||p.hp<=0||p.down||absent(w,key)||!raised(p))return
  const here=s.lot?lotShopAt(world.atlas,q):shopAt(town,q)
  if(!here||here.s.id!==s.id||threatened(here,town,q)?.role!==c.role)return
  if(c.armed)return void fireBack(world,p,s.lot?null:town,t)
  const gold=book.gold
  if(gold&&!move({coins:book,goods:{},limit:0},p,{gold}))return
  reply(11,gold?crowns(gold):'The till is empty.')
 })
}
export function shopAction(world,p,a){
 const {w}=world,q=p.travel
 if(!q||q.swim||q.deck||q.ride||p.flight||p.hp<=0||p.down||p.justice?.until>w.time)return
 const town=townAt(world.atlas,q.x,q.z),here=shopAt(town,q)||lotShopAt(world.atlas,q)
 if(!here||here.s.id!==a.id||Math.abs(q.y-here.l.y)>.8)return
 const {s,x,z}=here
 if(a.op==='pilfer'){
  if(!s.lot||s.stall||s.inn||shopHours(w.time)||!counterAt(s,x,z)||w.shops?.[s.id]?.until>w.time)return
  const book=books(w,s)
  if(book.raided===book.day||!book.gold)return world.msg('The change drawer is empty.','',p.id)
  const gold=Math.min(book.gold,2)
  if(!move({coins:book,goods:{},limit:0},p,{gold}))return
  book.raided=book.day
  const d=jurisdiction(world,q),near=peopleNear(world,q,26)
  const seen=witnesses(world,p,q,d,[...near,...w.province.justice.guards],clear)
  if(seen)reportCrime(world,p,{...q,people:s.people},'burglary',5,1)
  world.msg('Stolen change  ·  '+crowns(gold)+(seen?'  ·  Spotted':''),'coin',p.id)
  return
 }
 if(!openShop(w,s))return world.msg('The shop is closed.','',p.id)
 const o=s.list.find(o=>o.k===a.k),c=counterAt(s,x,z)
 const shelf=a.op==='buy'&&s.displays.find(d=>d.k===a.k&&Math.hypot(x-d.x,z-d.z)<6.5)
 const rob=a.op==='rob'
 const target=rob&&raised(p)&&threatened(here,town,q)
 if(rob&&(!target||s.bank))return
 if(!shelf&&!c&&!target)return world.msg('Come up to the counter.','',p.id)
 const seller=target||s.counters.find(b=>b.role===(o?.role??a.role))||c||s.counters[0]
 const keeper=seller.key??townKey(town.port.id,town.npc.length+town.paths.length+vendorsOf(town).findIndex(v=>v.keeper===seller.keeper))
 if(absent(w,keeper))return world.msg('The keeper is away.','',p.id)
 const point=shopPoint(here.l,seller.x,seller.z)
 const at={...s.lot?point:town.world(point.x,point.z),y:here.l.y+1}
 if(s.lot&&lotScreened(world.atlas,q,{...at,y:here.l.y}))return
 const ring=(sound='coin')=>world.emit({type:'shoreHit',local:true,sound,v:.66,at})
 if(a.op==='ask'&&!s.bank&&c&&seller===c)return askKeeper(world,p,s,a.k)
 const before=p.gold
 const reply=(line,text='')=>{
  if(!s.bank&&p.gold!==before){
   ring()
   if(!rob)learn(world,p,'speech',practice.deal,'deal:'+keeper)
  }
  world.emit({type:'shop',only:p.id,id:s.id,by:seller.keeper.name,line:counterReply(seller.keeper.name,line)||seller.keeper.lines[line],text})
 }
 if(['consider','invest','collect'].includes(a.op)){
  if(s.bank&&c&&seller===c)ventureAction(world,p,s,a)
  return
 }
 if(['deposit','withdraw','donate'].includes(a.op)){
  if(s.bank&&c&&seller===c)bankAction(world,p,s,a,ring)
  return
 }
 if(['weigh','redeem','sellBar','sellMetal'].includes(a.op)){
  const {k,op}=a,rate=metalPrices(k)?.[metalCounter(s)],bar=barKeys.includes(k)
  if(!rate||!c||seller!==c)return
  if(bar?op==='sellMetal':op!=='sellMetal')return
  const lots=bar?1:a.lots
  if(!Number.isSafeInteger(lots)||lots<1||!Number.isSafeInteger(rate*lots))return
  if(!(p.goods[k]>=lots))return s.bank&&bar?reply(8):undefined
  const gold=amountOf(rate*lots),book=books(w,s)
  if(!s.bank){
   if(bar&&op!=='sellBar')return
   if(!barter([pack(p)],{[k]:lots},{gold},{coins:book,goods:{},limit:Infinity}))return world.msg('The till is short.','',p.id)
   return reply(7,'Received '+crowns(gold))
  }
  if(!bar){
   if(exchange(p,{[k]:lots},{gold})){ring();world.msg('Received '+crowns(gold),'',p.id)}
   return
  }
  const scale=book.scale,held=scale?.until>w.time
  if(a.op==='weigh'){
   if(held&&scale.by!==p.id)return world.msg('Someone else has a bar on the scale.','',p.id)
   ring('metal')
   book.scale={by:p.id,k,at:w.time,until:w.time+40,id:++w.serial}
   return reply(5,'Redeem for '+crowns(gold))
  }
  // The bar stays in the pack until both sides settle together. Moving
  // it, a stale quote or another player's click cannot create a credit.
  if(a.op!=='redeem'||!held||scale.by!==p.id||scale.k!==k||scale.id!==a.quote)return
  if(!exchange(p,{[k]:1},{gold}))return
  delete book.scale
  ring()
  world.msg('Received '+crowns(gold),'',p.id)
  return reply(6+book.day%2,'+'+crowns(gold))
 }
 if(a.op==='gift'){
  const gift=pouch(a.k)
  if(!gift||seller!==c||s.kind==='bank'||p.pouchGifts?.[s.id+c.role])return
  const stalls=s.lot?[]:vendorsOf(town),i=stalls.findIndex(o=>o.keeper===c.keeper)
  const people=s.lot?s.people:household(town,stalls[i],town.npc.length+town.paths.length+i+109)
  if(p.standing?.[people]>=100)return world.msg('They already count you as kin. Keep it.','',p.id)
  if(!pay(p,{[a.k]:1}))return
  ;(p.pouchGifts??={})[s.id+c.role]=a.k
  earn(p,{[people]:gift.trust})
  world.emit({type:'pouch',at,k:a.k,gift:true})
  return world.msg(seller.keeper.name+' accepts the gift · '+peoples[people].many+' +'+gift.trust,'',p.id)
 }
 if(rob)return holdUp(world,p,town,s,target,keeper,reply,at)
 const visits=p.shopVisits??={},key=s.id+seller.role,n=visits[key]||0
 if(a.op==='hello'){
  visits[key]=Math.min(999,n+1)
  return reply(p.justice?.level?4:!n?0:w.time%2400>=1180?2:n>1?3:1)
 }
 if(a.op==='buy'&&a.k==='wagon'&&takesOrders(s)){
  if(!greatCaptain(p))return world.msg('The forge takes orders from captains of a great ship.','',p.id)
  const at=wagonSite(world,town.port.id)
  if(!at)return world.msg('Clear the road by the gate first.','',p.id)
  if(!move(p,{coins:books(w,s),goods:{},limit:Infinity},{gold:forgePrice}))return reply(9)
  Object.assign(at,{id:++w.serial,owner:p.id,cost:forgePrice})
  w.province.vehicles[at.id]=at
  return reply(5,'Your forge wagon stands on the road outside the gate.')
 }
 if(!o)return
 const {k,qty=1}=o,book=books(w,s),till={coins:book,goods:{},limit:Infinity}
 if((o.chart||o.goods||o.horse||o.heal)&&a.op!=='buy')return
 const price=dealPrice(p,s,o),equipment=stowable(k)
 if(a.op==='repair'||a.op==='repairCloth'){
  if(!equipment||!hasGear(p,k)||!(p.condition?.[k]<100))return
  if(a.op==='repairCloth'){
   if(!perk(p,'fairMending')||!c||!pay(p,{cloth:1}))return
   learn(world,p,'speech',practice.deal,'deal:'+keeper)
  }else if(!move(p,till,{gold:3}))return reply(9)
  p.condition[k]=100
  return reply(5,'Repaired')
 }
 if(a.op==='sell'){
  const have=Math.floor((p.goods[k]||0)/qty),each=buyingPrice(s,o)
  if(!good(k)||have<1)return
  const lots=a.all?Math.min(have,each>0?Math.floor(book.gold/each):have):Math.max(1,Math.min(Math.floor(a.lots||1),have))
  if(lots<1)return world.msg('The till is short.','',p.id)
  const gold=each*lots
  if(!barter([pack(p)],{[k]:qty*lots},{gold},till))return world.msg('The till is short.','',p.id)
  if(book.sold[k])book.sold[k]=Math.max(0,book.sold[k]-lots)
  return reply(7+n%2,'Received '+crowns(gold))
 }
 if(a.op!=='buy'||o.onlySell)return
 if(o.wear||o.hat){
  const fit=tryOn(p,o),owned=ownsClothes(p,o)
  if(!fit)return world.msg('This style does not fit.','',p.id)
  if(!owned){
   if(remaining(w,s,o)<=0)return world.msg('Sold out until tomorrow.','',p.id)
   if(!move(p,till,{gold:price}))return reply(9)
   book.sold[k]=(book.sold[k]||0)+1
  }
  const old=clothesOf(p),closet=p.closet??={}
  for(const n of old.wear)closet['wear.'+n]=true
  if(old.hat)closet['hat.'+old.hat.name]=true
  closet[k]=true
  Object.assign(p,fit)
  if(o.tint)p.lining=true
  return reply(5,owned?'Worn':'Paid '+crowns(price))
 }
 if(isArmour(k)&&hasGear(p,k)){
  p.worn=tryOn(p,o).worn
  return reply(5,'Worn')
 }
 if(isGun(k)&&!w.workshop.blackPowder)return world.msg(powderLesson,'',p.id)
 const stock=remaining(w,s,o)
 if(stock<=0)return world.msg('Sold out until tomorrow.','',p.id)
 if(equipment&&hasGear(p,k)&&!upgrade(p,o)&&!(k==='axe'&&!p.gear.axe))return world.msg('You have one already.','',p.id)
 if(o.heal){
  if(!w.province.jobs?.changes?.['deux-boot'])return world.msg('Ask Iris about the leak.','',p.id)
  if(p.hp>=maxHealth(p))return world.msg('In good health.','',p.id)
  if(!move(p,till,{gold:price}))return reply(9)
  p.hp=Math.min(maxHealth(p),p.hp+o.heal)
  book.sold[k]=(book.sold[k]||0)+1
  return reply(5,'Ça fait du bien ! You feel better. The tub squeaks when you move your toes.')
 }
 if(o.horse){
  const mount=wagonSite(world,town.port.id,'horse')
  if(!mount)return world.msg('Clear a space by the gate first.','',p.id)
  if(!move(p,till,{gold:price}))return reply(9)
  Object.assign(mount,{id:++w.serial,owner:p.id,cost:price,name:s.name.split(' ')[0]+' mare'})
  w.province.vehicles[mount.id]=mount
  waypointAction(world,p,{op:'set',...mount,name:mount.name})
  book.sold[k]=(book.sold[k]||0)+1
  return reply(5,'Your horse is waiting at the gate.')
 }
 if(o.chart||o.goods){
  if(o.chart&&w.salvage?.[o.chart.id])return world.msg('Already recovered.','',p.id)
  if(p.gold<price)return reply(9)
  till.goods={...o.goods}
  if(!barter([pack(p)],{gold:price},till.goods,till))return world.msg('No room in your pack.','',p.id)
  if(o.chart)waypointAction(world,p,{op:'set',x:o.chart.x,z:o.chart.z,name:o.name})
  book.sold[k]=(book.sold[k]||0)+1
  return reply(5,o.chart?'Marked on your map.':'Packed for the voyage.')
 }
 const lots=!equipment&&!o.tackle?Math.max(1,Math.min(Math.floor(a.lots||1),stock)):1
 const total=price*lots,amount=qty*lots
 if(p.gold<total)return reply(9)
 if(o.tackle){
  if(!p.angling||p.angling[k]||k==='spoon'&&perk(p,'ashRod'))return
  if(!move(p,till,{gold:price}))return
  p.angling[k]=true
  book.sold[k]=(book.sold[k]||0)+1
  return reply(5,'Fitted to your fishing kit')
 }
 if(!(equipment&&hasGear(p,k)&&upgrade(p,o))&&fits(p,k)<amount)return world.msg('No room in your pack.','',p.id)
 if(equipment){
  if(!move(p,till,{gold:price}))return
  p.gear[k]=o.tier||1
  if(p.condition)delete p.condition[k]
  if(s.elven&&k==='bow'){p.elfbow=true;if(p.condition)delete p.condition[k]}
  if(isArmour(k))p.worn=tryOn(p,o).worn
 }else{
  if(!good(k))return
  till.goods[k]=amount
  if(!barter([pack(p)],{gold:total},{[k]:amount},till))return
 }
 newItem(p,k==='steel'?'sword':k)
 book.sold[k]=(book.sold[k]||0)+lots
 return reply(5+book.sold[k]%2,'Paid '+crowns(total))
}

// Count a regular's purchase once, near the end of their stop. Leave
// the last of anything on the shelf for a traveller.
export function tickShops(world){
 const {w}=world
 const pending=alarms.get(world)
 if(pending?.length)alarms.set(world,pending.filter(f=>f()))
 if(world.beats%10)return
 tickVentures(world)
 for(const id of bankIds){
  const book=w.shops?.[id],scale=book?.scale
  if(!scale)continue
  const p=world.active.get(scale.by),q=p?.travel
  const here=q&&shopAt(townAt(world.atlas,q.x,q.z),q)
  if(!here||here.s.id!==id||!p.goods[scale.k]||!openShop(w,here.s)||scale.until<=w.time||!counterAt(here.s,here.x,here.z))delete book.scale
 }
 if(!shopHours(w.time))return
 const seen=new Set()
 for(const p of world.active.values()){
  const q=p.travel,d=q&&townAt(world.atlas,q.x,q.z)
  if(!d||seen.has(d))continue
  seen.add(d)
  const r=rounds(d)
  for(const {k,index} of r.who){
   const key=townKey(d.port.id,index),law=w.province.justice
   const a=r.at(k,streetTime(law,key,w.time),w.shops)
   if(!a?.errand?.shop||a.walk||a.left>4||a.since<2||absent(w,key)||law?.flights?.[key]?.until>w.time)continue
   const s=d.shops.find(l=>l.shop.id===a.errand.shop).shop
   if(!openShop(w,s)||!s.list.length)continue
   const book=books(w,s),receipt=a.n+':'+k
   if(book.receipt===receipt)continue
   const o=s.list.find(o=>!o.onlySell&&o.base<=10&&remaining(w,s,o)>1)
   if(!o)continue
   const purse=book.neighbours??={gold:72},gold=cost(s,o)
   if(!move({coins:purse,goods:{},limit:0},{coins:book,goods:{},limit:0},{gold}))continue
   book.receipt=receipt
   book.sold[o.k]=(book.sold[o.k]||0)+1
  }
 }
}
