import {tradeGoods} from '../shared/tradeGoods.js'
import {valuables} from '../shared/goods.js'
import {wares} from '../shared/market.js'
import {supplies} from '../shared/kit.js'
import {names} from '../shared/rules.js'
import {armour,isArmour} from '../shared/armour.js'
import {gearName} from '../shared/gear.js'
import {materials} from '../shared/workshop.js'

export const nameOf=k=>k==='gold'?'Coin':k==='steel'?'Refitted cutlass':wares[k]?.name||supplies[k]?.name||(isArmour(k)?armour[k].name:names[k])||materials[k]||tradeGoods[k]?.name||valuables[k]?.name||gearName(k)
