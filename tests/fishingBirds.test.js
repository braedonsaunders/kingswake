import test from 'node:test'
import assert from 'node:assert/strict'
import {birdPath,nest,fisher} from '../src/fishingBirds.js'
import {loadAtlas} from '../server/atlas.js'
import {places} from '../shared/gazetteer.js'
test('the osprey hovers, strikes and climbs with a fish, the cormorant pursues underwater and dries',()=>{
 assert.ok(birdPath(true,7).y>11)
 assert.ok(birdPath(true,10.3).y<.2)
 assert.equal(birdPath(true,8).fish,false)
 assert.ok(birdPath(true,12).fish&&birdPath(true,12).y>1)
 for(const y of [.6,2.3]){
  assert.ok(birdPath(false,39,y).y+y<-.7)
  assert.equal(birdPath(false,23,y).y,0)
  for(const h of [true,false]){
   let p=birdPath(h,0,y)
   for(let j=1;j<=4800;j++){
    const q=birdPath(h,j/100,y)
    assert.ok(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.18)
    p=q
   }
  }
 }
})
test('the wild island perches face water, and harbour perches sit on the head of a post',()=>{
 const a=loadAtlas()
 for(const p of [...a.ports,...places.filter(q=>['littlemanitouisland','lonelyisland'].includes(q.id))]){
  const n=nest(a,p)
  assert.ok(n,p.name)
  if(n.post)assert.ok(n.y>1)
  else assert.ok(a.water(n.x+6*Math.sin(n.yaw),n.z+6*Math.cos(n.yaw)))
 }
})

test('the webbed wings close for a dive and the catch stays with the osprey',()=>{
 for(const hunter of [false,true]){
  const b=fisher(null,hunter)
  assert.ok(b.mesh.isSkinnedMesh)
  b.update(0,2,2)
  const wing=b.bones['wing+'],near=b.mesh.geometry
  assert.equal(wing.scale.x,1)
  if(hunter){
   const catchOfDay=b.group.children[1]
   assert.equal(catchOfDay.visible,false)
   b.update(11,2,60)
   assert.equal(catchOfDay.visible,true)
  }else{
   b.update(39,2,60)
   assert.ok(wing.scale.x<.4)
   assert.equal(wing.rotation.y,-b.bones['wing-'].rotation.y)
  }
  assert.notEqual(b.mesh.geometry,near)
  b.dispose()
 }
})
