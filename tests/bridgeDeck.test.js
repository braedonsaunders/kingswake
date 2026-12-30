import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial,Vector3} from 'three/webgpu'
import {loadAtlas} from '../server/atlas.js'
import {crossing} from '../src/webgpu/roadBridges.js'
import {Mason} from '../src/portsMason.js'
import {relative} from '../shared/bridgePlan.js'
import {bridges,crossings} from '../shared/roads.js'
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
 const marks=makeWayMarks(scene,{height:()=>-2},{oak,rock,stone:rock,dressed:rock,plain:oak,brass:oak,fire:oak},stage)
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

test('both drawn counterweights swing down clear of the bank and the leaves clear the channel',()=>{
 const atlas=loadAtlas(),palette={plain:new MeshStandardMaterial(),boardwood:new MeshStandardMaterial(),fire:new MeshStandardMaterial()}
 for(const o of crossings){
  const moves=[],leaves=[],stage={add(group){
   const item={group,move(m){this.pose=m.clone()},remove(){},show(){}}
   if(group.children.some(m=>m.material===palette.boardwood))leaves.push(item)
   return item
  }}
  const b=new Mason()
  for(const _ of crossing({b,moves,palette,stage},o)){}
  // Each lift bearing already has individual stones and its own joints.
  assert.ok(b.batches.dressed?.count>0,o.id)
  assert.equal(leaves.length,2,o.id)
  const point=new Vector3()
  for(const lift of [0,.5,1]){
   for(const h of moves)h.update({lift,exit:1,gate:1},10,400)
   for(const leaf of leaves){
    let low=Infinity,high=-Infinity,gap=Infinity
    for(const mesh of leaf.group.children){
     const p=mesh.geometry.attributes.position
     for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(leaf.pose)
      const {x,y,z}=point
      low=Math.min(low,y)
      high=Math.max(high,y)
      gap=Math.min(gap,Math.abs(relative(o,point).along))
      if(y<o.channel.y-.95)assert.ok(y>atlas.height(x,z),o.id+' weight in the bank')
     }
    }
    if(!lift)assert.ok(high<o.channel.y+1.5,o.id)
    if(lift===1){
     assert.ok(high>o.channel.y+o.radius*.92,o.id)
     assert.ok(low<o.channel.y-1.2,o.id)
     assert.ok(gap>7.2,o.id)
    }
   }
  }
  for(const h of moves)h.remove()
 }
})
