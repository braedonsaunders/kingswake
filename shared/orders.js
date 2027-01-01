import * as cutwardens from './orders/cutwardens.js'
import * as shoalwalkers from './orders/shoalwalkers.js'
import * as tidecallers from './orders/tidecallers.js'
import * as redwake from './orders/redwake.js'
import * as wakewrights from './orders/wakewrights.js'

// The jobs themselves enter the ordinary journal. Keep only their ids here.
export const orders=Object.create(null),orderJobs=[]
const members=new Map()
for(const {order,quests,contacts=[]} of [cutwardens,shoalwalkers,tidecallers,redwake,wakewrights]){
 orders[order.id]={...order,quests:quests.map(j=>j.id),contacts:contacts.map(j=>j.id)}
 for(const key of Object.keys(order.greetings||{}))members.set(key,order)
 for(const j of quests){
  if(j.order!==order.id||!Number.isInteger(j.rank)||!order.ranks[j.rank-1]||!j.giver.includes('.'))throw Error('Check order job '+j.id)
  orderJobs.push(j)
 }
 // A port contact is a normal job with a compulsory local hand-in. Only
 // the house sequence counts towards the next rank. Board postings are
 // optional so private offers stay between the player and the contact.
 for(const j of contacts)orderJobs.push(contactJob(order,j))
}
export function contactJob(order,j){
 const rank=j.rank??1
 if(!j.id||!j.steps?.length||!j.turnIn||!Number.isInteger(rank)||!order.ranks[rank-1]||!/^\w+\.(court|local|market)$/.test(j.giver))throw Error('Check port contact '+j.id)
 const {turnIn,...job}=j
 // The host keeps their map position and ordinary conversation. A
 // visiting speaker owns just the offer and the last reply.
 const finish={do:'ask',who:j.giver,text:turnIn}
 if(j.guest)finish.guest=j.guest
 return {...job,order:order.id,rank,contact:true,steps:[...j.steps,finish]}
}
export const reinstatement=60
export function rankOf(p,order){
 const id=typeof order==='string'?order:order?.id
 const card=p?.jobs?.orders?.[id]
 if(!orders[id]||card?.state!=='joined')return 0
 return orders[id].ranks.findLastIndex(r=>card.standing>=r.need)+1
}
export function greeting(p,key){
 const order=members.get(key)
 if(!order)return
 const rank=rankOf(p,order)
 if(rank)return order.greetings?.[key]?.[rank-1]||order.ranks[rank-1].name+'.'
}
