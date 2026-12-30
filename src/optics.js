import * as T from 'three/webgpu'
import {engineOptics} from './webgpu/engineOptics.js'
import {echoUniforms} from './light.js'
import {lampSight} from './flames.js'

export const owl={value:0}

export {carry,pace} from './webgpu/imageMotion.js'

// A skeleton can have dozens of joints but only a hat and a tool to
// draw. Bones have no draw or layer state to pass on to their children.
class LowPipeline extends T.StandardDrawingPipeline{
 project(object,camera,order,list,clip){
  if(!object.visible)return
  if(!object.isBone)return super.project(object,camera,order,list,clip)
  const children=object.children
  for(let i=0;i<children.length;i++)this.project(children[i],camera,order,list,clip)
 }
}

// In r188 disposing a geometry clears its vertex state but the renderer
// still owns the draw, its mesh and all its parents. Sweep a little after
// each frame. A whole district can leave in one step and the next one
// may use the very same material and buffers.
function sweepDraws(renderer){
 let cursor
 return scene=>{
  const draws=renderer._objects?._renderObjects
  if(!draws||renderer.late?.pending)return
  cursor??=draws.values()
  for(let i=0;i<64;i++){
   const draw=cursor.next().value
   if(!draw){cursor=null;break}
   // The stage parks its warmed batches off scene between uses.
   if(draw.scene!==scene||draw.object.isStageBatch)continue
   let root=draw.object
   while(root.parent)root=root.parent
   if(!root.isScene)draw.dispose()
  }
 }
}

// A town freezes its children before their first draw. When their parent
// moves, carry the frozen children with it too, as on the old renderer.
const baseUpdateWorld=T.Object3D.prototype.updateMatrixWorld
// On Low there is no sun pass to see an actor behind the camera. Skip
// their whole rig, including attachments, before visiting the bones.
const view=new T.Frustum(),clip=new T.Matrix4(),bounds=new T.Sphere()
function updateVisibleWorld(obj,force,skipped){
 if(!obj.visible)return
 if(skipped&&obj.cullRadius){
  bounds.set(obj.position,obj.cullRadius).applyMatrix4(obj.parent.matrixWorld)
  if(!view.intersectsSphere(bounds)){obj.visible=false;obj.matrixWorldNeedsUpdate=true;skipped.push(obj);return}
 }
 if(obj.updateMatrixWorld!==baseUpdateWorld){obj.updateMatrixWorld(force);return}
 if(obj.matrixAutoUpdate)obj.updateMatrix()
 if(obj.matrixWorldNeedsUpdate||force){
  if(obj.parent===null)obj.matrixWorld.copy(obj.matrix)
  else obj.matrixWorld.multiplyMatrices(obj.parent.matrixWorld,obj.matrix)
  obj.matrixWorldNeedsUpdate=false;force=true
 }
 const ch=obj.children
 for(let i=0,l=ch.length;i<l;i++){
  const c=ch[i]
  if(c.matrixWorldAutoUpdate===true||force===true||c.cullRadius)updateVisibleWorld(c,force,skipped)
 }
}
export function optics(renderer,camera,weather,quality){
 if(quality==='low'&&!(renderer.drawingPipeline instanceof LowPipeline))renderer.drawingPipeline=new LowPipeline()
 for(const [name,value] of Object.entries(echoUniforms()))weather[name]??=value
 lampSight(weather,camera.position)
 weather.owl=owl
 const develop=engineOptics(renderer.gpu,camera,weather,quality)
 renderer.graph=develop.graph
 const sweep=sweepDraws(renderer)
 const skipped=quality==='low'?[]:null
 function compose(scene,...args){
  develop.lens=compose.lens
  const auto=scene.matrixWorldAutoUpdate
  try{
   if(skipped)view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
   if(auto){updateVisibleWorld(scene,false,skipped);scene.matrixWorldAutoUpdate=false}
   develop(scene,...args)
   sweep(scene)
  }finally{
   scene.matrixWorldAutoUpdate=auto
   if(skipped){for(const obj of skipped)obj.visible=true;skipped.length=0}
  }
 }
 return compose
}
