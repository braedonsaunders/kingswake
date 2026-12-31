import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,PerspectiveCamera} from 'three'
import {makeCrowd} from '../src/crowd.js'
import {closeBodies,posedBody,bodyRadius,roomForEyes,slide} from '../src/bodySpace.js'

test('a long push or one slow frame cannot go through a person',()=>{
 for(const dt of [.016,.05,.15,.25]){
  const p={x:0,y:0,z:2.6,yaw:0},h={shown:true,x:0,y:0,z:0}
  const g={w:{province:{}},players:[],walker:p,towns:{near:()=>[],throng:{closePeople:[h]}}}
  const crowd=makeCrowd(g)
  for(let t=0;t<3;t+=dt){
   g.clock=t
   const [x,z]=crowd.step(0,-8,dt)
   p.x+=x*dt;p.z+=z*dt
   assert.ok(Math.hypot(p.x,p.z)>=bodyRadius-1e-8)
  }
  assert.ok(p.z>0)
  h.flat=true
  assert.deepEqual(crowd.step(0,-1,dt),[0,-1])
  const [x,z]=slide({x:0,z:bodyRadius},2,-1,dt,h)
  assert.deepEqual([x,z],[2,0])
 }
})
test('heads and chests keep their clearance on a moving deck, even when the player cannot move',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera(),ship=new Group(),body=new Group(),chest=new Group(),head=new Group()
 scene.add(ship);ship.add(body);body.add(chest);chest.add(head);body.shotBones={head,chest}
 ship.position.set(5000,4,7000);ship.rotation.set(-.06,1.1,.12)
 for(const height of [0,.79,1.08,1.82]){
  chest.position.y=height;head.position.set(.04,.36,-.08)
  for(let i=0;i<60;i++){
   camera.position.set(5000,5.5,7000);body.position.z=1-i/30
   posedBody(body);roomForEyes(scene,camera,{})
   const b=closeBodies()[0]
   assert.ok(camera.position.distanceTo(b.head)>=.45)
   assert.ok(camera.position.distanceTo(b.chest)>=.45)
   if(!height)assert.equal(camera.position.z,7000)
  }
 }
 body.visible=false;posedBody(body);roomForEyes(scene,camera,{})
 assert.equal(closeBodies().length,0)
})
test('two people leaning towards each other leave space to the side',()=>{
 const scene=new Scene(),camera=new PerspectiveCamera()
 for(const x of [-.3,.3]){
  const body=new Group(),chest=new Group(),head=new Group()
  scene.add(body);body.add(chest);chest.add(head);body.shotBones={head,chest}
  chest.position.set(x,-.55,0);head.position.y=.435
  posedBody(body)
 }
 roomForEyes(scene,camera,{})
 assert.equal(closeBodies().length,2)
 for(const b of closeBodies())assert.ok(camera.position.distanceTo(b.head)>=.45)
})
