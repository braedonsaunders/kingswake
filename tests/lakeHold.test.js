import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three/webgpu'
import {holdMask} from '../src/webgpu/lakeHold.js'
import {cabinOf} from '../shared/cabins.js'
import {lowerDeck} from '../shared/hullDeck.js'

test('the companionway stays dry as the hull heels and pitches under the eye',()=>{
 const u={},update=holdMask(u),root=new Group(),hull=new Group()
 const ship={id:75,hull:'swift'},room=lowerDeck(ship.hull)
 root.add(hull)
 root.position.set(30400,.66,-2800)
 root.rotation.y=2.8
 hull.rotation.set(-.22,0,.31)
 const camera={position:new Vector3(30402,3,-2799)}
 const point=hull.localToWorld(new Vector3(.4,-.53,room.start+.42))
 update({p:{ship}},{aboardRoot:hull,vessel:ship},camera)
 const p=point.sub(camera.position).applyMatrix4(u.intoHold.value)
 assert.ok(p.distanceTo(new Vector3(.4,-.53,room.start+.42))<1e-8)
 assert.deepEqual(u.hold.value.toArray(),[room.w+.1,room.start-.1,room.end+.1,room.y-.1])
 const visitor={walker:{deck:{hull:'swift',visitor:75}},drawnHull:id=>id===75&&hull}
 update(visitor,{ashore:true},camera)
 assert.equal(u.hold.value.x,room.w+.1)
 hull.visible=false
 update(visitor,{ashore:true},camera)
 assert.equal(u.hold.value.x,0)
})

test('boarding cuts the water at the moving prize and releases it on departure',()=>{
 const u={},update=holdMask(u),root=new Group(),camera={position:new Vector3(5,2,8)}
 const helm={vessel:{id:3,hull:'swift'},aboardRoot:new Group(),gone:1}
 const ship={id:9,hull:'frigate',root},room=lowerDeck(ship.hull)
 root.position.set(6,.37,8)
 root.rotation.set(.18,-1.2,.07)
 const g={boarders:{prize:()=>ship}}
 update(g,helm,camera)
 assert.equal(u.hold.value.x,room.w+.1)
 const origin=root.position.clone().sub(camera.position).applyMatrix4(u.intoHold.value)
 assert.ok(origin.length()<1e-8)
 g.boarders.prize=()=>undefined
 update(g,helm,camera)
 assert.equal(u.hold.value.x,0)
})

test('A heeling galley and a cutter without a hold keep the cabin floor dry',()=>{
 const u={},update=holdMask(u),root=new Group(),camera={position:new Vector3(1,4,3)}
 root.rotation.set(.17,.52,-.35)
 for(const hull of ['barge','mackinaw']){
  const c=cabinOf(hull),q=root.localToWorld(new Vector3(c.wide-.3,c.floor+.05,c.end-.48))
  update({},{vessel:{id:1,hull},aboardRoot:root},camera)
  q.sub(camera.position).applyMatrix4(u.intoHold.value)
  const a=u.sternRoom.value
  assert.ok(Math.abs(q.x)<a.x&&q.z>a.y&&q.z<a.z&&q.y>a.w)
  if(hull==='mackinaw')assert.equal(u.hold.value.x,0)
 }
 update({},{vessel:{id:1,hull:'raft'},aboardRoot:root},camera)
 assert.equal(u.sternRoom.value.x,0)
})
