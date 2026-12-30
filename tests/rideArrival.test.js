import test from 'node:test'
import assert from 'node:assert/strict'
import {coach} from '../src/carriages.js'
import {enqueue,setCurtain} from '../src/streamQueue.js'

test('a horse in reach gets its skin and saddle before the town finishes loading',async()=>{
 const log=[],horse=coach('horse')
 const update=d=>horse.update(null,0,.01,{v:0},d,1,false)
 setCurtain(true)
 try{
  const tasks=['beast:horse','ride:bridle:2','ride:saddle:2'].map(key=>enqueue({key,afterCurtain:true,run:()=>log.push(key)}))
  update(110)
  await Promise.resolve()
  assert.deepEqual(log,[])
  update(3)
  await Promise.all(tasks)
  assert.deepEqual(log,['beast:horse','ride:bridle:2','ride:saddle:2'])
 }finally{setCurtain(false);horse.dispose()}
})
