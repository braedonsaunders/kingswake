import {maxHealth} from '../shared/growth.js'
import {quickFood} from '../shared/consume.js'
import {cargoNames} from '../shared/goods.js'
import {townHere,manages,stockOf} from '../shared/stores.js'
import {roadThreat} from '../shared/marches.js'
import {forecast} from '../shared/skies.js'
import {hunger,chilled,setOf} from '../shared/armour.js'
import {tickConditions} from './conditions.js'
// Hunger and mending. Nobody starves out here, but a body with nothing in it
// heals slowly and not all the way. After a meal it heals fast.
const seen=new WeakMap(),{min,max,round}=Math
export const mend=p=>{const o=p.food<25?{rate:.25,upto:.6*maxHealth(p)}:p.fed>0?{rate:1.5,upto:maxHealth(p)}:{rate:.6,upto:maxHealth(p)};if(chilled(p))o.rate/=2;return o}
export function tickBody(world){
 const now=world.w.time
 if(round(now*10)%5)return
 for(const p of world.active.values()){
  const q=p.travel;let m=seen.get(p);if(!m)seen.set(p,m={hp:p.hp,at:-99,told:p.food<25})
  if(p.hp<m.hp-.01)m.at=now
  tickConditions(world,p,.5,m)
  if(p.worn?.body==='stormBody'&&!(m.glass>now)&&p.hp>0){
   m.glass=now+10
   const here=q||p.ship
   if(here&&setOf(p)==='storm'){
    const {now:sky,next}=forecast(now,here.x,here.z,90)
    if(sky==='clear'&&next.some(o=>o.what==='storm')){
     world.msg('The silver gorget rings  ·  A squall is coming here.','bell',p.id)
     m.glass=now+120
    }
   }
  }
  m.hp=p.hp
  // A page open stops the clock for whoever is alone; a bed or a balloon does not make one hungry.
  // Nobody mends on the ground, or in the stocks.
  if(p.hp<=0||p.down||p.justice?.until>now)m.at=now
  if(!q||p.hp<=0||p.down||p.flight||p.resting||p.soar)continue
  p.food=max(0,round((p.food-(q.swim||q.row&&!q.seat?.022:.015)*hunger(p))*1e3)/1e3)
  if(p.food<25&&!m.told){
   const h=townHere(world.w,p),k=quickFood(p)
   let meal='An inn, a fish or a piece of trail bread'
   if(k)meal='In your pack  ·  '+cargoNames[k]
   else if(manages(h,p)&&stockOf(world.w,h)?.food>=1)meal='Open your inventory by the town fire and take a ration from the store'
   m.told=true;world.msg('You are hungry, and wounds close slowly for it  ·  '+meal,'food',p.id)
  }
  if(p.food>40)m.told=false
  if(p.hp>=maxHealth(p)||now-m.at<7||p.ills?.bleeding||p.ills?.poison||roadThreat(world.w,q))continue
  const {rate,upto}=mend({growth:p.growth,food:p.food,fed:p.fed>now?1:0,chill:p.chill})
  if(p.hp<upto){p.hp=min(upto,round((p.hp+rate*.5)*100)/100);m.hp=p.hp}
 }
}
