import {wares} from '../shared/market.js'
import {supplies} from '../shared/kit.js'
import {names} from '../shared/rules.js'
import {armour,isArmour} from '../shared/armour.js'
import {gearName} from '../shared/gear.js'
import {materials} from '../shared/workshop.js'
import {planeParts} from '../shared/planeCraft.js'

export const nameOf=k=>k==='gold'?'Crowns':k==='steel'?'Steel blade':wares[k]?.name||supplies[k]?.name||(isArmour(k)?armour[k].name:names[k])||planeParts[k]?.name||materials[k]||gearName(k)
