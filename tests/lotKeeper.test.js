import test from 'node:test'
import assert from 'node:assert/strict'
import {makePeople} from '../src/peopleRegistry.js'
import {lotKeeper} from '../shared/lotKeeper.js'
import {warmSpeech} from '../shared/strangers.js'
import {introduction} from '../shared/peopleTalk.js'

test('a ward trader answers from the same cast entry at the till and in conversation',async()=>{
 for(const people of 'human dwarf orc elf gral vesk krell'.split(' ')){
  await warmSpeech(people)
  const lot={id:'L2.11',kind:'shop',people,seed:312423},key=lot.id+'.keeper',keeper=lotKeeper(lot)
  const words=[],live=new Map(),held=[]
  const g={p:{id:1,hp:100},walker:{x:0,y:2,z:0,yaw:0},w:{time:615,province:{}},clock:10,mode:'play',
   population:{live,hold(k){held.push(k)}},sound:{words(text,o){words.push({text,...o});return true}}}
  const entry={person:{...keeper,id:key,key,role:'vendor'},cast:{id:'ward'},key,x:0,y:2,z:-2,clip:'idle',hand:{shown:true,greet(){}}}
  live.set(key,entry)
  const api=g.people=makePeople(g,{send(){}})
  const offer=api.offer(g.walker)
  assert.equal(offer.person.id,key)
  assert.equal(introduction(offer.person).voice,keeper.voice)
  offer.go()
  assert.ok(api.talkTo(key))
  assert.deepEqual(held,[key,key])
  assert.equal(words.length,2)
  for(const w of words){
   assert.ok(w.text)
   assert.equal(w.voice,keeper.voice)
   assert.equal(w.by,keeper.name)
  }
  entry.z=-5
  assert.equal(api.talkTo(key),false)
  entry.z=-1;entry.y+=3.3
  assert.equal(api.talkTo(key),false)
  live.clear()
  assert.equal(api.talkTo(key),false)
 }
})
