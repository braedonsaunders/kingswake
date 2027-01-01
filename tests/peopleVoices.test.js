import test from 'node:test'
import assert from 'node:assert/strict'
import {peoples} from '../shared/peoples.js'
import {casts} from '../shared/population.js'
import {ambientVoice,defaultVoice,sameAccent} from '../shared/voiceBase.js'
import {voiceOf,readings,greet,streetStories} from '../shared/strangers.js'
import {partOf,voiceParts} from '../shared/voiceParts.js'
import {crewCalls,muster} from '../shared/crewCalls.js'
import {places} from '../shared/settle/index.js'
import {readFileSync} from 'node:fs'
import {introduction} from '../shared/peopleTalk.js'
import {officerVoice} from '../shared/officerTalk.js'
import {tales} from '../shared/officers.js'
import {makePeople} from '../src/peopleRegistry.js'
import {Sound} from '../src/audio.js'
import {lineKey} from '../src/soundbank.js'
import {cast,script,unspoken} from '../tools/audio/script.mjs'
import {inventory} from '../tools/audio/recast.mjs'

const kinds=Object.keys(peoples).filter(k=>k!=='human')
test('a street, a watch and a page have distinct parts and keep their speakers',()=>{
 const names=Object.values(voiceParts).flat()
 assert.equal(new Set(names).size,names.length)
 for(const k of kinds){
  for(const {parts} of streetStories[k])assert.equal(new Set(parts).size,parts.length,k)
  for(const pairs of Object.values(crewCalls))for(const [seats] of pairs){
   const voices=[...seats].map(i=>muster(k)[i])
   assert.ok(voices.every(v=>cast[v]),k+' '+seats)
   assert.equal(new Set(voices).size,voices.length)
  }
 }
 const approved=JSON.parse(readFileSync(new URL('../tools/audio/quebec.json',import.meta.url)))
 const lines=script(),keys=new Set(lines.map(l=>l.key)),voices=new Map()
 const elders=new Set(places.flatMap(p=>(p.people||[]).filter(o=>o.age>=58).map(o=>o.name)))
 for(const {id,clips} of lines){
  if(!unspoken.test(id)&&!/^(recast|passage|people|hello|tide)\./.test(id))continue
  const scene=new Map()
  for(const c of clips){
   if(c.replaced){
    assert.ok(keys.has(c.replacedBy),id)
    assert.ok(clips.every(o=>o.replaced),'Only part of a page replaced at '+id)
    continue
   }
   if(c.direct.includes('Québécois'))assert.ok(approved[cast[c.who][0]],id)
   // A captain or officer borrows a reader, not their identity in town.
   const cue=id.replace(/^recast\.[^.]+\./,'')
   if(/^(battle|fleet|answer|kid|ask\.(?:fen|\w+-\d+)\.)\b/.test(cue))continue
   const name=c.speaker||c.who
   if(unspoken.test(id)&&elders.has(name)&&!c.who.endsWith('-old'))assert.match(c.direct,/elder/,name)
   if(!partOf(name)&&!cast[name]?.[2].startsWith('as '))continue
   const slot=partOf(name)
   const part=name==='Bess Fry'?officerVoice({name,people:'human'}):name==='Mother Linnet'?'qc-julie':
    c.direct.includes('Québécois')&&!slot?.startsWith('qc-')?name:slot||name
   assert.equal(c.who,part,id)
   if(voices.has(name))assert.equal(voices.get(name),part,name)
   if(scene.has(part))assert.equal(scene.get(part),name,id)
   scene.set(part,name);voices.set(name,part)
  }
 }
 for(const p of places)for(const o of p.people||[]){
  if(!voices.has(o.name))continue
  const part=voices.get(o.name)
  if(o.kid||o.age<16)assert.match(part+' '+cast[part][2],/young/,o.name)
  if(o.age>=58&&['still-pool','second-bell','long-slip','drifting-house'].includes(p.id)&&partOf(o.name))
   assert.match(part,/-old$/,o.name)
 }
 // Once recorded they leave the pending list, so a missing entry is fine.
 for(const [name,part] of [['Nell Hake',partOf('Nell Hake')],['Céline Roy','Céline Roy'],['Télesphore Giroux','Télesphore Giroux'],
  ['Bess Fry',officerVoice({name:'Bess Fry',people:'human'})],['Mother Linnet','qc-julie']])assert.equal(voices.get(name)??part,part)
 assert.deepEqual(lines.find(l=>l.id==='errand.deux-votes.5').clips.map(c=>c.who),['narrator','qc-felix','qc-kasandra','qc-felix'])
 assert.deepEqual(lines.find(l=>l.id.endsWith('ulla.tide-wash-3')).clips.map(c=>c.who),['dwarf-old','narrator','dwarf-old'])
})
test('each people has eight stable adult parts, an elder and a child',()=>{
 const directions=new Set()
 for(const people of kinds){
  for(const sex of ['m','f']){
   const seen=new Set()
   for(let id=0;id<40;id++){
    const p={people,id,sex,age:16,seed:43,role:'guard'}
    const slot=ambientVoice(p)
    assert.equal(slot,voiceOf({...p,age:57,role:'porter',seed:2,town:'west'}))
    assert.equal(slot,defaultVoice(p))
    assert.equal(slot,introduction(p).slot)
    assert.equal(cast[slot][1],sex)
    seen.add(slot)
   }
   assert.deepEqual([...seen].sort(),[1,2,3,4].map(i=>people+'-'+sex+i))
   assert.equal(ambientVoice({people,sex,age:58}),people+'-old')
   assert.equal(ambientVoice({people,sex,age:15}),people+'-young')
  }
  for(const kind of ['lad','cub','lass'])assert.equal(introduction({people,kind}).slot,people+'-young')
  for(const kind of ['crone','elder'])assert.equal(introduction({people,kind}).slot,people+'-old')
  for(const [id,[,,note]] of Object.entries(cast))if(id.startsWith(people+'-')&&/-(?:[mf][1-4]|old|young)$/.test(id)){
   assert.ok(note.length>30)
   directions.add(note)
  }
 }
 assert.equal(directions.size,60)
 assert.equal(introduction({people:'human',kind:'docker',seed:1}).voice,'folk-2')
 assert.equal(introduction({people:'orc',voice:'Nell Hake'}).voice,'Nell Hake')
 const officer={name:tales.orc[1][0],people:'orc',origin:'Hired'}
 assert.equal(introduction({people:'orc',officer}).voice,officerVoice(officer))
})

