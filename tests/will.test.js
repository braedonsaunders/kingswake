import test from 'node:test'
import assert from 'node:assert/strict'
import {will,spend} from '../shared/will.js'

test('Will cannot be spent asleep, twice or with a bad amount',()=>{
 const p={}
 assert.deepEqual(will(p),{now:100,max:100,awake:false})
 assert.equal(spend(p,1),false)
 p.awakened=true
 for(const n of [0,-5,NaN,Infinity,'2',101])assert.equal(spend(p,n),false)
 assert.ok(spend(p,100))
 assert.equal(spend(p,1),false)
 assert.equal(will(p).now,0)
})
