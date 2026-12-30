import test from 'node:test'
import assert from 'node:assert/strict'
import {enqueue,bump,setCurtain,finishStreamFrame,delayDetail,PRI} from '../src/streamQueue.js'

test('cached detail shares the frame with uploads and never blocks urgent work',async()=>{
 const log=[],add=(key,priority=PRI.TOWN)=>enqueue({key,priority,afterCurtain:true,track:true,run:()=>log.push(key)})
 setCurtain(true)
 const a=add('a'),b=add('b'),c=add('c'),d=add('d'),e=add('e'),f=add('f')
 await Promise.resolve()
 assert.deepEqual(log,[])
 setCurtain(false)
 await a
 assert.deepEqual(log,['a'])
 finishStreamFrame(19)
 assert.ok(delayDetail())
 await add('voice',PRI.FIRST)
 assert.ok(bump('d'))
 await d
 assert.deepEqual(log,['a','voice','d'])
 finishStreamFrame(25);finishStreamFrame(22);finishStreamFrame(28)
 await b
 assert.ok(!delayDetail())
 assert.deepEqual(log,['a','voice','d','b'])
 finishStreamFrame(7)
 await Promise.all([c,e])
 assert.deepEqual(log,['a','voice','d','b','c','e'])
 finishStreamFrame(12)
 await f
 assert.equal(log.at(-1),'f')
})
