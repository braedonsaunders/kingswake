import {perk,learn,maxHealth,maxStamina} from '../shared/growth.js'
import {lifeRate,practice} from '../shared/life.js'
import {worked} from './westWaters.js'
import {medicines,isMedicine,herbs} from '../shared/medicine.js'
import {herbById,standing,arm,again,yieldOf} from '../shared/herbs.js'
import {ammo} from '../shared/weapons.js'
import {pay,gather} from './goods.js'
import {cure} from './conditions.js'
// Taken from the pack, from the belt or straight out of the hand. Says why
// when it would be wasted, and then it is not used.
export function treat(world,p,k,spend=()=>pay(p,{[k]:1})){
 if(!isMedicine(k))return false
 const m=medicines[k],[kind,seconds]=m.guard||[],fail=text=>world.msg(text,'',p.id)
 if(p.hp<=0||p.down)return true
 const ill=(m.stops||[]).some(s=>s==='cold'?p.chill>=1:p.ills?.[s])
 if(m.heal&&p.hp>=maxHealth(p)&&!ill){fail('Already at full health');return true}
 if(kind&&(p.guards?.[kind]||0)>seconds-10&&!ill){fail('Already working');return true}
 if(!spend())return true
 cure(p,...(m.stops||[]))
 if(k==='poultice'&&perk(p,'cleanCloth'))(p.guards??={}).bleeding=Math.max(p.guards.bleeding||0,lifeRate.seal)
 if(k==='tonic')p.stamina=Math.min(maxStamina(p),p.stamina+60)
 if(m.heal)p.heal={left:m.heal,rate:Math.max(m.rate,p.heal?.rate||0)}
 if(kind)(p.guards??={})[kind]=seconds
 if(!p.goods[k]){const slot=p.belt?.indexOf(k)??-1;if(slot>=0)p.belt[slot]=null}
 world.emit({type:'dose',only:p.id,k})
 world.msg(m.name+' · '+m.desc,'page',p.id)
 return true
}
const uses=k=>{const l=[...Object.values(medicines).filter(m=>m.cost[k]).map(m=>m.name.toLowerCase()),...Object.values(ammo).filter(m=>m.cost[k]).map(m=>m.name.toLowerCase())];return l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]}
export function pickHerb(world,p,a){
 const w=world.w,v=w.province,q=p.travel,h=herbById(world.atlas.source||world.atlas,a.id)
 if(!h||!q||q.swim||q.deck||p.hp<=0||p.down||Math.hypot(h.x-q.x,h.z-q.z)>arm+.6||Math.abs(q.y-h.y)>2.2||!standing(w,h))return
 const n=yieldOf(h);if(!gather(world,p,{[h.k]:n}))return
 if(h.k==='willow')worked(world,p,'willow')
 const book=v.picked??={};book[h.id]=Math.round(w.time+again)
 for(const id in book)if(book[id]<=w.time)delete book[id]
 world.emit({type:'pick',id:p.id,k:h.k,at:{x:h.x,y:h.y,z:h.z}})
 learn(world,p,'survival',practice.plant,h.id)
 if(!p.seen?.[h.k]||perk(p,'plantLore')){(p.seen??={})[h.k]=1;world.msg(herbs[h.k].name+' · Used for '+uses(h.k),'page',p.id)}
}
