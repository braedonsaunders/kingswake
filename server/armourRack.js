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

// Boots used to protect the entire leg. Separate the uppers once, including
// the pairs somebody left in storage. Their combined weight stays the same.
export function splitBoots(people,v){
 const pairs={quiltBoots:'quiltLegs',hideBoots:'hideLegs',furBoots:'furLegs',greaves:'mailLegs'}
 function outfit(q){
  const o=q?.kit?.feet,key=o&&pairs[o.key]
  if(!key||q.kit.legs)return
  q.kit.legs={...o,key}
  q.kitRev=(q.kitRev||0)+1
 }
 const seen=new Set()
 function rack(o){
  if(!o||seen.has(o))return
  seen.add(o)
  for(const [old,key] of Object.entries(pairs))if(o.rack?.[old])o.rack[key]??=[...o.rack[old]]
  for(const piece of o.spares?.slice()||[])if(pairs[piece.key])o.spares.push({...piece,key:pairs[piece.key]})
  for(const q of Object.values(o.outfits||{}))outfit(q)
  for(const q of o.folk||[])outfit(q)
 }
 for(const q of Object.values(v.outfits||{}))outfit(q)
 for(const p of Object.values(people)){
  for(const [old,key] of Object.entries(pairs))if(p.gear?.[old]){
   p.gear[key]??=p.gear[old]
   if(p.worn?.feet===old)p.worn.legs??=key
  }
  rack(p.ship);rack(p.own);for(const s of p.ships||[])rack(s)
 }
 for(const o of [...v.builds,...v.piles,...Object.values(v.hearths||{}),...Object.values(v.trunks||{})])rack(o)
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

// Only equipment used the old three ranks. A town's standing and a
// weapon's condition, chamber and ownership flags are independent.
export function restoreTiers({people,w}){
 const v=w.province,seen=new Set()
 const convert=n=>n===3?9:n===2?5:+n
 const ranked=k=>weapons.includes(k)||isArmour(k)
 function upgrade(piece){
  if(piece?.grade&&ranked(piece.key||piece.k)){
   piece.tier=convert(piece.grade)
   delete piece.grade
  }
 }
 function storage(o){
  if(!o||seen.has(o))return
  seen.add(o)
  for(const [k,r] of Object.entries(o.rack||{}))if(ranked(k)&&Array.isArray(r))r[0]=convert(r[0])
  for(const a of o.spares||[])upgrade(a)
  for(const q of [...Object.values(o.outfits||{}),...o.folk||[]])for(const a of Object.values(q.kit||{}))upgrade(a)
  upgrade(o.weapon)
 }
 for(const p of Object.values(people)){
  for(const gear of [p.gear,p.reservedGear])for(const k in gear)if(ranked(k)&&gear[k])gear[k]=convert(gear[k])
  for(const s of [p,p.ship,p.own,...p.ships||[]])storage(s)
  p.tierNotice=true
 }
 for(const o of [v,...v.builds,...v.piles||[],...v.loot||[],...Object.values(v.hearths||{}),...Object.values(v.trunks||{})])storage(o)
 for(const a of v.fields||[])upgrade(a)
 if(w.workshop?.known?.locks)w.workshop.blackPowder=true
}
