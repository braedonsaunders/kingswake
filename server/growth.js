import {newGrowth,changeCost,choose,spendPoint,beginAs,perk,maxHealth,maxStamina,maxWill} from '../shared/growth.js'
import {offered,marks} from '../shared/beginnings.js'
import {amountOf,fromSilver} from '../shared/purse.js'
import {pay} from './goods.js'
import {trainerAt} from './keepers.js'

// Stamped games from before the Skills book retain their possessions and
// story. The old counters measured different things and buy no new ranks.
export function startGrowth(p){
 if(p.growth)return
 p.growth=newGrowth()
 delete p.skills
 delete p.perks
 if(p.angling)delete p.angling.xp
 for(const entry of Object.values(p.jobs?.open||{})){
  if(entry.base){entry.base.logging=0;entry.base.mining=0}
 }
}

export function growthAction(world,p,a){
 const fail=text=>world.msg(text,'',p.id)
 // A raised maximum arrives full.
 const raise=change=>{
  const hp=maxHealth(p),stamina=maxStamina(p),will=maxWill(p)
  if(!change())return false
  if(p.hp>0)p.hp+=maxHealth(p)-hp
  if(p.stamina!=null)p.stamina+=maxStamina(p)-stamina
  if(p.will!=null)p.will+=maxWill(p)-will
  return true
 }
 if(a.op==='attribute')return raise(()=>spendPoint(p,a.key))
 // Who they were before all this, and that they have been asked.
 if(a.op==='before'){
  if(marks.includes(a.mark))(p.growth.before??={})[a.mark]=true
  return
 }
 if(a.op==='begin')return offered(p,world.w)&&raise(()=>beginAs(p,a.majors,a.give))
 if(a.op==='choose')return choose(p,a.id)
 if(a.op!=='change'||perk(p,a.id))return
 if(!trainerAt(world,p))return fail('Ask at the bar of a town inn.')
 const fee=amountOf(fromSilver(changeCost))
 if(!choose(p,a.id,true,()=>pay(p,{gold:fee})))return fail('Check your choice and your purse. Training costs '+changeCost+' silver.')
 world.msg('Training · '+changeCost+' silver paid','coin',p.id)
}
