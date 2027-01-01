import {remember} from '../shared/market.js'
import {mendName} from './reputation.js'
import {give as credit,pay as debit,reward as award} from './goods.js'
import {
 isPort,traveler,openRealmState,towns,shores,stories,houses,witnesses,petition,missing,quote,
 counter,sale,succession,objectiveFor,bundle,passage,convoyStep,fleetLeg,fleetPort,mediation,resolution,supper,tables
} from '../shared/realm.js'
import {initKit,newItem} from '../shared/kit.js'

export function initRealm(game){
 return game.w.realm??=openRealmState()
}
const ashore=p=>isPort(p.district)&&p.hp>0
const visited=new WeakMap()
function collect(p,r,w){
 const a=p.realm??=traveler(),id=p.district
 if(!ashore(p)){visited.delete(p);return}
 if(visited.get(p)!==id){remember(p,w,id);visited.set(p,id)}
 if(!a.seen.includes(id))a.seen.push(id)
 if(r.moths?.at(-1)?.from===id)a.leg=fleetLeg(r)
 // A second player can always recover an outgoing letter at its origin,
 // but waiting at the destination doesn't move a letter across the lake.
 for(const [key,t] of Object.entries(r.tales)){
  if(t.closed)delete a.letters[key]
  else if(t.choice==null&&key===id)a.letters[key]=1
  else if(t.choice!=null&&stories[key].to===id)a.letters[key]=2
 }
}
export function tickRealm(game){
 const r=initRealm(game)
 for(const p of game.active.values())collect(p,r,game.w)
}
const name=id=>shores[id].name
const record=(r,line)=>{
 r.log.unshift(line)
 if(r.log.length>6)r.log.pop()
}
export function realmAction(game,p,a){
 if(!p||game.active.get(p.id)!==p||a?.type!=='realm'||!(p.hp>0))return
 const w=game.w,r=initRealm(game),id=p.district,op=a.op,k=a.key
 const fail=line=>game.msg(line,'',p.id)
 if(a.rev!==r.rev)return fail('Terms changed · Check the latest entry')
 collect(p,r,w)
 const me=p.realm
 if(op==='track'){
  if(typeof k!=='string'||k.length>16||k&&!objectiveFor(w,p,k))return
  me.track=k
  return
 }
 if(!ashore(p)||a.at!==id)return fail('Make landfall before you deal')
 const town=towns[id],side=town.house
 const local=line=>game.msg(line,'coin',p.id)
 const event=(line,sound='success')=>{record(r,line);game.msg(line,sound)}
 const pay=q=>{
  const why=q.why||missing(p,q.cost)
  if(why){fail(why);return false}
  debit(p,q.cost)
  return true
 }
 if(op==='pack'){
  if(!['near','far'].includes(k)||typeof a.coin!=='boolean')return
  const deal=quote(w,p,id,k,a.coin)
  if(!pay(deal))return
  const {from,to,cost,pay:gold}=deal
  me.bale={from,to,cost,pay:gold}
  me.track='bale'
  local(town.ware+' · Bound for '+name(to))
 }else if(op==='store'){
  if(!me.bale||r.store[id])return
  r.store[id]=me.bale
  me.bale=null
  event(towns[r.store[id].from].ware+' stored at '+name(id),'haul')
 }else if(op==='take'){
  if(me.bale||!r.store[id])return
  me.bale=r.store[id]
  delete r.store[id]
  me.track='bale'
  event('Parcel collected at '+name(id),'haul')
 }else if(op==='sell'||op==='relief'){
  if(!me.bale)return
  const relief=op==='relief',q=sale(w,me.bale,id,relief,p)
  if(q.why)return fail(q.why)
  const {from}=me.bale
  me.bale=null
  award(game,p,q.reward)
  if(q.back)local('Parcel returned · '+bundle(q.reward))
  else{
   r.sales++
   me.delivered++;mendName(p,id,relief?12:5)
   r.calls[id]=(r.calls[id]||0)+1
   if(relief)r.voice[side]++
   event(name(from)+' → '+name(id)+' · '+(relief?'Relief for '+houses[side].name:bundle(q.reward)),'coin')
  }
 }else if(op==='order'){
  const {order}=counter(w,p,id)
  if(!pay(order))return
  initKit(p)
  if(order.batch)award(game,p,{[order.key]:order.batch})
  else p.gear[order.key]=true
  newItem(p,order.key)
  local(order.name+' · '+town.market.name)
 }else if(op==='seal'){
  const q=petition(w,id,p)
  if(!pay(q))return
  r.seals[id]=true
  event(name(id)+' signed · '+town.work)
 }else if(op==='favor'){
  if(r.tales[id])return
  r.tales[id]={}
  me.track=id
  tickRealm(game)
  event(stories[id].name+' · Carry word to '+name(stories[id].to),'page')
 }else if(op==='answer'){
  if(!isPort(k)||![0,1,2].includes(a.choice))return
  const t=r.tales[k],story=stories[k]
  if(!t||story.to!==id||t.choice!=null||me.letters[k]!==1)return
  if(a.choice===2){
   const {why}=mediation(w,p,k)
   if(why)return fail(why)
  }else{
   const win=story.options[a.choice].side,lose=story.options[1-a.choice].side
   r.voice[win]++
   r.voice[lose]--
  }
  t.choice=a.choice
  me.track=k
  tickRealm(game)
  event(story.name+' · '+resolution(k,t.choice).label,'page')
 }else if(op==='return'){
  const t=r.tales[id]
  if(t?.choice==null||t.closed||me.letters[id]!==2)return
  t.closed=true
  credit(p,{gold:4})
  me.friends.push(id)
  tickRealm(game)
  event(stories[id].name+' · Home again · 4 crowns','coin')
 }else if(op==='listen'){
  if(!r.tales[id]?.closed||me.friends.includes(id))return
  me.friends.push(id)
  local('A keepsake · '+stories[id].token)
 }else if(op==='toast'){
  if(!tables[id]||![0,1].includes(a.choice)||supper(p,id).why)return
  me.tables??={}
  me.tables[id]=a.choice
  game.msg(tables[id].name+' · A place at the table','success',p.id)
 }else if(op==='read'){
  const q=witnesses[id]
  if(!q||r.shrines[id]||!Number.isInteger(a.choice)||!q.choices[a.choice])return
  r.shrines[id]=true
  ;(me.did??={})[id]=a.choice
  me.track='wake'
  event(q.name+' · '+q.relic,'page')
 }else if(op==='escort'){
  if(![0,1].includes(a.choice))return
  const q=passage(w,p,a.choice)
  // The player agrees to a specific way of paying. Spending a dressing
  // elsewhere must never silently switch to charging the shared stores.
  if(!q||a.use!==(q.met?q.credit:'')||!pay(q))return
  if(q.consume&&debit(p,{[q.consume]:1})&&!p.goods[q.consume]){
   const slot=p.belt?.indexOf(q.consume)
   if(slot>=0)p.belt[slot]=null
  }
  ;(r.moths??=[]).push({from:id,to:q.to,choice:a.choice})
  me.track='moths'
  tickRealm(game)
  const end=convoyStep(r,p).end
  event('The moth boats · '+(end?q.label:'Bound for '+name(fleetPort(r))),end?'success':'haul')
 }else if(op==='rule'){
  if(id!=='crown'||typeof k!=='string'||!Object.hasOwn(houses,k)||a.confirm!==true)return
  const why=succession(r,k).why
  if(why)return fail(why)
  r.rule=k
  event('High-Anchor · '+houses[k].motion,'toll')
 }else return
 r.rev++
}
