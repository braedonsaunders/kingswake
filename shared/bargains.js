import {cost,buyingPrice} from './shops.js'
import {attr,base,per,rank,perk} from './growth.js'
import {lifeRate} from './life.js'

export const questions={
 askRoad:'What lies ahead?',askVillage:'Any villages nearby?',
 askRuin:'What fell into ruin here?',askCamp:'Where are the outlaws?',
 askFire:'Where can I cook?',askRemedy:'Any herbs nearby?',
 oldRoutes:'Any lost maps?'
}
export function dealPrice(p,s,o){
 const full=cost(s,o)
 const discount=(rank(p,'speech')-1)*lifeRate.haggle+(attr(p,'charisma')-base)*per.charisma
 return Math.min(full,Math.max(1,buyingPrice(s,o),Math.round(full*(1-discount))))
}
export function original(p,s,o){
 return perk(p,'plainDeal')&&cost(s,o)>dealPrice(p,s,o)?cost(s,o):0
}
