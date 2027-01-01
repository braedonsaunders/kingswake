import * as T from 'three'
const {sin,cos,PI,max,hypot}=Math
const smooth=v=>T.MathUtils.smoothstep(v,0,1)
const aim=new T.Vector3(),point=new T.Vector3(),turn=new T.Quaternion(),frame=new T.Matrix4()
// The head and shoulders move as the animal settles. Sample the actual bones,
// including the animal's scale and the ground or perch under its feet.
export function petView(camera,b,t,duration,cat=false){
 const k=smooth(t/.68)*smooth((duration-t)/.55)
 const w=b.group.position,eye=camera.position,dx=eye.x-w.x,dz=eye.z-w.z,d=hypot(dx,dz)
 if(!k||d<.01)return
 b.bones.head.localToWorld(aim.set(0,0,-.04))
 const gap=(cat?.665:1.01)*b.group.scale.x/(cat?.41:.74)
 eye.x+=dx*(gap/d-1)*k
 eye.z+=dz*(gap/d-1)*k
 eye.y+=Math.min(-.045,aim.y+(cat?.37:.48)-eye.y)*k
 aim.lerp(w,.115)
 turn.setFromRotationMatrix(frame.lookAt(eye,aim,camera.up))
 camera.quaternion.slerp(turn,k)
}
export function stroke(b,t,duration,cat=false){
 const k=smooth((t-.59)/.42)*smooth((duration-t-.46)/.4)
 if(!k||!b.mesh.visible)return null
 const a=(t-.93)*4.6,back=.5-.5*cos(a),lift=max(0,-sin(a))
 b.bones.head.localToWorld(point.set(-.02,cat?.091:.088,-.079+.13*back))
 point.y+=.003+.012*lift
 return {point,k,back,lift}
}
// Project the contact through both lenses. Keep the cuff below the palm and
// the elbow beyond the bottom right corner, even on a narrow screen.
export function makePetHand(swimArm,grip=false){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,16/9,.035,24),arm=swimArm(),heel=new T.Vector3()
 // The kneeling arm fits a 66 cm reach. The glove and cuff share the
 // same scale so the contact through the hand lens stays put.
 scene.scale.setScalar(.70)
 scene.add(arm.hand,arm.sleeve)
 function update(game,aspect,eye,{k,back,lift,point}){
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  eye.updateMatrixWorld()
  const palm=arm.hand.position.copy(point).project(eye)
  const depth=7.8+.65*back,height=depth*Math.tan(camera.fov*PI/360)
  palm.set(palm.x*aspect*height,palm.y*height,-depth)
  palm.x+=(grip?.03:.19+.27*back)+3*(1-k);palm.y-=.035+5.7*(1-k)
  if(grip)arm.hand.rotation.set(-.34,.28,.46+.13*back,'YXZ')
  else arm.hand.rotation.set(.31+.08*back,.85,PI/2+.17-.13*lift,'YXZ')
  heel.copy(arm.heel).applyQuaternion(arm.hand.quaternion).add(palm)
  arm.reach(arm.sleeve,heel,heel.x+3.12,heel.y-4.8,heel.z+2.4)
  arm.sleeve.scale.set(.75,1,.75)
  arm.dress(game.p)
 }
 return {scene,camera,update,prepare(p){arm.dress(p);return scene}}
}
