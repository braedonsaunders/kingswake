import {build,park} from './flotilla.js'
import {design} from '../shared/navy.js'
import {muster,officer,companyLimit} from '../shared/officers.js'
import {jobById} from '../shared/jobs.js'
import {shelveJobs,resumeJobs} from './jobs.js'
import {orders,rankOf,reinstatement} from '../shared/orders.js'
import {pay} from './goods.js'

// These cards travel with the saved journal and its revision. A people's
// opinion of the player is a separate account.
export function join(world,p,id,atone=false){
 const order=orders[id]
 if(!order?.quests.length||rankOf(p,id))return false
 const book=p.jobs,card=book.orders?.[id]
 if(atone!==(card?.state==='expelled'))return false
 if(atone&&!pay(p,{gold:reinstatement})){
  world.msg('You need '+reinstatement+' crowns to return.','',p.id)
  return false
 }
 const entry=(book.orders??={})[id]??={standing:0}
 entry.state='joined'
 if(entry.held)resumeJobs(world,p,id)
 book.rev++
 world.msg(order.name+' · '+order.ranks[rankOf(p,id)-1].name,'success',p.id)
 return true
}

export function leave(world,p,id,expelled=false){
 if(!orders[id]||!rankOf(p,id))return false
 shelveJobs(world,p,id)
 p.jobs.orders[id].state=expelled?'expelled':'left'
 p.jobs.rev++
 world.msg(expelled?'Expelled from the '+orders[id].name+'. Returning costs '+reinstatement+' crowns.':'You left the '+orders[id].name+'. Your work is kept.','',p.id)
 return true
}

// Fit the watch into the ordinary fleet. Never sign away the owner's
// cargo, replace a serving captain or put a second copy of a hull in it.
function reliefBoat(world,p){
 const lead=p.own||p.ship
 if(!lead||!p.ships)return
 const choices=['mackinaw','scow','swift','trader']
 const hull=choices.find(k=>lead.hull!==k&&!p.ships.some(o=>o.hull===k))
 let s
 if(hull){
  const port=world.atlas.ports.find(o=>o.id==='veil')
  s=build(p,{hull,name:'Second Bell'},port)
  park(world,p,s,port)
  p.ships.push(s)
  if(!lead.owned.includes(hull))lead.owned.push(hull)
  ;(lead.plans??={})[hull]=design(s)
 }else s=p.ships.find(o=>choices.includes(o.hull)&&!o.officers?.captain)
 if(!s){
  world.msg('Your captains are all posted. Give one the Defend signal in Fleet.','anchor',p.id)
  return
 }
 muster(s).captain=officer('Brass','human','Second Bell')
 if(hull&&p.ships.filter(o=>o.escort).length<companyLimit){
  s.escort=p.id
  s.signal='Defend'
 }
 world.msg('Brass has command of '+s.name+'. Call her from Fleet.','anchor',p.id)
}

export function credit(world,p,id){
 const old=rankOf(p,id)
 if(!old)return
 p.jobs.orders[id].standing++
 const rank=rankOf(p,id)
 if(rank>old){
  if(id==='cutwardens'&&rank===4)reliefBoat(world,p)
  const r=orders[id].ranks[rank-1]
  world.msg(orders[id].name+' · '+r.name+' · '+r.gives,'success',p.id)
 }
}

// Only a charge entered in the watch ledger counts. A warning is free.
export function caughtOnContract(world,p){
 if(!rankOf(p,'cutwardens')||!rankOf(p,'redwake'))return
 if(Object.keys(p.jobs.open).some(id=>jobById(id)?.order==='redwake'))leave(world,p,'cutwardens',true)
}
