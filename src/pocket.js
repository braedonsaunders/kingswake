import {crowns,coinRate,copper,pileOf} from '../shared/purse.js'
import {bowLike} from '../shared/weapons.js'
import {icon} from './icons.js'
import {burden,suppliesAt} from '../shared/goods.js'
import {dishes} from '../shared/meals.js'
import {isGun} from '../shared/arms.js'
import {ammo,isThrown} from '../shared/weapons.js'
// The line at the top right. Crowns and something to eat are always worth
// knowing. Beyond that it counts whatever the thing in your hands uses up, and
// says nothing about the rest: that is what the pack is for.
const round=Math.round
const eatable=['food','stew',...Object.keys(dishes)]
export const picture=k=>`<img alt="" draggable="false" src="/art/gear/${k}.webp">`
const uses={axe:['wood'],pick:['stone','ore'],shovel:['stone'],hammer:['wood','stone','ore']}
const words={wood:'Timber',stone:'Stone',ore:'Iron',ammo:'Ammo'}
export function inUse(p){
 const k=p.tool
 if(isGun(k))return ['ammo']
 if(bowLike(k))return ammo[p.arrowKind]&&p.goods?.[p.arrowKind]>0?[p.arrowKind]:[]
 if(isThrown(k))return [k]
 return uses[k]||[]
}
export function pocketLine(w,p){
 // With the mallet out, what lies in the town store can be built with too.
 const have=p.tool==='hammer'?suppliesAt(w,p):p.goods||{},meals=eatable.reduce((n,k)=>n+(p.goods?.[k]||0),0),{weight,free}=burden(p)
 const money=p.gold||0,pile=pileOf(copper(money))
 const count=(title,sign,n,cls='')=>`<span title="${title}"${cls?` class="${cls}"`:''}>${sign}${n}</span>`
 return `<div class="stock">${inUse(p).map(k=>count(words[k]||ammo[k]?.brief||'Left',picture(k),have[k]||0,have[k]>0?'':'short')).join('')}${
  weight>free*.85?count(weight>free?'Overloaded':'Pack',icon('furs'),'<b>'+round(weight)+'<small> / '+free+' lb</small></b>',weight>free?'short':''):''}${
  count(meals===1?'Meal':'Meals',icon('food'),meals,meals||(p.food??100)>45?'':'short')}${count(coinRate,icon(pile),crowns(money,pile==='mixedCoin'))}</div>`
}
