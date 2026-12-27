import * as T from 'three'
// One open hand, from below on the right, over the top of a dog's head and back
// between the ears, for as long as it is wanted there.
const {sin,cos,PI,max,min}=Math
export function makePetHand(swimArm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.035,24),arm=swimArm(),group=new T.Group(),heel=new T.Vector3()
 group.add(arm.hand,arm.sleeve);scene.add(group)
 function update(game,aspect){
  const p=game.dogs.hand();if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  group.visible=!!p;if(!p)return
  const {k,t,far,size}=p,u=t*4.1,back=sin(u),lift=max(0,cos(u)),z=-far*10
  arm.hand.position.set(.86*k+3.6*(1-k)+.1*back,-3.9*(1-k)+(.93*size+.16*lift+.1*(1-back))*k,z+2.1-.42*back+1.4*(1-k))
  arm.hand.rotation.set(-.32+.10*back,.52,PI/2-.12-.10*lift,'YXZ')
  heel.copy(arm.heel).applyQuaternion(arm.hand.quaternion).add(arm.hand.position)
  arm.reach(arm.sleeve,heel,4.4,-4.2,-1.2)
  if(arm.plates)arm.plates.visible=!!game.p.gear?.coat
 }
 return {scene,camera,update}
}
