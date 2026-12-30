// A sample uses the real vertex format and material, but owns its geometry.
// Keep it through the hidden sun and colour passes. Disposing the last user
// of a pipeline would evict it before the real mesh reaches the camera.
export function warmLayout(root,mesh){
 mesh.geometry.setDrawRange(0,0)
 mesh.frustumCulled=false
 mesh.onAfterRender=(renderer,scene,camera)=>{
  if(renderer.late?.on&&!camera.sunEye&&!renderer._compilationPromises&&!renderer.late?.all)mesh.visible=false
 }
 if(mesh.parent!==root)root.add(mesh)
}
