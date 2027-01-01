import {Sound} from '../src/audio.js'
import {muster,crewKey,crewCalls} from '../shared/crewCalls.js'
import {siteById} from '../shared/sites.js'
import {villagePoses} from '../shared/villager.js'
import {houseVoices} from '../shared/settle/houseVoices.js'
import '../shared/lawPlaces.js'
import {watches,watchCalls} from '../shared/justice.js'
import {lawPart} from '../shared/orcLaw.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {streetPlan} from '../shared/streetLife.js'
import {household} from '../src/wardrobe.js'
import {streetKey} from '../shared/citizens.js'
import {readings,streetStories} from '../shared/strangers.js'
import {introduction} from '../shared/peopleTalk.js'
import {streetVoices} from '../src/shoreTalk.js'
import {lineKey,partKey} from '../src/soundbank.js'
import {counterReply} from '../shared/orcCounter.js'
import {inventory} from '../tools/audio/recast.mjs'
import {unspoken} from '../tools/audio/script.mjs'
import {crewPeople} from '../shared/watchPeople.js'

const {rows,lines}=inventory(),byKey=new Map(lines.map(t=>[t.key,t]))
const atlas=loadAtlas(),groups=[]
for(const port of atlas.ports){
 const d=district(atlas,port),plan=streetPlan(d)
 let r;do r=plan.next();while(!r.done)
 const seats=[]
 for(const [i,q] of r.value.list.entries()){
  if(!q.scene)continue
  const people=household(d,q.door||q,i)
  const p={people,kind:q.as,id:streetKey(port.id,i),at:{x:q.x,y:0,z:q.z},scene:q.scene,doing:q.clip}
  seats.push({...p,voice:introduction(p).voice})
 }
 for(const p of seats)groups.push([p,...seats.filter(a=>a!==p&&Math.hypot(a.at.x-p.at.x,a.at.z-p.at.z)<=3.8)])
}
// Krell live in cliff settlements and in mixed ports. Sample real
// standing neighbours, excluding people walking to a new station.
for(const [id,cast] of Object.entries(houseVoices))if(cast[0].startsWith('krell')){
 const site=siteById.get(id)
 for(let time=600;time<=2000;time+=45){
  const poses=villagePoses(site,{time,province:{sites:{state:{}}}}),seats=[]
  for(const [key,a] of poses){
   if(!/^r\d+$/.test(key)||a.hidden||a.moving||a.indoors||a.seated||['sleep','nap','doze'].includes(a.pose))continue
   const p={people:'krell',id:id+'.'+key,at:{x:a.x,y:0,z:a.z},generated:true,doing:a.pose}
   seats.push({...p,voice:introduction(p).voice})
  }
  for(const p of seats)groups.push([p,...seats.filter(a=>a!==p&&Math.hypot(a.at.x-p.at.x,a.at.z-p.at.z)<=3.8)])
 }
}
test('village watches use local calls for the server event',()=>{
 for(const [id,w] of Object.entries(watches))if(w.people&&w.people!=='human'){
  for(const text of [w.warning,w.alarm,...Object.values(watchCalls).flat()]){
   const line=lawPart(id,text)
   assert.ok(line?.voice.startsWith(w.people+'-'),id+' '+text)
   assert.ok(byKey.has(lineKey(line.text,line.voice)))
  }
 }
})
for(const [people,stories] of Object.entries(streetStories))if(people!=='orc'){
 test(people+' scenes play at real distances, in order, and stop in combat',()=>{
  assert.ok(stories.length>=60)
  const absent=new Set()
  for(const [n,story] of stories.entries()){
   assert.equal(new Set(story.parts).size,story.parts.length)
   const group=groups.find(a=>a[0].voice===story.parts[0]&&story.parts.every(k=>a.some(p=>p.voice===k)))
   if(!group){absent.add(story.parts.join(' '));continue}
   const actors=story.parts.map(k=>group.find(a=>a.voice===k)),heard=[],stopped=[]
   const q={...group[0].at,yaw:0};q.z-=6
   const g={p:{},clock:100,w:{time:30*(n%4?n:n+stories.length-1)},mode:'play',sound:{hushGroup:name=>stopped.push(name)}}
   if(!n)g.w.time=30*(stories.length*3-2)
   const make=()=>streetVoices(g,(q,r,visit)=>actors.forEach(visit),(p,t,c)=>heard.push([c.voice,t]),()=>false,()=>{},()=>new Set())
   const street=make()
   for(const t of story.lines){street.update(q,null,0);g.clock+=14}
   assert.deepEqual(heard,story.lines.map((t,i)=>[story.parts[i%actors.length],t]))
   const other=make()
   other.update(q,null,0)
   g.fight=true;other.update(q,null,0)
   assert.deepEqual(stopped,['overhear'])
  }
  assert.deepEqual([...absent],[])
 })
 test(people+' watches use the right signal, caption both hands and keep the cooldown',async()=>{
  const roster=muster(people),steam=people==='dwarf'
  for(const [event,[[slots]]] of Object.entries(crewCalls)){
   if(steam?/^(sail[0-3]|make|burst|blown|oars)$/.test(event):/^(steam|stop)$/.test(event))continue
   for(const k of slots)assert.ok(readings[roster[k]][crewKey(event,0)]?.length,event)
  }
  const sound=new Sound({}),v=sound.crewVoices,log=[]
  const ship={hull:steam?'tug':people==='elf'?'heron':'brig',officers:{captain:{people}},x:0,z:0,active:true,id:3,crew:9,hp:300}
  const g=sound.game={p:{ship,id:1},w:{time:114},day:1}
  sound.written=t=>log.push(t)
  v.watch(g)
  await v.play('fog',{take:1})
  assert.equal(v.response,undefined)
  assert.deepEqual(log,[readings[roster[3]][crewKey('fog',1)][0].text])
  await v.play('board')
  v.response.when=0
  v.watch(g)
  await v.play('board')
  assert.deepEqual(log.slice(1),[0,1].map(i=>readings[roster[i]][crewKey('board',0)][0].text))
 })
 test(people+' cues and recast transactions resolve to the correct part',()=>{
  let count=0
  for(const [voice,book] of Object.entries(readings))if(voice.startsWith(people+'-')){
   for(const [key,entries] of Object.entries(book))for(const {text} of entries){
    const t=byKey.get(lineKey(text,voice))
    assert.equal(t?.clips[0].text,text,voice+' '+key)
    assert.equal(t.clips[0].who,voice)
    if(unspoken.test(t.id))assert.ok(t.id.startsWith('hello.'+voice+'.'))
    count+=[...text].length
   }
  }
  assert.ok(count>=110000&&count<=130000,count)
  for(const r of rows.filter(r=>r.group==='Counters'&&r.people===people))for(let n=1;n<=12;n++){
   const text=counterReply(r.name,n)
   assert.equal(byKey.get(partKey(text,r.slot))?.clips[0].text,text,r.name+' '+n)
  }
  assert.equal(crewPeople({hull:'brig',officers:{captain:{people}}}),people)
 })
}
