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
  assert.ok(p.z>0||Math.abs(p.x)>.3,"round, not through")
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

test('late reports, an alarm, talking and return use the distance the feet can cover',async()=>{
 const {peopleStep}=await import('../src/peopleStep.js')
 const q={x:1,y:2,z:3,clip:'walk'}
 peopleStep(q,0)
 let clock=0
 for(const [x,z,clip] of [[3,6,'walk'],[1,3,'run'],[4,3,'crouch'],[-6,8,'chat'],[12,-2,'idle']]){
  for(let i=0;i<850;i++){
   const a=q.x,b=q.z
   q.x=x;q.z=z;q.clip=clip
   peopleStep(q,clock+=.01)
   const d=Math.hypot(q.x-a,q.z-b)
   assert.ok(d<.05401)
   if(d>.03)assert.ok((a-q.x)*Math.sin(q.a)+(b-q.z)*Math.cos(q.a)>0)
  }
  assert.deepEqual([q.x,q.z],[x,z])
 }
})

test('a late walker stays on the paving until the steps down to a seat',async()=>{
 const {peopleStep}=await import('../src/peopleStep.js')
 const ground=(x,z)=>6-Math.max(0,x-4)*.4
 const q={x:0,y:6,z:0,clip:'walk',person:{ground}}
 peopleStep(q,0)
 for(let i=1;i<=200;i++){
  q.x=8;q.y=4.5;q.clip='sit'
  peopleStep(q,i*.01)
  if(q.x<7.94)assert.equal(q.y,ground(q.x,0))
 }
 assert.equal(q.x,8)
 assert.equal(q.y,4.5)
})

test('a passing hand cannot push the new owner back down the gangplank',()=>{
 const walker={x:0,y:1,z:0,yaw:0,aboard:true}
 const hand={shown:true,x:.16,y:1,z:0}
 const crowd=makeCrowd({w:{province:{}},players:[],walker,towns:{near:()=>[],throng:{closePeople:[hand]}}})
 assert.deepEqual(crowd.step(0,0),[0,0])
 assert.ok(crowd.step(1,0)[0]<=0)
})
