import {crowns as coinText} from '../shared/purse.js'
import {earn,resident} from '../shared/regard.js'
import {quote,sale,parcels} from '../shared/parcels.js'
// Buying and selling over a harbour's counter. The hold of your own ship at the
// pier and the pack on your back count as one: she is loaded first.
import {trades,strike,costs,pays,remember,wares,role} from '../shared/market.js'
import {holdHere,holdLimit,shipLoad,fits} from '../shared/goods.js'
import {forSale,wantedNow,asksFor,givesFor} from '../shared/routes.js'
import {landOf} from '../shared/stores.js'
import {pack,hold,exchange,good,store,barter,pay,reward} from './goods.js'

const visited=new WeakMap()
export function tickMarkets({w,active}){
 for(const p of active.values())if(visited.get(p)!==p.district){
  visited.set(p,p.district)
  if(Object.hasOwn(trades,p.district))remember(p,w,p.district)
 }
}

export function marketAction(world,p,a){
 const {w}=world,id=p.district,fail=t=>world.msg(t,'',p.id)
 if(!(p.hp>0)||!p.travel)return
 if(a.hold===undefined){
  if(!Object.hasOwn(trades,id))return
  if(a.op==='look')return remember(p,w,id)
  if(a.op==='parcel'){
   if(a.from!==id||p.travel.swim||p.travel.deck||p.travel.row)return
   const store=w.parcels??={},b=p.bale
   if(a.buy&&!b){
    const offer=quote(p,id,a.buy,a.coin===true)
    if(!offer)return
    if(!pay(p,offer.cost))return fail('You cannot spare that much.')
    p.bale=offer
   }else if(a.sell&&b){
    const {match,reward:goods}=sale(b,id)
    reward(world,p,goods)
    if(match)earn(p,{[resident(id,'market')]:1})
    p.bale=null
   }else if(a.store&&b&&!store[id]){
    store[id]=b;p.bale=null
   }else if(a.collect&&!b&&store[id]){
    p.bale=store[id];delete store[id]
   }else return fail('The parcels have changed hands.')
   return world.msg(parcels[(p.bale||b).from][0]+' · '+(a.buy?'Packed':a.collect?'Collected':a.store?'Stored':id===b.from?'Returned':'Sold'),'coin',p.id)
  }
 }
 if(!['buy','sell'].includes(a.op)||!good(a.k)||!Object.hasOwn(wares,a.k)||!Number.isSafeInteger(a.n)||a.n<1)return
 const {k,n}=a,name=wares[k].name.toLowerCase(),ship=holdHere(w,p),at=[...(ship?[hold(ship)]:[]),pack(p)]
 if(a.hold!==undefined){
  const v=w.province,h=v.holds?.find(h=>h.id===a.hold),q=p.travel,d=h&&v.hearths[h.id]
  if(!d||q.swim||q.row||q.deck||p.flight)return fail('Go to the market stall first.')
  const near=v.builds.filter(b=>b.done&&b.kind==='market'&&Math.hypot(b.x-q.x,b.y-q.y,b.z-q.z)<=5&&landOf(v,b)===h)
  if(!near.length)return fail('Move within 5 metres of the market stall.')
  if(!near.some(b=>d.folk.some(o=>o.j===b.id)))return fail('There is no trader at the stall.')
  const town=store(w,h),buy=a.op==='buy'
  const limit=buy?forSale(d,k,d.folk.length):wantedNow(d,k,town.room(k)-d.stock[k])
  if(n>limit)return fail('This town can '+(buy?'sell':'buy')+' only '+limit+' '+name+'.')
  const gold=buy?asksFor(d,k,n):givesFor(d,k,n)
  if(!gold)return fail('Bring enough for at least '+coinText(1)+'.')
  const lot={[k]:n}
  if(!barter(at,buy?{gold}:lot,buy?lot:{gold},town))return fail(buy?'Check your purse and space for the goods.':'You do not have enough '+name+'.')
  return world.msg((buy?'Bought ':'Sold ')+n+' '+name+' for '+coinText(gold)+'.','coin',p.id)
 }
 if(a.op==='buy'){
  const crowns=costs(w,id,k,n,p)
  if(!crowns)return fail('Nobody here sells '+name+'.')
  if(p.gold<crowns)return fail('That costs '+coinText(crowns)+' and you have '+coinText(p.gold)+'.')
  if(!exchange(at,{gold:crowns},{[k]:n})){
   const room=fits(p,k)+(ship?holdLimit(ship)-shipLoad(ship):0)
   return fail('You have room for '+Math.max(0,room)+' more.')
  }
  strike(w,id,k,n,1,p)
  world.msg('+'+n+' '+name+'  ·  '+coinText(crowns),'coin',p.id)
 }else{
  const crowns=pays(w,id,k,n,p)
  if(!crowns)return fail('Bring enough for '+coinText(1)+'.')
  if(!exchange(at,{[k]:n},{gold:crowns}))return fail('You do not have '+n+' '+name+'.')
  strike(w,id,k,n,-1,p)
  if(role(id,k)==='wants'&&crowns>=2)earn(p,{[resident(id,'market')]:1})
  world.msg('Sold '+n+' '+name+'  ·  +'+coinText(crowns),'coin',p.id)
 }
 remember(p,w,id)
}
