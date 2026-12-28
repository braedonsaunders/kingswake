// Local -Z is the sight line. The inspection model, the hands and the
// fighting rig share the same brasswork and articulated lock.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {guns,bayonet} from '../shared/arms.js'

export function firearm(k){
 const short=k==='pistol',bell=k==='scatter',fine=k==='rifle'
 const length=short?3.55:bell?6.4:fine?10.7:9.5
 const group=new T.Group(),rod=new T.Group(),hammer=new T.Group(),charge=new T.Group()
 const finish=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const gold=finish(0xe2ab55,.68,.3),iron=finish(0x535861,.67,.34),black=finish(0x191a1b,.13,.58)
 const walnut=finish(fine?0x743521:bell?0x633521:0x8e4d2a,.045,.46),pale=finish(0xefcc8e,0,.8)
 const metal=bell?gold:iron
 group.name=k
 group.add(rod,hammer,charge)
 function piece(geo,m,x,y,z,parent=group){
  const t=new T.Mesh(geo,m)
  parent.add(t);t.position.set(x,y,z)
  return t
 }
 const block=(m,x,y,z,w,h,d,parent)=>piece(new RoundedBoxGeometry(w,h,d,2,.22*Math.min(w,h,d)),m,x,y,z,parent)
 function shaft(m,x,y,z,r,l,r2=r,parent){
  const t=piece(new T.CylinderGeometry(r,r2,l,fine?8:20),m,x,y,z,parent)
  t.rotation.x=-Math.PI/2
  return t
 }
 // Curved wrist, butt plate, swept cheek and a contrasting inlaid spine.
 block(walnut,0,.02,0,.48,1.7,.56).rotation.x=short?-.36:-.65
 block(gold,0,-.73,short?.28:.52,.51,.18,.59).rotation.x=-.35
 if(!short){
  const stock=block(walnut,0,-.25,1.77,.54,1.05,2.8);stock.rotation.x=.14
  block(gold,0,-.44,3.14,.56,1.12,.13).rotation.x=.14
  for(const side of [-1,1]){
   block(iron,side*.265,-.25,2,.04,.48,1.8).rotation.x=.14
   block(gold,side*.283,-.25,2,.042,.18,.18).rotation.x=Math.PI/4
  }
 }
 const end=length*(bell?.74:.89)
 block(walnut,0,.39,-end/2+.05,.5,.52,end+.62)
 shaft(metal,0,.715,-length/2,.189,length)
 shaft(gold,0,.715,-.24,.205,.54)
 if(bell)shaft(gold,0,.715,-length+.73,.43,1.48,.18)
 const rim=bell?.445:.2
 shaft(gold,0,.715,-length,rim,.09)
 shaft(black,0,.715,-length-.05,rim*.8,.02)
 for(const z of [-.65,-end*.64,-end+.16]){
  block(gold,0,.43,z,.52,.59,.11)
  shaft(gold,0,.71,z,.194,.12)
 }
 for(const z of [-.15,-length+.31])block(gold,0,.935,z,.055,.14,.11)
 if(fine){
  for(const x of [-.105,.105])block(iron,x,1,-.13,.085,.21,.13)
  // Brass patch box and a raised folding sight distinguish the long rifle.
  for(const x of [-.29,.29]){
   block(gold,x,-.31,2.21,.044,.54,1.31).rotation.x=.14
   block(walnut,x*1.1,-.31,2.21,.039,.23,.68).rotation.x=.14
   block(gold,x*1.17,-.31,2.21,.02,.111,.111).rotation.x=.79
  }
  block(iron,0,.98,-3,.18,.46,.084).rotation.x=.28
  block(gold,0,1.16,-2.95,.19,.039,.1)
 }
 for(const x of [-.246,.246]){
  block(gold,x,.45,-.49,.079,.295,1.34)
  for(const z of [-1,-.14])block(iron,x*1.2,.45,z,.043,.109,.109).rotation.x=.67
 }
 const loop=piece(new T.TorusGeometry(.31,.037,8,24),gold,0,.02,-.59)
 loop.rotation.y=Math.PI/2;loop.scale.x=1.46
 block(iron,0,.027,-.53,.065,.29,.085).rotation.x=.25
 hammer.position.set(.32,.55,-.21)
 block(iron,0,.26,.02,.139,.64,.127,hammer).rotation.x=.26
 block(gold,0,.555,.077,.185,.12,.382,hammer)
 block(black,0,.5,-.12,.155,.09,.26,hammer)
 block(iron,.32,.77,-.76,.149,.38,.163).rotation.x=-.42
 shaft(gold,0,.132,-end/2,.042,end,.042,rod)
 shaft(iron,0,.132,-.19,.069,.29,.069,rod)
 shaft(pale,0,0,0,.109,.78,.109,charge)
 shaft(gold,0,0,.24,.112,.08,.112,charge)
 charge.visible=false
 const blade=shaft(iron,.2,.53,-length-1.25,.004,3,.166)
 blade.scale.x=.43;blade.visible=false
 return {group,hammer,charge,rod,blade,length}
}

// Track the server's load in four overlapping motions. The hand follows
// the charge and then the rammer, returning to the lock on the last beat.
export function presentGun(model,k,grip,left,p,now,focus,x,lower,bob,reduce){
 const {smoothstep:s,lerp}=T.MathUtils
 const t=p.reload?.k===k?(now-p.reload.start)/guns[k].reload:0
 const up=s(t,0,.18)*(1-s(t,.82,1)),push=s(t,.16,.4)*(1-s(t,.41,.51))
 const ram=s(t,.43,.56)*(1-s(t,.74,.86)),pull=ram*(1-s(t,.56,.74))
 const cock=s(t,.74,.89)*(1-s(t,.93,1)),aim=focus*(1-up)
 const recoil=(reduce?.14:1)*(1-s(now-(p.gunAt??-5),0,.39))
 const stab=bayonet(p)?Math.sin(Math.PI*s(now-(p.thrustAt??-5),.08,.46)):0
 const pistol=k==='pistol',lift=pistol?.9:.52
 grip.position.set(lerp(Math.min(x*.86,1.83)+bob,.0,aim)-.68*up,
  lerp(-1.75+bob,-1.021,aim)-6*lower-.28*up+.12*recoil,
  (pistol?-6.8:-4.85)-stab*2.18+recoil*.8-.58*aim)
 grip.rotation.set(.056*(1-aim)+lift*up+.265*recoil-lower,.147*(1-aim)+.25*up,-.061*(1-aim)+.45*up,'YXZ')
 model.blade.visible=!!bayonet(p)
 model.hammer.rotation.x=(p.loaded?.[k]||t>.92)?.62:-.32
 model.rod.position.set(-.16*ram,.58*ram,-ram*(model.length-1.12)-1.9*pull)
 model.charge.visible=t>.08&&t<.44
 const z=pistol?-.63:-3.39
 const hand=-1.19*up+.97*push+.84*ram
 const atMuzzle=-model.length-.17
 left.position.set(-.155+hand,.12+1.53*up-.88*push-.87*ram,
  lerp(z,atMuzzle,up)-.47*pull+ram*.31)

 left.position.set(lerp(left.position.x,-.18,cock),lerp(left.position.y,1.24,cock),lerp(left.position.z,-.52,cock))
 model.charge.position.copy(left.position);model.charge.position.x+=.3;model.charge.position.z-=.28
 model.charge.rotation.x=-.99+.86*push
 left.position.applyQuaternion(grip.quaternion).add(grip.position)
 left.quaternion.copy(grip.quaternion);left.rotateZ(-1.38+up);left.rotateY(-.28)
}
