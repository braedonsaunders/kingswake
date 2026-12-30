import {BufferAttribute} from 'three'

// These vertex buffers are immutable and private to one mesh. Three
// still uses the array type for the pipeline key. Leave count and type
// intact, and keep indices for changes to what the batch draws.
export function uploadedVertices(renderer,scene,camera,geometry){
 for(const a of Object.values(geometry.attributes)){
  if(renderer.backend.get(a).buffer)a.array=new a.array.constructor(0)
 }
 delete this.onAfterRender
}

// Mesh.raycast reads positions through getX/Y/Z. Give each ward its
// own 16-bit grid, leaving the actual rendered positions untouched.
export function* keepForPicking(){
 const p=this.attributes.position,{min,max}=this.boundingBox
 const x=(max.x-min.x)/65535,y=(max.y-min.y)/65535,z=(max.z-min.z)/65535
 const a=new Uint16Array(p.count*3)
 for(let i=0;i<p.count;i++){
  a[3*i]=x?Math.round((p.getX(i)-min.x)/x):0
  a[3*i+1]=y?Math.round((p.getY(i)-min.y)/y):0
  a[3*i+2]=z?Math.round((p.getZ(i)-min.z)/z):0
  if((i&4095)===4095)yield
 }
 const position=new BufferAttribute(a,3)
 position.getX=i=>min.x+x*a[i*3]
 position.getY=i=>min.y+y*a[i*3+1]
 position.getZ=i=>min.z+z*a[i*3+2]
 this.attributes={position}
 delete this.afterStream
}
