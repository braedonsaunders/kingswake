import test from 'node:test'
import assert from 'node:assert/strict'
import {Sound} from '../src/audio.js'
import {fade,lineKey} from '../src/soundbank.js'
import {crewCalls,crewCast,crewKey} from '../shared/crewCalls.js'
import {crewShouts} from '../tools/audio/crew.mjs'
import {cast} from '../tools/audio/script.mjs'

const clips=crewShouts()
function aboard(){
 const s=new Sound({}),log=[],loads=[]
 const ship={x:23,z:10,yaw:0,hull:'swift',active:true,id:1,sail:0,anchor:true,crew:8,hp:150}
 const g=s.game={w:{time:365,fleet:{events:[]}},p:{id:1,ship,gold:10},players:[],day:1}
 s.master={};s.ctx={currentTime:0}
 s.perform=item=>log.push(item)
 s.ensureBarkSpeaker=async who=>{
  loads.push(who)
  return Object.fromEntries(clips.filter(q=>q.who===who).map(q=>[q.event,[[q.file,1,q.text]]]))
 }
 const v=s.crewVoices
 v.watch(g)
 v.deck(ship,[0,1,2,3].map(x=>({x,y:1,z:0})),{})
 return {s,g,ship,v,log,loads}
}
const settled=()=>new Promise(r=>setImmediate(r))

test('each answer has a different hand, a unique take and a delivery note',()=>{
 assert.equal(new Set(crewCast).size,8)
 assert.ok(crewCast.every(who=>cast[who]))
 assert.equal(clips.length,258)
 assert.equal(new Set(clips.map(c=>c.file)).size,clips.length)
 assert.equal(new Set(clips.map(c=>c.text)).size,clips.length)
 assert.ok(clips.every(c=>!c.text.includes('[')&&c.direct.startsWith('[')))
 assert.ok(clips.reduce((n,c)=>n+c.direct.length,0)*.45<20000)
 for(const pairs of Object.values(crewCalls))for(const [slots] of pairs)assert.notEqual(slots[0],slots[1])
})
test('a pair loads just its speakers, carries over wind and cannot overlap a story',async()=>{
 const {s,v,g,log,loads}=aboard()
 g.weather={storm:1};v.watch(g)
 assert.deepEqual(loads,[])
 s.bark('bosun','fire',{rank:3})
 await settled()
 const [item]=log
 assert.equal(item.clips.length,2)
 assert.deepEqual(loads,item.clips.map(c=>c.who))
 assert.ok(item.v>1&&item.subtitle)
 assert.equal(s.offer(s.street,{rank:2}),false)
 s.offer(s.main,{rank:3})
 assert.ok(item.over)
 assert.equal(s.street.on.length,0)
 await v.play('chat')
 assert.equal(log.length,2)
})
test('two listeners hear the same hands and the same joke, once per twenty minutes',async()=>{
 const a=aboard(),b=aboard()
 for(const h of [a,b]){
  h.v.remark('Lost my spoon again.')
  await settled()
  const [item]=h.log
  assert.deepEqual(item.clips.map(c=>c.at.x),[23,24])
  h.s.stop(item)
  await h.v.play('spoon',{take:0})
  assert.equal(h.log.length,1)
  h.v.heard.set(crewKey('spoon',0),performance.now()-1200001)
  await h.v.play('spoon',{take:0})
  assert.equal(h.log.length,2)
 }
 assert.deepEqual(a.log.map(q=>q.clips),b.log.map(q=>q.clips))
})
test('combat cancels both an answer and small talk still waiting on its index',async()=>{
 const {v,log,g,ship}=aboard()
 await v.play('chat')
 const late=v.play('chat')
 ship.order='gun';v.watch(g)
 await late
 assert.equal(log.length,1)
 assert.ok(log[0].over)
})
test('watch reactions follow the ship and captain, including the first fall into the lake',async()=>{
 for(const [event,change] of Object.entries({
  overboard:({p})=>p.travel={swim:true,x:21,z:9},
  rich:({p})=>p.gold+=40,
  pier:({w})=>w.fleet.events.push({id:1,n:4,kind:'impact',material:'pier',hard:6}),
  behind:g=>g.players.push({id:2,travel:{x:45,z:9,swim:true},ship:g.p.ship}),
  mast:({p})=>p.ship.mastAt=364,
  below:({p})=>p.ship.flood=1,
  lost:({p})=>p.ship.hp=0
 })){
  const {v,g,ship,log}=aboard()
  if(event==='behind')ship.anchor=false
  change(g);v.watch(g);await settled()
  assert.ok(log[0]?.clips[0].file.includes('aboard-'+event+'-'),event)
 }
})
test('The watch remembers what the captain had when they went ashore',async()=>{
 const {v,g,ship,log}=aboard()
 g.p.travel={x:65,z:150};v.watch(g)
 g.p.gold+=80;v.watch(g)
 g.p.travel=null;v.watch(g)
 v.deck(ship,[0,1,2,3].map(x=>({x,y:1,z:0})),{})
 v.watch(g);await settled()
 assert.ok(log[0].clips[0].file.includes('aboard-rich-'))
})
test('The speaking hand moves their own mouth and a distant hand keeps small talk to themselves',async()=>{
 const {s,v,g,ship,log}=aboard()
 const heard=[]
 v.deck(ship,[0,1,2,3].map(x=>({x,y:1,z:0})),{},[0,1,2,3].map(i=>({speak:v=>heard.push([i,v])})))
 s.ear={x:64,z:10}
 await v.play('chat')
 assert.equal(log.length,0)
 s.ear={x:23,z:10}
 await v.play('spoon',{take:0})
 const item=log[0]
 for(const clip of item.clips){
  Object.assign(item,{clip,at:clip.at,wake(){},meter:{getFloatTimeDomainData(d){d.fill(.3)}}})
  assert.deepEqual(s.mouths(),[])
 }
 assert.deepEqual(heard,[[0,1],[1,1]])
 v.watch(g)
})

