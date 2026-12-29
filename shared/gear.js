import {armour,isArmour,gradeOf} from './armour.js'
import {arms,weaponGrade} from './weapons.js'
import {isGun,guns} from './arms.js'
import {title,owns} from './kit.js'
// What belongs to one person for good, and can still be put in a chest: to keep
// it, or for somebody else to take out again. One of each kind to a chest, with
// how well it was made and how worn it is.
const others={bow:'Yew bow',steel:'Steel blade',axe:'Hardwood haft',drill:'Crank borer',bayonet:'Socket bayonet',glass:'Beacon lens'}
export const stowable=k=>typeof k==='string'&&(isArmour(k)?!armour[k].free:Object.hasOwn(arms,k)||isGun(k)||Object.hasOwn(others,k))
export const gearName=k=>isArmour(k)?armour[k].name:arms[k]?.name||guns[k]?.name||others[k]||k
// Everything of the sort that somebody has, weapons before armour.
const order=[...Object.keys(others).slice(0,2),...Object.keys(arms),...Object.keys(guns),...Object.keys(others).slice(2),...Object.keys(armour)]
export const gearOf=p=>order.filter(k=>stowable(k)&&p.gear?.[k])
export const racked=b=>order.filter(k=>b?.rack?.[k])
const gradeNow=(p,k)=>isArmour(k)?gradeOf(p,k):weaponGrade(p,k)||1
const worn=(p,k)=>k==='steel'?p.condition?.sword??p.condition?.steel:p.condition?.[k]
// Both give back a complaint, or nothing when it is done.
export function stow(p,b,k){
 if(!stowable(k)||!p.gear?.[k])return 'You do not have one of those.'
 if(b.rack?.[k])return 'There is one of those in there already.'
 const c=worn(p,k);(b.rack??={})[k]=[gradeNow(p,k),...(c===undefined?[]:[c])]
 delete p.gear[k];if(p.condition)delete p.condition[k]
 if(isArmour(k)){const {at}=armour[k];if(p.worn?.[at]===k)p.worn[at]=null}
 if(!owns(p,k)){for(const [i,o]of p.belt.entries())if(o===k)p.belt[i]=null;if(p.tool===k)p.tool='hands';if(p.stowed===k)p.stowed='axe'}
 return ''
}
export function draw(p,b,k){
 const have=b.rack?.[k];if(!stowable(k)||!have)return 'Somebody already took that.'
 if(p.gear[k])return 'You have one of those already.'
 p.gear[k]=have[0];if(have[1]!==undefined)(p.condition??={})[k]=have[1]
 delete b.rack[k];if(!Object.keys(b.rack).length)delete b.rack
 return ''
}
export {title}
