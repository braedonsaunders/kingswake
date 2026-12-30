import * as T from 'three/webgpu'
import {Fn,Discard,attribute,cameraProjectionMatrix,cameraViewMatrix,float,fract,instanceIndex,positionGeometry,screenCoordinate,storage,texture,transformNormal,uint,unpackHalf2x16,varyingProperty,vec2,vec3,vec4} from 'three/tsl'
import {liveBatches} from './stageLive.js'
import {compactUniforms} from './stageBindings.js'
import {stageStore,batchKey} from './stageStore.js'
import {culling,reduceDepth} from './stageCull.js'

// One node material per batch. The draw number travels with the vertex so
// firstInstance can stay zero on every browser, even with many indirect offsets.
function dress({material:m,kind},buffers,light,depth){
 const out=new T.MeshBasicNodeMaterial(),blend=kind==='blend'
 out.side=m.side
 out.transparent=blend&&!depth
 out.forceSinglePass=true
 out.depthWrite=!blend||depth
 out.colorWrite=!depth
 const pose=storage(buffers.pose,'mat4').toReadOnly(),list=storage(buffers.list,'uint').toReadOnly()
 const spans=storage(buffers.spans,'uvec4').toReadOnly()
 const uv=varyingProperty('vec2'),tint=varyingProperty('vec4'),at=varyingProperty('vec3')
 const normal=varyingProperty('vec3'),fade=varyingProperty('float')
 out.vertexNode=Fn(()=>{
  const d=attribute('batch','uint')
  const start=spans.element(d.mul(uint(2)).add(uint(1))).w
  const entry=list.element(start.add(instanceIndex)).toVar()
  const matrix=pose.element(entry.bitAnd(uint(0xffffff))).toVar()
  const axis=attribute('axis','vec4').xyz
  const local=m.kw?.place?.({position:positionGeometry,normal:axis,matrix})||positionGeometry
  const world=matrix.mul(vec4(local,1)).toVar()
  at.assign(world.xyz)
  normal.assign(transformNormal(axis,matrix))
  uv.assign(unpackHalf2x16(attribute('texel','uint')))
  tint.assign(attribute('tint','vec4').mul(vec4(255/127,255/127,255/127,1)))
  fade.assign(float(entry.shiftRight(uint(24))))
  return cameraProjectionMatrix.mul(cameraViewMatrix).mul(world)
 })()
 out.fragmentNode=Fn(()=>{
  const tex=m.map?texture(m.map,uv):vec4(1)
  const alpha=tex.a.mul(tint.a).mul(m.opacity)
  const noise=fract(fract(screenCoordinate.xy.dot(vec2(.06711056,.00583715))).mul(52.9829189))
  const cut=fade.round().mod(128).div(127)
  Discard(fade.lessThan(127.5).select(noise.greaterThanEqual(cut),noise.lessThan(cut)))
  if(m.alphaTest)Discard(alpha.lessThan(m.alphaTest))
  if(depth)return vec4(0)
  const n=normal.normalize()
  let colour=tex.rgb.mul(vec3(...m.color.toArray())).mul(tint.rgb)
  if(m.kw?.colour)colour=m.kw.colour({colour,at,normal:n,uv})
  if(light?.sunlight)colour=colour.mul(light.sunlight(at,n))
  if(light?.haze)colour=light.haze(colour,at)
  return vec4(colour,blend?alpha:float(1))
 })()
 return out
}

