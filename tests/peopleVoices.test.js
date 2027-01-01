import test from 'node:test'
import assert from 'node:assert/strict'
import {peoples} from '../shared/peoples.js'
import {casts} from '../shared/population.js'
import {ambientVoice,defaultVoice,sameAccent} from '../shared/voiceBase.js'
import {voiceOf,readings,greet} from '../shared/strangers.js'
import {introduction} from '../shared/peopleTalk.js'
import {officerVoice} from '../shared/officerTalk.js'
import {tales} from '../shared/officers.js'
import {makePeople} from '../src/peopleRegistry.js'
import {Sound} from '../src/audio.js'
import {lineKey} from '../src/soundbank.js'
import {cast,script,unspoken} from '../tools/audio/script.mjs'
import {inventory} from '../tools/audio/recast.mjs'

const kinds=Object.keys(peoples).filter(k=>k!=='human')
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
 // This fixture invents the line. Assigning a voice to the part doesn't
 // give the new words a recording.
 assert.equal(unspoken.test(line.id),true)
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
