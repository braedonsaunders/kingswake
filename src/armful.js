import {basket} from './oarWork.js'
import * as T from 'three'
import {straw,armfuls} from './farmYard.js'
// Both arms round something that is mostly air and gets down your neck.
const {sin,cos,min}=Math
export function makeArmful(arm,shared){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,16/9,.05,40),load=new T.Group(),heel=new T.Vector3(),made={},palette=straw({...shared})
 scene.add(load)
 const arms=[-1,1].map(e=>{const a=arm('grip'),cock=a.hand.userData.yaw;a.hand.scale.x=e;const fist=new T.Group();a.hand.rotation.y=e*cock;fist.add(a.hand);scene.add(fist,a.sleeve);return {e,a,fist,heel:a.heel.clone().applyAxisAngle(new T.Vector3(0,1,0),cock).multiply(new T.Vector3(e,1,1))}})
 let up=0,last=0,kind=''
 function update(game,aspect,what){
  const t=game.clock,dt=min(.1,Math.max(0,t-last));last=t
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  if(kind!==what){
   kind=what;up=0;load.clear()
   const prop=made[what]??=(what==='cradle'?basket:armfuls[what])(palette)
   // The hand camera works in decimetres. World props stay in metres.
   if(what==='cradle')prop.scale.setScalar(10)
   load.add(prop)
  }
  up+=(1-up)*min(1,dt*6)
  const cradle=kind==='cradle'
  const s=(game.steps||0)*30,go=game.pace||0,x=.08*sin(s*.5)*go,y=(cradle?-3.27:-3.55)-3*(1-up)+.09*Math.abs(cos(s*.5))*go+.03*sin(t*1.7)
  load.position.set(x,y,-6.4);load.rotation.set((cradle?.49:.1)+.02*sin(t*1.7),.0,.05+.03*sin(s*.5)*go)
  for(const {e,a,fist,heel:h} of arms){
   fist.position.set(x+e*3.5,y+1.35+.1*e,-5.5);fist.rotation.set(-.9,e*-.35,e*.5,'YXZ')
   heel.copy(h).applyQuaternion(fist.quaternion).add(fist.position);a.reach(a.sleeve,heel,e*5.2,-6.8,.6,fist.quaternion,e,1.15)
   a.dress?.(game.p)
  }
 }
 return {scene,camera,update}
}