// The graph supplies the render target. Its ordinary single-sample depth
// texture is read between draws. Consecutive cull/draw pairs may use
// different cameras (including orthographic lights), with separate histories.
export function gpuStage(gpu,light,limits={}){
 const {renderer,device}=gpu,{backend}=renderer,{queue}=device
 const store=stageStore(limits),uploads=[],owned=[],attributes=[]
 const usage=GPUBufferUsage
 let bytes=0
 function buffer(size,flags){
  const b=device.createBuffer({size,usage:flags})
  owned.push(b);bytes+=size
  return b
 }
 function attach(a,table){
  if(a.isIndirectStorageBufferAttribute)backend.createIndirectStorageAttribute(a)
  else if(a.isStorageBufferAttribute)backend.createStorageAttribute(a)
  else if(table===store.elements)backend.createIndexAttribute(a)
  else backend.createAttribute(a)
  attributes.push(a)
  const b=backend.get(a).buffer
  bytes+=b.size
  if(table)uploads.push([table,b])
  // The compute pass alone fills the visibility list and draw arguments.
  else a.array=new Uint32Array(0)
  return a
 }
 const vertex={}
 for(const [key,t] of Object.entries(store.attributes))vertex[key]=attach(new T.BufferAttribute(t.array,t.stride,key==='axis'||key==='tint'),t)
 const index=limits.live?null:attach(new T.BufferAttribute(store.elements.array,1),store.elements)
 const args=attach(new T.IndirectStorageBufferAttribute(store.draws,5))
 function instanceTable(t,width){
  const a=new T.StorageBufferAttribute(1,width)
  a.count=store.instances*t.stride/width
  const b=buffer(a.count*width*4,usage.STORAGE|usage.COPY_DST)
  backend.get(a).buffer=b
  uploads.push([t,b])
  return a
 }
 const buffers={
  pose:instanceTable(store.poses,16),
  spans:attach(new T.StorageBufferAttribute(store.spans.array,4),store.spans),
  list:attach(new T.StorageBufferAttribute(store.visible,1,Uint32Array))
 }
 if(store.fields)buffers.fields=instanceTable(store.fields,4)
 function table(t){
  const b=buffer(t.array.byteLength,usage.STORAGE|usage.COPY_DST)
  uploads.push([t,b])
  return b
 }
 const uniform=buffer(320,usage.UNIFORM|usage.COPY_DST)
 const stats=buffer(16,usage.STORAGE|usage.COPY_SRC|usage.COPY_DST)
 const readbacks=Array.from({length:6},()=>buffer(16,usage.COPY_DST|usage.MAP_READ))
 const bindings=[uniform,backend.get(buffers.pose).buffer,table(store.objects),table(store.lod),backend.get(buffers.spans).buffer,
  backend.get(args).buffer,backend.get(buffers.list).buffer,buffer(store.instances*4,usage.STORAGE),stats]
 const bind=(pipeline,entries)=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries})
 const storageBindings=bindings.map((buffer,binding)=>({binding,resource:{buffer}}))
 const compile=(module,entryPoint='main')=>device.createComputePipeline({layout:'auto',compute:{module,entryPoint}})
 const module=device.createShaderModule({code:culling})
 const reset=compile(module,'reset'),cull=compile(module)
 const order=compile(module,'nearFirst')
 const bins=bind(order,[0,1,4,5,6].map(i=>storageBindings[i]))
 const init=bind(reset,[0,4,5].map(i=>storageBindings[i]))
 const direct=limits.live&&gpu.quality==='low'
 const reductions=[true,false].map(first=>compile(device.createShaderModule({code:reduceDepth(first)})))
 const histories=new Map(),scenes=[new T.Scene(),new T.Scene()],batches=new Map()
 const live=limits.live&&liveBatches(scenes[0],store,buffers,args,batches,backend)
 const clip=new T.Matrix4(),frustum=new T.Frustum(),params=new Float32Array(80),words=new Uint32Array(params.buffer)
 let revision=-1,active
 const latest={},empty={seen:0,triangles:0,draws:0,recovered:0}
 function sync(shadow=false){
  if(live&&revision!==store.revision){
   live.update()
   revision=store.revision
  }else if(revision!==store.revision){
   for(const [key,b] of batches)if(!store.batches.has(key)){
    for(const mesh of b.meshes){mesh.removeFromParent();mesh.material.dispose()}
    // The attributes are shared by every other geometry.
    b.geometry.attributes={};b.geometry.setIndex(null);b.geometry.dispose()
    batches.delete(key)
   }
   for(const [key,b] of store.batches){
    if(!batches.has(key)){
     const geometry=new T.BufferGeometry().setIndex(index)
     for(const [name,a] of Object.entries(vertex))geometry.setAttribute(name,a)
     const meshes=scenes.map((scene,i)=>{
      const mesh=new T.Mesh(geometry,dress(b,buffers,light,!!i))
      mesh.frustumCulled=false
      mesh.matrixAutoUpdate=false
      scene.add(mesh)
      return mesh
     })
     batches.set(key,{geometry,meshes})
    }
    batches.get(key).geometry.setIndirect(args,[...b.offsets])
   }
   revision=store.revision
  }
  live?.refresh(shadow)
  for(const [t,b] of uploads)t.flush((a,start,n)=>queue.writeBuffer(b,start*a.BYTES_PER_ELEMENT,a,start,n))
 }
 function history(camera,width,height){
  let h=histories.get(camera)
  if(h&&h.width===width&&h.height===height)return h
  h?.dispose()
  const w=Math.max(1,width>>2),y=Math.max(1,height>>2),mips=Math.floor(Math.log2(Math.max(w,y)))+1
  const pyramids=Array.from({length:2},()=>{
   const t=device.createTexture({size:[w,y],mipLevelCount:mips,format:'r32uint',usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.STORAGE_BINDING})
   let size=0
   const steps=Array.from({length:mips},(_,i)=>{
    const x=Math.max(1,w>>i),z=Math.max(1,y>>i)
    size+=x*z*4
    return {view:t.createView({baseMipLevel:i,mipLevelCount:1}),x:Math.ceil(x/8),y:Math.ceil(z/8)}
   })
   bytes+=size
   return {t,size,view:t.createView(),steps}
  })
  for(const [i,p] of pyramids.entries()){
   p.group=bind(cull,[...storageBindings,{binding:9,resource:pyramids[1-i].view},{binding:10,resource:p.view}])
   for(const [j,step] of p.steps.entries())if(j)step.group=bind(reductions[1],[{binding:0,resource:p.steps[j-1].view},{binding:1,resource:step.view}])
  }
  h={width,height,pyramids,next:0,before:null,dispose(){for(const p of pyramids){bytes-=p.size;p.t.destroy()}}}
  histories.set(camera,h)
  return h
 }
 const measure=limits.measure||((name,run)=>run())
 // A dispatch can read the preceding dispatch's writes in the same
 // compute pass. Only the intervening draw needs a pass boundary.
 function begin(encoder,pipeline){
  const descriptor={}
  backend.initTimestampQuery(pipeline,descriptor)
  return encoder.beginComputePass(descriptor)
 }
 function compute(pass,pipeline,group,x,y=1){
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(x,y)
 }
 function dispatch(pass,h,late){
  words[76]=late?1:0
  queue.writeBuffer(uniform,0,params)
  compute(pass,reset,init,Math.ceil(store.commands/64))
  compute(pass,cull,h.pyramids[h.next].group,Math.ceil(store.end/64))
  // The handful recovered on the second pass already have depth in front.
  if(!late&&!active.shadow&&store.commands)compute(pass,order,bins,store.commands)
 }
 function select({camera,depth,pass='colour'}){
  sync(pass==='shadow')
  if(camera.coordinateSystem!==T.WebGPUCoordinateSystem){camera.coordinateSystem=T.WebGPUCoordinateSystem;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld()
  const target=renderer.getRenderTarget()
  depth=depth?.value||depth||target?.depthTexture
  const width=depth?.width||target?.width||renderer.domElement.width,height=depth?.height||target?.height||renderer.domElement.height
  const h=direct?history(camera,1,1):history(camera,width,height)
  active={camera,depth,h,shadow:pass==='shadow'}
  const p=camera.projectionMatrix.elements
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray(params)
  params.set([p[0],p[5],direct?height*.68:height,camera.isPerspectiveCamera?1:0,Math.abs(p[10]),width,height,0],16)
  if(h.before)params.set(h.before,24)
  frustum.setFromProjectionMatrix(clip,T.WebGPUCoordinateSystem)
  frustum.planes.forEach((plane,i)=>{plane.normal.toArray(params,48+4*i);params[51+4*i]=plane.constant})
  words.set([store.end,store.commands,depth&&h.before?1:0,active.shadow?1:0],72)
  words[77]=camera.stageShadow==='static'?1:camera.stageShadow==='dynamic'?2:0
  measure('cull',()=>{
   const encoder=device.createCommandEncoder()
   encoder.clearBuffer(stats)
   const work=begin(encoder,cull)
   dispatch(work,h,false)
   work.end()
   queue.submit([encoder.finish()])
  })
 }
 function read(pass){
  const b=readbacks.find(b=>b.mapState==='unmapped')
  if(!b)return
  const encoder=device.createCommandEncoder()
  encoder.copyBufferToBuffer(stats,0,b,0,16)
  queue.submit([encoder.finish()])
  b.mapAsync(GPUMapMode.READ).then(()=>{
   const [seen,draws,triangles,recovered]=new Uint32Array(b.getMappedRange())
   latest[pass]={seen,draws,triangles,recovered}
   b.unmap()
  },()=>{})
 }
 function draw({camera,pass='colour',replay}){
  if(active?.camera!==camera||active.shadow!==(pass==='shadow'))select({camera,pass,depth:active?.camera===camera?active.depth:null})
  const {depth,h}=active,p=h.pyramids[h.next],scene=scenes[live||pass==='colour'?0:1]
  active=null
  measure(pass,()=>renderer.render(scene,camera))
  if(live)renderer.autoClear=false
  const src=depth?.isTexture?backend.get(depth).texture:depth
  if(src){
   if(src.sampleCount!==1)throw Error('The depth pyramid needs a single sample')
   const encoder=device.createCommandEncoder()
   const work=begin(encoder,reductions[0])
   measure('pyramid',()=>{
    if(src!==p.source){
     p.source=src
     p.steps[0].group=bind(reductions[0],[{binding:0,resource:src.createView({aspect:'depth-only'})},{binding:1,resource:p.steps[0].view}])
    }
    for(const [i,s] of p.steps.entries())compute(work,reductions[i?1:0],s.group,s.x,s.y)
   })
   if(h.before)measure('recheck',()=>dispatch(work,h,true))
   work.end()
   queue.submit([encoder.finish()])
   if(h.before&&!replay?.())measure('reveal',()=>renderer.render(scene,camera))
   h.before=params.slice(0,24);h.next=1-h.next
  }else h.before=null
  if(!live||limits.stats)read(pass)
 }
 function dispose(){
  for(const h of histories.values())h.dispose()
  histories.clear()
  if(live)live.dispose()
  else for(const {geometry,meshes} of batches.values()){
   for(const m of meshes)m.material.dispose()
   geometry.dispose()
  }
  for(const a of attributes){a.dispose();backend.get(a).buffer?.destroy()}
  for(const b of owned)b.destroy()
 }
 let edits=0,hidden=false
 return {scene:scenes[0],changed:g=>{edits++;live?.changed(g)},
  get hidden(){return hidden},set hidden(value){if(value!==hidden){hidden=value;edits++}},
  get shadowRevision(){return store.shadowRevision+edits+(live?.revision||0)},get movingShadows(){return !hidden&&store.movingShadows},
  get pending(){return !!live?.pending},get size(){return store.count},add:store.add,crowd:store.crowd,cull:select,draw,dispose,flush:sync,
  counts:(pass='colour')=>({...latest[pass]||empty,instances:store.count,bytes,
   encoded:[...batches.values()].reduce((n,b)=>n+b.geometry.indirectOffset.length,0),batches:batches.size})}
}

