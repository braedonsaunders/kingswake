import {crowns} from '../shared/purse.js'
import {shores} from '../shared/harbors.js'
import {banned,forbidden,parcelSize,gigNear,illicit,distanceTo,searchAdvice} from '../shared/tradeGoods.js'
import {exchange,hold,pay,give,pack} from './goods.js'
import {wanted} from './justice.js'

const exposed=(p,s)=>banned.some(k=>s.goods?.[k]||p.goods?.[k])
export const searchMessage=(world,p,text,sound='bell')=>{
 for(const q of world.active.values())if(q.ship===p.ship)world.msg(typeof text==='function'?text(q):text,sound,q.id)
}

// The inspection measures the cargo at the time the lids come off.
// Coming alongside concludes it even if the pilot beats the search boat.
export function customs(world,p,s,berth=false){
 const t=world.w.time,d=distanceTo(shores.elm,s)
 if(!berth&&d>480){delete s.search;return}
 const loose=exposed(p,s),closed=illicit(s.pocket?.key)
 if(!loose&&!closed){delete s.search;return}
 if(!berth){
  if(!s.search&&d>380)return
  if(s.search?.passed&&!loose)return
  if(!s.search||s.search.passed){
   s.search={until:t+22}
   return searchMessage(world,p,q=>'Narrow Port customs! “All lids off in twenty-two seconds.” They search the captain’s pack and the hold. '+searchAdvice(s,q)+'.')
  }
  if(s.search.until>t)return
 }
 s.search={passed:true}
 if(!loose){
  if(berth)delete s.search
  return searchMessage(world,p,'“Count the lids again.” A boot stops on the loose board. “Seven. Just as he said. Off you go.”')
 }
 const seized=[]
 for(const key of banned){
  const n=(s.goods?.[key]||0)+(p.goods?.[key]||0)
  if(n&&pay([hold(s),pack(p)],{[key]:n}))seized.push(n+' × '+forbidden[key].name)
 }
 if(!seized.length)return
 wanted(world,p,1,'smuggling')
 searchMessage(world,p,'Narrow Port seized '+seized.join(', ')+'. '+(closed?'They missed the false floor.':'The watch has the captain’s description.'))
}

export function closePocket(s){
 if(s.pocket.dark)delete s.unlit
 delete s.pocket
}

// Share the Shoalwalkers' one compartment and its reserved hold space.
// No rank is required. A gig only trades off the captain’s own ship.
export function clandestine(world,p,action){
 const s=p.ship,lot=s.pocket,gig=gigNear(s),n=parcelSize
 const reply=text=>world.msg(text,'cargo',p.id)
 if(typeof action!=='string')return
 const [op,key]=action.split(':')
 if(op==='lift'&&illicit(lot?.key)){
  if(!give(hold({...s,pocket:null}),{[lot.key]:lot.n}))return reply('Make room in the hold first.')
  closePocket(s)
  return reply('Board lifted. The goods are in plain sight.')
 }
 if(!illicit(key))return
 const name=forbidden[key].name
 if(op==='hide'&&!lot){
  if(!pay(hold(s),{[key]:n}))return reply('Put '+n+' in the hold first.')
  s.pocket={key,n}
  return reply(name+' · '+n+' under the loose board. Keep the rest of the hold clean.')
 }
 if(!gig)return reply('Come within 74 m of the yellow purse.')
 if(gig.port==='elm'&&!s.search?.passed)return reply('Wait for the customs boat to clear your ship.')
 const account={...hold(s),coins:p}
 if(op==='buy'&&gig.buy[key]){
  const gold=gig.buy[key]
  if(!exchange(account,{gold},{[key]:n}))return reply('Check your purse and hold space.')
  return reply(name+' · '+n+' in the hold for '+crowns(gold)+'. Hide them in Orders.')
 }
 if(op==='sell'&&gig.sell[key]){
  const gold=gig.sell[key]
  if(lot?.key===key&&lot.n===n){
   if(!give(p,{gold}))return
   closePocket(s)
  }else if(!exchange(account,{[key]:n},{gold}))return reply('Bring ten in the hold or under the loose board.')
  return reply(gig.name+' · '+crowns(gold)+' for '+n+' × '+name+'.')
 }
}
