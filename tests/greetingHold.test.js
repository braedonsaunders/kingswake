import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {answering} from '../src/greetings.js'
import {makeStrangers} from '../src/strangers.js'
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
 assert.equal(makeStrangers(g,{}).near().who,front.who)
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
