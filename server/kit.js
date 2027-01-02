import {learn,maxHealth} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {isMedicine} from '../shared/medicine.js'
import {consumeLabel,portions} from '../shared/consume.js'
import {cargoNames} from '../shared/goods.js'
import {isMeal} from '../shared/meals.js'
import {roadThreat} from '../shared/marches.js'
import {pay,makeSupply,spendOne} from './goods.js'
import {needs,supplies,newItem,bindSlot,owns} from '../shared/kit.js'
import {armour,isArmour,hasArmour,wornOf} from '../shared/armour.js'
import {cure} from './conditions.js'
import {eat} from './meals.js'
import {treat} from './medicine.js'

const eatJobs=new WeakMap()
const isFood=k=>k==='trailbread'||k==='stew'||Object.hasOwn(portions,k)||isMeal(k)
// A few seconds of walking can take a fraction off a full bar.
const full=(p,k)=>p.food>=(k==='food'?95:100)
const fightEatTime=1.8,fightEatCool=18,fightEatCap=2,fightReset=15
const inFight=(w,p)=>!!(p?.travel&&roadThreat(w,p.travel,22)||p?.fightAt>w.time-10||p?.justice?.pursuit)

export function interruptEating(world,target,reason='hit'){
 const p=world?.active?.get(target?.id)||target
 if(!p)return
 if(world?.w)p.fightAt=world.w.time
 if(!p.eating)return
 delete p.eating;eatJobs.delete(p)
 world?.emit({type:'eat',only:p.id,end:true})
 if(reason==='hit')world?.msg('Eating interrupted by a hit','hurt',p.id)
}

function finishFood(game,p,k,spend,combat,plain=false){
 const {w}=game;let spent=false
 const take=()=>{spent=!!spend();return spent}
 if(isMeal(k)){
  eat(game,p,k,take,plain)
 }else if(k==='trailbread'){
  if(p.hp>=maxHealth(p)&&p.food>99)return game.msg('Already well fed','',p.id)
  if(!take())return
  p.food=Math.min(100,p.food+46)
  if(p.hp<maxHealth(p)&&!plain)p.heal={left:Math.max(32,p.heal?.left||0),rate:Math.max(6.4,p.heal?.rate||0)}
  game.msg('Trail bread  ·  '+p.name,'food',p.id)
 }else{
  if(k==='stew'?p.fed>w.time&&p.food>=95:full(p,k))return game.msg('Already well fed','',p.id)
  if(!take())return
  const before=p.food
  p.food=Math.min(100,p.food+(portions[k]||65))
  if(k==='stew')p.fed=w.time+120
  game.msg('Food +'+(Math.ceil(p.food)-Math.ceil(before)),'food',p.id)
 }
 if(spent&&combat){
  const prev=p.ateInFight
  p.ateInFight={count:(prev?.count||0)+1,until:w.time+fightEatCool,lastFight:w.time}
 }
}

export function tickEating(world){
 const w=world.w,now=w.time
 for(const p of world.active.values()){
  if(p.ateInFight){
   if(inFight(w,p))p.ateInFight.lastFight=now
   else if(now-p.ateInFight.lastFight>fightReset&&now>=p.ateInFight.until)delete p.ateInFight
  }
  const job=p.eating
  if(!job)continue
  if(p.hp<=0||p.down||p.flight||p.soar||p.stagger>now){
   delete p.eating;eatJobs.delete(p)
   world.emit({type:'eat',only:p.id,end:true})
   continue
  }
  if(now>=job.until){
   const a=eatJobs.get(p)||{kind:job.k}
   delete p.eating;eatJobs.delete(p)
   finishFood(world,p,job.k,()=>spendOne(world,p,a),!job.plain,job.plain)
  }
 }
}

export function kitAction(game,p,a){
 const {w}=game,k=a.kind
 if(a.type==='belt')return bindSlot(p,k,a.slot)
 // On, if it was off, and off if it was on. A shield is only ever changed for another.
 if(a.type==='wear'){
  if(!isArmour(k)||!hasArmour(p,k)||p.hp<=0||p.down||p.travel?.swim)return
  const {at}=armour[k],off=wornOf(p,at)===k&&a.on!==true
  if(off&&at==='shield')p.worn[at]=null
  else p.worn[at]=off?null:k
  return
 }
 if(typeof k!=='string')return
 if(a.type==='use'&&consumeLabel(k)){
  if(p.hp<=0||p.down)return
  const spend=()=>spendOne(game,p,a)
  if(treat(game,p,k,spend))return
  if(k==='dressing'){
   if(p.hp>=maxHealth(p)&&!p.ills?.bleeding)return game.msg('Already at full health','',p.id)
   if(!spend())return
   cure(p,'bleeding');p.hp=Math.min(maxHealth(p),p.hp+35)
   return game.msg('Linen dressing used','page',p.id)
  }
  if(isFood(k)){
   if(k==='trailbread'&&p.hp>=maxHealth(p)&&p.food>99)return game.msg('Already well fed','',p.id)
   if(k==='stew'&&p.fed>w.time&&p.food>=95)return game.msg('Already well fed','',p.id)
   if(Object.hasOwn(portions,k)&&full(p,k))return game.msg('Already well fed','',p.id)
   if(!inFight(w,p))return finishFood(game,p,k,spend,false)
   if((a.at||'pack')==='pack'&&!(p.goods?.[k]>0))return
   if(p.eating)return game.msg('Already eating','',p.id)
   // Hunger can always be stilled, one bite after another. Only what food
   // heals has a limit in a fight.
   const plain=p.ateInFight?.count>=fightEatCap||p.ateInFight?.until>w.time
   if(plain&&p.food>=95)return game.msg('Food will not heal you again so soon. Use a dressing.','',p.id)
   p.guard=p.aim=false
   p.eating={k,at:w.time,until:w.time+fightEatTime,...plain?{plain}:{}}
   eatJobs.set(p,{at:a.at,id:a.id,cell:a.cell,hold:a.hold,kind:k})
   game.emit({type:'eat',only:p.id,k,for:fightEatTime})
   return game.msg('Eating '+(cargoNames[k]||k)+'...','',p.id)
  }
 }
 if(!Object.hasOwn(supplies,k))return
 const item=supplies[k]
 const fail=text=>game.msg(text,'',p.id)
 if(a.type==='pack'){
  const block=needs(w,p,k)
  if(block)return fail(block)
  if(!makeSupply(w,p,item.cost,{[k]:item.batch}))return fail('Make room in your pack first.')
  if(isMedicine(k)||k==='stew'||k==='trailbread')learn(game,p,'provisioning',practice.pack,k)
  newItem(p,k)
  game.msg(item.name+'  ×  '+item.batch,'build',p.id)
  return
 }
 if(!owns(p,k))return fail('Your pouch is empty')
 if(k==='wedge'){
  if(p.wedge)return fail('Finish the current wedge first')
  p.wedge=3
 }else if(k==='oil'){
  if(p.lamp>w.time)return fail('Lantern already fueled')
  p.lamp=w.time+180
 }
 pay(p,{[k]:1})
 if(!p.goods[k]){
  const slot=p.belt.indexOf(k)
  if(slot>=0)p.belt[slot]=null
 }
 game.msg(item.name+' used',k==='stew'?'food':'page',p.id)
}
