import test from 'node:test'
import assert from 'node:assert/strict'
import {cast,script} from '../tools/audio/script.mjs'
import {lineKey} from '../src/soundbank.js'
import {Sound} from '../src/audio.js'
import {sites} from '../shared/sites.js'
import {settleSites} from '../shared/settle/index.js'
import {buildTalk} from '../shared/settle/kit.js'

const voices=new Set(Object.values(cast).map(([id])=>id))
const lines=script().filter(l=>l.id.startsWith('place.land.'))
const index=new Map(lines.map(l=>[l.key,l]))
test('Every land keeper speaks their own words with a distinct voice from the cast',()=>{
 const used=new Set(),keys=new Set()
 for(const s of sites)if(s.land)for(const person of s.land.people){
  const actor=s.folk.find(o=>o.name===person.name)
  const talk=s.marks.find(m=>m.id===actor.id).talk
  assert.equal(talk.voice,person.name)
  assert.equal(talk.nodes.first.line,person.say)
  const [id]=cast[person.name]
  assert.ok(voices.has(id)&&!used.has(id),person.name)
  used.add(id)
  for(const page of Object.values(talk.nodes)){
   const quotes=[...page.text.matchAll(/“([^”]+)”/gu)].map(m=>m[1])
   assert.deepEqual(quotes,page.line?[page.line]:[],person.name)
   for(const text of quotes){
    const key=lineKey(text,talk.voice),row=index.get(key)
    assert.ok(row,person.name+' '+text)
    assert.deepEqual(row.clips.map(c=>[c.who,c.text]),[[person.name,text]])
    keys.add(key)
   }
  }
 }
 assert.equal(keys.size,lines.length)
})

test('A second innkeeper can speak the same reply and the first does not repeat it',async()=>{
 const sound=new Sound({}),said=[],beds=lines.filter(l=>l.id.endsWith('.done'))
 sound.master=true; sound.ctx={currentTime:0}
 sound.game={parley:{on:true}}
 sound.voiceList={lines:Object.fromEntries(beds.map(l=>[l.key,l.clips.map(c=>[c.file,2,c.who])]))}
 sound.decode=async()=>({})
 sound.utter=async(c,b,item)=>said.push([item.group,c.who,c.text])
 const root={isConnected:true,querySelectorAll:()=>[{dataset:{line:beds[0].clips[0].text}}]}
 for(const l of [beds[0],beds[1],beds[0]]){
  await sound.read(root,'.talk',null,null,l.clips[0].who)
  await new Promise(resolve=>setImmediate(resolve))
 }
 assert.deepEqual(said,beds.slice(0,2).map(({clips:[c]})=>['page',c.who,c.text]))
})

test('Everybody in a village or camp greets, calls out and knows you again in their own voice',()=>{
 const spoken=new Map(script().filter(l=>l.id.startsWith('near.settle.')).map(l=>[l.key,l]))
 let heads=0
 for(const s of settleSites)for(const o of s.settle.people||[]){
  if(o.voiceAfter)continue // lines held back from recording until after the marked date
  heads++
  const talk=buildTalk(s.settle,o)
  for(const text of [talk.nodes.first.line,talk.nodes.again?.line,o.lines.hello[1]])if(text){
   const row=spoken.get(lineKey(text,talk.voice))
   assert.ok(row,`${s.settle.id} ${o.id}: ${text}`)
   assert.ok(row.clips.every(c=>c.who===o.name),o.name)
  }
 }
 assert.ok(heads>500)
})
