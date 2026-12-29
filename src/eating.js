import {kitchenItem,mealModel} from './meals.js'
import {isMedicine} from '../shared/medicine.js'
import * as T from 'three'
import {provision} from './supplies.js'
import {piece,stock,has} from './props.js'
import {Mason} from './portsMason.js'
import {lathe} from './timbers.js'
import {yard} from './shipwright.js'
// Something bought in the street, held up in one hand and got through in three
// goes, standing where you are.
const {sin,cos,PI,min,max}=Math
function apple(){const b=new Mason();lathe(b,'plain',0x7a150c,0,-.036,0,[[.0001,.008],[.02,.0],[.034,.012],[.04,.034],[.037,.054],[.024,.068],[.009,.066],[.0001,.06]],20);b.tube('oak',0x4a3422,[[0,.024,0],[.004,.042,.003]],()=>.002,5);b.at(.004,.034,0,.7).face('plain',0x56752e,[0,0,0],[.012,.006,.006],[.026,.004,0],[.012,.004,-.007]);return b.finish(yard())}
const makes={
 stew(){const o=provision('stew');o.scale.setScalar(1.36);o.position.y=.12;return o},
 apple(){const o=apple();o.scale.setScalar(10);o.position.y=.34;return o},
 herring(){const o=has('herring')||has('trout')?stock([piece(has('herring')?'herring':'trout',0,0,0,PI/2,8.5,0xc99a5a)]):apple();o.position.y=.32;return o}
}
export function makeEating(swimArm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.035,24),arm=swimArm(),food=new T.Group(),heel=new T.Vector3(),made=new Map()
 scene.add(arm.hand,arm.sleeve,food)
 function update(game,aspect){
  const o=game.bite,t=game.clock-o.at;if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  if(t>o.for||t<0){game.bite=null;return}
  arm.dress?.(game.p)
  if(!made.has(o.k)){
   if(kitchenItem(o.k)){const model=mealModel(o.k);model.scale.setScalar(7.6);made.set(o.k,model)}
   else made.set(o.k,(makes[o.k]||(()=>{const v=provision(o.k);v.scale.setScalar(1.15);v.position.y=.2;return v}))())
  }
  food.clear();food.add(made.get(o.k))
  const s=T.MathUtils.smoothstep,k=s(t,0,.5)*(1-s(t,o.for-.45,o.for)),n=3,u=(t-.7)/(o.for-1.3)*n,i=max(0,min(n-1,Math.floor(u))),f=u<0||u>=n?0:u-i,up=s(f,.12,.4)*(1-s(f,.66,.95)),sip=o.k==='stew'||isMedicine(o.k)||['sprucebeer','bearstew','venison','chowder','peasoup'].includes(o.k)
  if(up>.8&&o.bit!==i){o.bit=i;if(!isMedicine(o.k))game.sound?.play('munch',.5)}
  const x=.62-.5*up,y=-2.2-3.4*(1-k)+(sip?.72:.98)*up,z=-5.1+1.35*up
  food.position.set(x,y+.02*sin(t*2),z);food.rotation.set((sip?.52:.25)*up,.25*up,sip?0:.35)
  food.scale.setScalar(sip||kitchenItem(o.k)?1:1-.1*(i+(up>.8?1:0)))
  arm.hand.position.set(x+.42,y-.42,z+.55);arm.hand.rotation.set(.35+.3*up,.45,-PI/2+.25,'YXZ')
  heel.copy(arm.heel).applyQuaternion(arm.hand.quaternion).add(arm.hand.position);arm.reach(arm.sleeve,heel,4.6,-5.2,-1.6)
 }
 return {scene,camera,update}
}
