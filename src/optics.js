import * as T from 'three/webgpu'
import {engineOptics} from './webgpu/engineOptics.js'
import {echoUniforms} from './light.js'
import {lampSight} from './flames.js'

export const owl={value:0}

// Motion now comes from the mesh itself, including skinning and instances.
// Crowd shaders that move vertices must eventually supply previous positions.
export const carry=object=>object
export function pace(){}

// A town freezes its children before their first draw. When their parent
// moves, carry the frozen children with it too, as on the old renderer.
const baseUpdateWorld=T.Object3D.prototype.updateMatrixWorld
function updateVisibleWorld(obj,force){
 if(!obj.visible)return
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
  if(c.matrixWorldAutoUpdate===true||force===true)updateVisibleWorld(c,force)
 }
}
export function optics(renderer,camera,weather,quality){
 for(const [name,value] of Object.entries(echoUniforms()))weather[name]??=value
 lampSight(weather,camera.position)
 weather.owl=owl
 const develop=engineOptics(renderer.gpu,camera,weather,quality)
 renderer.graph=develop.graph
 return (scene,...args)=>{
  const auto=scene.matrixWorldAutoUpdate
  if(auto){updateVisibleWorld(scene,false);scene.matrixWorldAutoUpdate=false}
  try{develop(scene,...args)}finally{scene.matrixWorldAutoUpdate=auto}
 }
}
