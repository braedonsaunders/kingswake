import {armour,armourKeys,makes,wornOf,tierLabels} from '../shared/armour.js'
import {suits,weapons,loose} from '../shared/armourRack.js'
import {gearName} from '../shared/equipment.js'
import {nameOf} from './itemName.js'

export function wardrobe(p,tier){
 const button=k=>{
  const a=armour[k],name=loose.includes(k)?nameOf(k):gearName(k),on=a&&wornOf(p,a.at)===k
  return `<button class="iv-cell${on?' held':''}" data-iv="fit/${k}" title="${a?.desc||name}"><img draggable="false" alt="" src="/art/gear/${k}.webp"><span>${name}</span></button>`
 }
 const row=(title,list)=>`<h4>${title}</h4>${list.map(button).join('')}`
 return `<header><h3>Wardrobe</h3><div class="iv-tabs" style="flex-wrap:wrap"><button data-iv="wardrobe">Back to pack</button></div></header>
 <div class="iv-tabs" style="flex-wrap:wrap">${tierLabels.slice(1).map((n,i)=>`<button data-iv="tier/${i+1}" class="${tier===i+1?'on':''}" aria-pressed="${tier===i+1}">${n.slice(5)}</button>`).join('')}</div>
 <div class="iv-grid iv-rack" data-grid="rack">${Object.entries(suits).reverse().map(([key,list])=>`<button data-iv="fit/${key}" class="iv-suit" title="${makes[key].bonus}">${makes[key].name}<small>Wear set</small></button>${list.map(button).join('')}`).join('')}
 ${row('Cloaks',['cloak'])}${row('Shields',armourKeys.filter(k=>armour[k].at==='shield'))}${row('Weapons',weapons)}${row('Throwing weapons, traps and ammunition · 12 each',loose)}</div>`
}
