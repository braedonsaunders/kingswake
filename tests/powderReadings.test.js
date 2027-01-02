import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {hands,powderJobs} from '../shared/powderWork.js'
import {namedPart} from '../shared/voiceParts.js'
import {stepTask} from '../shared/jobs.js'
import {lineKey} from '../src/soundbank.js'
import {cast,script,unspoken} from '../tools/audio/script.mjs'

test('the quay hands keep their parts through greetings, work and both endings',()=>{
 const pages=new Map(script().filter(p=>p.id.startsWith('passage.powder.')||p.id.startsWith('passage.elm.proof.')).map(p=>[p.key,p]))
 const recorded=JSON.parse(readFileSync(new URL('../public/sound/voice/index.json',import.meta.url))).lines
 function check(text,person,voice=''){
  const key=lineKey(text,voice),page=pages.get(key)
  assert.ok(page,text)
  assert.equal(unspoken.test(page.id),!recorded[key],page.id)
  const name=person?.name||'narrator'
  const part=person&&namedPart(name+', '+person.title)||name
  assert.deepEqual(page.clips.map(c=>[c.speaker||c.who,c.who]),[[name,part]],text)
  assert.ok(cast[part],part)
  if(person&&person.people!=='human')assert.ok(part.startsWith(person.people+'-'),part)
  pages.delete(key)
 }
 for(const o of Object.values(hands))for(const text of Object.values(o.lines).flat())check(text,o,o.name)
 const speaker=ref=>ref&&hands[ref.split('.')[1]]
 for(const job of powderJobs){
  if(job.rumour)check(job.rumour)
  check(job.offer,speaker(job.giver))
  const queue=[...job.steps]
  for(const step of queue){
   if(step.text)check(step.text,speaker(step.who||step.to))
   else if(step.do==='carry')check(stepTask({job,step}))
   for(const choice of step.options||[]){
    if(choice.after)check(choice.after)
    if(choice.then)queue.push(...choice.then)
   }
  }
  check(job.after)
 }
 assert.equal(pages.size,0)
})
