import {armour,isArmour,piecePower,places} from './armour.js'
import {arms,arrows,edgeFactor,isWeapon,weaponDelay} from './weapons.js'
import {guns,isGun,rounds} from './arms.js'
import {gearName,stowable} from './equipment.js'
import {bowRange} from './combat.js'

export const slots={hand:'Hand',second:'Second weapon',...places}
export const weapon=k=>k==='axe'||isWeapon(k)||isGun(k)
export const fitsSlot=(k,at)=>stowable(k)&&(weapon(k)?at==='hand'||at==='second':isArmour(k)&&armour[k].at===at)
export const slotOf=(kit,k)=>isArmour(k)?armour[k].at:kit?.hand&&!kit.second?'second':'hand'
export const piece=(key,entry)=>({key,tier:entry[0],condition:entry[1]??100,issued:!!entry[2],loaded:entry[3]||0,...entry[5]&&{stitch:entry[5]}})
export const entryOf=o=>[o.tier,o.condition,o.issued,o.loaded||0,...o.stitch?[null,o.stitch]:[]]
// Only one of each pattern fits on a rack. Show the next one as soon as it clears.
export function refillRack(owner,key){
 if(owner.rack?.[key])return
 const i=owner.spares?.findIndex(o=>o.key===key)??-1
 if(i>=0)(owner.rack??={})[key]=entryOf(owner.spares.splice(i,1)[0])
}
export const inPack=(p,key)=>piece(key,[+p.gear?.[key]||1,p.condition?.[key],!p.gear?.[key],isGun(key)?rounds(p,key):0,null,p.stitches?.[key]])
export const labelOf=o=>'Tier '+o.tier+' · '+gearName(o.key)
export const arrowIn=stock=>arrows.find(k=>k!=='plain'&&stock?.[k]>0)
export function attack(o,stock){
 const k=o.key,edge=edgeFactor({gear:{[k]:o.tier},condition:{[k]:o.condition}},k)
 if(isGun(k)){
  const g=guns[k],ammo=(o.loaded||0)+(stock?.ammo||0)
  return {weapon:k,kind:'firearm',range:g.range,reload:g.reload,damage:Math.round(g.damage*g.pellets*edge),ammo}
 }
 if(k==='bow'||k==='crossbow')return {weapon:k,kind:'bow',range:arms[k]?.reach||bowRange,reload:arms[k]?.delay||.64,damage:Math.round((arms[k]?.damage||35)*edge),ammo:arrows.reduce((n,a)=>n+(a==='plain'?0:stock?.[a]||0),0)}
 return {weapon:k,kind:'melee',range:arms[k]?.reach||2.5,reload:weaponDelay(k,false),damage:Math.round((arms[k]?.damage||(k==='steel'?46:k==='axe'?24:29))*edge),ammo:Infinity}
}
export function protection(o){
 const p=piecePower(o.key,o.tier)
 if(armour[o.key].at==='shield')return {guard:Math.round(24*(1-p.breath)),shot:0}
 return p
}
export function fighterKit(q,stock){
 let guard=0,shot=0,use={weapon:null}
 for(const at in places){
  const o=q.kit?.[at];if(!o)continue
  const p=protection(o);guard+=p.guard;shot+=p.shot
 }
 for(const at of ['hand','second']){
  const o=q.kit?.[at];if(!o)continue
  const hit=attack(o,stock)
  if(hit.ammo>0){use={...hit,at};break}
 }
 return {...use,guard:Math.min(.75,guard/100),shot:Math.min(.75,shot/100)}
}
export function merit(o,stock){
 if(!o)return 0
 if(!weapon(o.key)){const p=protection(o);return p.guard+p.shot}
 const a=attack(o,stock)
 // Include time to aim or swing, just as the watch does in a raid.
 const windup=a.kind==='melee'?.55:.72
 return a.ammo?a.damage/(windup+a.reload)+a.range:.01
}
