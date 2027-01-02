import test from 'node:test'
import assert from 'node:assert/strict'
import {openingQuestions} from '../shared/jobs.js'
import {allJobs} from '../shared/settle/index.js'
import {script} from '../tools/audio/script.mjs'
import {Sound} from '../src/audio.js'
import {lineKey} from '../src/soundbank.js'
import {partOf} from '../shared/voiceParts.js'

test('The crossing and the night watch have readings on both paths, including the saved replies',()=>{
 const pages=new Map(script().map(l=>[l.key,l.clips]))
 const jobs=['ash.nail','rook.flight','kiln.tally','fair.sail','tarn.duck','box.lead','white.stair','stair.roll','stair.tow',
  'mill.file','reed.post','pine.lock','gale.quiet','crown.keys','vane.chart','rook.pay','spire.glass','night.door','night.watch']
 const at=id=>allJobs.find(j=>j.id===id)
 function reading(text,voice='',speaker=voice){
  const clips=pages.get(lineKey(text,voice))
  assert.ok(clips?.length,text)
  if(speaker)assert.ok(clips.some(c=>c.who===(partOf(speaker)||speaker)),speaker+' · '+text)
 }
 function check(page){
  const s=page.or||page.peace||page
  const voice={'kestrel-mill.nora':'Nora Kestrel','escaped-drummer-camp.phineas':'Phineas Vane'}[s.who]
  if(s.text)reading(s.text,voice,s.who==='crown.market'?'Odo Penn':voice)
  if(s.won)reading(s.won.text)
  for(const [key,pre] of Object.entries(s.memory||{}))if(key!=='id')reading(pre+'\n\n'+s.text)
  for(const o of s.options||[]){
   if(o.after)reading(o.after)
   o.then?.forEach(check)
  }
 }
 for(const id of jobs){
  const job=at(id)
  job.steps.forEach(check)
  if(!job.steps.some(s=>s.options?.every(o=>o.after)))reading(job.after)
 }
 for(const id of openingQuestions){
  const job=at(id)
  assert.ok(job.ask&&job.offer&&job.steps[0].do==='ask',id)
  reading(job.offer,{'mill.file':'Nora Kestrel','vane.chart':'Phineas Vane'}[id])
 }
 reading(at('pine.lock').steps[3].text,'','Hart Oxley')
 reading(at('reed.post').steps[1].options[0].after,'','Annis Holt')
 reading(at('vane.chart').steps[3].text,'','Old teller')
})

test('Kitto can use a shared take but never a passing greeting for his bet',async()=>{
 const line=allJobs.find(o=>o.id==='ash.nail').steps[0].text
 const root={isConnected:true,querySelectorAll:()=>[{dataset:{line}}]}
 const lines={},played=[]
 let spares=0
 const sound=Object.assign(Object.create(Sound.prototype),{
  master:{},main:{on:[]},failedVoice:new Set(),heard:new Map(),
  ensureVoiceLines:async()=>({lines}),spareClip:async()=>{spares++},
  offer:(where,item)=>played.push(item)
 })
 const read=scripted=>sound.read({...root},'.talk',null,null,'',{by:'Old Kitto, Nail seller',scripted})
 await read(true)
 assert.equal(spares,0)
 assert.equal(played.length,0)
 await read(false)
 assert.equal(spares,1)
 lines[lineKey(line)]=[['kitto',2,'Old Kitto']]
 await read(true)
 assert.equal(played[0].clips[0].file,'kitto')
})

test('Annis and Kit introduce the next leg and Osric answers the extra question before the sale',()=>{
 const lines=new Map(script().map(l=>[l.key,l.clips]))
 const job=id=>allJobs.find(j=>j.id===id)
 function says(text,by){
  assert.ok(lines.get(lineKey(text))?.some(c=>c.who===(partOf(by)||by)),by+' · '+text)
 }
 says(job('shanty.cut').offer,'Annis Holt')
 says(job('still.witness').offer,'Kit Gannet')
 const auction=job('still.boat')
 for(const opt of auction.steps[0].options)for(const reply of opt.then||[])says(reply.text,'Osric Grey')
 says(auction.after,'Osric Grey')
})
