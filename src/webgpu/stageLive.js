import {uploadedVertices} from './staticBuffers.js'
import * as T from 'three/webgpu'
import {Fn,attribute,float,fract,instanceIndex,positionPrevious,screenCoordinate,storage,transformNormal,uint,varyingProperty,vec2,vec4} from 'three/tsl'

// Retain the source attributes used by the material, including snowCoord,
// branch folds and the atlas page. Only the hardware vertex inputs are
// combined. The source meshes stay usable for ray tests.
export function packBatch(batch,spans){
 const first=batch.parts.values().next().value
 let vertices=0,indices=0
 for(const {p,s} of batch.parts.values()){
  vertices+=p.geometry.attributes.position.count
  indices+=s.count
 }
 const geometry=new T.BufferGeometry(),index=new Uint32Array(indices),draw=new Uint32Array(vertices)
 const layout=Object.entries(first.p.geometry.attributes)
 for(const [name,a] of layout)geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(vertices*a.itemSize),a.itemSize))
 geometry.setAttribute('stageDraw',new T.BufferAttribute(draw,1))
 geometry.setIndex(new T.BufferAttribute(index,1))
 let base=0,start=0
 const v=new T.Vector3(),normal=new T.Matrix3()
 for(const entry of batch.parts.values()){
  const {p:{geometry:g,local},s,d}=entry,n=g.attributes.position.count
  if(local)normal.getNormalMatrix(local)
  for(const [name,{itemSize:k}] of layout){
   const a=g.attributes[name],out=geometry.attributes[name].array
   if(!a.isInterleavedBufferAttribute&&!a.normalized)out.set(a.array,base*k)
   else for(let i=0;i<n;i++)for(let j=0;j<k;j++)out[(base+i)*k+j]=a.getComponent(i,j)
   if(local&&(name==='normal'||name==='position'))for(let i=base*k;i<(base+n)*k;i+=k){
    v.fromArray(out,i)
    if(name==='normal')v.applyNormalMatrix(normal)
    else v.applyMatrix4(local)
    v.toArray(out,i)
   }
  }
  if(g.index)index.set(g.index.array.subarray(s.start,s.start+s.count),start)
  else for(let i=0;i<s.count;i++)index[start+i]=s.start+i
  draw.fill(d,base,base+n)
  spans.array.set([start,base],d*8+5);spans.dirty(d,1)
  entry.start=start
  base+=n;start+=s.count
 }
 // There is no single object transform for this draw. Culling uses the
 // bounds of the parts, and sorting the opaque bundle needs no depth key.
 geometry.boundingSphere=new T.Sphere()
 return geometry
}

// Wrap the vertex part of the game's material, not the lighting model. The
// shadow caster calls place and cut on this same object. Leave firstInstance
// at zero, so adapters without indirect-first-instance follow the same path.
function dressed(batch,buffers){
 const source=batch.material,kw=source.kw||{},m=source.clone()
 m.color=source.color
 if(source.emissive)m.emissive=source.emissive
 m.defines=source.defines
 const part=batch.parts.values().next().value,leaves=part.p.leaves
 const pose=storage(buffers.pose,'mat4').toReadOnly(),list=storage(buffers.list,'uint').toReadOnly()
 const spans=storage(buffers.spans,'uvec4').toReadOnly(),fields=storage(buffers.fields,'vec4').toReadOnly()
 const dye=varyingProperty('vec3'),fade=varyingProperty('float')
 if(part.fade)m.alphaTest=source.alphaTest||.000001
 m.kw={...kw,key:'stage '+(kw.key||'plain'),
  place:({position,normal})=>Fn(builder=>{
   const d=attribute('stageDraw','uint'),start=spans.element(d.mul(uint(2)).add(uint(1))).w
   const entry=list.element(start.add(instanceIndex)).toVar(),id=entry.bitAnd(uint(0xffffff))
   const matrix=pose.element(id).toVar()
   const lane=i=>fields.element(id.mul(uint(5)).add(uint(i)))
   const instanceColour=lane(leaves?1:0).xyz
   dye.assign(instanceColour)
   if(part.fade)fade.assign(float(entry.shiftRight(uint(24))))
   const point=(kw.place?kw.place({position,normal,matrix,instanceColour,branchRoom:lane(2),stem:lane(3),spray:lane(4)}):position).toVar()
   if(builder.needsPreviousData())positionPrevious.assign(matrix.mul(vec4(positionPrevious,1)).xyz)
   if(builder.hasGeometryAttribute('normal'))normal.assign(transformNormal(normal,matrix))
   return matrix.mul(vec4(point,1)).xyz
  })(),
  tint:args=>{
   const colour=args.colour.mul(dye)
   return kw.tint?kw.tint({...args,colour}):colour
  },
  cut:!part.fade?kw.cut:args=>Fn(()=>{
   const alpha=kw.cut?kw.cut(args):args.alpha
   const noise=fract(fract(screenCoordinate.xy.dot(vec2(.06711056,.00583715))).mul(52.9829189))
   const cut=fade.round().mod(128).div(127)
   return fade.lessThan(127.5).select(noise.lessThan(cut),noise.greaterThanEqual(cut)).select(alpha,float(0))
  })()
 }
 return m
}

