import {eyeOrigin} from './eyeSpace.js'
import {atTitle} from '../landing.js'
import {streams} from './stageStreams.js'
import * as T from 'three/webgpu'
import {Fn,attribute,float,fract,instanceIndex,modelWorldMatrix,positionPrevious,mat3,vec3,screenCoordinate,storage,transformNormal,uint,varyingProperty,vec2} from 'three/tsl'

function transforms(buffers){
 const pose=storage(buffers.pose,'mat4').toReadOnly(),list=storage(buffers.list,'uint').toReadOnly()
 const spans=storage(buffers.spans,'uvec4').toReadOnly()
 return ()=>{
  const d=attribute('stageDraw','uint'),start=spans.element(d.mul(uint(2)).add(uint(1))).w
  const entry=list.element(start.add(instanceIndex)).toVar(),id=entry.bitAnd(uint(0xffffff))
  return {entry,id,matrix:pose.element(id).toVar()}
 }
}

// Subtract before applying the vertex offset. Translation is split
// across the last column and the spare row of each affine pose.
function localPoint(matrix,p){
 const offset=matrix.element(3).xyz.sub(modelWorldMatrix.element(3).xyz)
 const tail=vec3(matrix.element(0).w,matrix.element(1).w,matrix.element(2).w)
 return mat3(matrix).mul(p).add(offset,tail)
}

function silhouette(buffers){
 const instance=transforms(buffers)
 return {key:'stage solid',layout:buffers.pose.id,place:({position})=>Fn(()=>localPoint(instance().matrix,position))()}
}

// Wrap the vertex part of the game's material, not the lighting model. The
// shadow caster calls place and cut on this same object. Leave firstInstance
// at zero, so adapters without indirect-first-instance follow the same path.
function dressed(source,buffers,leaves,fadeLevel,solid){
 const kw=source.kw||{},m=source.clone()
 m.color=source.color
 if(source.emissive)m.emissive=source.emissive
 m.defines=source.defines
 const instance=transforms(buffers),fields=storage(buffers.fields,'vec4').toReadOnly()
 const dye=varyingProperty('vec3'),fade=varyingProperty('float')
 if(fadeLevel)m.alphaTest=source.alphaTest||.000001
 m.kw={...kw,key:'stage '+(kw.key||'plain'),
  place:({position,normal})=>Fn(builder=>{
   const {entry,id,matrix}=instance()
   const lane=i=>fields.element(id.mul(uint(5)).add(uint(i)))
   const instanceColour=lane(leaves?1:0).xyz
   dye.assign(instanceColour)
   if(fadeLevel)fade.assign(float(entry.shiftRight(uint(24))))
   const point=(kw.place?kw.place({position,normal,matrix,instanceColour,branchRoom:lane(2),stem:lane(3),spray:lane(4)}):position).toVar()
   if(builder.needsPreviousData())positionPrevious.assign(localPoint(matrix,positionPrevious))
   if(builder.hasGeometryAttribute('normal'))normal.assign(transformNormal(normal,matrix))
   return localPoint(matrix,point)
  })(),
  // The dye reaches the surface with the painter's colour.
  dye,tint:kw.tint,
  cut:!fadeLevel?kw.cut:args=>Fn(()=>{
   const alpha=kw.cut?kw.cut(args):args.alpha
   const noise=fract(fract(screenCoordinate.xy.dot(vec2(.06711056,.00583715))).mul(52.9829189))
   const cut=fade.round().mod(128).div(127)
   return fade.lessThan(127.5).select(noise.lessThan(cut),noise.greaterThanEqual(cut)).select(alpha,float(0))
  })()
 }
 // With no custom hook, the only captured resources are the shared
 // stage buffers. Three still keys the geometry, maps and material flags.
 if(!kw.place&&!m.alphaTest)m.kw.silhouette=solid
 // Only the buffers and a known way of standing tell two of them apart.
 m.kw.stance=!kw.place||kw.stance?'stage '+buffers.pose.id+(leaves?' leaves ':' ')+(kw.stance||''):undefined
 if(!source.kw)m.kw.stageLayout='stage/'+buffers.pose.id+'/'+Number(!!leaves)+'/'+Number(!!fadeLevel)
 return m
}

