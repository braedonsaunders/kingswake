import {newItem} from '../shared/kit.js'
import {dishes,benefits,isMeal,benefit,browned,roastTime} from '../shared/meals.js'
import {cookFire} from '../shared/cookFire.js'
import {pay,reward} from './goods.js'
import {tickEating} from './kit.js'

export function eat(world,p,k,spend=()=>pay(p,{[k]:1})){
 if(!isMeal(k))return false
 if(p.hp<=0||p.down||!spend())return true
 const {effect,fill,seconds,name}=dishes[k]
 p.food=Math.min(100,p.food+fill)
 // A second serving refreshes the effect. Keep the longer of the two.
 const active=p.dishes??=[],same=active.find(d=>dishes[d.k].effect===effect)
 if(same){same.k=k;same.left=Math.max(same.left,seconds)}
 else{
  if(active.length===2)active.shift()
  active.push({k,left:seconds})
 }
 world.emit({type:'dish',only:p.id,k})
 world.msg(name+' · '+benefits[effect][0]+' for '+Math.ceil((same?.left??seconds)/60)+' minutes','food',p.id)
 return true
}
const cooks=new WeakMap()
export function roast(world,p,a){
 const now=world.w.time,fail=text=>world.msg(text,'',p.id)
 const fire=cookFire(world.atlas,world.w.province,p.travel)
 if(p.down||p.hp<=0||!fire)return fail('Stand closer to a fire.')
 if(a.op==='start'){
  if(cooks.has(p))return
  const k=a.key==='fish'?'spitfish':a.key==='meat'?'roast':null
  if(!k||!(p.goods[a.key]>0))return fail('You need meat or fish in your pack.')
  const job={k,at:now,x:p.travel.x,z:p.travel.z}
  cooks.set(p,job)
  const {x,y,z}=fire
  world.emit({type:'roast',id:p.id,at:now,k,x,y,z,yaw:p.travel.yaw})
 }else if(a.op==='finish'){
  const c=cooks.get(p)
  if(c&&c.at===a.at)serve(world,p,c)
 }
}
function serve(world,p,c){
 cooks.delete(p)
 const q=p.travel,dt=world.w.time-c.at,d=dishes[c.k]
 const ok=q&&!p.down&&p.hp>0&&Math.hypot(q.x-c.x,q.z-c.z)<=3&&cookFire(world.atlas,world.w.province,q)&&pay(p,d.cost)
 if(ok){
  const n=browned(Math.round(dt*10)/10)?2:1
  reward(world,p,{[c.k]:n});newItem(p,c.k)
  world.msg((n===2?'Perfect timing! Two servings of ':'One serving of ')+d.name.toLowerCase()+'.','success',p.id)
 }else world.msg('Cooking stopped. No ingredients used.','',p.id)
 world.emit({type:'roast',id:p.id,end:true})
}
export function tickMeals(world){
 tickEating(world)
 const second=Math.round(world.w.time*10)%10===0
 for(const p of world.active.values()){
  const c=cooks.get(p)
  if(c&&world.w.time>=c.at+roastTime)serve(world,p,c)
  if(!second||!p.dishes?.length||world.still?.has(p.id)||p.down||p.hp<=0)continue
  if(benefit(p,'mend')&&Math.round(world.w.time)%2===0)p.hp=Math.min(100,p.hp+1)
  if(benefit(p,'warm'))p.chill=Math.max(0,(p.chill||0)-2)
  p.dishes=p.dishes.filter(d=>--d.left>0)
 }
}
