import test from 'node:test'
import assert from 'node:assert/strict'
import {covered,hatOf,hatFor,capMany} from '../src/hats.js'
const looks=Array.from({length:200},(_,i)=>({top:i*.137%1,bottom:i*.291%1,second:i*.53%1,hair:i*.71%1,skin:i*.19%1}))
test('nobody puts a hat on over the cap, hood or helmet they came with',()=>{
 assert.ok(covered.has('deckhand'))
 for(const kind of covered){
  assert.equal(hatOf('Tom Little',kind),null,kind)
  assert.equal(capMany(kind),null,kind)
  assert.ok(looks.every(l=>hatFor(kind,l)===null),kind)
 }
})
test('bare heads in the crowd still get their hats, though not every one',()=>{
 for(const kind of ['docker','lord','clerk','captain','rover','smith','goodwife','maid']){
  const n=looks.filter(l=>hatFor(kind,l)).length
  assert.ok(n>20&&n<180,`${kind}: ${n} of 200`)
 }
 assert.equal(hatOf('Lord Alder','lord').name,'felt')
})