const worlds=new WeakMap()
// Underground there is no outside colour or shadow pass. Invalidate the
// cached sunlight on both transitions, even if the sun didn't move.
export function hideStage(scene,hidden){
 const stage=worlds.get(scene)
 if(stage)stage.hidden=hidden
}
export const shadowRevision=scene=>worlds.get(scene)?.shadowRevision||0
export const hasMovingShadows=scene=>!!worlds.get(scene)?.movingShadows

// The loading screen visits both the sun and the real colour target.
// Record a zero-instance triangle per layout with the same material and
// vertex inputs. Drop the triangles as soon as play starts.
function warmLayouts(stage,renderer){
 let warmed=false
 const handles=new Map()
 stage.warm=(geometry,material,{kind='still',levels}={})=>{
  const fade=levels?.length>1
  for(const level of levels?.length?levels:[{}]){
   const object=level.object||{geometry,material}
   for(const part of Array.isArray(object)?object:[object]){
    const key=batchKey(kind,part.material,part.geometry,part.leaves,fade)
    if(handles.has(key))continue
    const g=new T.BufferGeometry()
    for(const [name,a] of Object.entries(part.geometry.attributes)){
     g.setAttribute(name,new T.BufferAttribute(new Float32Array(3*a.itemSize),a.itemSize))
    }
    const h=stage.add({geometry:g,material:part.material,leaves:part.leaves},{kind,levels:fade?[{until:1},{}]:[]})
    h.show(false)
    handles.set(key,h)
   }
  }
 }
 return ()=>{
  if(renderer.late?.all)warmed=true
  else if(warmed){
   for(const h of handles.values())h.remove()
   handles.clear()
   stage.warm=()=>{}
   warmed=false
  }
 }
}

