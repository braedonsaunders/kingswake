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

test('untracked background decodes share the frame budget and an equipped item can overtake them',async()=>{
 setCurtain(true)
 const log=[]
 let release
 const first=enqueue({afterCurtain:true,priority:PRI.BG,run:()=>new Promise(resolve=>{log.push(1);release=resolve})})
 const add=k=>enqueue({key:k,priority:PRI.BG,afterCurtain:true,run:()=>log.push(k)})
 const second=add(2),third=add(3)
 setCurtain(false)
 await Promise.resolve()
 finishStreamFrame(3,16)
 await Promise.resolve()
 assert.deepEqual(log,[1])
 finishStreamFrame(3,60)
 assert.ok(delayDetail())
 assert.ok(bump(3))
 await third
 release()
 await first
 assert.deepEqual(log,[1,3])
 finishStreamFrame(3,16)
 await second
 assert.deepEqual(log,[1,3,2])
})

test('a nearby coat gets its first usable texture without promoting a second download',async()=>{
 const {needKtx2}=await import('../src/ktxStream.js')
 const log=[],path='/folk/wear/coat.c.ktx2'
 const add=k=>enqueue({key:k+path,afterCurtain:true,run:()=>log.push(k)})
 setCurtain(true)
 try{
  const fine=add('ktx-hi:'),first=add('ktx-lo:')
  assert.ok(needKtx2(path))
  await first
  assert.equal(needKtx2(path),false)
  const cached=add('ktx-cache:')
  assert.ok(needKtx2(path))
  await cached
  assert.deepEqual(log,['ktx-lo:','ktx-cache:'])
  setCurtain(false)
  await fine
 }finally{setCurtain(false)}
})
