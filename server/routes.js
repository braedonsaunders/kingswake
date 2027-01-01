import {crowns} from '../shared/purse.js'
// A route belongs to a landing. The boat carries goods and the unspent sale
// proceeds until she docks. Only the crossing of a counter moves prices.
import {names,runs,charted,farthest,vesselOf,berthOf} from '../shared/barges.js'
import {enlist} from '../shared/traffic.js'
import {jettyEnd} from '../shared/works.js'
import {manages,landOf} from '../shared/stores.js'
import {grades} from '../shared/holds.js'
import {load,barrow,parcel,packed,loadOf,spare,routeError,townOf,isTown,purseLeft,forSale,wantedNow,givesFor,asksFor,priceOf} from '../shared/routes.js'
import {afford,pays,costs,strike,wares} from '../shared/market.js'
import {store,pay,give,exchange} from './goods.js'
import {log} from './townLife.js'

const {min,max,floor,round,hypot}=Math
const order=({to,send,bring})=>({to,send,bring})
function lineOut(l){
 if(!l)return null
 const {load,got,at,n,made,name,go,back,yaw,who,free,receipt}=l
 return {...order(l),load,got,at,n,made,name,go,back,yaw,who,free,receipt,next:l.next?order(l.next):null}
}
export const linesOut=d=>Object.fromEntries(Object.entries(d.lines||{}).map(([id,l])=>[id,lineOut(l)]))
function tell(world,c,b,extra={}){
 world.emit({type:'hold',op:'line',id:c.h.id,b,line:lineOut(c.d.lines[b]),...extra})
}
function muster(world){
 const {province:v}=world.w
 enlist(world.atlas,v.holds.flatMap(h=>Object.entries(v.hearths[h.id].lines||{}).map(([id,l])=>vesselOf(+id,l))))
}
function idle(b){
 const {x,z,yaw,sx,sz}=berthOf(b)
 return {to:'',send:'none',bring:'gold',go:[x,z,x+sx,z+sz],back:[x+sx,z+sz,x,z],yaw}
}
function assign(world,c,b,plan){
 const lines=c.d.lines,old=lines[b]
 if(!plan)delete lines[b]
 else{
  const taken=new Set(Object.values(lines).map(l=>l.name))
  const name=old?.name||names.map((_,i)=>names[(b+i)%names.length]).find(n=>!taken.has(n))
  lines[b]={...plan,name,n:old?.n||0,made:old?.made||0,receipt:old?.receipt,at:0,who:null,load:null,got:null,gold:0}
 }
 tell(world,c,b)
}
export function landings(world,c,initial=false){
 const lines=c.d.lines??={}
 let changed=initial&&Object.keys(lines).length>0
 if(initial)for(const l of Object.values(lines))l.busy=0
 for(const b of c.near())if(b.done&&b.kind==='wharf'&&!lines[b.id]&&landOf(world.w.province,b)===c.h){
  assign(world,c,b.id,idle(b));changed=true
 }
 if(changed)muster(world)
}
const shared=(world,h,t)=>h.owner===t.owner||manages(t,Object.values(world.people).find(p=>p.id===h.owner))
function destination(world,l){
 return isTown(l.to)?townOf(world.w.province,l.to):world.atlas.ports.find(p=>p.id===l.to)
}
// If permission to move goods for free lapses, the boat cannot start spending
// crowns instead. A new commercial route needs an explicit order.
function valid(world,c,l){
 if(!l.to)return true
 const t=destination(world,l)
 if(!t||!isTown(l.to))return !!t
 const v=world.w.province
 if(l.free&&!shared(world,c.h,t))return false
 return v.builds.some(b=>b.id===l.dock&&b.done&&landOf(v,b)===t)
  &&(l.free||v.builds.some(b=>b.kind==='market'&&b.done&&landOf(v,b)===t))
}
function plan(world,c,b,a){
 if(a.to==='')return idle(b)
 const {h,d}=c,v=world.w.province,chart=world.atlas
 const error=routeError(v,h,a,t=>shared(world,h,t))
 if(error)return error
 const t=destination(world,a),town=isTown(a.to)
 if(!t)return 'Choose a harbour.'
 const ports=town?v.builds.filter(o=>o.done&&['wharf','harbour'].includes(o.kind)&&landOf(v,o)===t)
  .map(landing=>({...berthOf(landing),landing})).sort((a,z)=>hypot(a.x-b.x,a.z-b.z)-hypot(z.x-b.x,z.z-b.z)):[t]
 let close=false
 for(const port of ports){
  if(hypot(port.x-b.x,port.z-b.z)>farthest)continue
  close=true
  const old=d.lines[b.id],dock=port.landing?.id
  const way=old?.to===a.to&&old.dock===dock?{go:old.go,back:old.back,yaw:old.yaw}:charted(chart.source||chart,b,port)
  if(way)return {...order(a),...way,dock,free:town&&shared(world,h,t)}
 }
 return close?'No way through to '+t.name+' for a barge.':'Too far for a barge.'
}
export function setRoute(world,c,a){
 const b=c.near().find(b=>b.done&&b.kind==='wharf'&&b.id===a.b)
 if(!b||landOf(world.w.province,b)!==c.h)return 'Choose a finished barge landing.'
 if(!c.d.lines?.[b.id])landings(world,c)
 const l=c.d.lines[b.id],next=plan(world,c,b,a)
 if(typeof next==='string')return next
 if(l.at){
  l.next=next;tell(world,c,b.id)
  return
 }
 if(l.load&&!give(store(world.w,c.h),{[l.load.k]:l.load.n}))return 'Make room in the store for the goods already aboard.'
 assign(world,c,b.id,next);muster(world)
}
export function canLoad(world,c,l,k){
 return !!k&&!l.at&&!l.stop&&(!l.load||l.load.k===k)&&(l.load?.n||0)+parcel(k)<=load&&
  spare(c.d,k,c.d.folk.length)>=parcel(k)&&valid(world,c,l)
}
export function loadBarrow(world,c,b,l,k){
 if(c.d.lines[b.id]!==l||!canLoad(world,c,l,k))return false
 const crane=c.near().some(o=>o.kind==='dockCrane'&&o.done&&Math.hypot(o.x-b.x,o.z-b.z)<=24)
 const on=l.load?.n||0,n=min(crane?2*barrow:barrow,load-on,packed(k,spare(c.d,k,c.d.folk.length)))
 if(!pay(store(world.w,c.h),{[k]:n}))return false
 l.load={k,n:on+n};l.last=world.w.time
 tell(world,c,b.id)
 return true
}
export const cargoFor=(world,c,l)=>l.load?.k||loadOf(world.w,c.d,l,c.d.folk.length)
const beds=c=>max(0,min(3,grades[c.h.grade].most-c.d.folk.length,c.census().beds-c.d.folk.length))
export function castOff(world,c,b,l,q){
 if(c.d.lines[b.id]!==l||!l.to||l.at||l.busy||l.stop||!valid(world,c,l)||q.j!==b.id)return false
 if(!l.load){
  if(l.bring==='folk'){if(!beds(c)||c.d.stock.food<c.d.folk.length)return false}
  else if(l.send!=='none'||!wares[l.bring]||!purchase(world,c,l))return false
 }
 l.at=world.w.time;l.who=q.id;l.sold=false
 tell(world,c,b.id,{ev:'off',port:destination(world,l).name})
 return true
}
// A barge can bring home what the other end refused and fill the remaining
// space with a different good. The two stacks stay distinct until unloaded.
function sell(world,c,l,t,town){
 const s=l.load
 if(!s)return null
 const {k}=s
 let n=s.n,gold=0
 if(town){
  const account=store(world.w,t),room=max(0,account.room(k)-town.stock[k])
  n=min(n,l.free?room:wantedNow(town,k,room))
  if(!n)return null
  if(!l.free){
   gold=givesFor(town,k,n)
   if(!gold)return null
  }
  if(!exchange(account,{gold},{[k]:n}))return null
 }else{
  gold=pays(world.w,l.to,k,n)
  if(!gold)return null
  strike(world.w,l.to,k,n,-1)
 }
 l.gold=gold;l.load=n<s.n?{k,n:s.n-n}:null
 return {k,n}
}
// Check the same quote at departure (for an empty boat) and on arrival.
function purchase(world,c,l){
 const k=l.bring,town=isTown(l.to)&&world.w.province.hearths[destination(world,l).id]
 const funds=l.gold+(world.alone?0:max(0,c.d.stock.gold-max(purseLeft,c.d.kept?.gold||0)))
 let n=load-(l.load?.n||0),cost=0
 if(town){
  if(l.free)n=min(n,spare(town,k,town.folk.length))
  else{
   const price=priceOf(town,k).sell
   if(!price)return
   n=min(n,forSale(town,k,town.folk.length),floor(funds*100/price))
   cost=asksFor(town,k,n)
  }
 }else{
  n=min(n,afford(world.w,l.to,k,funds))
  if(!n)return
  cost=costs(world.w,l.to,k,n)
  if(!cost)return
 }
 if(n>0)return {n,cost}
}
function buy(world,c,l,t,town){
 const k=l.bring
 if(k==='folk'){const n=beds(c);if(n)l.got={k,n};return}
 if(k==='gold')return
 const quote=purchase(world,c,l)
 if(!quote)return
 const {n,cost}=quote
 if(town){
  if(!exchange(store(world.w,t),{[k]:n},{gold:cost}))return
 }else{
  strike(world.w,l.to,k,n,1)
 }
 const extra=max(0,cost-l.gold)
 if(extra&&!pay(store(world.w,c.h),{gold:extra}))throw Error('The barge exceeded its budget')
 l.gold=max(0,l.gold-cost);l.spent=extra;l.got={k,n}
}
function unload(world,c,l){
 const account=store(world.w,c.h)
 let changed=false
 for(const field of ['load','got']){
  const s=l[field];if(!s||s.k==='folk')continue
  const n=min(s.n,account.room(s.k)-account.goods[s.k])
  if(n>0&&give(account,{[s.k]:n})){
   changed=true
   if(n===s.n)l[field]=null
   else l[field]={k:s.k,n:s.n-n}
  }
 }
 return changed
}
function stop(world,c,l){
 if(l.stop)return
 l.stop=true
 if(l.to)log(world,c,l.name+' stopped trading. The route is no longer available.','barge')
}
function finish(world,c,b,id,l){
 const next=l.next
 if(next&&!valid(world,c,next))stop(world,c,l)
 if(!b||next||l.stop){
  assign(world,c,id,!b?null:next&&valid(world,c,next)?next:idle(b))
  muster(world)
 }else tell(world,c,id)
}
export function tickLines(world,c,now){
 const {d}=c
 for(const [key,l] of Object.entries(d.lines)){
  const id=+key,b=world.w.province.builds.find(b=>b.id===id&&b.done&&b.kind==='wharf')
  if(!b||!valid(world,c,l))stop(world,c,l)
  if(!l.at){
   if(!l.stop)continue
   if(unload(world,c,l))tell(world,c,id)
   if(!l.load)finish(world,c,b,id,l)
   continue
  }
  const R=runs(l),t=now-l.at,port=destination(world,l)
  if(t>=R.out&&!l.sold&&!l.stop){
   l.sold=true
   const town=isTown(l.to)&&world.w.province.hearths[port.id]
   const sold=sell(world,c,l,port,town)
   if(sold)l.traded={...sold,gross:l.gold}
   buy(world,c,l,port,town)
   tell(world,c,id,{ev:'sold',port:port.name,sold,gold:l.gold})
  }
  if(t<R.all)continue
  const at=b?jettyEnd(b):c.h
  if(l.got)l.received??=l.got.n
  const changed=unload(world,c,l)
  if(l.load||l.got&&l.got.k!=='folk'){
   if(changed)tell(world,c,id)
   continue
  }
  const got=l.received?{k:l.bring,n:l.received}:null,gold=l.gold,folk=got?.k==='folk'?c.arrive(got.n,at):[]
  if(l.traded){
   const first=!l.receipt
   l.receipt={...l.traded,port:port?.name||l.to,net:gold-(l.spent||0),at:now}
   if(first){
    const {n,k,gross,port:name}=l.receipt
    log(world,c,l.name+' delivered '+n+' '+wares[k].name.toLowerCase()+' to '+name+(gross?' for '+crowns(gross):'')+'.','barge')
   }
   delete l.traded
  }
  if(got?.k==='food')(d.table??={}).away=round(now)
  if(gold)give(store(world.w,c.h),{gold})
  l.made+=gold-(l.spent||0);l.n++
  Object.assign(l,{at:0,who:null,sold:false,gold:0,spent:0,got:null,received:null,home:now})
  tell(world,c,id,{ev:'back',port:port?.name,gold,got,folk,x:at.x,z:at.z})
  if(l.next||l.stop)finish(world,c,b,id,l)
 }
}
