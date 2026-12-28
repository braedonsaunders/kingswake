// Buying and selling over a harbour's counter. The hold of your own ship at the
// pier and the pack on your back count as one: she is loaded first.
import {trades,strike,costs,pays,remember,wares} from '../shared/market.js'
import {holdHere,holdLimit,loadOf,fits} from '../shared/goods.js'
import {pack,hold,exchange,good} from './goods.js'

export function marketAction(world,p,a){
 const {w}=world,id=p.district,fail=t=>world.msg(t,'',p.id)
 if(!trades[id]||!(p.hp>0)||!p.travel)return
 if(a.op==='look')return remember(p,w,id)
 if(!['buy','sell'].includes(a.op)||!good(a.k)||!Object.hasOwn(wares,a.k)||!Number.isInteger(a.n)||a.n<1)return
 const {k,n}=a,name=wares[k].name.toLowerCase(),ship=holdHere(w,p),at=[...(ship?[hold(ship)]:[]),pack(p)]
 if(a.op==='buy'){
  const crowns=costs(w,id,k,n)
  if(!crowns)return fail('Nobody here sells '+name+'.')
  if(p.gold<crowns)return fail('That costs '+crowns+' crowns and you have '+p.gold+'.')
  if(!exchange(at,{gold:crowns},{[k]:n})){
   const room=fits(p,k)+(ship?holdLimit(ship)-loadOf(ship.goods):0)
   return fail('You have room for '+Math.max(0,room)+' more.')
  }
  strike(w,id,k,n,1)
  world.msg('+'+n+' '+name+'  ·  '+crowns+' crowns','coin',p.id)
 }else{
  const crowns=pays(w,id,k,n)
  if(!crowns)return fail('That is not worth a crown yet. Bring a few more.')
  if(!exchange(at,{[k]:n},{gold:crowns}))return fail('You do not have '+n+' '+name+'.')
  strike(w,id,k,n,-1)
  world.msg('Sold '+n+' '+name+'  ·  +'+crowns+' crowns','coin',p.id)
 }
 remember(p,w,id)
}
