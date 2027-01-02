import test from 'node:test'
import assert from 'node:assert/strict'
import {makeBeast} from '../src/beasts.js'
import {enqueue,PRI,setCurtain} from '../src/streamQueue.js'

test('a nearby predator overtakes scenery before its first leap, even on a cold arrival',async()=>{
 const jobs=[],models=[]
 setCurtain(true)
 try{
  for(const [kind,d] of [['bear',140],['hare',8],['wolf',35]]){
   enqueue({key:'beast:'+kind,priority:PRI.TOWN,afterCurtain:true,run:()=>jobs.push(kind)})
   const a=makeBeast(kind)
   models.push(a)
   a.update(1,.016,1,{},d)
  }
  await Promise.resolve()
  assert.deepEqual(jobs,['wolf'])
  models[0].update(2,.016,1,{angry:true},16)
  await Promise.resolve()
  assert.deepEqual(jobs,['wolf','bear'])
 }finally{
  setCurtain(false)
  for(const a of models)a.dispose()
 }
})
