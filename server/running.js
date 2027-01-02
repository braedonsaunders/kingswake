import {clandestine,closePocket,searchMessage} from './customs.js'
import {illicit} from '../shared/tradeGoods.js'
import {crowns} from '../shared/purse.js'
import {hold,pay,give} from './goods.js'
import {wanted} from './justice.js'
import {believe} from './colours.js'
import {range} from '../shared/navy.js'
import {strike} from '../shared/market.js'
import {runFor,premium} from '../shared/running.js'
import {inspection} from '../shared/shoal.js'
import {rankOf} from '../shared/orders.js'

function inspector(world,s){
 let hand=null,d=225
 for(const a of world.atlas.ports){
  const r=range(a,s)
  if(r<d){hand=a;d=r}
 }
 for(const a of world.w.fleet.enemies){
  if(a.battle||!a.hunt&&(!a.warrant||a.quarry!==s.id||a.withdraw)||a.hp<=0||a.lock)continue
  const r=range(a,s)
  if(r<d&&r<165){hand=a;d=r}
 }
 return hand
}
function seize(world,p){
 const s=p.ship,lot=s.pocket
 closePocket(s)
 wanted(world,p,1,'smuggling')
 searchMessage(world,p,'Seized · '+lot.n+' '+runFor(lot.key).name.toLowerCase()+'. The rest of the hold is yours.','bell')
}
export function runCargo(world,p,action){
 const {w}=world,s=p.ship,r=rankOf(p,'shoalwalkers'),lot=s.pocket
 if(!s.active||s.hp<=0||s.board||p.mate||p.own||p.travel||s.lift||s.ballast)return
 const say=line=>world.msg(line,'cargo',p.id)
 // Every hunted captain can close the lamps, cargo or no cargo.
 if(action==='dark'&&(p.justice?.level||s.shutters||lot&&Math.abs(s.speed)<2.4)){
  if(s.unlit&&!s.shutters&&!lot?.dark)return say('Another hand has the shutters.')
  if(s.unlit){
   if(lot)delete lot.dark
   delete s.shutters;delete s.unlit
  }else{
   if(lot)lot.dark=true
   else s.shutters=true
   s.unlit=true
  }
  return say(s.unlit?'Light out.':'Light showing.')
 }
 if(Math.abs(s.speed)>=2.4)return say('Ease below 5 mph to open the floor or speak to the watch.')
 if(illicit(lot?.key)||typeof action==='string'&&(action.includes(':')||action==='lift'))return clandestine(world,p,action)
 if(!lot){
  const run=runFor(action)
  if(!run||!r)return
  if(range(run,s)<1400)return say('The buyer can see you from here. Seal your cargo at least 1,400 m away.')
  const n=r>=3?100:50
  if(!pay(hold(s),{[run.key]:n}))return say('Put '+n+' in your ship’s hold first.')
  s.pocket={key:run.key,n,lookout:r===5}
  return say(run.name+' under the boards. Take it to '+run.buyer+'.')
 }
 const run=runFor(lot.key)
 if(lot.hail){
  const hand=inspector(world,s)
  if(!hand)return
  if(action==='coin'){
   if(!pay(p,{gold:9}))return say(crowns(9)+'. He counts twice.')
  }else if(action==='lie'){
   const look=believe(world,hand,p)
   if(!look.believed||look.exposed)return seize(world,p)
  }else return say('Answer the watch or slip out of sight first.')
  delete lot.hail
  lot.pass=w.time+65
  return say(action==='lie'?'A sealed consignment for the embassy. The watch salutes.':crowns(9)+' go over the rail. The hand waves you on.')
 }
 if(action==='open'){
  // The reserved space is available again inside this single transaction.
  if(!give(hold({...s,pocket:null}),{[lot.key]:lot.n}))return say('Make room in the hold first.')
  closePocket(s)
  return say('Seal broken. Ordinary freight again.')
 }
 if(action==='sell'&&r&&range(run,s)<=74){
  const paid=strike(w,run.port,lot.key,lot.n,-1,p)
  if(!paid)return
  const gold=premium(paid,w,p)
  give(p,{gold})
  closePocket(s)
  return say(run.buyer+' · '+crowns(gold)+' under the seat.')
 }
}
// Called only for an active ship carrying one sealed consignment.
// One warning per approach. Escaping a hail keeps the cargo and the risk.
export function inspectCargo(world,p){
 const s=p.ship,lot=s.pocket,t=world.w.time
 if(!lot||illicit(lot.key)||!s.active||s.hp<=0||lot.pass>t||s.board)return
 const hand=inspector(world,s)
 if(!hand){delete lot.hail;return}
 const r=rankOf(p,'shoalwalkers'),depth=-world.atlas.height(s.x,s.z)
 const look=inspection(world.w,s),flag=believe(world,hand,p)
 if(look.covered||look.quiet&&depth<(r>=4||p.jobs?.done?.['shoal.onion']?.e==='free'?4.6:2.25)||lot.dark&&look.quiet&&range(hand,s)>135){
  delete lot.hail;return
 }
 if(!lot.hail){
  if(lot.lookout&&r===5){
   lot.lookout=false
   const paid=p.jobs.done['shoal.onion']?.e==='paid'
   const grace=paid?32:18
   lot.pass=t+grace
   return searchMessage(world,p,'Lookout · '+(hand.name||'Patrol')+' has a glass on us. '+grace+' seconds to slip the search.','wood')
  }
  lot.hail={ticks:(r>=3?165:115)+(flag.believed?60:0)}
  return searchMessage(world,p,'Customs! Escape into shallows or fog, or slow and answer in Orders.','bell')
 }
 if(--lot.hail.ticks<=0)seize(world,p)
}
