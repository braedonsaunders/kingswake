import {consumeLabel,portions} from '../shared/consume.js'
import {pay,makeSupply,spendOne} from './goods.js'
import {needs,supplies,newItem,bindSlot,owns} from '../shared/kit.js'
import {armour,isArmour,hasArmour,wornOf} from '../shared/armour.js'
import {cure} from './conditions.js'
import {eat} from './meals.js'
import {treat} from './medicine.js'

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
  if(eat(game,p,k,spend)||treat(game,p,k,spend))return
  if(k==='dressing'){
   if(p.hp>=100&&!p.ills?.bleeding)return game.msg('Already at full health','',p.id)
   if(!spend())return
   cure(p,'bleeding');p.hp=Math.min(100,p.hp+35)
   return game.msg('Linen dressing used','page',p.id)
  }
  if(k==='trailbread'){
   if(p.hp>=100&&p.food>99)return game.msg('Already well fed','',p.id)
   if(!spend())return
   p.hp=Math.min(100,p.hp+32);p.food=Math.min(100,p.food+46)
   return game.msg('Trail bread  ·  '+p.name,'food',p.id)
  }
  if(k==='stew'?p.fed>w.time&&p.food>=95:p.food>=100)return game.msg('Already well fed','',p.id)
  if(!spend())return
  const before=p.food
  p.food=Math.min(100,p.food+(portions[k]||65))
  if(k==='stew')p.fed=w.time+120
  return game.msg('Food +'+Math.ceil(p.food-before),'food',p.id)
 }
 if(!Object.hasOwn(supplies,k))return
 const item=supplies[k]
 const fail=text=>game.msg(text,'',p.id)
 if(a.type==='pack'){
  const block=needs(w,p,k)
  if(block)return fail(block)
  if(!makeSupply(w,p,item.cost,{[k]:item.batch}))return fail('Make room in your pack first.')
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
