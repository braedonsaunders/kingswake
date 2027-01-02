import test from 'node:test'
import assert from 'node:assert/strict'
import {makeBeast} from '../src/beasts.js'
import {World} from './sailors.js'
import {herdById,roam} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {hitAnimal} from '../server/hunt.js'

for(const kind of ['frog','squirrel','chipmunk'])test(kind+' has a moving silhouette and switches to a light mesh across the clearing',()=>{
 const a=makeBeast(kind),b=makeBeast(kind)
 a.update(1,.1,1.1,{},1)
 b.update(1,.1,0,{},45)
 assert.notEqual(a.mesh.geometry,b.mesh.geometry)
 assert.ok(a.mesh.geometry.index.count>2*b.mesh.geometry.index.count)
 assert.ok(a.mesh.morphTargetInfluences[0]>.4)
 assert.equal(b.mesh.morphTargetInfluences[0],0)
 for(const shape of [a,b]){
  const g=shape.mesh.geometry
  assert.ok(g.boundingSphere.radius<.4)
  assert.ok(g.attributes.position.array.every(Number.isFinite))
  for(const attribute of g.morphAttributes.position){
   assert.equal(attribute.count,g.attributes.position.count)
   assert.ok(attribute.array.every(Number.isFinite))
  }
  shape.dispose()
 }
})
for(const id of ['-38.-3.bank14','-39.-2.bank7'])test('a startled bank animal takes a dry route to deep enough water and returns '+id,()=>{
 const world=new World(),g=world.marches,p=world.add('w','Wren'),w=world.w,a=world.atlas
 w.time=580;w.yearStart=yearStartFor(w.time,7,2)
 const h=herdById(a,id),q=roam(a,h,0,w.time)
 p.travel={x:q.x+1,z:q.z,y:a.height(q.x+1,q.z),yaw:0,pitch:0,steps:0}
 world.tick()
 const e=g.hunt.animals[id+'/0']
 assert.ok(e.dip)
 let under=false
 p.travel.x+=14
 for(let i=0;i<320&&e.dip;i++){
  const {x,z}=e
  world.tick()
  assert.ok(Math.hypot(e.x-x,e.z-z)<.32)
  if(e.submerged&&!under){
   under=true
   assert.ok(a.height(e.x,e.z)<-.1)
   const hp=e.hp
   hitAnimal(g,e,p,100)
   assert.equal(e.hp,hp)
  }
 }
 assert.ok(under&&!e.dip&&!e.submerged)
 assert.ok(Math.hypot(e.x-q.x,e.z-q.z)<.2)
})
