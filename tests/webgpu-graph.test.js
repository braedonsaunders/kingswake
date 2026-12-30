import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule,layout,frameGraph} from '../src/webgpu/graph.js'
import {reflectionWeight} from '../src/webgpu/engineOptics.js'
import * as T from 'three/webgpu'
import {weather} from '../src/highseasSky.js'
import {stillWater} from '../src/stillwater.js'

test('a pond restores screen reflections before any of its water comes within 240 m',()=>{
 const pond={box:[0,0,100,100],level:10,area:10000,rings:[[0,0,100,0,100,100,0,100]]}
 const chart={country:{waters:[pond],streams:[]}}
 for(const quality of ['high','balanced','low']){
  const scene=new T.Scene(),uniforms=new Proxy({},{get:(t,k)=>t[k]??={value:0}})
  const draw=stillWater(scene,chart,uniforms,quality)
  const water=scene.getObjectByName('Inland waters')
  const visit=x=>{
   draw({position:{x,z:50}})
   return water.children[0].material===draw.material
  }
  assert.equal(visit(50),true)
  assert.equal(visit(450),quality==='low')
  assert.equal(visit(400),quality==='low')
  assert.equal(visit(320),true)
 }
})

test('a High sky keeps its prepared material when the world shrinks past 1920',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:2560,height:1440}})
 const {dome,uniforms:u}=weather(new T.Scene(),'high',renderer)
 const widths=[],eye=new T.PerspectiveCamera()
 renderer.render=()=>widths.push(renderer.getRenderTarget().width)
 const draw=w=>u.drawClouds(renderer,eye,w,1080)
 draw(1983)
 const sky=dome.material
 draw(1745)
 assert.equal(dome.material,sky)
 u.ceiling.value=1
 draw(1745)
 assert.equal(dome.material,sky)
 u.ceiling.value=0
 draw(1983)
 assert.deepEqual(widths,[661,582,661])
 assert.equal(renderer.getRenderTarget(),null)
})

test('turns, hard stops and steady flight keep the reflected shore until a camera cut',()=>{
 assert.equal(reflectionWeight(5.92,5.92),1)
 assert.equal(reflectionWeight(0,24),1)
 assert.equal(reflectionWeight(24,.02),1)
 assert.equal(reflectionWeight(16,16),.5)
 assert.equal(reflectionWeight(24,24),0)
})

test('only work reaching the screen runs, in dependency order',()=>{
 const passes=[
  {name:'screen',reads:['c']},{name:'unused',writes:['d']},
  {name:'filter',reads:['b'],writes:['c']},{name:'blur',reads:['a'],writes:['b']},
  {name:'world',writes:['a'],reads:['visible']},{name:'compute',writes:['visible']}
 ]
 const order=schedule(passes)
 assert.deepEqual(order.map(p=>p.name),['compute','world','blur','filter','screen'])
 const targets=new Map(['a','b','c','d'].map(n=>[n,{}]))
 const {names,bytes}=layout(order,targets,10,20)
 assert.equal(names.get('a').slot,names.get('c').slot)
 assert.notEqual(names.get('a').slot,names.get('b').slot)
 assert.equal(bytes,3200)
 assert.throws(()=>schedule([...passes,{writes:['c']}]),/Two writers/)
 assert.throws(()=>schedule([{name:'loop',reads:['a'],writes:['a'],keep:true}]),/Cycle/)
})

test('compute can use last frame before the world draws this frame',()=>{
 const graph=frameGraph({renderer:{}}),calls=[]
 let previous,node
 graph.target('colour',{history:true})
 graph.target('depth',{depth:true})
 graph.pass('present',{reads:['colour'],draw({read}){assert.equal(read('colour'),node)}})
 graph.pass('world',{reads:['visible'],writes:['colour','depth'],draw({write,read}){
  calls.push('world')
  assert.equal(read('depth').value,write('colour').depthTexture)
  node??=read('colour')
  assert.equal(node.value,write('colour').texture)
  assert.notEqual(node.value,read('colour',{before:true}).value)
  previous=node.value
 }})
 graph.compute('cull',{writes:['visible'],reads:[{name:'colour',before:true}],run({read}){
  calls.push('cull')
  if(previous)assert.equal(read('colour',{before:true}).value,previous)
 }})
 graph.resize(10,20)
 graph.run();graph.run()
 assert.deepEqual(calls,['cull','world','cull','world'])
 assert.match(graph.describe(),/4800 bytes/)
 graph.dispose()
})

test('motion is shared by the two world targets while colour and depth alternate',()=>{
 const graph=frameGraph({renderer:{}})
 let previous
 graph.target('colour',{history:true})
 graph.target('motion',{})
 graph.target('depth',{depth:true,history:true})
 graph.pass('world',{writes:['colour','motion','depth'],draw({write,read}){
  const target=write('colour')
  assert.equal(read('motion').value,target.textures[1])
  assert.notEqual(read('colour',{before:true}).value,target.texture)
  assert.notEqual(read('depth',{before:true}).value,target.depthTexture)
  if(previous){
   assert.notEqual(target,previous)
   assert.equal(target.textures[1],previous.textures[1])
  }
  previous=target
 }})
 graph.pass('present',{reads:['motion','colour'],draw(){}})
 graph.resize(10,20)
 graph.run();graph.run()
 assert.match(graph.describe(),/6400 bytes/)
 graph.dispose()
})

test('a scale change can carry the last complete world through the next draw',()=>{
 const graph=frameGraph({renderer:{}})
 let last,released=false
 graph.target('colour',{history:true})
 graph.target('depth',{depth:true,history:true})
 graph.pass('world',{writes:['colour','depth'],draw({write}){last=write('colour')}})
 graph.pass('present',{reads:['colour'],draw(){}})
 graph.resize(10,20)
 graph.run()
 last.addEventListener('dispose',()=>{released=true})
 const previous=graph.takeHistory('colour')
 assert.equal(previous,last)
 graph.resize(8,16)
 graph.run()
 assert.equal(released,false)
 assert.notEqual(previous.depthTexture,last.depthTexture)
 assert.equal(previous.width,10)
 assert.equal(last.width,8)
 previous.dispose()
 assert.equal(released,true)
 graph.dispose()
})

test('a depth history needs just one raw colour and motion pair',()=>{
 const graph=frameGraph({renderer:{}})
 let previous
 graph.target('colour',{})
 graph.target('motion',{})
 graph.target('depth',{depth:true,history:true})
 graph.pass('world',{reads:[{name:'depth',before:true}],writes:['colour','motion','depth'],draw({write,read}){
  const target=write('colour')
  if(previous){
   assert.equal(read('depth',{before:true}).value,previous.depthTexture)
   assert.notEqual(target.depthTexture,previous.depthTexture)
   assert.equal(target.texture,previous.texture)
   assert.equal(target.textures[1],previous.textures[1])
  }
  previous=target
 }})
 graph.pass('present',{reads:['colour','motion'],draw(){}})
 graph.resize(10,20)
 graph.run();graph.run();graph.run()
 assert.match(graph.describe(),/4800 bytes/)
 graph.dispose()
})
