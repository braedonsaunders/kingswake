import * as T from 'three/webgpu'

// Only the sky goes into this camera. Reproject its directions between
// updates so turning the head doesn't pull the clouds along with it.
export function lakeMirror(renderer,sky,quality){
 const u=sky.uniforms,scene=new T.Scene(),eye=new T.PerspectiveCamera(96,1.8,.1,50000)
 const h=quality==='high'?256:quality==='low'?100:160
 const target=new T.RenderTarget(Math.round(h*1.8),h,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 target.texture.name='Sky reflected by the lake'
 eye.coordinateSystem=T.WebGPUCoordinateSystem
 eye.updateProjectionMatrix()
 scene.add(sky.dome.clone())
 const project=new T.Matrix4(),look=new T.Vector3()
 u.mirrorMap={value:target.texture}
 u.mirrorProject={value:project}
 let age=Infinity,yaw=0,storm=0,day=0
 return camera=>{
  if(u.submerged.value||camera.position.y>150){age=Infinity;return}
  camera.getWorldDirection(look)
  const angle=Math.atan2(-look.x,-look.z)
  if(++age<(renderer.gpu?.detailStep>=3?16:8)&&Math.cos(angle-yaw)>.93&&Math.abs(storm-u.storm.value)+Math.abs(day-u.day.value)<.08&&!u.flash.value)return
  age=0;yaw=angle;storm=u.storm.value;day=u.day.value
  eye.position.copy(camera.position)
  eye.position.y*=-1
  eye.rotation.set(.48,yaw,0,'YXZ')
  eye.updateMatrixWorld()
  project.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
  const saved=T.RendererUtils.resetRendererState(renderer)
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,eye)
  }finally{T.RendererUtils.restoreRendererState(renderer,saved)}
 }
}
