import * as T from 'three/webgpu'
import {skyMaterial} from './waterSky.js'

// One fixed map of the whole upper hemisphere. Its edge is the horizon,
// so turning the camera never brings a new rectangle of sky into view.
export function lakeMirror(renderer,sky,quality){
 const u=sky.uniforms,size=quality==='high'?320:quality==='low'?128:208
 const target=new T.RenderTarget(size,size,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 target.texture.name='Sky reflected by the lake'
 const dome=new T.QuadMesh(skyMaterial(u,quality,{mirror:true}))
 u.mirrorMap={value:target.texture}
 sky.dome.material.addEventListener('dispose',()=>{
  dome.material.dispose()
  target.dispose()
 })
 return camera=>{
  // The daytime aerial view already uses an average of the whole sky.
  if(u.submerged.value||camera.position.y>=37&&u.day.value===1)return
  const saved=T.RendererUtils.resetRendererState(renderer)
  try{
   renderer.setRenderTarget(target)
   dome.render(renderer)
  }finally{T.RendererUtils.restoreRendererState(renderer,saved)}
 }
}
