import {armourKeys,armour,makes,bodyPlaces} from './armour.js'
import {guns} from './arms.js'
import {arms,expendables} from './weapons.js'

export const suits=Object.fromEntries(Object.keys(makes).map(make=>[make,bodyPlaces.map(at=>armourKeys.find(k=>armour[k].at===at&&armour[k].make===make))]))
export const weapons=['axe','sword','steel','bow',...Object.keys(arms),...Object.keys(guns),'bayonet']
export const loose=[...Object.keys(expendables),'powder','shot']

// Town uniforms don't need a pack or a second copy of the piece names.
export function uniformOf(make,grade=1){
 const keys=suits[make]
 return {worn:Object.fromEntries(keys.map(k=>[armour[k].at,k])),gear:Object.fromEntries(keys.map(k=>[k,grade]))}
}