const here={x:0,y:0,z:0,yaw:0}
test('town and village actors carry the same identity into the prompt as into casting',()=>{
 const actor={key:'town.crown.31',as:'docker',profile:{people:'orc'},voice:2}
 const g={p:{id:1},w:{time:615},clock:10,mode:'play',walker:here,towns:{near:()=>[{who:actor,x:0,y:0,z:-2}]}}
 const api=makePeople(g)
 assert.equal(introduction(api.near(here)).slot,ambientVoice({people:'orc',id:actor.key,kind:'docker'}))
 actor.q={kind:'walk',as:'lass',look:{people:'elf'}}
 assert.equal(introduction(api.near(here)).slot,'elf-young')
 const village=casts.find(c=>c.village&&c.people.some(p=>p.person?.generated&&p.people==='krell'))
 const person=village.people.find(p=>p.person?.generated&&p.people==='krell')
 const {key}=person
 g.towns=null
 g.population={live:new Map([[key,{key,person,cast:village,x:0,y:0,z:-1,hand:{shown:true,populationKey:key}}]])}
 const p=api.near(here)
 assert.equal(p.id,key)
 assert.equal(introduction(p).slot,ambientVoice({...person.person,id:key,people:person.people}))
})

test('a directed pending greeting reaches the registry and caption without borrowing another actor',async t=>{
 const actor={key:'town.thorn.17',as:'docker',profile:{people:'orc'},voice:1}
 const said=[],g={p:{id:1},w:{time:615,province:{}},clock:10,mode:'play',walker:here,
  towns:{near:()=>[{who:actor,x:0,y:0,z:-2}]},sound:{words(text,o){said.push([text,o.voice]);return true}}}
 const api=makePeople(g,{send(){}})
 const {slot}=introduction(api.near(here))
 const original=readings[slot]
 t.after(()=>{if(original)readings[slot]=original;else delete readings[slot]})
 const first={text:'Test greeting.',direct:'[quietly] '},again='Test return.'
 readings[slot]={common:[first],again:[again]}
 const line=script().find(q=>q.key===lineKey(first.text,slot))
 assert.equal(line.clips[0].direct,first.direct)
 assert.equal(line.clips[0].who,slot)
 // Pending until its take is in the index, cast or not.
 assert.ok(unspoken.test(line.id))
 api.offer(here).go()
 g.clock+=5
 api.offer(here).go()
 assert.deepEqual(said,[[first.text,slot],[again,slot]])
 assert.equal(greet({voice:slot,times:1},0,new Set([first.text,again])).text,first.text)
 assert.equal(sameAccent(slot,'folk-1',false),false)
 const sound=Object.create(Sound.prototype)
 sound.master=true
 sound.ensureVoiceLines=async()=>({lines:{[lineKey(first.text)]:[['other',1,'folk-1']]}})
 assert.equal(await sound.say(first.text,{voice:slot}),false)
 const captions=[]
 g.sound={say:()=>Promise.resolve(false),written:text=>captions.push(text)}
 g.clock+=5
 api.offer(here).go()
 await Promise.resolve()
 assert.deepEqual(captions,[first.text])
})

test('the recast list separates the person in the scene from borrowed actors',()=>{
 const {rows,shared}=inventory()
 const nell=rows.find(r=>r.name==='Nell Hake')
 assert.equal(nell.people,'orc')
 assert.ok(nell.recorded>0)
 assert.ok(![...nell.files.keys()].some(k=>k.startsWith('fleet/')||k.startsWith('near/settle/')))
 for(const people of kinds){
  assert.equal(rows.filter(r=>r.group==='Officers'&&r.people===people).length,tales[people].length)
 }
 const generated=new Map(shared.map(([people,name,role,id,reader,slot])=>[id,slot]))
 for(const c of casts)if(c.village)for(const p of c.people){
  if(!p.person||p.people==='human')continue
  if(p.person.generated)assert.ok(generated.get(p.key)?.startsWith(p.people+'-'),p.key)
  else assert.ok(rows.some(r=>r.name===p.name&&r.people===p.people&&r.where===c.id),p.key)
 }
})
