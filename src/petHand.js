import * as T from 'three'
// One open hand, from below on the right, over the top of a dog's head and back
// between the ears, for as long as it is wanted there.
const {sin,cos,PI,max,min}=Math
export function makePetHand(swimArm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.035,24),arm=swimArm(),group=new T.Group(),heel=new T.Vector3(),shoulder=new T.Vector3(1.95,-2.35,.12),delta=new T.Vector3()
 group.add(arm.hand,arm.sleeve);scene.add(group)
 function update(game,aspect){
  const p=game.dogs.hand();if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  group.visible=!!p;if(!p)return
  const {k,t,far,size}=p,u=t*4.1,back=sin(u),lift=max(0,cos(u)),z=-min(.76,far)*10
  arm.hand.position.set(.62*k+2.45*(1-k)+.1*back,-3.9*(1-k)+(.62*size+.14*lift+.08*(1-back))*k,z+1.75-.33*back+1.4*(1-k))
  arm.hand.rotation.set(-.32+.10*back,.52,PI/2-.12-.10*lift,'YXZ')
  heel.copy(arm.heel).applyQuaternion(arm.hand.quaternion).add(arm.hand.position)
  // Shoulder to wrist is at most 66 cm. Bring the whole glove back
  // with its cuff on a long stroke, keeping the fingers on the same arc.
  delta.subVectors(heel,shoulder).clampLength(0,6.6).add(shoulder).sub(heel)
  arm.hand.position.add(delta);heel.add(delta)
  arm.reach(arm.sleeve,heel,shoulder.x,shoulder.y,shoulder.z)
  arm.dress?.(game.p)
 }
 return {scene,camera,update}
}
