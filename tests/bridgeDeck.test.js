import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial} from 'three'
import {bridges} from '../shared/roads.js'
import {makeWayMarks} from '../src/wayMarks.js'

test('rain drains through bridge boards without changing the other timbers',()=>{
 const scene=new Scene(),oak=new MeshStandardMaterial(),rock=new MeshStandardMaterial()
 const marks=makeWayMarks(scene,{height:()=>-2},{oak,rock,plain:oak,brass:oak,fire:oak})
 const span=bridges.find(b=>b.level>1&&b.w>5)
 let deck
 for(let i=0;i<100&&!deck;i++){
  marks.update(span)
  scene.traverse(m=>{if(m.material?.defines?.KW_DRAINED)deck=m})
 }
 assert.ok(deck)
 assert.equal(oak.defines.KW_DRAINED,undefined)
 deck.geometry.computeBoundingBox()
 const {min,max}=deck.geometry.boundingBox
 assert.ok(min.y>span.level&&max.y<=Math.max(...span.p.map(p=>p[1]))+.01)
})
