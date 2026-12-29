import test from 'node:test'
import assert from 'node:assert/strict'
import {stallsOpen} from '../shared/attend.js'

test('the stalls trade from six until half past nine, including across the lake day boundary',()=>{
 for(const day of [0,2400,240000]){
  for(const t of [0,1529,2380,2399])assert.ok(stallsOpen(day+t))
  for(const t of [1530,1680,2230,2379])assert.equal(stallsOpen(day+t),false)
 }
})
