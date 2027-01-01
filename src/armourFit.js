import {mountArmour} from './webgpu/armour.js'
import {armour,wornOf,bodyPlaces,gradeOf} from '../shared/armour.js'
import {wardrobe,slotOf} from '../shared/looks.js'
import {styleOf} from './kinds.js'
import {dyed} from './figures.js'
import {wearHat} from './hats.js'
// What somebody has on once the armour is over it. Their own clothes stay on
// underneath wherever there is still something of them to see.
export function clad(l,p){
 const on=at=>{const k=wornOf(p,at);return k&&armour[k].show},head=on('head'),body=on('body'),hands=on('hands'),legs=on('legs'),feet=on('feet')
 if(!head&&!body&&!hands&&!legs&&!feet)return l
 const o={...l,wear:[...l.wear]},of=slot=>o.wear.find(n=>slotOf(n)===slot),off=n=>{o.wear=o.wear.filter(k=>k!==n)}
 if(body){
  const whole=of('whole'),shirt=wardrobe[body.wear].slot==='top'
  // An apron over mail may have a belt as well. Take the outer layers
  // off together so none comes through the breastplate.
  o.wear=o.wear.filter(n=>slotOf(n)!=='over'&&wardrobe[n]?.kind!=='wrap')
  // Nobody can get a leather jerkin on over a gown, or a coat of rings over a tailcoat.
  if(whole&&(shirt||wardrobe[whole].kind==='suit'||whole==='frockdress')){off(whole);o.wear.push(l.sex==='w'?'skirt':'trousers');if(!shirt)o.wear.push(l.sex==='w'?'blouse':'shirt')}
  if(shirt){off(of('top'));o.top=body.dye}else o.second=body.dye
  o.wear.push(body.wear)
 }
 if(legs){
  o.wear=o.wear.filter(n=>!['whole','legs'].includes(slotOf(n)))
  if(!of('top'))o.wear.push(l.sex==='w'?'blouse':'shirt')
  o.wear.push(legs.wear);o.bottom=legs.dye
 }
 if(feet){off(of('feet'));o.wear.push(feet.wear);if(feet.dye==null)delete o.fixed;else o.fixed=feet.dye}
 if(head)o.hat={name:head.hat,...(head.tint!=null?{tint:head.tint}:{})}
 if(hands)o.glove=hands.glove
 for(const at of bodyPlaces){
  const key=wornOf(p,at)
  if(key&&(armour[key].show.shell||key==='mailLegs'))(o.plates??=[]).push([key,gradeOf(p,key)])
 }
 if(head?.shell)o.forgedHat=true
 return o
}

// Public equipment boundary. Pass the result of makePerson or throng.add and
// {worn,gear}. A costume without an ownership ledger defaults to plain grade.
// Weapon and shield attachments stay with the caller.
export function dressArmour(who,actor){
 const p=actor?.gear?actor:{worn:actor?.worn,gear:Object.fromEntries(Object.values(actor?.worn||{}).map(k=>[k,1]))}
 const keys=bodyPlaces.map(at=>wornOf(p,at)).filter(Boolean)
 const sig=keys.map(k=>k+gradeOf(p,k)).join(',')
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
