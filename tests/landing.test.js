import assert from 'node:assert/strict'
import test from 'node:test'
import {assemble,separate} from '../src/landing.js'
import {landingDraws} from '../src/webgpu/landingDraws.js'

test('a landing yields a browser task between chunks and returns the completed chart',async t=>{
 let time=0,started=false
 t.mock.method(performance,'now',()=>time)
 const scheduler=globalThis.scheduler
 globalThis.scheduler={yield:async()=>{started=true}}
 t.after(()=>{if(scheduler)globalThis.scheduler=scheduler;else delete globalThis.scheduler})
 function* chart(){
  time=20
  yield
  assert.ok(started)
  return 42
 }
 assert.equal(await assemble(chart()),42)
})

test('warming the first picture keeps bundle, pass and material state across yields',()=>{
 const bundle={version:7},calls=[],plain=()=>{},late={pending:0}
 const object={geometry:{drawRange:{count:10}}},material={side:0}
 const lightsNode={lights:[],getLights(){return this.lights},setLights(value){this.lights=value}}
 const uploaded=[],grain={},bindings=[grain,grain,{isRenderTargetTexture:true}].map(texture=>({isSampledTexture:true,texture}))
 const renderer={shadowMap:{enabled:true},late,_currentRenderBundle:bundle,_renderObjectDirect:plain,_compilationPromises:null,
  backend:{get:b=>b},
  _createObjectPipeline(object,material){
   this._compilationPromises.push({object,material,lightsNode,side:material.side,precompilationState:{target:this.target}})
  },
  _beginPreCompile(s){this.active=s;material.side=s.item.side},
  _finishPreCompile(){this.active=null;material.side=0},
  _objects:{get:()=>({getBindings:()=>[{bindings}]})},
  initTexture(texture){assert.equal(this.active,null);uploaded.push(texture)},
  _nodes:{updateBefore(){},updateAfter(){},updateForRender(){}},
  _geometries:{updateForRender(){}},_bindings:{updateForRender(){}},
  _pipelines:{getForRender(work){calls.push([renderer.active.target,material.side,work.drawRange.count,lightsNode.lights,renderer.shadowMap.enabled])}}
 }
 const steps=landingDraws(renderer,()=>{
  renderer.shadowMap.enabled=false
  renderer.target='sun'
  renderer._renderObjectDirect(object,material)
  lightsNode.setLights(['lamp'])
  renderer.target='scaled'
  material.side=1
  renderer._renderObjectDirect(object,material)
  material.side=0
  lightsNode.setLights([])
  renderer.shadowMap.enabled=true
 })
 assert.equal(steps.next().done,false)
 assert.equal(bundle.version,-1)
 assert.equal(renderer._renderObjectDirect,plain)
 assert.equal(renderer._compilationPromises,null)
 assert.equal(late.pending,1)
 for(const step of steps){
  assert.ok(step===undefined||step===separate)
  assert.equal(renderer.active,null)
  assert.deepEqual(lightsNode.getLights(),[])
  assert.equal(renderer.shadowMap.enabled,true)
  assert.equal(material.side,0)
 }
 assert.deepEqual(uploaded,[grain])
 assert.deepEqual(calls,[['sun',0,10,[],false],['scaled',1,10,['lamp'],false]])
 assert.equal(late.pending,0)
 assert.throws(()=>landingDraws(renderer,()=>{throw Error('interrupted')}).next(),/interrupted/)
 assert.equal(renderer._renderObjectDirect,plain)
 assert.equal(late.pending,0)
})

