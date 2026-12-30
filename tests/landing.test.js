import assert from 'node:assert/strict'
import test from 'node:test'
import {assemble} from '../src/landing.js'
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
  assert.equal(step,undefined)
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
