import test from 'node:test'
import assert from 'node:assert/strict'
import {CanvasTexture,Scene} from 'three'
import {warmHarness} from '../src/rides.js'
import {warmStandard} from '../src/camps.js'
import {warmBirds} from '../src/wildfowl.js'
import {rideDust} from '../src/rideDust.js'
import {signs} from '../src/animalTracks.js'

test('travel layouts draw no indices and stay until the first ordinary colour pass',()=>{
 const scene=new Scene(),r={late:{all:false,on:false}}
 warmHarness(scene)
 globalThis.document={createElement:()=>({})}
 try{warmStandard(scene)}finally{delete globalThis.document}
 assert.ok(scene.children.some(m=>m.material.map instanceof CanvasTexture))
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
