import {arrowIn,entryOf} from '../shared/kitOut.js'
import {pay,store} from './goods.js'

// Pay only when a shot really leaves the weapon.
export function useRound(world,c,q,hit){
 if(!hit.weapon||hit.kind==='melee')return true
 const o=q.kit?.[hit.at]
 if(!o||o.key!==hit.weapon)return false
 if(o.loaded>0){o.loaded--;c.dirty?.add(q);return true}
 const supply=store(world.w,c.h)
 if(hit.kind==='firearm')return pay(supply,{powder:1,shot:1})
 const k=arrowIn(c.d.stock)
 return !!k&&pay(supply,{[k]:1})
}
// A store can have only one copy on display. Keep the other pieces
// individually, with their condition, for the next person to equip.
function putBack(d,o){
 const rack=d.rack??={}
 if(rack[o.key])(d.spares??=[]).push(o)
 else rack[o.key]=entryOf(o)
}
export function returnKit(world,c,q){
 if(!q.kit)return
 for(const o of Object.values(q.kit))putBack(c.d,o)
 delete q.kit
 q.kitRev=(q.kitRev||0)+1
 c.dirty?.add(q)
}