test('empty samples yield to visible objects and retire without compiling disposed materials',t=>{
 const pending=[],calls=[],late={pending:0},idle=globalThis.requestIdleCallback
 globalThis.requestIdleCallback=f=>pending.push(f)
 t.after(()=>{if(idle)globalThis.requestIdleCallback=idle;else delete globalThis.requestIdleCallback})
 const lightsNode={getLights:()=>[],setLights(){}}
 const direct=o=>calls.push('draw '+o.id)
 const renderer={late,_renderObjectDirect:direct,shadowMap:{enabled:false},
  _createObjectPipeline(object,material){
   this._compilationPromises.push({object,material,lightsNode,precompilationState:{}})
  },
  _beginPreCompile(){},_finishPreCompile(){},
  _objects:{get:object=>({object,getBindings:()=>[]})},
  _nodes:{updateBefore(){},updateAfter(){},updateForRender(){}},
  _geometries:{updateForRender(){}},_bindings:{updateForRender(){}},
  _pipelines:{getForRender(work){calls.push('build '+work.object.id)}}
 }
 const objects=[0,1,2,3].map(id=>({id,geometry:Object.assign(new EventTarget(),{drawRange:{count:0}}),material:new EventTarget()}))
 const draw=o=>renderer._renderObjectDirect(o,o.material)
 const steps=landingDraws(renderer,()=>objects.forEach(draw))
 while(!steps.next().done){}
 draw(objects[0])
 assert.deepEqual(calls,[])
 assert.equal(late.pending,0)
 assert.equal(pending.length,0)
 objects[1].geometry.drawRange.count=3
 draw(objects[1])
 objects[2].material.dispatchEvent(new Event('dispose'))
 late.background()
 pending.shift()()
 assert.deepEqual(calls,['draw 1','build 0'])
 while(pending.length)pending.shift()()
 assert.deepEqual(calls,['draw 1','build 0','build 3'])
 assert.equal(renderer._renderObjectDirect,direct)
})

test('the world prepares empty colour layouts and stage shadows before the first turn toward town',()=>{
 const eye={},sun={sunEye:eye},calls=[],lightsNode={getLights:()=>[],setLights(){}}
 const renderer={late:{pending:0},shadowMap:{enabled:false},
  _createObjectPipeline(object,material,scene,camera){
   this._compilationPromises.push({object,material,scene,camera,lightsNode,precompilationState:{}})
  },
  _beginPreCompile(){},_finishPreCompile(){},
  _objects:{get:(object,material,scene,camera)=>({camera,getBindings:()=>[]})},
  _nodes:{updateBefore(){},updateAfter(){},updateForRender(){}},
  _geometries:{updateForRender(){}},_bindings:{updateForRender(){}},
  _pipelines:{getForRender(work){calls.push(work.camera)}}
 }
 const object={geometry:Object.assign(new EventTarget(),{drawRange:{count:0}})}
 const material=new EventTarget()
 const steps=landingDraws(renderer,()=>{
  for(const camera of [sun,eye])renderer._renderObjectDirect(object,material,{},camera)
  renderer._renderObjectDirect({...object,isStageBatch:true},material,{},sun)
 },eye)
 while(!steps.next().done){}
 assert.deepEqual(calls,[eye,sun])
 assert.ok(renderer.late.background)
})

test('a resized world retires old attachments while the hidden stage waits',()=>{
 const depth={},colour={},valid=new Set([depth,colour]),built=[],pipelines=[]
 const context={depthTexture:depth,textures:[colour]},lightsNode={getLights:()=>[],setLights(){}}
 const renderer={late:{pending:0},shadowMap:{enabled:false},backend:{has:t=>valid.has(t),get:()=>({format:'live'})},
  _createObjectPipeline(object,material){
   this._compilationPromises.push({object,material,lightsNode,renderContext:context,precompilationState:{}})
  },
  _beginPreCompile(){},_finishPreCompile(){},
  _objects:{get:object=>({object,getBindings(){built.push(object.id);return []}})},
  _nodes:{updateBefore(){},updateAfter(){},updateForRender(){}},
  _geometries:{updateForRender(){}},_bindings:{updateForRender(){}},
  _pipelines:{getForRender(work){pipelines.push(work.object.id)}}
 }
 for(const [id,removed] of [depth,colour,null].entries()){
  const steps=landingDraws(renderer,()=>renderer._renderObjectDirect({id,geometry:{drawRange:{count:3}}},{}))
  steps.next()
  steps.next()
  valid.delete(removed)
  while(!steps.next().done){}
  if(removed)valid.add(removed)
 }
 assert.deepEqual([...new Set(built)],[0,1,2])
 assert.deepEqual(pipelines,[2])
 assert.equal(renderer.late.pending,0)
})

test('the pier and mirror can overtake ready cuts without reordering the rest',async t=>{
 const {readFileSync}=await import('node:fs')
 const {Tailor}=await import('../src/tailor.js')
 const {sew}=await import('../src/tailorWorker.js')
 const body=readFileSync(new URL('../public/folk/body.bin',import.meta.url))
 t.mock.method(globalThis,'fetch',async()=>new Response(body))
 t.mock.method(Tailor.prototype,'make',({shape})=>shape)
 const done=[],orders=[{},{},{first:true},{}]
 const jobs=orders.map((order,shape)=>sew({wear:[],shape},order).then(i=>done.push(i)))
 orders[3].first=true
 await Promise.all(jobs)
 assert.deepEqual(done,[2,3,0,1])
})

