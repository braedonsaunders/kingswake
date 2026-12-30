import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {construction,disposeBuild} from '../src/foundation.js'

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
