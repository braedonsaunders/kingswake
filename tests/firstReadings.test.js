import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Sound} from '../src/audio.js'
import {jobById} from '../shared/jobs.js'
import {partOf} from '../shared/voiceParts.js'

const words=JSON.parse(readFileSync(new URL('../public/sound/voice/index.json',import.meta.url)))
async function hear(line,meta,voice=''){
 let item
 const s=Object.assign(Object.create(Sound.prototype),{
  master:true,ensureVoiceLines:async()=>words,failedVoice:new Set(),heard:new Map(),
  offer:(_,i)=>{item=i},spareClip:async()=>null
 })
 await s.read({querySelectorAll:()=>[{dataset:{line}}],isConnected:true},'.talk',null,null,voice,meta)
 return [...new Set(item?.clips.map(c=>c.who))]
}

test('A clue reads its own passage, including Dorn’s recorded words after the thorn bush',async()=>{
 const morning=jobById('shanty.morning'),cut=jobById('shanty.cut')
 assert.deepEqual(await hear(morning.steps[0].text,{reading:true}),['narrator'])
 assert.deepEqual(await hear(morning.steps[2].text,{reading:true}),['Annis Holt'])
 assert.deepEqual(await hear(cut.after,{reading:true}),[partOf('Dorn Flint')])
 assert.deepEqual(await hear(cut.after,{reading:true,exact:true}),[])
})

test('Dorn speaks for himself without lending his voice to another face',async()=>{
 const line=jobById('shanty.cut').steps[2].text,dorn=partOf('Dorn Flint')
 assert.deepEqual(await hear(line,{by:'Dorn Flint'}),[dorn])
 assert.ok(!(await hear(line,{by:'Pip Marlow'})).includes(dorn))
 assert.ok(!(await hear(line,{},'dwarf-young')).includes(dorn))
})