test('the hidden view records the stage, walls and then glass before entry',()=>{
 const eye={},light={sunEye:eye},calls=[],direct=o=>calls.push(o.name)
 const renderer={late:{pending:0},_renderObjectDirect:direct}
 for(const step of landingDraws(renderer,()=>{},eye))assert.equal(step,undefined)
 function draw(){
  const paint=(name,camera=eye,transparent=false)=>renderer._renderObjectDirect({name,isStageBatch:name==='stage'},{transparent},null,camera)
  paint('shadow',light)
  paint('stage')
  paint('wall')
  paint('window',eye,true)
  paint('grade',{})
  return calls.splice(0)
 }
 assert.deepEqual(draw(),['shadow','stage','grade'])
 renderer.late.nextGroup()
 assert.deepEqual(draw(),['shadow','stage','wall','grade'])
 renderer.late.nextGroup()
 assert.equal(renderer._renderObjectDirect,direct)
 assert.equal(renderer.late.nextGroup,undefined)
 assert.deepEqual(draw(),['shadow','stage','wall','window','grade'])
})

test('a new body between hidden passes gets its own task and holds the curtain',async t=>{
 const jobs=[],scheduler=globalThis.scheduler
 globalThis.scheduler={yield:()=>new Promise(r=>jobs.push(r))}
 t.after(()=>{if(scheduler)globalThis.scheduler=scheduler;else delete globalThis.scheduler})
 const material=new EventTarget(),object={isStageBatch:true,geometry:new EventTarget()}
 const late={people:true,pending:0},bundle={version:3},lightsNode={getLights:()=>[],setLights(){}}
 let drawn=0
 const work={material,object,lightsNode,getBindings(){this._bindings=[]}}
 const renderer={late,shadowMap:{enabled:true},_currentRenderBundle:bundle,backend:{get:b=>b},
  _nodes:{},_objects:{get:()=>work},_renderObjectDirect(){drawn++},
  _getPrecompilationState:()=>({}),_beginPreCompile(){},_finishPreCompile(){}}
 const eye={}
 for(const step of landingDraws(renderer,()=>{},eye))assert.equal(step,undefined)
 const draw=()=>renderer._renderObjectDirect(object,material,null,eye,lightsNode)
 // The last arrivals can come after glass, with no spare queue to service.
 const wait=renderer._renderObjectDirect
 late.nextGroup();late.nextGroup()
 assert.equal(renderer._renderObjectDirect,wait)
 draw();draw()
 assert.equal(bundle.version,-1)
 assert.equal(drawn,0)
 assert.equal(jobs.length,1)
 assert.equal(late.pending,1)
 jobs.shift()()
 await Promise.resolve()
 assert.equal(late.pending,0)
 draw()
 assert.equal(drawn,1)
 late.people=false
 late.background()
 assert.notEqual(renderer._renderObjectDirect,wait)
 assert.equal(late.background,undefined)
})

test('heavy sheets yield tasks while loading and wait for frames during play',async t=>{
 const {sliceUploads,queueUpload}=await import('../src/surfaces.js')
 const {setCurtain}=await import('../src/streamQueue.js')
 const jobs=[],frames=[],done=[],scheduler=globalThis.scheduler,raf=globalThis.requestAnimationFrame
 globalThis.scheduler={yield:()=>new Promise(r=>jobs.push(r))}
 globalThis.requestAnimationFrame=f=>frames.push(f)
 t.after(()=>{
  sliceUploads(false)
  setCurtain(false)
  if(scheduler)globalThis.scheduler=scheduler;else delete globalThis.scheduler
  if(raf)globalThis.requestAnimationFrame=raf;else delete globalThis.requestAnimationFrame
 })
 sliceUploads(true)
 setCurtain(true)
 for(let i=0;i<4;i++)queueUpload(()=>done.push(i),'sheet',{heavy:true})
 assert.equal(jobs.length,1)
 jobs.shift()()
 await Promise.resolve()
 assert.deepEqual(done,[0])
 assert.equal(frames.length,0)
 setCurtain(false)
 jobs.shift()()
 await Promise.resolve()
 assert.deepEqual(done,[0,1])
 assert.equal(jobs.length,0)
 frames.shift()()
 assert.deepEqual(done,[0,1,2])
 frames.shift()()
 assert.deepEqual(done,[0,1,2,3])
})

