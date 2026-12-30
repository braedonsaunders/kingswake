import * as T from 'three'
import {sunMaps} from './light.js'

// A stage for whatever the player holds. Each viewmodel keeps its own units
// and lens. The stage stands it at the eye in the real world, under the real
// sun, so it passes through the same shade, shelter and rain as the ground.
export function holdStage(){
 const scene=new T.Scene(),rig=new T.Group(),camera=new T.PerspectiveCamera()
 const key=new T.DirectionalLight(),fill=new T.HemisphereLight()
 // The view model never casts into the world. It can still stand
 // in the shade of a mast or pass beneath an overhanging roof.
 key.userData.held=true
 key.castShadow=true
 key.shadow.map=sunMaps.near
 key.shadow.mapSize.set(2048,2048)
 scene.add(rig,key,key.target,fill)
 const offset=new T.Vector3(),flame=new T.Color(0xffcf96),earth=new T.Color(0x836142)
 // Where the leading hand was drawn last frame, seen through its own lens.
 // The picture is built up over many frames and has to follow it.
 const was=new T.Matrix4(),now=new T.Matrix4(),lens=new T.Matrix4(),swayed=new T.Matrix4()
 let held=null
 return (own,eye,u)=>{
  const {keyLight,fillLight}=u,unit=own.unit??.1
  if(rig.children[0]!==own.scene){rig.clear();rig.add(own.scene)}
  rig.position.copy(eye.position)
  rig.quaternion.copy(eye.quaternion)
  rig.scale.setScalar(unit)
  camera.position.copy(eye.position).add(offset.copy(own.camera.position).multiplyScalar(unit).applyQuaternion(eye.quaternion))
  camera.quaternion.copy(eye.quaternion).multiply(own.camera.quaternion)
  camera.near=own.camera.near*unit;camera.far=own.camera.far*unit
  camera.fov=own.camera.fov;camera.aspect=own.camera.aspect
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  key.position.copy(keyLight.position);key.target.position.copy(keyLight.target.position)
  key.color.copy(keyLight.color);key.intensity=keyLight.intensity
  key.castShadow=keyLight.castShadow
  key.shadow.matrix=keyLight.shadow.matrix
  key.shadow.bias=keyLight.shadow.bias
  key.shadow.normalBias=.02
  fill.color.copy(fillLight.color);fill.groundColor.copy(fillLight.groundColor)
  if(own.track){
   if(own.camera.coordinateSystem!==T.WebGPUCoordinateSystem){own.camera.coordinateSystem=T.WebGPUCoordinateSystem;own.camera.updateProjectionMatrix()}
   lens.copy(own.camera.matrix).invert().premultiply(own.camera.projectionMatrix)
   own.scene.updateMatrix();own.track.updateMatrix()
   now.multiplyMatrices(lens,own.scene.matrix).multiply(own.track.matrix)
   if(held===own)swayed.copy(now).invert().premultiply(was)
   else swayed.identity()
   was.copy(now)
  }else swayed.identity()
  held=own
  // Hands are always read against the ground, so give them a little more sky.
  fill.intensity=fillLight.intensity*(1.5-.25*(u.clearDay?.value||0))+.1
  if(u.underground){
   fill.color.lerp(flame,u.underground);fill.groundColor.lerp(earth,u.underground)
   fill.intensity+=u.underground*(u.beltLight?1.38:-.1)
  }
  return {scene,camera,swayed}
 }
}