// Submit the static opaque pass before the remaining world, including
// transparent water and smoke. The sun visits here with its own camera,
// target and caster function. Both draws keep the real scene's lights.
export function sceneStage(scene,renderer){
 if(worlds.has(scene))return worlds.get(scene)
 const stage=gpuStage(renderer.gpu,null,{live:true,instances:262144,visible:2097152,models:8192,draws:16384})
 const finishWarmup=warmLayouts(stage,renderer)
 const opaque=stage.scene
 // Low draws the bundle once at the head of the world pass. Frustum
 // and size selection still run on the GPU. There is no second draw
 // for newly revealed objects, so nothing uses the last frame's depth.
 const direct=renderer.gpu.quality==='low'?opaque.children[0]:null
 if(direct){direct.visible=false;scene.add(direct)}
 opaque.name='Stage'
 // Only the indirect arguments and visible list change in the recheck.
 // Replay the same bundle at the start of the enclosing world pass. This
 // avoids visiting every material again and storing and loading the MRT
 // just to draw a handful of newly uncovered objects.
 const {backend}=renderer,begin=backend.beginRender,add=backend.addBundle
 const restoreUniforms=compactUniforms(backend)
 let recorded,pending
 opaque.onBeforeRender=()=>{recorded=backend.get(renderer._currentRenderContext)}
 function replay(){
  if(!recorded?.renderBundles?.length)return false
  pending=renderer._currentRenderContext
  return true
 }
 // Three queues bundles for the end of the pass. Run the opaque one
 // first so the water and other transparent draws see its depth.
 if(direct)backend.addBundle=function(context,bundle){
  if(bundle.bundleGroup!==direct)return add.call(this,context,bundle)
  this.get(context).currentPass.executeBundles([this.get(bundle).bundleGPU])
 }
 else backend.beginRender=function(context){
  begin.call(this,context)
  if(context===pending){
   pending=null
   this.get(context).currentPass.executeBundles(recorded.renderBundles)
  }
 }
 const before=scene.onBeforeRender,after=scene.onAfterRender,dispose=stage.dispose
 let restore=false
 scene.onBeforeRender=function(r,world,camera,target){
  if(direct)direct.visible=false
  before.apply(this,arguments)
  if(camera.stageShadow==='skip'||r!==renderer||!target?.depthTexture||r._compilationPromises)return
  finishWarmup()
  if(stage.hidden||!stage.size){
   if(stage.pending&&!camera.sunEye)stage.flush()
   return
  }
  if(direct){
   stage.cull({camera,pass:camera.sunEye?'shadow':'colour'})
   direct.visible=true
   return
  }
  opaque.fog=scene.fog;opaque.environment=scene.environment
  opaque.environmentIntensity=scene.environmentIntensity
  opaque.children.length=1
  for(const child of scene.children)if(child.isLight)opaque.children.push(child)
  const clear=r.autoClear
  try{
   stage.draw({camera,pass:camera.sunEye?'shadow':'colour',replay})
   restore=clear
  }catch(e){r.autoClear=clear;throw e}
 }
 scene.onAfterRender=function(){
  if(direct)direct.visible=false
  if(restore){renderer.autoClear=true;restore=false}
  after.apply(this,arguments)
 }
 stage.dispose=()=>{
  direct?.removeFromParent()
  restoreUniforms()
  if(direct)backend.addBundle=add
  else backend.beginRender=begin
  scene.onBeforeRender=before;scene.onAfterRender=after
  worlds.delete(scene);dispose()
 }
 worlds.set(scene,stage)
 return stage
}