// A recorded bundle per view keeps JS from encoding empty indirect draws
// each frame. Only changes in the set of parts need new commands.
export function liveBatches(scene,store,buffers,args,batches,backend){
 const group=new T.BundleGroup(),solid=silhouette(buffers)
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
 const {device,renderer}=backend,jobs=[],idle=new Map()
 let revision=0,busy=false
 function pending(on){
  if(on===busy)return
  busy=on
  if(renderer.late)renderer.late.pending+=on?1:-1
 }
 function create(key,source,part){
  const {material}=source,{fade,p:{leaves}}=part
  const data=streams(device,backend,part)
  const mesh=new T.Mesh(data.geometry,dressed(material,buffers,leaves,fade,solid))
  // The first sight of a harbour is the plain staged silhouette.
  // A ship under way can reach it while spare programs are still queued.
  if(renderer.late?.atSea&&mesh.material.kw.key==='stage plain')mesh.userData.approach=true
  mesh.isStageBatch=true
  mesh.visible=!!renderer.late?.all
  mesh.name=material.name
  // A bundle records the insertion order. Start with solid walls and ground.
  mesh.renderOrder=material.kw?.order??(mesh.material.alphaTest?10:0)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=mesh.frustumCulled=false
  const b={...data,mesh,material,version:material.version,leaves,fade}
  function dispose(){
   material.removeEventListener('dispose',dispose)
   mesh.removeFromParent()
   // Each sun camera draws this mesh with its own material. Retire
   // those draws too, but leave temporarily parked batches warm.
   mesh.dispatchEvent({type:'dispose'})
   data.dispose()
   mesh.material.dispose()
   idle.delete(key);batches.delete(key)
   group.needsUpdate=true
  }
  b.dispose=dispose
  material.addEventListener('dispose',dispose)
  return b
 }
 function update(){
  let encoder
  const retire=[]
  for(const [key,b] of batches)if(!store.batches.has(key)){
   b.reserve(null,jobs,store.spans)
   b.mesh.removeFromParent()
   idle.set(key,b);batches.delete(key)
   group.needsUpdate=true
  }
  for(const [key,source] of store.batches){
   let b=batches.get(key)
   if(!b){
    b=idle.get(key)||create(key,source,source.parts.values().next().value)
    idle.delete(key);batches.set(key,b)
    group.add(b.mesh)
    group.needsUpdate=true
   }
   source.mesh=b.mesh
   if(b.reserve(source,jobs,store.spans)){
    // A real entry can join the same batch as a hidden warm-up triangle.
    b.mesh.warmOnly=true
    for(const {p} of source.parts.values())if(!p.geometry.userData.warmOnly){b.mesh.warmOnly=false;break}
    encoder??=device.createCommandEncoder()
    b.grow(encoder,retire)
    b.geometry.setIndirect(args,[...source.offsets])
    group.needsUpdate=true
   }
  }
  if(retire.length){
   device.queue.submit([encoder.finish()])
   for(const buffer of retire)buffer.destroy()
  }
  group.children.sort((a,b)=>a.renderOrder-b.renderOrder)
 }
 // A part with an unfinished stream has a zero index count. Publish its
 // real count and invalidate the shadow cache only after the last slice.
 let first=0,budget=0
 function refresh(shadow){
  if(first<jobs.length){
   // Leave time for the scene, sound and loading picture. While sewing
   // the first crowd we also share this tick with their pose strips.
   const start=performance.now(),limit=atTitle()?1:renderer.late?.people?8:renderer.late?.all?24:1.7
   while(first<jobs.length&&performance.now()-start+budget<limit){
    const {row,entries,steps}=jobs[first]
    if(entries.get(row.d)===row){
     if(!steps.next().done)continue
     row.done=true
     store.spans.array[row.d*8+4]=row.s.count
     store.spans.dirty(row.d,1)
     revision++
    }
    jobs[first++]=null
   }
   budget+=performance.now()-start
   if(first===jobs.length){first=0;jobs.length=0}
  }
  if(!shadow)budget=0
  // Some materials, such as a seam of ore or a young tree, first turn
  // up well into a journey. Don't compile a whole grove in one tick.
  let more=false,start=!shadow
  for(const b of batches.values()){
   if(!b.mesh.visible){
    if(start||renderer.late?.all){
     start=false
     b.mesh.visible=true
     revision++
     group.needsUpdate=true
    }else more=true
   }
   if(b.version===b.material.version)continue
   const m=b.mesh.material
   // Prints swaps its placeholder for a compressed sheet. Keep the
   // program when only the referenced texture has changed.
   const map=b.material.map
   if(m.map&&map&&m.map!==map&&m.map.channel===map.channel&&m.map.mapping===map.mapping){
    // MaterialReference updates the texture and sampler when the bundle
    // is recorded below. The UV channel and shader have stayed the same.
    m.map=map
   }else{
    m.dispose()
    b.mesh.material=dressed(b.material,buffers,b.leaves,b.fade,solid)
   }
   b.version=b.material.version
   group.needsUpdate=true
  }
  pending(more||jobs.length>0)
 }
 function changed(g){
  for(const b of batches.values())b.changed(g)
 }
 const origin=new T.Vector3()
 function anchor(camera){
  eyeOrigin(origin,camera)
  for(const b of batches.values())b.mesh.matrixWorld.setPosition(origin)
 }
 return {update,changed,refresh,anchor,get revision(){return revision},get pending(){return busy},dispose(){
  backend.destroyTexture=destroy
  pending(false)
  for(const b of batches.values())b.dispose()
  for(const b of idle.values())b.dispose()
 }}
}
