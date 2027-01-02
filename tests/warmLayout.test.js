import {spares} from '../src/late.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {CanvasTexture,Scene,PerspectiveCamera,Mesh,MeshStandardMaterial} from 'three'
import {makeTraffic} from '../src/traffic.js'
import {warmHarness} from '../src/rides.js'
import {warmStandard} from '../src/camps.js'
import {warmBirds} from '../src/wildfowl.js'
import {rideDust} from '../src/rideDust.js'
import {signs} from '../src/animalTracks.js'

test('travel layouts draw no indices and stay until the first ordinary colour pass',()=>{
 const scene=new Scene(),r={late:{all:false,on:false}}
 warmHarness(scene)
 let pixels
 globalThis.document={createElement:()=>({getContext:()=>({fillRect:(...args)=>{pixels=args}})})}
 try{warmStandard(scene)}finally{delete globalThis.document}
 assert.ok(scene.children.some(m=>m.material.map instanceof CanvasTexture))
 assert.deepEqual(pixels,[0,0,2,2])
 warmBirds(scene)
 signs(scene,{})
 const dust=rideDust(scene)
 dust.update(.016,1)
 const samples=scene.children.filter(m=>m.visible)
 assert.equal(samples.length,7)
 assert.ok(samples.some(m=>m.isSkinnedMesh&&m.castShadow))
 for(const m of samples){
  assert.equal(m.geometry.drawRange.count,0)
  assert.equal(m.frustumCulled,false)
  r.late.on=false
  m.onAfterRender(r,scene,{})
  r.late.on=r.late.all=true
  m.onAfterRender(r,scene,{})
  r.late.all=false
  m.onAfterRender(r,scene,{sunEye:true})
  assert.ok(m.visible)
  m.onAfterRender(r,scene,{})
  assert.ok(!m.visible)
 }
 dust.puff(0,0,0,1,1,[1,1,1],1)
 dust.update(.016,1)
 const live=scene.children.filter(m=>m.visible)
 assert.equal(live.length,1)
 assert.ok(live[0].geometry.drawRange.count>0)
 assert.equal(live[0].geometry.instanceCount,1)
})

test('only a saved helm prepares the ship surfaces and the watch before play',()=>{
 const camera=new PerspectiveCamera(),oak=new Mesh(undefined,new MeshStandardMaterial())
 camera.position.set(-5000,4,-5000)
 camera.updateMatrixWorld()
 oak.name='Ship · oak'
 oak.material.kw={key:'scorched'}
 const chart={ports:[],height:()=>-12,water:()=>false}
 const g={view:{renderer:{late:{all:true}}},p:{ship:{active:true,id:3}},hullOf:id=>id===3?oak:null,day:1,w:{province:{}},seaWave:()=>0}
 const traffic=makeTraffic(new Scene(),chart,g,{},'high',{time:{value:1}})
 const step=ashore=>traffic.update(.016,camera,1,1,{ashore})
 const samples=()=>traffic.root.children.filter(m=>m.geometry?.drawRange.count===0)
 step(true)
 assert.equal(samples().length,0)
 step(false)
 const list=samples()
 assert.ok(list.some(m=>m.material===oak.material))
 for(const name of ['Prints','Port · fire','Fire and smoke','Pipe smoke']){
  assert.ok(list.some(m=>m.material.name===name),name)
 }
 step(false)
 assert.equal(samples().length,list.length)
})

test('The first harbour draws are needed before a fast sailing start',()=>{
 const sample={geometry:{drawRange:{count:0}},userData:{}}
 assert.equal(spares(sample),true)
 sample.userData.approach=true
 assert.equal(spares(sample),false)
})

test('empty samples stop before drawIndexed while live and batched work reaches the GPU',async()=>{
 const {patience}=await import('../src/late.js')
 const draws=[],renderer={debug:{},backend:{draw(work){draws.push(work.object)}}}
 patience(renderer)
 const object={},drawRange={count:0}
 renderer.backend.draw({object,drawRange})
 assert.deepEqual(draws,[])
 drawRange.count=3
 renderer.backend.draw({object,drawRange})
 const batch={isBatchedMesh:true}
 renderer.backend.draw({object:batch,drawRange:{count:0}})
 assert.deepEqual(draws,[object,batch])
})
