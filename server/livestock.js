import {ANIMAL_KINDS} from '../shared/animals.js'
import {penYield,ration,canCut,hayDay,rackSize} from '../shared/winterStock.js'
import {frozenFields} from '../shared/season.js'
import {crowns} from '../shared/purse.js'
import {nearNest,nestAt,basket,roostPrice} from '../shared/campHens.js'
import {stockAction} from './stockShips.js'
import {drove,lead,stockCall} from './flocks.js'
import {absent} from '../shared/citizens.js'
import {DAY} from '../shared/holds.js'
import {landOf,manages} from '../shared/stores.js'
import {gate,isPen,breeds,pairPrice,nearGate,countIn,fitsPen,stockCount} from '../shared/pens.js'
import {keeperOf,remember} from '../shared/yardTalk.js'
import {managed,offer,trading,bid,counter} from '../shared/livestock.js'
import {pay,give,store} from './goods.js'

const interval=DAY/2
const season=kind=>kind==='pigsty'||kind==='henHouse'?DAY*2:DAY*3
// Keep time in half days since purchase, not a timer per head. Split a
// long absence only at a birth. Once the pen is full the rest is one sum.
export function collect(w,h,b){
 const s=b.herd
 if(!s||w.time<s.at+interval)return
 const breed=breeds[b.kind],to=store(w,h)
 let food=0,cloth=0
 while(w.time>=s.at+interval){
  const end=s.n>=2&&s.n<breed.max?Math.min(w.time,s.birth):w.time
  const periods=Math.floor((end-s.at)/interval)
  const yieldAtGate=penYield(w,b,periods)
  if(yieldAtGate.used)b.rack-=yieldAtGate.used
  food+=yieldAtGate.food;cloth+=yieldAtGate.cloth
  s.at+=interval*periods
  if(end===s.birth&&s.n>=2&&s.n<breed.max){
   s.n++;s.young=s.birth;s.birth+=season(b.kind)
  }else break
 }
 for(const [k,n] of Object.entries({food,cloth}))if(n){
  const room=Math.max(0,Math.floor(to.room(k)-to.goods[k]))
  if(room)give(to,{[k]:Math.min(room,n)})
 }
}
export function feed(w,h,b){
 if(!b.herd)return
 collect(w,h,b)
 // A visit leaves a day's feed. A keeper need only visit twice a day.
 if(!frozenFields(w)&&b.herd.fed<=w.time+interval)b.herd.fed=w.time+DAY
}
function tendNest(world,p,b,op,say){
 const {w}=world
 if(!nearNest(b,p.travel)||p.down||p.flight||p.soar||!manages(landOf(w.province,b),p))return
 const s=b.roost
 if(op==='hens'){
  if(s)return say('Two hens already live here.')
  const q=nestAt(b)
  for(const o of world.active.values()){
   const t=o.travel
   if(t&&Math.hypot(q.x-t.x,q.z-t.z)<1.37&&Math.abs(t.y-b.y)<2)return say('Step clear of the lean-to first.')
  }
  if(!pay(p,{gold:roostPrice,wood:2}))return say('Bring two wood and '+crowns(roostPrice)+'.')
  b.paid??={}
  b.paid.wood=(b.paid.wood||0)+2
  b.paid.gold=(b.paid.gold||0)+roostPrice
  b.roost={n:2,at:w.time,fed:w.time,eggs:0}
  stockCall(world,q,'cluck')
  return say('The pair will lay here twice a day.')
 }
 if(!s)return
 const {eggs,at}=basket(s,w.time)
 if(op==='eggs'){
  if(!eggs)return say('The nest is empty.')
  if(!give(p,{food:eggs}))return say('Make room in your pack for '+eggs+' food.')
  Object.assign(s,{eggs:0,at})
  stockCall(world,nestAt(b),'cluck')
  return say('Collected '+eggs+' eggs.  ·  +'+eggs+' food')
 }
 if(s.fed>w.time)return say('There is still grain in the run.')
 if(!pay(p,{grain:1}))return say('Bring one grain.')
 Object.assign(s,{eggs,at,fed:w.time+DAY})
 stockCall(world,nestAt(b),'feed')
 return say('The hens will lay twice as many for a day.')
}
export function livestockAction(world,p,a){
 const {w}=world,v=w.province,b=v.builds.find(b=>b.id===a.id),say=(text,fx='')=>world.msg(text,fx,p.id)
 if(!p.travel||!(p.hp>0))return
 if(a.op==='hens'||a.op==='eggs'||a.op==='scatter')return tendNest(world,p,b,a.op,say)
 if(a.op==='load'||a.op==='unload')return stockAction(world,p,a)
 if(a.op==='grain')return lead(world,p,a)
 if(a.op==='trail'||a.op==='deliver'){
  const pen=offer(world.atlas,p.travel,a.from)
  if(!pen||p.travel.ride||p.travel.row||p.travel.swim||p.down||p.flight||p.soar||
    absent(w,pen.id+'.keeper')||!trading(w.time)||a.keeper!==keeperOf(pen).name)return
  if(a.op==='trail'){
   if(p.ship?.stalls?.moving)return say('Wait until the plank is clear.')
   if(p.flock)return say('Bring your other animals home first.')
   const flock=drove(world,p,pen,2)
   if(!flock)return say('The gate is blocked.')
   if(!pay(p,{gold:pairPrice(pen.kind,pen.id)}))return say('You need more coin.')
   p.flock=flock
   stockCall(world,counter(pen),'coin')
   stockCall(world,flock.heads[0])
   return say('Two on foot. Walk behind them or lead with grain.')
  }
  const f=p.flock
  if(!f||!fitsPen(f,pen)||a.count!==f.heads.length)return
  if(countIn(f,pen)<f.heads.length)return say('Bring every animal within nine metres of the gate.')
  const price=bid(pen)*f.heads.length
  if(!give(p,{gold:price}))return
  delete p.flock
  stockCall(world,counter(pen),'coin')
  return say('All delivered.  ·  +'+crowns(price))
 }
 if(!isPen(b))return
 if(!managed(v,p,b))return say('Only a manager of this town can change this pen.')
 const h=landOf(v,b),kind=b.kind,breed=breeds[kind]
 collect(w,h,b)
 const s=b.herd
 const remove=()=>{
  if(s.heads?.length===s.n)s.heads.pop()
  if(--s.n===0)delete b.herd
  else if(s.n<breed.max&&s.birth<w.time+interval)s.birth=w.time+season(kind)
 }
 if(a.op==='buy'||a.op==='sell'){
  const vendor=offer(world.atlas,p.travel,a.from)
  if(!vendor||vendor.kind!==kind||p.travel.ride||p.down||p.flight||p.soar)return
  if(absent(world.w,vendor.id+'.keeper'))return
  const person=keeperOf(vendor)
  if(a.keeper!==person.name)return
  if(!trading(w.time))return say(person.name+' returns at 6 am.')
  const reply=(op,text)=>{
   if(op==='sell'||op==='buy'){
    remember(p,person)
    stockCall(world,counter(vendor),'coin')
    if(op==='buy')stockCall(world,counter(vendor),'hay',.34)
   }
   world.emit({type:'stockkeeper',only:p.id,from:vendor.id,kind,op,text})
  }
  if(a.op==='sell'){
   if(!s||a.count!==s.n)return say('The number of animals changed. Check the pen again.')
   const price=bid(vendor)
   if(!give(p,{gold:price}))return
   remove()
   return reply('sell','Sold one '+breed.one+' from '+h.name+' for '+crowns(price)+'.')
  }
  if(s?.n>=2)return reply('room','There is already a pair in this pen.')
  const n=2-(s?.n||0),price=Math.ceil(pairPrice(kind,vendor.id)*n/2)
  if(a.count!==(s?.n||0))return say('The number of animals changed. Check the pen again.')
  if(!pay(p,{gold:price}))return reply('money','You need '+crowns(price)+'.')
  b.herd={n:2,at:w.time,fed:w.time+DAY,birth:w.time+season(kind),...(s?.heads?{heads:s.heads}:{})}
  return reply('buy','Delivered '+n+' '+(n===1?breed.one:breed.many)+' to '+h.name+' for '+crowns(price)+'.')
 }
 if(!nearGate(p.travel,b))return say('Stand at the pen gate.')
 const diet=ration[kind]
 if(['cut','lee','rack'].includes(a.op)){
  if(p.travel.row||p.travel.swim||p.travel.ride||p.travel.deck||p.down||p.flight||p.soar)return
  if(a.op==='lee'){
   if(!diet.lee||b.lee)return
   if(!pay(p,{wood:3}))return say('Bring three wood for the lee wall.')
   b.lee=true
   stockCall(world,gate(b,-4),'knock')
   return say('The lee wall is up. They can get out of the wind now.')
  }
  if((b.rack||0)>=rackSize)return say('The rack is full.')
  if(a.op==='cut'){
   if(!canCut(w,b))return say('Cut once a day from June through August.')
   b.cut=hayDay(w)
   b.rack=Math.min(rackSize,(b.rack||0)+40)
  }else{
   if((b.rack||0)!==a.stock)return
   if(!pay(p,{[diet.key]:1}))return say('Bring one '+diet.key+'.')
   b.rack=Math.min(rackSize,(b.rack||0)+8)
  }
  stockCall(world,gate(b,4),a.op==='cut'?'hay':'feed')
  return say('Put by for '+b.rack/2+' days of frozen ground.')
 }
 if(a.op==='drive'||a.op==='fold'){
  if(p.travel.row||p.travel.swim||p.flight||p.down||p.soar||p.travel.ride)return
  if(a.count!==(s?.n||0))return say('The number of animals changed. Check the pen again.')
  if(a.op==='drive'){
   if(!s||p.flock||p.ship?.stalls?.moving)return say('Bring your other animals home first.')
   const f=drove(world,p,b,s.n)
   if(!f)return say('Clear space outside the gate.')
   p.flock=f;delete b.herd
   stockCall(world,f.heads[0])
   return say(stockCount(f)+' on foot. Walk behind them or lead with grain.')
  }
  const f=p.flock
  if(!f||!fitsPen(f,b))return
  const n=f.heads.length+(s?.n||0)
  if(n>breed.max)return say('Not enough space in this pen.')
  const here=countIn(f,b)
  if(here!==f.heads.length)return say(here+' of '+f.heads.length+' at the gate. Bring the rest within nine metres.')
  const heads=s?.heads?.slice()||[]
  while(heads.length<(s?.n||0)){const id=++w.serial;heads.push({id,coat:id*.618034%1})}
  for(const {id,coat} of f.heads)heads.push({id,coat})
  b.herd={n,heads,at:s?.at??w.time,fed:s?.fed??w.time,birth:s&&s.birth>w.time?s.birth:w.time+season(kind)}
  delete p.flock
  stockCall(world,gate(b,0),ANIMAL_KINDS[breed.one].sound)
  return say(n+' safely in the pen.')
 }
 if(!s)return say('Buy a pair at a farm or harbour first.')
 if(a.op==='feed'){
  if(frozenFields(w))return say('The pasture is frozen. Fill the rack at the gate.')
  if(s.fed>w.time+interval)return say('There is still plenty of feed.')
  feed(w,h,b);stockCall(world,gate(b,0),'feed');return say('Feed added for one day.')
 }
 if(a.op==='meat'){
  if(a.count!==s.n)return say('The number of animals changed. Check the pen again.')
  if(!give(store(w,h),{food:breed.meat}))return say('Make room in the town store first.')
  remove()
  return say(breed.meat+' food added to the town store.')
 }
}
