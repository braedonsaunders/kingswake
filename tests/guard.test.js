import test from 'node:test'
import assert from 'node:assert/strict'
import {guard} from '../shared/guard.js'
import {World} from '../server/world.js'
test('what fails is written down a few times and skipped, and the rest goes on',()=>{
 const said=[],safe=guard((n,e)=>said.push(n+' '+e.message));let ran=0
 for(let i=0;i<50;i++){assert.equal(safe('bad',()=>{throw Error('no')},7),7);safe('good',()=>ran++)}
 assert.equal(ran,50);assert.equal(said.length,3);assert.equal(safe.seen.get('bad'),50);assert.equal(safe('sum',()=>2+2),4)
})
test('a lake with one broken part still moves its ships and its clock',()=>{
 const world=new World(null,()=>{}),p=world.add('a'.repeat(64),'Rowan'),was=world.w.time
 assert.throws(()=>world.safe('x',()=>{throw Error('heard')}))
 world.safe=guard(()=>{});world.w.fleet=null
 for(let i=0;i<30;i++)world.tick()
 assert.ok(world.w.time>was+2.5);assert.ok(world.safe.seen.size>0)
})
