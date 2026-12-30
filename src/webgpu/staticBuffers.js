// These vertex buffers are immutable and private to one mesh. Three
// still uses the array type for the pipeline key. Leave count and type
// intact, and keep indices for changes to what the batch draws.
export function uploadedVertices(renderer,scene,camera,geometry){
 for(const a of Object.values(geometry.attributes)){
  if(renderer.backend.get(a).buffer)a.array=new a.array.constructor(0)
 }
 delete this.onAfterRender
}
