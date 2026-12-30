import {Matrix4,Sphere,Vector3} from 'three/webgpu'
import {shadowRevision} from './stage.js'

// Keep only the solid faces within reach of nearby lamps. The originals
// used for picking still have their positions after a ward goes on stage.
export function localFaces(g){
 const centre=new Vector3(Infinity,0,0),sphere=new Sphere(),pose=new Matrix4()
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),v=new Vector3()
 const vertices=new Float32Array(9*65536),colours=new Uint32Array(65536)
 let count=0,frame=0,revision=-1,serial=0,known=new Map()
 function triangle(rgb){
  if(count>=vertices.length||Math.min(a.x,b.x,c.x)>centre.x+22||Math.max(a.x,b.x,c.x)<centre.x-22||
   Math.min(a.z,b.z,c.z)>centre.z+22||Math.max(a.z,b.z,c.z)<centre.z-22||
   Math.min(a.y,b.y,c.y)>centre.y+15||Math.max(a.y,b.y,c.y)<centre.y-12)return
  // A nail head should neither occlude a lantern nor fill the buffer.
  if(u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq()<.0004)return
  colours[count/9]=rgb
  a.toArray(vertices,count);b.toArray(vertices,count+3);c.toArray(vertices,count+6)
  count+=9
 }
 const channel=x=>Math.min(255,Math.round(255*Math.sqrt(Math.max(.02,x))))
 function pack(m,matrix,start,length){
  const geo=m.geometry,p=geo.attributes.position,index=geo.index?.array
  const tint=geo.attributes.color,colour=m.material?.color
  const end=Math.min(start+length,index?.length??p.count)
  for(let i=start;i+2<end&&count<vertices.length;i+=3){
   a.fromBufferAttribute(p,index?index[i]:i).applyMatrix4(matrix)
   b.fromBufferAttribute(p,index?index[i+1]:i+1).applyMatrix4(matrix)
   c.fromBufferAttribute(p,index?index[i+2]:i+2).applyMatrix4(matrix)
   const k=index?index[i]:i
   const rgb=tint?.array?.length?channel(tint.getX(k))|(channel(tint.getY(k))<<8)|(channel(tint.getZ(k))<<16):
    colour&&colour.r+colour.g+colour.b<2.9?channel(colour.r)|(channel(colour.g)<<8)|(channel(colour.b)<<16):0x677986
   triangle(rgb)
  }
 }
 function append(m){
  const {geometry:geo,matrixWorld:world}=m,{start,count}=geo.drawRange
  if(m.isGoods){
   const matrices=m._matricesTexture.image.data
   for(let i=0;i<m.lods.length;i++){
    if(m.broken?.has(i))continue
    pose.fromArray(matrices,16*i).premultiply(world)
    if(u.setFromMatrixPosition(pose).distanceToSquared(centre)>26**2)continue
    pack(m,pose,...m.lods[i][2])
   }
  }else if(m.isInstancedMesh){
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,pose);pose.premultiply(world)
    if(sphere.copy(geo.boundingSphere).applyMatrix4(pose).distanceToPoint(centre)<24)pack(m,pose,start,count)
   }
  }else pack(m,world,start,count)
 }
 function update(eye){
  const scene=g.scene,rev=shadowRevision(scene),move=centre.distanceToSquared(eye)>16
  if(!move&&revision===rev&&++frame%12)return
  if(move)centre.copy(eye)
  let dirty=move
  revision=rev
  const next=new Map()
  function visit(m){
   if(!m.isMesh||(!m.castShadow&&m.material?.name!=='Gneiss'&&!m.parent?.userData.caveKeep)||
    m.isSkinnedMesh||m.isStageBatch||m.isBatchedMesh&&!m.isGoods||m.material?.transparent||
    m.material?.kw?.place||m.material?.alphaTest>0)return
   const geo=m.geometry,p=geo.attributes.position
   if(!p?.array?.length)return
   if(!geo.boundingSphere)geo.computeBoundingSphere()
   const bound=m.boundingSphere||geo.boundingSphere
   if(!bound||sphere.copy(bound).applyMatrix4(m.matrixWorld).distanceToPoint(centre)>26)return
   const last=known.get(m)
   if(last&&last.geo===geo&&last.pose.equals(m.matrixWorld)&&last.indices===geo.index?.version&&
    last.instances===m.instanceMatrix?.version&&last.position===p.version&&last.broken===m.broken?.size&&last.start===geo.drawRange.start&&last.count===geo.drawRange.count){
    next.set(m,last);return
   }
   dirty=true
   next.set(m,{geo,pose:m.matrixWorld.clone(),indices:geo.index?.version,instances:m.instanceMatrix?.version,
    start:geo.drawRange.start,count:geo.drawRange.count,position:p.version,broken:m.broken?.size})
  }
  scene.traverseVisible(visit)
  if(!g.walker?.cave){g.towns?.pick?.(visit);g.sites?.pick?.(visit)}
  if(!dirty&&next.size===known.size)return
  known=next
  count=0
  for(const m of known.keys())append(m)
  serial++
 }
 let gpu,uploaded=-1
 function upload(device){
  if(!gpu){
   const buffer=(size,extra=0)=>device.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|extra})
   gpu={positions:buffer(vertices.byteLength,GPUBufferUsage.VERTEX),colours:buffer(colours.byteLength)}
  }
  if(uploaded!==serial&&count){
   device.queue.writeBuffer(gpu.positions,0,vertices,0,count)
   device.queue.writeBuffer(gpu.colours,0,colours,0,count/9)
  }
  uploaded=serial
  return gpu
 }
 function dispose(){gpu?.positions.destroy();gpu?.colours.destroy();known.clear()}
 return {vertices,update,upload,dispose,get count(){return count/3},get revision(){return serial}}
}
