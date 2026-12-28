import {pay,makeSupply} from './goods.js'
import {needs,supplies,newItem,bindSlot,owns} from '../shared/kit.js'

export function kitAction(game,p,a){
 const {w}=game,k=a.kind
 if(a.type==='belt')return bindSlot(p,k,a.slot)
 if(typeof k!=='string'||!Object.hasOwn(supplies,k))return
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
 if(k==='dressing'){
  if(p.hp>=100)return fail('Already at full health')
  p.hp=Math.min(100,p.hp+35)
 }else if(k==='stew'){
  if(p.fed>w.time&&p.food>=95)return fail('Already well fed')
  p.food=Math.min(100,p.food+65)
  p.fed=w.time+120
 }else if(k==='wedge'){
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
