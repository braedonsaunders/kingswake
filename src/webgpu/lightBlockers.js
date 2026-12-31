import {DynamicDrawUsage,Matrix4,Sphere,Vector3} from 'three/webgpu'
import {shadowRevision} from './stage.js'

// Keep only the solid faces within reach of nearby lamps. The originals
// used for picking still have their positions after a ward goes on stage.
export function localFaces(g){
 const centre=new Vector3(Infinity,0,0),sphere=new Sphere(),pose=new Matrix4()
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),v=new Vector3()
 const vertices=new Float32Array(9*65536),colours=new Uint32Array(65536)
 let count=0,ready=0,job,budget,frame=0,revision=-1,serial=0,known=new Map()
 // On a rigid hull the same small fittings miss the area cut every
 // time the ship moves. Keep one byte per face on the large meshes.
 const small=new WeakMap()
 function fittings(geo,matrix,start,end){
  if(end-start<3072)return
  const e=matrix.elements
  for(let j=0;j<12;j+=4)if(Math.abs(e[j]**2+e[j+1]**2+e[j+2]**2-1)>1e-8)return
  if(Math.abs(Math.abs(matrix.determinant())-1)>1e-8)return
  const p=geo.attributes.position,index=geo.index,version=p.data?.version??p.version
  const last=small.get(geo)
  if(last&&last.p===p&&last.version===version&&last.index===index&&last.order===index?.version&&last.start===start&&last.end===end)return last.bits
  const bits=new Uint8Array((end-start)/3)
  small.set(geo,{p,version,index,order:index?.version,start,end,bits})
  return bits
 }
 function triangle(tint,k,plain,bits,face){
  if(count>=vertices.length||Math.min(a.x,b.x,c.x)>centre.x+22||Math.max(a.x,b.x,c.x)<centre.x-22||
   Math.min(a.z,b.z,c.z)>centre.z+22||Math.max(a.z,b.z,c.z)<centre.z-22||
   Math.min(a.y,b.y,c.y)>centre.y+15||Math.max(a.y,b.y,c.y)<centre.y-12)return
  // A nail head should neither occlude a lantern nor fill the buffer.
  const area=u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq()
  if(area<.0004){
   // Recheck borderline faces in case the transform rounds differently.
   if(bits&&area<.00039)bits[face]=1
   return
  }
  colours[count/9]=tint?.array?.length?channel(tint.getX(k))|(channel(tint.getY(k))<<8)|(channel(tint.getZ(k))<<16):plain
  a.toArray(vertices,count);b.toArray(vertices,count+3);c.toArray(vertices,count+6)
  count+=9
 }
 const channel=x=>Math.min(255,Math.round(255*Math.sqrt(Math.max(.02,x))))
 function* pack(m,matrix,start,length){
  const geo=m.geometry,p=geo.attributes.position,index=geo.index?.array
  const tint=geo.attributes.color,colour=m.material?.color
  const plain=colour&&colour.r+colour.g+colour.b<2.9?channel(colour.r)|(channel(colour.g)<<8)|(channel(colour.b)<<16):0x677986
  const end=Math.min(start+length,index?.length??p.count)
  const bits=m.isGoods?null:fittings(geo,matrix,start,end)
  for(let i=start,face=0;i+2<end&&count<vertices.length;i+=3,face++){
   if(--budget===0){budget=2048;yield}
   if(bits?.[face])continue
   a.fromBufferAttribute(p,index?index[i]:i).applyMatrix4(matrix)
   b.fromBufferAttribute(p,index?index[i+1]:i+1).applyMatrix4(matrix)
   c.fromBufferAttribute(p,index?index[i+2]:i+2).applyMatrix4(matrix)
   const k=index?index[i]:i
   triangle(tint,k,plain,bits,face)
  }
 }
 function* append(m,world){
  const {geometry:geo}=m,{start,count}=geo.drawRange
  if(m.isGoods&&m.lods){
   const matrices=m._matricesTexture?.image?.data
   if(!matrices)return
   for(let i=0;i<m.lods?.length;i++){
    if(!m._matricesTexture)return
    if(m.broken?.has(i))continue
    pose.fromArray(matrices,16*i).premultiply(world)
    if(u.setFromMatrixPosition(pose).distanceToSquared(centre)>26**2)continue
    yield* pack(m,pose,...m.lods[i][2])
   }
  }else if(m.isInstancedMesh){
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,pose);pose.premultiply(world)
    if(sphere.copy(geo.boundingSphere).applyMatrix4(pose).distanceToPoint(centre)<24)yield* pack(m,pose,start,count)
   }
  }else yield* pack(m,world,start,count)
 }
 // Keep the previous GPU buffer live until the new one is complete.
 // Compact unchanged ranges in their original order before appending
 // new ones. A moving skiff need never repack the walls of a cavern.
 function* rebuild(next,move){
  count=0
  const packed=new Map()
  if(!move)for(const [m,r] of known){
   if(next.get(m)!==r)continue
   if(count!==r.offset){
    vertices.copyWithin(count,r.offset,r.offset+r.size)
    colours.copyWithin(count/9,r.offset/9,(r.offset+r.size)/9)
    r.offset=count
   }
   count+=r.size
   packed.set(m,r)
  }
  const kept=count
  budget=2048
  for(const [m,r] of next){
   if(packed.has(m))continue
   r.offset=count
   if(count<vertices.length&&m.geometry===r.geo&&m.geometry.attributes.position?.array)yield* append(m,r.pose)
   r.size=count-r.offset
   packed.set(m,r)
  }
  known=packed
  if(ready!==kept||count!==kept)serial++
  ready=count
 }
 function advance(){
  const start=performance.now()
  do{
   if(job.next().done){job=null;return}
  }while(performance.now()-start<1)
 }
 function update(eye){
  if(job){
   if(centre.distanceToSquared(eye)<16**2)return advance()
   job=null
   known.clear()
  }
  const scene=g.scene,rev=shadowRevision(scene),move=centre.distanceToSquared(eye)>16
  if(!move&&revision===rev&&++frame%12)return
  if(move){
   if(centre.distanceToSquared(eye)>16**2&&ready){ready=0;serial++}
   centre.copy(eye)
  }
  let dirty=move
  revision=rev
  const next=new Map()
  function visit(m){
   if(!m.isMesh||(!m.castShadow&&m.material?.name!=='Gneiss'&&!m.parent?.userData.caveKeep)||
    m.isSkinnedMesh||m.isStageBatch||m.isBatchedMesh&&!m.isGoods||m.material?.transparent||
    m.material?.kw?.place||m.material?.alphaTest>0)return
   // A fleet writes every instance matrix on every wave, even when
   // every boat is outside the lamp field.
   if(m.instanceMatrix?.usage===DynamicDrawUsage||m.isInstancedMesh&&!m.count)return
   const geo=m.geometry,p=geo.attributes.position
   if(!p?.array?.length)return
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   const bound=m.boundingSphere||geo.boundingSphere
   if(!bound||sphere.copy(bound).applyMatrix4(m.matrixWorld).distanceToPoint(centre)>26)return
   const last=known.get(m),position=p.data?.version??p.version
   if(last&&last.geo===geo&&last.pose.equals(m.matrixWorld)&&last.indices===geo.index?.version&&
    last.instances===m.instanceMatrix?.version&&last.position===position&&last.broken===m.broken?.size&&
    last.start===geo.drawRange.start&&last.count===geo.drawRange.count){
    next.set(m,last);return
   }
   dirty=true
   next.set(m,{geo,pose:m.matrixWorld.clone(),indices:geo.index?.version,instances:m.instanceMatrix?.version,
    start:geo.drawRange.start,count:geo.drawRange.count,position,broken:m.broken?.size})
  }
  scene.traverseVisible(visit)
  if(!g.walker?.cave){g.towns?.pick?.(visit);g.sites?.pick?.(visit)}
  if(!dirty&&next.size===known.size)return
  job=rebuild(next,move)
  advance()
 }
 let gpu,uploaded=-1
 function upload(device){
  if(!gpu){
   const buffer=(size,extra=0)=>device.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|extra})
   gpu={positions:buffer(vertices.byteLength,GPUBufferUsage.VERTEX),colours:buffer(colours.byteLength)}
  }
  if(uploaded!==serial&&ready){
   device.queue.writeBuffer(gpu.positions,0,vertices,0,ready)
   device.queue.writeBuffer(gpu.colours,0,colours,0,ready/9)
  }
  uploaded=serial
  return gpu
 }
 function dispose(){gpu?.positions.destroy();gpu?.colours.destroy();known.clear()}
 return {vertices,update,upload,dispose,get count(){return ready/3},get revision(){return serial}}
}