test('title work stops on input or a hidden tab and Play takes over the queue',async t=>{
 const {beginTitle,endTitle,atTitle,nextTask}=await import('../src/landing.js')
 const saved=['window','document','scheduler','requestAnimationFrame'].map(k=>[k,globalThis[k]])
 const jobs=[],frames=[],done=[]
 let time=0
 t.mock.method(performance,'now',()=>time)
 globalThis.window=new EventTarget()
 globalThis.document=Object.assign(new EventTarget(),{hidden:true})
 globalThis.scheduler={postTask:fn=>jobs.push(fn)}
 globalThis.requestAnimationFrame=fn=>frames.push(fn)
 t.after(()=>{
  endTitle()
  for(const [k,value] of saved)if(value===undefined)delete globalThis[k];else globalThis[k]=value
 })
 beginTitle(true)
 const turn=n=>nextTask().then(()=>{done.push(n);time+=5})
 const settled=Promise.all([turn(1),turn(2),turn(3)])
 assert.equal(jobs.length,0)
 time+=3600000
 document.hidden=false
 document.dispatchEvent(new Event('visibilitychange'))
 assert.equal(jobs.length,1)
 jobs.shift()()
 await Promise.resolve()
 assert.deepEqual(done,[1])
 assert.equal(frames.length,1)
 window.dispatchEvent(new Event('keydown'))
 frames.shift()()
 assert.equal(jobs.length,0)
 endTitle()
 await settled
 assert.deepEqual(done,[1,2,3])
 assert.ok(!atTitle())
})

test('clicking Play between title passes leaves the renderer free for the real landing',async t=>{
 const {beginTitle,endTitle}=await import('../src/landing.js')
 const saved=['window','document'].map(k=>[k,globalThis[k]])
 globalThis.window=new EventTarget()
 globalThis.document=new EventTarget()
 t.after(()=>{
  endTitle()
  for(const [k,value] of saved)if(value===undefined)delete globalThis[k];else globalThis[k]=value
 })
 beginTitle(true)
 const late={pending:0},direct=()=>{},lightsNode={getLights:()=>[]}
 const renderer={late,_renderObjectDirect:direct,_compilationPromises:null,shadowMap:{enabled:true},
  _createObjectPipeline(){this._compilationPromises.push({lightsNode})}}
 const work=landingDraws(renderer,()=>renderer._renderObjectDirect(),null,true)
 assert.equal(work.next().done,false)
 assert.equal(late.pending,1)
 endTitle()
 assert.equal(work.next().done,true)
 assert.equal(renderer._renderObjectDirect,direct)
 assert.equal(renderer._compilationPromises,null)
 assert.deepEqual(late,{pending:0})
})

test('retiring an unfinished draw leaves the visible draw its shared uniform buffer',async()=>{
 const {default:Bindings}=await import('three/src/renderers/common/Bindings.js')
 const allocated=new Set()
 const backend={
  createUniformBuffer:b=>allocated.add(b),destroyUniformBuffer:b=>allocated.delete(b),
  createBindings(){},deleteBindGroupData(){},
  updateBinding:b=>assert.ok(allocated.has(b),'write to an unallocated GPU buffer')
 }
 const bindings=new Bindings(backend,{updateGroup:()=>true},{},{},{},{createUniformBuffer(){},destroyUniformBuffer(){}})
 const renderer={late:{pending:0},_bindings:bindings}
 for(const step of landingDraws(renderer,()=>{}))assert.equal(step,undefined)
 const group={bindings:[{isUniformBuffer:true,update:()=>true,release(){}}]}
 const draw=()=>({getBindings:()=>[group]})
 const visible=draw(),warming=draw()
 bindings.updateForRender(visible)
 // A streamed tile leaves between graph creation and its first upload.
 warming.getBindings()
 bindings.deleteForRender(warming)
 bindings.updateForRender(visible)
 bindings.deleteForRender(visible)
 assert.equal(allocated.size,0)
})

