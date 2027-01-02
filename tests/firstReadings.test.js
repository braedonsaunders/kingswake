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

test('The listener gets the same recorded testimony in space and leaves their own reading available',async()=>{
 for(const [id,i,name] of [['shanty.morning',1,'Pip Marlow'],['shanty.cut',2,'Dorn Flint'],['corkwater.line',0,'Sella Firth'],['haddo.light',0,'Bee Bell']]){
  const text=jobById(id).steps[i].text,at={x:12,y:2,z:12}
  const voices=await hear(text,{by:name,scripted:true})
  assert.ok(voices.length,name)
  let item
  const s=Object.assign(Object.create(Sound.prototype),{
   game:{mode:'play'},master:true,ensureVoiceLines:async()=>words,failedVoice:new Set(),
   offer:(_,i)=>{item=i;return true}
  })
  await s.listen({name,text,at})
  assert.equal(item.group,'witness')
  assert.equal(item.at,at)
  assert.deepEqual([...new Set(item.clips.map(c=>c.who))],voices)
  assert.equal(s.page,undefined)
 }
})
