import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {answering} from '../src/greetings.js'
import {makePeople} from '../src/peopleRegistry.js'
import {makeThrong} from '../src/throng.js'

test('a passer stops to answer even if the street clock takes them behind the listener',()=>{
 const pose={x:0,z:-1.2,walking:true,clip:'walk'},h={answer:{pose,walk:true,start:23,end:28,x:0,z:-1.2}}
 const eye={x:0,z:0},past={...pose,z:1}
 for(const next of [past,null]){
  const p=answering(h,25,eye,next)
  assert.equal(p.z,-1.2)
  assert.equal(p.walking,false)
  assert.equal(p.clip,'chat')
  assert.equal(p.run,2)
  assert.equal(answering(h,28,eye,next),next)
 }
})

test('the greeting goes to the stranger in view even as another passes behind',()=>{
 const at=z=>({x:0,y:0,z,who:{guest:true}}),front=at(-1.2),back=at(.56)
 const g={walker:{x:0,y:0,z:0,yaw:0},townAt:()=>({npc:[]}),towns:{near:()=>[back,front]},p:{}}
 assert.equal(makePeople(g,{}).near().who,front.who)
})

test('the schedule cannot hide or release somebody mid reply',()=>{
 const crowd=makeThrong(new Scene()),q=crowd.add({as:'docker'})
 q.put(0,0,0,0,'idle')
 q.greet()
 q.hide()
 q.leave()
 assert.ok(q.shown&&crowd.people.has(q))
 q.reply=0
 q.leave()
 assert.ok(!crowd.people.has(q))
 crowd.dispose()
})

test('a walker stops for a greeting and follows the corner after it',()=>{
 const crowd=makeThrong(new Scene()),q=crowd.add({as:'docker'})
 q.put(0,0,-2,0,'walk')
 q.talk={place:'deux',activity:'walk',seed:13}
 crowd.closePeople.push(q)
 const g={clock:1,p:{},towns:{throng:crowd}}
 makePeople(g).offer({x:0,y:0,z:0,yaw:0}).go()
 for(const [x,z] of [[1,-2],[1,-3]]){
  q.pauseAt.elapsed=.2
  q.put(x,0,z,0,'walk')
  assert.equal(q.x,0)
  assert.equal(q.clip,'chat')
 }
 q.reply=0
 q.pauseAt.elapsed=.2
 q.put(1,0,-3,0,'walk')
 assert.ok(q.x>0&&q.x<1)
 assert.equal(q.z,-2)
 assert.equal(q.clip,'walk')
 crowd.dispose()
})

test('a speaker across an inn table answers within the job guide’s talking distance',()=>{
 const guest={x:0,y:0,z:-3.18,who:{index:0,ready:()=>true}}
 const g={walker:{x:0,y:0,z:0,yaw:0},townAt:()=>({port:{id:'cairn'},npc:[{role:'weigher'}]}),
  towns:{near:(x,z,r)=>r>=-guest.z?[guest]:[]},p:{},w:{province:{}}}
 const people=makePeople(g)
 assert.equal(people.near()?.who,guest.who)
 assert.ok(!people.near({...g.walker,yaw:.55}))
 guest.z=-3.25
 assert.ok(!people.near())
})
