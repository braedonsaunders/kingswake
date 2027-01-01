import {crowns} from '../shared/purse.js'
import {absent} from '../shared/citizens.js'
import {DAY} from '../shared/holds.js'
import {landOf} from '../shared/stores.js'
import {isPen,breeds,pairPrice,nearGate} from '../shared/pens.js'
import {keeperOf,remember} from '../shared/yardTalk.js'
import {managed,offer,trading,bid} from '../shared/livestock.js'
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
  const fed=Math.max(0,Math.min(periods,Math.floor((s.fed-s.at)/interval)))
  const half=Math.ceil(s.n*breed.yield/4)
  food+=half*periods+(Math.ceil(s.n*breed.yield/2)-half)*fed
  if(b.kind==='sheepfold')cloth+=Math.ceil(s.n/2)*periods+Math.floor(s.n/2)*fed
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
 if(b.herd.fed<=w.time+interval)b.herd.fed=w.time+DAY
}
export function livestockAction(world,p,a){
 const {w}=world,v=w.province,b=v.builds.find(b=>b.id===a.id),say=(text,fx='')=>world.msg(text,fx,p.id)
 if(!p.travel||!(p.hp>0)||!isPen(b))return
 if(!managed(v,p,b))return say('Only a manager of this town can change this pen.')
 const h=landOf(v,b),kind=b.kind,breed=breeds[kind]
 collect(w,h,b)
 const s=b.herd
 const remove=()=>{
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
   if(op==='sell'||op==='buy')remember(p,person)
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
  b.herd={n:2,at:w.time,fed:w.time+DAY,birth:w.time+season(kind)}
  return reply('buy','Delivered '+n+' '+(n===1?breed.one:breed.many)+' to '+h.name+' for '+crowns(price)+'.')
 }
 if(!nearGate(p.travel,b))return say('Stand at the pen gate.')
 if(!s)return say('Buy a pair at a farm or harbour first.')
 if(a.op==='feed'){
  if(s.fed>w.time+interval)return say('There is still plenty of feed.')
  feed(w,h,b);return say('Feed added for one day.','feed')
 }
 if(a.op==='meat'){
  if(a.count!==s.n)return say('The number of animals changed. Check the pen again.')
  if(!give(store(w,h),{food:breed.meat}))return say('Make room in the town store first.')
  remove()
  return say(breed.meat+' food added to the town store.')
 }
}
