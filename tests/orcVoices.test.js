import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {streetPlan} from '../shared/streetLife.js'
import {household} from '../src/wardrobe.js'
import {streetKey} from '../shared/citizens.js'
import {orcStreets} from '../shared/orcStreets.js'
import {crewCalls,orcWatch,crewKey} from '../shared/crewCalls.js'
import {orcDeck,orcGifts,orcCalls,orcLife,orcWork,orcWords,orcChildren} from '../shared/orcSpeech.js'
import {readings,greet} from '../shared/strangers.js'
import {introduction,reply} from '../shared/peopleTalk.js'
import {streetVoices,topics} from '../src/shoreTalk.js'
import {Sound} from '../src/audio.js'
import {lineKey,partKey} from '../src/soundbank.js'
import {watchCalls} from '../shared/justice.js'
import {lawPart} from '../shared/orcLaw.js'
import {counterReply} from '../shared/orcCounter.js'
import {inventory} from '../tools/audio/recast.mjs'
import {cast,unspoken} from '../tools/audio/script.mjs'
import {isFrenchName} from '../shared/quebec.js'

const {rows,shared,handlers,lines}=inventory()
const script=new Map(lines.map(q=>[q.key,q]))
test('individual principals and shared residents never double a part in a place',()=>{
 const seen=new Map()
 function check(location,part,name){
  const key=location+'/'+part
  assert.ok(part,name)
  assert.ok(!seen.has(key),key+' '+name+' and '+seen.get(key))
  seen.set(key,name)
 }
 for(const r of rows)check(r.where,r.slot,r.name)
 for(const [,name,,key,,slot] of shared)check(key.split('.')[0],slot,name)
 for(const [id,name,k,part] of handlers)if(k!=='human')check(id.startsWith('livery.')?id.slice(7):id.split('.')[0],part,name)
 assert.equal(handlers.length,35)
 assert.ok(rows.some(r=>r.asked>0))
 for(const [slot,people] of Map.groupBy(rows,r=>r.slot))if(slot.includes('-lead'))assert.equal(new Set(people.map(p=>p.name)).size,1)
})
test('every subtitle has a pending take with the right part and a live text key',()=>{
 let characters=0
 const authored=new Set()
 for(const [part,book] of Object.entries(readings))if(part.startsWith('orc-')){
  for(const [heap,lines] of Object.entries(book))for(const {text} of lines){
   assert.ok(text.trim()===text&&text.length,part+'/'+heap)
   const l=script.get(lineKey(text,part))
   assert.ok(l&&l.clips[0].who===part&&l.clips[0].text===text,part+' '+text)
   if(!cast[part][0])assert.ok(unspoken.test(l.id))
   authored.add(text)
   characters+=[...text].length
  }
 }
 for(const group of [orcWords,orcGifts,orcLife,orcWork,orcDeck,orcCalls,orcChildren])for(const all of Object.values(group))
  for(const text of all.split('|'))assert.ok(authored.has(text),text)
 assert.ok([...authored].join('').length>=110000)
 assert.ok(characters>=110000&&characters<=130000,characters)
})
test('keeper replies retain each old cue and the new wording plays under their own name',()=>{
 const sound=new Sound({})
 for(const r of rows.filter(r=>r.group==='Counters'&&r.people==='orc')){
  for(let i=1;i<13;i++){
   const text=counterReply(r.name,i),key=partKey(text,r.slot),l=script.get(key)
   assert.equal(l?.clips[0].text,text,r.name+' '+i)
   assert.equal(l.clips[0].who,isFrenchName(r.name)?r.name:r.slot)
   assert.equal(sound.performance({lines:{[key]:l.clips}},text,r.name),l.clips)
  }
 }
})
test('the watch, every muster pair, and deck duties keep their own actors',()=>{
 for(const list of Object.values(watchCalls))for(const t of list){
  const {text,voice}=lawPart('thorn',t)
  assert.ok(script.has(lineKey(text,voice)),t)
  assert.ok(!lawPart('west',t))
 }
 for(const [event,pairs] of Object.entries(crewCalls))for(const [i,[slots]] of pairs.entries()){
  if(['steam','stop'].includes(event))continue
  assert.equal(new Set([...slots].map(n=>orcWatch[n])).size,2)
  for(const n of slots)assert.equal(readings[orcWatch[n]][crewKey(event,i)].length,1)
 }
 for(const [index,voice] of orcWatch.entries())for(const doing of Object.keys(orcDeck)){
  const p={people:'orc',deck:3,index,doing},c=introduction(p)
  assert.equal(c.voice,voice)
  const match=reply(p,{...c,ship:{},luck:.7},new Set())
  assert.equal(match.heap,readings[voice][doing]?doing:'aboard')
 }
})
test('the two speakers on a moving ship get their own captions before recording',async()=>{
 const sound=new Sound({}),ship={hull:'scow',x:0,z:0,crew:9,active:true,id:3,hp:350},g={p:{id:1,ship},w:{time:114},day:1}
 const v=sound.crewVoices,log=[]
 sound.master={}
 sound.game=g
 sound.written=t=>log.push(t)
 sound.ensureVoiceLines=async()=>({lines:{}})
 v.watch(g)
 await v.play('board')
 assert.equal(log.length,1)
 v.response.when=0
 v.watch(g)
 assert.deepEqual(log,['Ready to cross!','Mind the gap!'])
 await v.play('board')
 assert.equal(log.length,2)
})
test('close calls preserve the greeting voice, rest time, and earshot',()=>{
 const sound=new Sound({}),said=[],at={x:3,y:0,z:4},person={q:{as:'docker',look:{people:'orc'}},key:'street.thorn.3'}
 sound.ear={x:0,z:0}
 sound.words=(t,o)=>said.push([t,o.voice])
 const opts={person,at,turn:7}
 sound.bark('folk','bump',opts)
 sound.bark('folk','bump',opts)
 assert.equal(said.length,1)
 assert.equal(said[0][1],introduction({people:'orc',kind:'docker',id:person.key}).voice)
 sound.bark('bandit','spot',{at:{x:55,z:0,people:'orc'},turn:7})
 assert.equal(said.length,1)
})
test('true details, urgent conditions and meetings displace a generic greeting',()=>{
 const p={role:'porter',people:'orc',kind:'docker',busy:true,place:'thorn'},c=introduction(p)
 for(const gift of Object.keys(orcGifts)){
  const {gifts}=topics({w:{time:10},p:{gifts:{[gift]:{at:10}}}},p)
  assert.equal(greet({...c,gifts},.99,new Set()).heap,gift)
 }
 const who={...c,...topics({w:{time:124*2400,yearStart:0},p:{standing:{orc:90},look:{people:'elf'}}},p,'recent')}
 const seen=new Set()
 for(let i=0;i<1000;i++)seen.add(greet(who,i/1000,new Set()).heap)
 for(const k of ['Kin','elf','firstSnow','thorn','recent','loaded'])assert.ok(seen.has(k),k)
 for(const [k,o] of Object.entries({wake:{waking:true},again:{times:1},tired:{times:2},wanted:{wanted:true},steel:{steel:true},storm:{sky:'storm'}}))
  assert.equal(greet({...who,...o},.5,new Set()).heap,k)
})
function harbourGroups(){
 const atlas=loadAtlas(),groups=[]
 for(const port of atlas.ports.filter(p=>['kiln','thorn','drift'].includes(p.id))){
  const d=district(atlas,port),plan=streetPlan(d)
  let r;do r=plan.next();while(!r.done)
  const seats=[]
  for(const [i,q] of r.value.list.entries()){
   if(!q.scene)continue
   const people=household(d,q.door||q,i)
   if(people!=='orc')continue
   const p={people,kind:q.as,id:streetKey(port.id,i),at:{x:q.x,y:0,z:q.z},scene:q.scene,doing:q.clip}
   seats.push({...p,voice:introduction(p).voice})
  }
  for(const p of seats)groups.push([p,...seats.filter(a=>a!==p&&Math.hypot(a.at.x-p.at.x,a.at.z-p.at.z)<=3.8)])
 }
 return groups
}
test('every pair and trio can be overheard in order at a real harbour, then interrupted',()=>{
 const groups=harbourGroups()
 assert.ok(orcStreets.length>=60)
 const absent=[]
 for(const [n,story] of orcStreets.entries()){
  assert.equal(new Set(story.parts).size,story.parts.length)
  const group=groups.find(a=>a[0].voice===story.parts[0]&&story.parts.every(k=>a.some(p=>p.voice===k)))
  if(!group){absent.push([n,...story.parts]);continue}
  const actors=story.parts.map(k=>group.find(a=>a.voice===k)),heard=[],stopped=[]
  const q={...group[0].at,yaw:0};q.z-=6
  const g={p:{},clock:100,w:{time:30*(n%4?n:n+orcStreets.length)},mode:'play',sound:{hushGroup:name=>stopped.push(name)}}
  const make=()=>streetVoices(g,(q,r,visit)=>actors.forEach(visit),(p,t,c)=>heard.push([c.voice,t]),()=>false,()=>{},()=>new Set())
  const street=make()
  for(const t of story.lines){street.update(q,null,0);g.clock+=9}
  assert.deepEqual(heard,story.lines.map((t,i)=>[story.parts[i%actors.length],t]))
  const other=make()
  other.update(q,null,0)
  g.fight=true;other.update(q,null,0)
  assert.deepEqual(stopped,['overhear'])
  g.fight=false
  const walk=make()
  walk.update(q,null,0)
  walk.update({...q,z:q.z-30},null,0)
  assert.deepEqual(stopped,['overhear','overhear'])
 }
 assert.deepEqual(absent,[])
})
