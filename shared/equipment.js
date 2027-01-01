import {armour,isArmour,piecePower} from './armour.js'
import {arms} from './weapons.js'
import {guns} from './arms.js'

// Stack positions are shared with other goods. Keep the condition and tier
// of individual pieces beside the counts, including on existing lake saves.
export const starter={axe:'Axe',pick:'Pick',shovel:'Shovel',sword:'Cutlass',hammer:'Hammer',lantern:'Lantern'}
const others={...starter,bow:'Bow',steel:'Refitted cutlass',drill:'Crank borer',bayonet:'Socket bayonet',glass:'Beacon lens'}
const mass={shortsword:1,longsword:2,greatsword:3.5,waraxe:3,wand:.5,staff:1.5,crossbow:3,axe:2,pick:2.5,shovel:2,sword:1.5,hammer:1.5,lantern:.5,steel:1.5,bow:1,drill:3,bayonet:.5,glass:.5,boardingaxe:2.5,spear:2,maul:4,knife:.5,musket:4,pistol:1.5,scatter:3.5,repeater:4,rifle:4.5}
export const equipmentKeys=[...Object.keys(others),...Object.keys(arms),...Object.keys(guns),...Object.keys(armour).filter(k=>!armour[k].free)]
export const stowable=k=>typeof k==='string'&&equipmentKeys.includes(k)
export const gearName=k=>isArmour(k)?armour[k].name:arms[k]?.name||guns[k]?.name||others[k]||k
export const gearWeight=k=>isArmour(k)?piecePower(k,1).weight:mass[k]||0
export const hasGear=(p,k)=>!!p.gear?.[k]||!!p.issued?.[k]
export const gearOf=p=>equipmentKeys.filter(k=>hasGear(p,k))
export const racked=b=>equipmentKeys.filter(k=>b?.rack?.[k])
export function carriedWeight(p){
 let n=0
 for(const k in p.gear)if(p.gear[k]&&stowable(k))n+=gearWeight(k)
 for(const k in p.issued)if(p.issued[k]&&!p.gear?.[k])n+=gearWeight(k)
 for(const k in p.rack)if(p.rack[k])n+=gearWeight(k)
 return n
}
export function contents(c,goods=c.goods){
 const list={...goods}
 delete list.gold
 for(const k of c.gear?gearOf(c):racked(c))list[k]=1
 return list
}