test('a turn can use a shader surveyed behind the starting camera',()=>{
 const eye={},sun={},calls=[],late={pending:0}
 const lightsNode={getLights:()=>[],setLights(){}}
 const cull=()=>true,object={geometry:Object.assign(new EventTarget(),{drawRange:{count:3}})},material=new EventTarget()
 const renderer={late,drawingPipeline:{isCulled:cull},shadowMap:{enabled:false},
  _renderObjectDirect(){calls.push('draw')},
  _createObjectPipeline(object,material,scene,camera){
   this._compilationPromises.push({object,material,lightsNode,camera,precompilationState:{}})
  },
  _beginPreCompile(){},_finishPreCompile(){},
  _nodes:{},_objects:{get:()=>({getBindings(){calls.push('build')}})}
 }
 const survey=()=>{
  assert.equal(renderer.drawingPipeline.isCulled(object,sun),true)
  assert.equal(renderer.drawingPipeline.isCulled(object,eye),false)
  renderer._renderObjectDirect(object,material,null,eye)
 }
 assert.deepEqual([...landingDraws(renderer,survey,eye)],[undefined,separate])
 assert.equal(renderer.drawingPipeline.isCulled,cull)
 assert.deepEqual(calls,['build'])
 late.nextGroup();late.nextGroup()
 renderer._renderObjectDirect(object,material,null,eye)
 assert.deepEqual(calls,['build','draw'])
})

test('a late title frame gives idle time back only once and still respects visibility',async t=>{
 const {beginTitle,endTitle,nextTask}=await import('../src/landing.js')
 const saved=['window','document','scheduler','requestAnimationFrame','cancelAnimationFrame'].map(k=>[k,globalThis[k]])
 let now=0,frame
 const jobs=[],done=[]
 t.mock.timers.enable({apis:['setTimeout']})
 t.mock.method(performance,'now',()=>now)
 globalThis.window=new EventTarget()
 globalThis.document=new EventTarget()
 globalThis.scheduler={postTask:f=>jobs.push(f)}
 globalThis.requestAnimationFrame=f=>{frame=f;return 1}
 globalThis.cancelAnimationFrame=()=>{frame=null}
 t.after(()=>{
  endTitle()
  for(const [k,v] of saved)if(v===undefined)delete globalThis[k];else globalThis[k]=v
 })
 beginTitle(true)
 const turns=[1,2,3].map(i=>nextTask().then(()=>{done.push(i);now+=5}))
 jobs.shift()()
 await Promise.resolve()
 assert.ok(frame)
 t.mock.timers.tick(35)
 assert.equal(frame,null)
 assert.equal(jobs.length,1)
 jobs.shift()()
 await Promise.resolve()
 document.hidden=true
 t.mock.timers.tick(35)
 assert.equal(jobs.length,0)
 assert.deepEqual(done,[1,2])
 endTitle()
 await Promise.all(turns)
 assert.deepEqual(done,[1,2,3])
})

test('the opening prepares empty colour layouts before the first visible frame',t=>{
 const pending=[],calls=[],late={opening:true,pending:0},idle=globalThis.requestIdleCallback
 globalThis.requestIdleCallback=f=>pending.push(f)
 t.after(()=>{if(idle)globalThis.requestIdleCallback=idle;else delete globalThis.requestIdleCallback})
 const eye={},lightsNode={getLights:()=>[],setLights(){}}
 const renderer={late,shadowMap:{enabled:false},_renderObjectDirect(o){calls.push('draw '+o.name)},
  _createObjectPipeline(object,material,scene,camera){
   this._compilationPromises.push({object,material,scene,camera,lightsNode,precompilationState:{}})
  },
  _beginPreCompile(){},_finishPreCompile(){},
  _objects:{get:object=>({object,getBindings:()=>[]})},
  _nodes:{updateBefore(){},updateAfter(){},updateForRender(){}},
  _geometries:{updateForRender(){}},_bindings:{updateForRender(){}},
  _pipelines:{getForRender(work){calls.push(work.object.name)}}
 }
 const sample=(name,n=0)=>({name,material:new EventTarget(),geometry:Object.assign(new EventTarget(),{drawRange:{count:n}})})
 const stage={...sample('unused wall',3),warmOnly:true,isStageBatch:true}
 const objects=[stage,sample('Posed · people'),{...sample('sail'),userData:{approach:true}},sample('pier',3),sample('lamp')]
 const draw=o=>renderer._renderObjectDirect(o,o.material,{},eye)
 const steps=landingDraws(renderer,()=>objects.forEach(draw),eye)
 while(!steps.next().done){}
 assert.deepEqual(calls,['Posed · people','sail','pier','unused wall','lamp'])
 assert.equal(late.survey,1)
 late.nextGroup();late.nextGroup()
 draw(objects[4])
 stage.warmOnly=false
 draw(stage)
 assert.equal(late.background,undefined)
 assert.equal(pending.length,0)
 assert.deepEqual(calls,['Posed · people','sail','pier','unused wall','lamp','draw lamp','draw unused wall'])
})
