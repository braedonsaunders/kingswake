import * as T from 'three'
// Two fists on two oars. They are drawn on the stage for held things, but stand
// exactly where the handles are in the world, through the same lens.
const {max}=Math
export function makeOarHands(arm){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,16/9,.05,40),at=new T.Vector3(),in_=new T.Vector3(),back=new T.Vector3(),over=new T.Vector3(),heel=new T.Vector3(),frame=new T.Matrix4(),q=new T.Quaternion(),far=new T.Vector3()
 const arms=[-1,1].map(e=>{
  const a=arm('grip'),fist=new T.Group(),cock=a.hand.userData.yaw
  a.hand.scale.x=e;a.hand.rotation.y=e*cock;fist.add(a.hand);scene.add(fist,a.sleeve)
  return {e,a,fist,heel:a.heel.clone().applyAxisAngle(new T.Vector3(0,1,0),cock).multiply(new T.Vector3(e,1,1))}
 })
 function update(game,eye,skiff){
  camera.fov=eye.fov;camera.aspect=eye.aspect;camera.updateProjectionMatrix();q.copy(eye.quaternion).invert()
  arms.forEach(({e,a,fist,heel:h},i)=>{
   const grip=skiff.root.grips[i];grip.getWorldPosition(at);grip.parent.getWorldPosition(far)
   in_.copy(at).sub(far).applyQuaternion(q).normalize();at.sub(eye.position).applyQuaternion(q).multiplyScalar(10)
   back.set(.1*e,.42,1);back.addScaledVector(in_,-back.dot(in_)).normalize();over.crossVectors(in_,back)
   fist.quaternion.setFromRotationMatrix(frame.makeBasis(over,in_,back));fist.position.copy(at)
   heel.copy(h).applyQuaternion(fist.quaternion).add(at)
   a.reach(a.sleeve,heel,e*(3.3+.12*max(0,at.x*e)),-5.4,1.6,fist.quaternion,e,1.15)
   if(a.plates)a.plates.visible=!!game.p.gear?.coat
  })
 }
 return {scene,camera,update}
}