// A recorded bundle per view keeps JS from encoding empty indirect draws
// each frame. Only changes in the set of parts need new commands.
export function liveBatches(scene,store,buffers,args,batches,backend){
 const group=new T.BundleGroup()
 group.static=false
 group.name='Opaque stage'
 scene.add(group)
 scene.matrixWorldAutoUpdate=false
 // Streaming can replace a texture's GPU allocation without replacing
 // its JS object. A bundle still points to the old bind group.
 // Textures may also be closed over by a material hook (the goods
 // atlas, for example), so watch the actual release of GPU textures.
 const destroy=backend.destroyTexture
 backend.destroyTexture=function(texture,...args){
  group.needsUpdate=true
  return destroy.call(this,texture,...args)
 }
 function remove(b){
  b.mesh.removeFromParent()
  b.geometry.setIndirect(null)
  b.geometry.dispose()
  b.mesh.material.dispose()
  group.needsUpdate=true
 }
 function update(){
  for(const [key,b] of batches){
   const next=store.batches.get(key)
   if(next&&next.parts.size===b.parts.length&&b.parts.every(e=>next.parts.get(e.d)===e))continue
   remove(b);batches.delete(key)
  }
  for(const [key,b] of store.batches){
   if(batches.has(key))continue
   const geometry=packBatch(b,store.spans).setIndirect(args,[...b.offsets])
   const mesh=new T.Mesh(geometry,dressed(b,buffers))
   mesh.onAfterRender=uploadedVertices
   mesh.isStageBatch=true
   mesh.name=b.material.name
   // A bundle records the insertion order. Draw solid walls and ground
   // before any fragment with discard, so they can reject hidden foliage.
   mesh.renderOrder=b.material.kw?.order??(mesh.material.alphaTest?10:0)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=mesh.frustumCulled=false
   group.add(mesh)
   batches.set(key,{geometry,mesh,source:b,version:b.material.version,parts:[...b.parts.values()]})
   group.needsUpdate=true
  }
  group.children.sort((a,b)=>a.renderOrder-b.renderOrder)
 }
 // Prints and a few other atlases swap the whole texture after loading.
 // A newly compiled material must see the replacement even if its geometry
 // and draw list are unchanged.
 function refresh(){
  for(const b of batches.values())if(b.version!==b.source.material.version){
   b.mesh.material.dispose()
   b.mesh.material=dressed(b.source,buffers)
   b.version=b.source.material.version
   group.needsUpdate=true
  }
 }
 function changed(g){
  for(const {geometry,parts} of batches.values())for(const e of parts)if(e.p.geometry===g){
   const a=geometry.index
   a.array.set(g.index.array.subarray(e.s.start,e.s.start+e.s.count),e.start)
   a.addUpdateRange(e.start,e.s.count);a.needsUpdate=true
   group.needsUpdate=true
  }
 }
 return {update,changed,refresh,dispose(){backend.destroyTexture=destroy;for(const b of batches.values())remove(b)}}
}
