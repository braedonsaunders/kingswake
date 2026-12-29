import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gesture,eyes,footPace,posture} from '../shared/posture.js'
import {roomToRise} from '../shared/lakeside.js'
import {World} from '../server/world.js'
test('a short tap only dodges while standing and either hold can be released without a dodge',()=>{
 assert.equal(gesture(0,.12,true),undefined)
 assert.equal(gesture(0,.12,false),'dodge')
 for(const held of [true,false]){
  assert.equal(gesture(0,.38,held),1)
  assert.equal(gesture(0,.9,held),2)
  assert.equal(gesture(1,.32,held),2)
 }
 for(const posture of [1,2])assert.equal(gesture(posture,.13,false),0)
 assert.equal(posture({posture:2,swim:true}),0)
})
test('a crawl can fit below the deck without being able to stand up through it',()=>{
 const q={x:0,y:0,z:0,posture:2},b={kind:'deck',x:0,y:1.3,z:0,r:0,done:true,posts:[2,2,2,2]}
 const chart={solid:()=>false},land={builds:[b]}
 assert(!roomToRise(chart,land,q))
 assert(!roomToRise(chart,land,q,1))
 b.y=1.7
 assert(roomToRise(chart,land,q,1))
 q.x=2
 assert(roomToRise(chart,land,q))
})
test('posture reaches the authoritative player and cannot supply arbitrary heights or speed',()=>{
 const w=new World(),p=w.add('1','Piper'),q=p.travel
 for(const k of [1,2,-5,7,0]){
  w.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,yaw:0,pitch:0,posture:k})
  assert.equal(q.posture,k===1||k===2?k:0)
  if(q.posture)assert(eyes(q)<1.2&&footPace(q)<3)
 }
})