test('the old single lookout calls take the same floor and obey the same rest',async()=>{
 const {s,v,log}=aboard()
 s.voiceList={barks:{topman:{fog:[['fog',1,'Fog ahead.']]}}}
 const call=()=>s.bark('topman','fog',{rank:2,take:0,rest:0})
 assert.equal(call(),true)
 assert.equal(log[0].clips[0].at,v.spots[3])
 await v.play('chat')
 assert.equal(log.length,1)
 s.stop(log[0])
 s.rests={}
 assert.equal(call(),false)
 v.heard.set('fog',performance.now()-1200001)
 assert.equal(call(),true)
})

test('a reduction on the engine bell is never an order to start',async()=>{
 const {s,v,g,ship,log}=aboard()
 s.ensureVoiceLines=async(text,voice)=>({lines:{[lineKey(text,voice)]:[['pending',1,text]]}})
 Object.assign(ship,{hull:'tug',anchor:false})
 for(const n of [1,2,3,2,1,0]){
  ship.sail=n
  v.watch(g)
  await settled()
  if(v.item)s.stop(v.item)
 }
 assert.deepEqual(log.map(q=>q.clips.map(c=>c.who)),[['dwarf-m1','dwarf-m2'],['dwarf-m1','dwarf-m2']])
 assert.deepEqual(log.map(q=>q.clips[0].text),['Give her steam!','Stop the engines!'])
})

test('a cut voice keeps finite coordinates until its panner has faded',async()=>{
 const {v,g,s,log,ship}=aboard()
 await v.play('sail1')
 const item=log[0],at=item.clips[0].at
 assert.ok(v.spots.includes(at))
 const before=[at.x,at.y,at.z]
 g.p.travel={x:-30800,y:2,z:3800}
 v.watch(g)
 assert.ok(item.over)
 assert.ok(v.spots.every(p=>p.away))
 g.p.travel=null
 v.watch(g)
 v.deck(ship,[4,5,6,7].map(x=>({x,y:2,z:1})),{})
 assert.deepEqual([at.x,at.y,at.z],before)
 const param={set value(n){assert.ok(Number.isFinite(n))}}
 s.follow({at,r:item.r,pan:{positionX:param,positionY:param,positionZ:param},tone:{frequency:param},level:{gain:param},v:1},true)
})

test('both halves of a conversation carry across the deck, night whispers stay close',async()=>{
 const {s,v,ship,log}=aboard()
 s.ear={x:ship.x,z:ship.z}
 const deck=x=>v.deck(ship,[0,1,2,3].map(k=>({x:k===0?3.74:x,y:1,z:0})),{})
 deck(13.62)
 await v.play('dry')
 const [item]=log
 const gain=d=>fade(d,item.r).gain
 assert.ok(gain(13.62)>.3*gain(3.74))
 s.stop(item)
 await v.play('murmur')
 assert.equal(log.length,1)
 deck(6)
 await v.play('murmur')
 assert.equal(log.length,2)
 assert.ok(log[1].v<item.v&&log[1].r<item.r)
})

test('all three moods and personal requests open with each hand’s own recorded deck voice',async()=>{
 const {readFileSync,existsSync}=await import('node:fs')
 const {reply,introduction}=await import('../shared/peopleTalk.js')
 const {isFrenchFile,looksFrench}=await import('../shared/voiceBase.js')
 const {watchKinds,shipLife}=await import('../shared/shipLife.js')
 const {vessel}=await import('../shared/navy.js')
 const bank=new URL('../public/sound/voice/',import.meta.url)
 const {ext,lines}=JSON.parse(readFileSync(new URL('index.json',bank)))
 for(const hull of ['swift','frigate','dreadnought']){
  const ship=vessel(1,{id:'west',x:0,z:0},hull)
  for(const [index,voice] of crewCast.entries()){
   const p={deck:ship.id,kind:watchKinds[index],index,seed:index,voice,role:'crew',doing:shipLife(ship,660,index)?.job}
   for(const morale of [25,75,95]){
    ship.morale=morale
    for(const hired of [false,true]){
     ship.signed=[];if(hired)ship.signed[index]='Pat'
     ship.handStories=hired?{bell:{name:'Pat',step:'ask'}}:{}
     const intro=introduction(p)
     const {text,tail}=reply(p,{...intro,ship,time:660,times:0,luck:.5},new Set())
     assert.equal(intro.voice,voice)
     if(hired)assert.match(tail,/Hammer Point/)
     const take=lines[lineKey(text,voice)]?.[0]
     assert.ok(take&&take[2]===voice&&!looksFrench(text)&&!isFrenchFile(take[0]),voice+' · '+text)
     assert.ok(existsSync(new URL(take[0]+'.'+ext,bank)))
    }
   }
  }
 }
})

test('the first stroke in an open boat never calls for a hoist',()=>{
 const {ship,v,g}=aboard(),calls=[]
 v.play=k=>calls.push(k)
 for(const hull of ['skiff','swift']){
  Object.assign(ship,{anchor:false,hull,sail:0})
  v.watch(g)
  ship.sail=1
  v.watch(g)
  assert.equal(calls.includes('make'),hull==='swift')
 }
})
