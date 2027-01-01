import {ventures,statement} from '../shared/ventures.js'
import {lakeDay} from '../shared/season.js'
import {barKeys} from '../shared/banking.js'
import {amountOf,fromSilver} from '../shared/purse.js'
import {give,pay} from './goods.js'

// Draw once when the subscription closes. Keep the sealed result out of
// snapshots. A reload must never give a different cargo to the same boat.
export function subscribe(p,id,k,ticket,roll=Math.random()){
 const bank=p.bank??={gold:0,boxes:{}}
 const positions=bank.positions??={}
 if(positions[id]||!pay(p,{[k]:1}))return false
 positions[id]={k,ticket,age:0,weeks:0}
 ;(p.ventureDraws??={})[id]=roll<ventures[id].chance/100
 delete bank.offer
 return true
}

export function ventureAction(world,p,s,a){
 const {w}=world,id=a.venture,k=a.k
 if(typeof id!=='string'||!Object.hasOwn(ventures,id)||!barKeys.includes(k))return
 const v=ventures[id],bank=p.bank??={gold:0,boxes:{}},row=bank.positions?.[id]
 const say=(text,sound='')=>world.msg(text,sound,p.id)
 if(a.op==='collect'){
  if(!row||row.k!==k||row.ticket!==a.quote)return
  const {left,due}=statement(v,row)
  if(left&&!due)return
  if(due&&!give({coins:bank,goods:{},limit:0},{gold:amountOf(fromSilver(due))}))return
  row.weeks=Math.floor(row.age/(7*lakeDay))
  if(!left){
   bank.receipt={id,k,success:row.success}
   delete bank.positions[id]
  }
  return say(v.name+' · '+(due?due+' silver to your account.':'No return.')+(left?'':(' '+(row.success?v.rich:v.wet))),due?'coin':'page')
 }
 if(row||!p.goods[k])return
 if(a.op==='consider'){
  bank.offer={id,k,branch:s.id,ticket:++w.serial,until:w.time+60}
  return
 }
 const o=bank.offer
 if(a.op!=='invest'||!o||o.branch!==s.id||o.id!==id||o.k!==k||o.ticket!==a.quote||o.until<=w.time)return
 if(subscribe(p,id,k,o.ticket))say(v.name+' · One bar subscribed. Collect at any bank.','page')
}

// Count only seconds on this player's watch. A standing server can tick
// through an entire winter without advancing an absent player's contract.
export function tickVentures(world){
 for(const p of world.active.values()){
  const positions=p.bank?.positions
  if(!positions||world.still.has(p.id))continue
  for(const [id,row] of Object.entries(positions)){
   const v=ventures[id],end=lakeDay*v.days
   if(row.age>=end)continue
   row.age++
   if(row.age===end){
    row.success=p.ventureDraws[id]
    delete p.ventureDraws[id]
    world.msg(v.name+' · The final account is ready at any bank.','page',p.id)
   }else if(v.weekly&&row.age%(7*lakeDay)===0){
    world.msg(v.name+' · Your weekly share is waiting at any bank.','coin',p.id)
   }
  }
 }
}
