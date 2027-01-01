import test from 'node:test'
import assert from 'node:assert/strict'
import {postDecks} from '../shared/seaDecks.js'
import {checkGround,deckApproach} from '../tools/groundCheck.mjs'

test('fixed destinations have a dry approach or a navigable landing on the current survey',{timeout:120000},()=>{
 const {faults,counts}=checkGround()
 assert.deepEqual(faults,[])
 for(const [key,n] of Object.entries({stops:1,hoard:16,camp:59,job:3,ice:1,spawn:18,fishing:18,pasture:221}))assert.ok(counts[key]>=n,key)
})

test('A mark inside the rail still needs a way in from a plank',()=>{
 const deck=postDecks.get('float'),t={x:deck.x,z:deck.z+14}
 assert.ok(deckApproach(deck,t,()=>true,600))
 assert.ok(!deckApproach(deck,t,()=>false,600))
 const shut={...deck,inside:(u,v)=>deck.inside(u,v)&&Math.abs(v-6)>.3}
 assert.ok(shut.inside(0,14))
 assert.ok(!deckApproach(shut,t,()=>true,600))
})
