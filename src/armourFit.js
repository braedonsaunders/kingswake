import {mountArmour} from './webgpu/armour.js'
import {tiers} from '../shared/ladder.js'
import {armour,wornOf,bodyPlaces,armourTier} from '../shared/armour.js'
import {slotOf} from '../shared/looks.js'
import {styleOf} from './kinds.js'
import {dyed} from './figures.js'
import {wearHat} from './hats.js'
// What somebody has on once the armour is over it. Their own clothes stay on
// underneath wherever there is still something of them to see.
export function clad(l,p){
 const on=at=>{
  const k=wornOf(p,at)
  if(!k)return
  const a=armour[k],t=tiers[armourTier(p,k)]
  if(a.show.shell||k==='mailLegs')return a.show
  const dye=at==='hands'?0x3a2922:at==='feet'?0x35241b:at==='legs'?0x423b34:
   k==='coat'?0x414449:k==='jerkin'?0x66503d:(a.make==='mail'?t.metal:t.cloth).colour
  if(k==='jerkin')return {...a.show,wear:'shirt',dye:0x82705c}
  if(k==='hideLegs')return {...a.show,wear:'breeches',dye}
  return {...a.show,dye,tint:dye,glove:dye}
 },head=on('head'),body=on('body'),hands=on('hands'),legs=on('legs'),feet=on('feet')
 const cloak=wornOf(p,'cloak')
 if(!head&&!body&&!hands&&!legs&&!feet&&!cloak)return l
 const o={...l,wear:[...l.wear]},of=slot=>o.wear.find(n=>slotOf(n)===slot),off=n=>{o.wear=o.wear.filter(k=>k!==n)}
 if(body){
  // The jack includes its sleeves. Take off the whole underlying
  // layer so it cannot show through the plate on a turn.
  o.wear=o.wear.filter(n=>['legs','feet'].includes(slotOf(n)))
  if(!of('legs'))o.wear.push('trousers')
  o.top=body.dye
  o.wear.push(body.wear)
 }
 if(legs){
  o.wear=o.wear.filter(n=>!['whole','legs'].includes(slotOf(n)))
  if(!of('top'))o.wear.push('shirt')
  o.wear.push(legs.wear);o.bottom=legs.dye
 }
 if(feet){off(of('feet'));o.wear.push(feet.wear);if(feet.dye==null)delete o.fixed;else o.fixed=feet.dye}
 if(head)o.hat={name:head.hat,...(head.tint!=null?{tint:head.tint}:{})}
 if(hands)o.glove=hands.glove
 if(cloak){off(of('over'));(o.plates??=[]).push([cloak,armourTier(p,cloak),p.keeps?.includes('red-lining')])}
 for(const at of bodyPlaces){
  const key=wornOf(p,at)
  if(key&&(armour[key].show.shell||['helm','mailLegs','coat','jerkin','hideLegs','hideBoots','hideGloves','hideCap'].includes(key)))(o.plates??=[]).push([key,armourTier(p,key)])
 }
 if(head?.shell||wornOf(p,'head')==='helm')o.forgedHat=true
 return o
}

// Public equipment boundary. Pass the result of makePerson or throng.add and
// {worn,gear}. A costume without an ownership ledger defaults to plain tier.
// Weapon and shield attachments stay with the caller.
export function dressArmour(who,actor){
 const p=actor?.gear?actor:{worn:actor?.worn,gear:Object.fromEntries(Object.values(actor?.worn||{}).map(k=>[k,1]))}
 const keys=[...bodyPlaces,'cloak'].map(at=>wornOf(p,at)).filter(Boolean)
 const sig=keys.map(k=>k+armourTier(p,k)+(k==='cloak'&&p.keeps?.includes('red-lining')?'red':'')).join(',')
 if(who.setArmour)return who.setArmour(sig,p)
 const body=who.group.children[0],last=who.armourFit
 if(!last&&!sig||last?.material===body.material&&last.sig===sig)return
 last?.hat?.removeFromParent();last?.hat?.release?.()
 if(last?.hidden){last.hidden.covered=false;last.hidden.visible=true}
 if(last?.material===body.material)body.material=last.base
 who.armourFit=null;mountArmour(who,null)
 who.fittings?.(p)
 const base=body.material,{kind,look}=base.userData
 if(!kind||!sig)return
 const l=clad({...look,wear:look.wear||styleOf(kind,look)},p)
 const fit=who.armourFit={sig,base,material:body.material=dyed(kind,l)}
 mountArmour(who,l)
 if(wornOf(p,'head')){
  const old=who.bones.head.children.find(o=>o.userData.goods?.[0]?.name?.startsWith('hat_'))
  if(old){fit.hidden=old;old.covered=true;old.visible=false}
  if(!l.forgedHat)fit.hat=wearHat(who.group,kind,l.hat)
 }
}
