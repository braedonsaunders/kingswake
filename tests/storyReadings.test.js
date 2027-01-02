import test from 'node:test'
import assert from 'node:assert/strict'
import {openingQuestions} from '../shared/jobs.js'
import {allJobs} from '../shared/settle/index.js'
import {script} from '../tools/audio/script.mjs'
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
