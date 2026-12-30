import test from 'node:test'
import assert from 'node:assert/strict'
import {checkGround} from '../tools/groundCheck.mjs'

test('fixed destinations have a dry approach or a navigable landing on the current survey',{timeout:120000},()=>{
 const {faults,counts}=checkGround()
 assert.deepEqual(faults,[])
 for(const [key,n] of Object.entries({stops:416,hoard:16,camp:59,job:315,spawn:18,fishing:18,pasture:221}))assert.ok(counts[key]>=n,key)
})
