import * as T from 'three/webgpu'
import {shadowRevision,hasMovingShadows} from './stage.js'

// The stage knows when its still instances change. For ordinary meshes we
// can check the visible set in three's own culling walk. Once a rigid mesh
// starts moving (a ship, a carried object), keep it out of both caches.
function snapshot(object,g,m){
 return {world:object.matrixWorld.clone(),geometry:g,material:m,version:m.version,
  start:g.drawRange.start,length:g.drawRange.count,count:object.count,
  position:g.attributes.position?.version,index:g.index?.version,
  instances:object.instanceMatrix?.version,poses:object._matricesTexture?.version}
}

function unchanged(r,object,g,m){
 return r.world.equals(object.matrixWorld)&&r.geometry===g&&r.material===m&&r.version===m.version&&
  r.start===g.drawRange.start&&r.length===g.drawRange.count&&r.count===object.count&&
  r.position===g.attributes.position?.version&&r.index===g.index?.version&&
  r.instances===object.instanceMatrix?.version&&r.poses===object._matricesTexture?.version
}

export function shadowCache(target,movers){
 const depth=target.depthTexture,base=new T.DepthTexture(target.width,target.height,depth.type)
 const still=new Map(),projection=new T.Matrix4()
 let world,revision,layers,stored=false,overlay=false,pending=false
 // A pipeline built in the background may have skipped its first draw.
 const dirty=(scene,renderer)=>revision!==shadowRevision(scene)||pending&&!renderer.late?.pending
 function moving(object,g,m){
  if(object.isSkinnedMesh||object.morphTargetInfluences||m.kw?.place||m.positionNode||m.displacementMap||
   m.alphaTest>0||object.broken?.size||Array.isArray(object.material)||movers.has(object))return true
  const r=still.get(object)
  if(r&&!unchanged(r,object,g,m)){
   movers.add(object)
   return true
  }
  return false
 }
 function draw(renderer,scene,light,pass,near=false){
  const {camera,matrix}=light.shadow,mask=camera.layers.mask,version=shadowRevision(scene)
  const staged=hasMovingShadows(scene)
  // A moving stage already visits every instance in the small sun box.
  // Include the walls in that visit. Saving their depth would cost a
  // second walk and another bundle whenever the near projection moves.
  if(near&&staged){
   world=null
   still.clear()
   pass('all',true,()=>true)
   return
  }
  if(world===scene&&layers===mask&&!dirty(scene,renderer)&&projection.equals(matrix)){
   // Restore clean depth before any animated draw, including the frame
   // after the last moving caster disappeared.
   if(overlay&&stored)renderer.copyTextureToTexture(base,depth)
   let seen=0,changed=false
   overlay=staged
   pass(staged?'dynamic':'skip',!stored,(object,g,m)=>{
    if(moving(object,g,m)){overlay=true;return true}
    if(still.has(object))seen++
    else changed=true
    return false
   })
   if(!changed&&seen===still.size)return
   // A house arrived, was removed or started moving. Erase its old
   // silhouette now, before anyone samples the map.
  }
  world=null
  still.clear()
  overlay=staged
  pass('static',true,(object,g,m)=>{
   if(moving(object,g,m)){overlay=true;return false}
   still.set(object,snapshot(object,g,m))
   return true
  })
  pending=!!renderer.late?.pending
  stored=still.size>0||version!==0
  if(stored)renderer.copyTextureToTexture(depth,base)
  if(overlay)pass(staged?'dynamic':'skip',false,moving)
  world=scene;revision=version;layers=mask;projection.copy(matrix)
 }
 return {draw,dirty,dispose(){base.dispose();still.clear();world=null}}
}
