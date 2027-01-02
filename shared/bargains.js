import {cost,buyingPrice} from './shops.js'
import {attr,rank,perk} from './growth.js'
import {lifeRate} from './life.js'

export const questions={
 askRoad:'Where could I go from here?',askVillage:'Where do the families live?',
 askRuin:'What fell into ruin here?',askCamp:'Where are the outlaws?',
 askFire:'Where can I cook?',askRemedy:'Where do you gather herbs?',
 oldRoutes:'Where might I find a treasure map?'
}
export function dealPrice(p,s,o){
 const full=cost(s,o)
 const discount=(rank(p,'speech')-1)*lifeRate.haggle+(attr(p,'charisma')-1)*lifeRate.charisma
 return Math.min(full,Math.max(1,buyingPrice(s,o),Math.round(full*(1-discount))))
}
export function original(p,s,o){
 return perk(p,'plainDeal')&&cost(s,o)>dealPrice(p,s,o)?cost(s,o):0
}
