import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial} from 'three/webgpu'
import {bridges} from '../shared/roads.js'
import {makeWayMarks} from '../src/wayMarks.js'

test('rain drains through bridge boards without changing the other timbers',()=>{
 const scene=new Scene(),oak=new MeshStandardMaterial(),rock=new MeshStandardMaterial()
 const span=bridges.find(b=>b.kind==='through'&&b.level>1&&b.w>5)
 // The stage takes the geometry out of the scene. Inspect the material
 // handed to it for the actual span, as well as the one prepared at load.
 const warm=new Set(),meshes=[]
 const stage={warm(g,m){warm.add(m)},add(m){
  const at=m.parent?.parent?.position
  if(at?.x===span.x&&at.z===span.z)meshes.push(m)
 }}
 const marks=makeWayMarks(scene,{height:()=>-2},{oak,rock,stone:rock,plain:oak,brass:oak,fire:oak},stage)
 let deck
 for(let i=0;i<100&&!deck;i++){
  marks.update(span,{time:0})
  deck=meshes.find(m=>m.material.defines.KW_DRAINED)
 }
 assert.ok(deck)
 assert.ok(warm.has(deck.material))
 assert.equal(typeof deck.material.kw.tint,'function')
 assert.equal(oak.defines.KW_DRAINED,undefined)
 assert.equal(oak.kw,undefined)
 assert.ok(deck.geometry.hasAttribute('snowCoord'))
 deck.geometry.computeBoundingBox()
 const {min,max}=deck.geometry.boundingBox
 assert.ok(min.y>span.level&&max.y<=Math.max(...span.p.map(p=>p[1]))+.01)
})
