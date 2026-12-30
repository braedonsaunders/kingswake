import test from 'node:test'
import assert from 'node:assert/strict'
import {watchCalls,streetCalls} from '../shared/justice.js'
import {callWatch} from '../server/justice.js'
import {pending} from '../tools/audio/watch.mjs'
import {cast} from '../tools/audio/script.mjs'
import {watchVoice,lineKey} from '../src/soundbank.js'
import {makePeople} from '../src/peopleRegistry.js'

test('every cue has twelve distinct takes for each watch and an exact recording key',()=>{
 const list=pending(),keys=new Set(list.map(o=>o.key))
 assert.equal(keys.size,list.length)
 assert.equal(Object.keys(watchCalls).length,14)
 for(const lines of Object.values(watchCalls)){
  assert.ok(new Set(lines).size>=12)
  for(const text of lines)for(const voice of Object.values(watchVoice))assert.ok(keys.has(lineKey(text,voice)))
 }
 for(const {clips} of list)assert.ok(cast[clips[0].who])
 for(const name of ['men','women','whispersMen','whispersWomen'])assert.ok(new Set(streetCalls[name]).size>=10)
})
test('two pursuers share the silence and exhaust a cue before repeating',()=>{
 const w={watch:{},w:{time:1}},one={id:1,justice:{port:'west'}},two={id:2,justice:{port:'west'}},seen=new Set()
 for(let i=0;i<watchCalls.chase.length;i++){
  const p=i%2?one:two
  assert.ok(callWatch(w,p,'chase'))
  assert.ok(!seen.has(p.justice.line))
  seen.add(p.justice.line)
  w.w.time+=4
  assert.ok(!callWatch(w,i%2?two:one,'hit'))
  w.w.time+=4
 }
 assert.ok(!callWatch(w,one,'chase'))
 w.w.time+=210;assert.ok(callWatch(w,two,'chase'))
})
test('recorded screams are staggered, then quieter words and a remembered face',()=>{
 const cries=[],lines=[],g={sound:{emit:k=>cries.push(k),words:t=>lines.push(t)},p:{justice:{towns:{west:{murder:7200}}}}}
 const {alarm}=makePeople(g),f={at:30,until:160}
 for(const t of [30,30.1,30.7,31,152,220,7300])alarm('west',t>200?null:f,t,1,2,3,t<30.5)
 assert.deepEqual(cries,['scream-her','scream-him'])
 assert.ok(streetCalls.men.includes(lines[0])&&streetCalls.whispersMen.includes(lines[1])&&streetCalls.memory.includes(lines[2]))
 assert.equal(lines.length,3)
})
