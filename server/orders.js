import {jobById} from '../shared/jobs.js'
import {shelveJobs,resumeJobs} from './jobs.js'
import {orders,rankOf,reinstatement} from '../shared/orders.js'
import {pay} from './goods.js'
import {tell} from './places.js'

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

export function credit(world,p,id){
 const old=rankOf(p,id)
 if(!old)return
 p.jobs.orders[id].standing++
 const rank=rankOf(p,id)
 if(rank>old){
  const r=orders[id].ranks[rank-1]
  if(r.keep&&!p.keeps.includes(r.keep)){p.keeps.push(r.keep);tell(world,p)}
  world.msg(orders[id].name+' · '+r.name+' · '+r.gives,'success',p.id)
 }
}

// Only a charge entered in the watch ledger counts. A warning is free.
export function caughtOnContract(world,p){
 if(!rankOf(p,'cutwardens')||!rankOf(p,'redwake'))return
 if(Object.keys(p.jobs.open).some(id=>jobById(id)?.order==='redwake'))leave(world,p,'cutwardens',true)
}
