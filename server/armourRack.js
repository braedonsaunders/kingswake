import {fits} from '../shared/goods.js'
import {suits,weapons,loose} from '../shared/armourRack.js'
import {armour,isArmour,BEST} from '../shared/armour.js'
import {holdTool,newItem} from '../shared/kit.js'
import {isGun} from '../shared/arms.js'
import {isThrown} from '../shared/weapons.js'

// Only grant a missing piece that fits. Leave upgrades in place.
export function prizePiece(world,p,make,where='Recovered',tier=1){
 const key=suits[make].find(k=>!p.gear[k]&&fits(p,k)>0)
 if(!key)return
 p.gear[key]=tier
 world.msg(where+'  ·  Tier '+tier+' '+armour[key].name,'coin',p.id)
 return key
}

// Putting on a lower tier to compare finishes must never destroy the better
// piece. Keep it until the test ends, including across a save and reload.
export function endFitting(p){
 for(const k in p.reservedGear)p.gear[k]=Math.max(p.gear[k]||0,p.reservedGear[k])
 delete p.reservedGear
}
export function wardrobe(p,{kind,tier}){
 if(!p.god||typeof kind!=='string'||!Number.isInteger(tier)||tier<1||tier>BEST)return
 const fit=k=>{
  if((p.gear[k]||0)>tier)(p.reservedGear??={})[k]=Math.max(p.reservedGear?.[k]||0,p.gear[k])
  p.gear[k]=tier
  if(isArmour(k))p.worn[armour[k].at]=k
 }
 if(Object.hasOwn(suits,kind))return suits[kind].forEach(fit)
 if(isArmour(kind))return fit(kind)
 if(loose.includes(kind)){
  p.goods[kind]=Math.max(p.goods[kind]||0,12)
  newItem(p,kind)
  if(isThrown(kind))holdTool(p,kind)
  return
 }
 if(!weapons.includes(kind))return
 if(kind==='sword'&&p.gear.steel){
  ;(p.reservedGear??={}).steel=Math.max(p.reservedGear?.steel||0,p.gear.steel)
  delete p.gear.steel
 }
 fit(kind)
 if(kind==='bayonet')return
 if(isGun(kind)){
  p.goods.ammo=Math.max(12,p.goods.ammo||0)
 }
 const tool=kind==='steel'?'sword':kind
 newItem(p,tool);holdTool(p,tool)
}
