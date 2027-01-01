import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {construction,disposeBuild,structure} from '../src/foundation.js'
import {graniteMasonry} from '../src/webgpu/stonework.js'
import {trade} from '../src/portsTrades.js'
import {boatMaterials} from '../src/portsFleet.js'
import {Mason,pigments} from '../src/portsMason.js'

test('the quay and a raised deck use the same granite without double joints on the individual stones',()=>{
 const wall=graniteMasonry({vertexColors:true}),blocks=graniteMasonry({coursed:false,vertexColors:true})
 assert.equal(pigments().palette.granite,wall)
 assert.notEqual(wall,blocks)
 const deck=structure({kind:'deck',r:0,x:0,y:2,z:0,block:true,baseDepth:2.8,skin:'stone'})
 const footing=deck.getObjectByProperty('material',blocks)
 assert.ok(footing)
 footing.geometry.computeBoundingBox()
 const {min,max}=footing.geometry.boundingBox
 assert.ok(Math.abs(min.y+2.865)<.001&&max.y<0)
 disposeBuild(deck)
})

test('a building and its ghost meet at the current course, including on a raised footing',()=>{
 const root=new T.Group(),wall=new T.Mesh(new T.BoxGeometry(2,8,2))
 wall.position.y=4;wall.userData.localGeometry=true
 root.add(wall)
 const grow=construction(root,{y:13}),[built,planned]=root.children
 assert.ok(built.isClippingGroup&&built.clipShadows&&planned.isClippingGroup)
 const ghost=planned.children[0].children[0]
 assert.ok(ghost.material.transparent&&!ghost.castShadow)
 for(const ratio of [0,.25,.62,1]){
  grow(ratio)
  const point=new T.Vector3(0,13+ratio*8,0)
  for(const part of [built,planned])assert.equal(part.clippingPlanes[0].distanceToPoint(point),0)
  point.y+=.1
  assert.ok(built.clippingPlanes[0].distanceToPoint(point)<0)
  assert.ok(planned.clippingPlanes[0].distanceToPoint(point)>0)
 }
 let released=0
 for(const resource of [wall.geometry,ghost.material])resource.addEventListener('dispose',()=>released++)
 disposeBuild(root)
 assert.equal(released,2)
})

test('the tenders on the ways have planks and floorboards from the same yard as the moored boats',()=>{
 const b=new Mason(),{palette}=pigments(),wood=boatMaterials(palette)
 const p={id:'west',stands:[[-3.6,-1,1.8,3.4,0],[3.6,-1,1.8,3.4,Math.PI]],levels:[0,0]}
 for(const stage of [0,1])trade(b,p,{dye:0x315342,trim:0xffbf8c},stage)
 const group=b.finish(wood)
 for(const material of ['deck','hull','canvas'])assert.ok(group.getObjectByProperty('material',wood[material]),material)
 for(const part of group.children)part.geometry?.dispose()
})
