import {finishGear} from './tierSurface.js'
import {Vector3} from 'three/webgpu'
import {arms} from '../shared/weapons.js'
import {isGun} from '../shared/arms.js'
import {dressArmour} from './dress.js'
import {weaponHand} from './armsHands.js'
import {firearm,gunReady,whenGun} from './firearms.js'
import {fitting} from './people.js'
import {Mason,pigments} from './portsMason.js'

// A turned leather edge sits over the linen. Its back runs higher than the
// front so the shoulder stays covered even as the wearer looks down.
let collar
export function jerkinEdge(man,on){
 if(!on){man.jerkinEdge?.removeFromParent();man.jerkinEdge=null;return}
 if(man.jerkinEdge)return
 if(!collar){
  const b=new Mason()
  for(const [r,y,thick,dye] of [[.109,.438,.027,0x623f28],[.101,.456,.016,0x865738]]){
   const edge=Array.from({length:25},(_,i)=>{
    const a=i*Math.PI/12,z=Math.cos(a)
    return [r*Math.sin(a),y-.041*z-.014*z*z,-(r+.014)*z]
   })
   b.tube('plain',dye,edge,thick,8)
  }
  collar=b.finish(pigments().palette)
  collar.children[0].geometry.userData.shared=true
 }
 man.bones.chest.add(man.jerkinEdge=collar.clone())
}

const point=new Vector3(0,0,-1),trigger=new Vector3(.12,1.435,-.18)
function sling(man,o,side,back,drawn){
 const k=o.key,gun=isGun(k),bow=k==='bow'
 const gunModel=gun&&firearm(k,{far:true})
 const m=arms[k]?weaponHand(k,o.tier):finishGear(gun?gunModel.group:fitting(k==='axe'&&!o.issued?'hardwood':k),k,o.tier)
 // A neighbour can own a gun the player has never seen. Bring the small
 // model forward before its empty geometry can enter a draw list.
 if(gun&&!gunReady(k)){
  m.visible=false
  whenGun(k,()=>{m.visible=true})
 }
 if(drawn){
  if(gun||bow){
   man.group.add(m)
   if(bow)m.position.set(-.13,1.405,-.56)
   else{m.position.copy(trigger);man.foreGrip=gunModel.points.fore}
  }else{
   m.position.y=-.074
   man.bones.hand1.add(m)
  }
 }else if(back){
  const x=side*(k==='spear'?-.19:-.09)
  m.position.set(x,k==='spear'?-.38:bow?.14:.04,side===1?.19:.24)
  if(bow)m.rotation.set(0,Math.PI/2,side*.51,'ZXY')
  else m.quaternion.setFromUnitVectors(point,new Vector3(side*(k==='spear'?.29:.61),1,.02).normalize())
  man.bones.chest.add(m)
 }else{
  m.position.set(side*.217,.012,-.045)
  m.quaternion.setFromUnitVectors(point,new Vector3(side*.08,-1,.48).normalize())
  man.bones.hips.add(m)
 }
 return m
}
function clear(man){
 if(man.jerkinEdge)jerkinEdge(man,false)
 for(const m of man.slings||[])m.removeFromParent()
 man.slings=man.carrying=man.drawn=man.foreGrip=null
}
const palm=new Vector3(),along=new Vector3(),knuckles=new Vector3(-.85,-.3,-.45)
function fit(man,kit,ready,drawn=null){
 if(man.carrying!==kit||man.drawn!==drawn){
  clear(man)
  if(!kit)return
  man.carrying=kit;man.drawn=drawn
  if(kit.body?.key==='jerkin')jerkinEdge(man,true)
  const list=man.slings=[]
  for(const at of ['hand','second']){
   const o=kit[at]
   if(!o)continue
   const k=o.key
   list.push(sling(man,o,at==='hand'?1:-1,k==='spear'||k==='bow'||k==='maul'||isGun(k)&&k!=='pistol',at===drawn))
  }
  if(kit.shield){
   const m=finishGear(fitting(kit.shield.key),kit.shield.key,kit.shield.tier)
   m.position.set(-.02,.2,.23);m.rotation.set(.1,Math.PI,.16)
   man.bones.chest.add(m);list.push(m)
  }
 }
 const active=kit?.[drawn]?.key
 if(active&&(isGun(active)||active==='bow')){
  if(active==='bow'){
   man.hold(1,palm.set(.08,1.405,-.085),along.set(0,1,0))
   man.hold(-1,palm.set(-.13,1.405,-.56),along.set(0,1,0))
  }else{
   // Each stock has its own fore-end. A pistol needs both hands at the grip.
   const short=active==='pistol'
   man.hold(1,trigger,along.set(0,short?1:.45,short?-.42:-1))
   palm.copy(trigger).add(man.foreGrip)
   if(short)palm.x-=.04
   man.hold(-1,palm,along.set(.5,0,-1),1,knuckles)
  }
  man.grasp(1,1);man.grasp(-1,1)
  return
 }
 // Leave both arms free when carrying a load or working a station.
 if(active)man.grasp(1,1)
 if(ready&&(kit?.hand||kit?.second)){
  man.bones['arm1'].rotation.z+=.12
  man.bones['arm-1'].rotation.z-=.12
 }
}
function wear(who,q,changed=false){
 if(!q?.kit&&!who.fitted)return
 if(who.fitted?.rev!==q?.kitRev||!who.fitted){
  const worn={},gear={},kit=q?.kit
  for(const at in kit){
   const o=kit[at]
   if(at!=='hand'&&at!=='second')worn[at]=o.key
   gear[o.key]=o.tier
  }
  who.fitted=kit?{rev:q.kitRev,kit,actor:{worn,gear}}:null
  changed=true
 }
 if(changed)dressArmour(who,who.fitted?.actor)
 if(who.setArmour){
  // Close figures return to a pool. No scabbard goes to the next wearer.
  who.fitKit??=((man,drop)=>drop?clear(man):fit(man,who.fitted?.kit,who.clip==='idle'||who.clip==='chat',who.weaponSlot))
 }else fit(who,who.fitted?.kit,!who.last?.walk&&who.last?.job==='idle')
}
export function wearTownKit(who,q){
 const k=q.fighting,kit=q.kit
 who.weaponSlot=k&&kit?.hand?.key===k?'hand':k&&kit?.second?.key===k?'second':null
 wear(who,q)
}
export const wearShipKit=(who,s,i,changed)=>wear(who,s.outfits?.[i],changed)
