import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {buildStart,starts} from '../server/starts.js'
import {brokenDrum,crossing} from '../shared/tow.js'
import {World} from '../server/world.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {readJob,stepTarget,stepTask,placeById,placeWorld} from '../shared/jobs.js'
import {reserveAt} from '../shared/reserves.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {postDecks} from '../shared/seaDecks.js'
import {floatingPoint} from '../shared/floatingDeck.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {benchWork,placeWork,workAtChoice,workPose} from '../src/oarWork.js'
import {createJobs} from '../src/jobs.js'
import {makeHandiwork} from '../src/handiwork.js'

const crew=[{key:'one',name:'Pip'},{key:'two',name:'Sal'}]
const leads=['ash.nail','rook.flight','kiln.tally','fair.sail']
const mat=new MeshBasicMaterial()
const palette=Object.fromEntries(['plain','oak','glass','brass','canvas','hemp','stone','fire'].map(k=>[k,mat]))
const send=(world,p,id,choice)=>world.action(p,{type:'job',id,op:'step',cook:true,choice,rev:p.jobs.rev})
function start(month=7,card='chapter5'){
 const world=buildStart(starts.get(card),crew)
 const {w}=world
 w.yearStart=yearStartFor(w.time,month,9)
 checkIce(world)
 for(const port of world.atlas.ports)if(['ash','rook','kiln','tarn','white','pine','crown'].includes(port.id))attend(district(world.atlas,port),w.time,'',w.province.justice)
 const [a,b]=world.active.values()
 return {world,w,a,b}
}
function stand(world,p,id){
 const e=readJob(id,p.jobs,true),s=e.step,t=stepTarget(e,world.w.time,world.w,p.id)
 assert.ok(t&&!reserveAt(t.x,t.z),id)
 const {x,z}=t
 const q=p.travel={x,z,y:t.y??world.atlas.height(x,z),yaw:s.yaw??0,pitch:0,steps:0}
 if(s.wet&&!t.ice){
  Object.assign(q,{swim:true,y:-2.19,depth:1.6})
 }else if(s.post&&!t.ice){
  const deck=postDecks.get(s.post)
  assert.ok(deck.inside(x-deck.x,z-deck.z))
  Object.assign(q,floatingPoint(deck,x-deck.x,z-deck.z,world.w.time),{floatPost:s.post,bank:1})
 }else if(s.work){
  q.y=nearbyGround(world.atlas,{x,z,y:q.y+4},x,z,world.w.province)
  assert.ok(walkable(world.atlas,q,x,z,world.w.province),s.work+' underfoot')
  assert.ok(Math.abs(q.y-(t.y??s.floor))<.12,s.work+' '+q.y)
 }
 if((s.work||workAtChoice(e))&&p.jobs.track===id){
  const ui=createJobs({w:world.w,p,walker:q},{chart:()=>world.atlas})
  assert.ok(ui.offer()?.go,id+' '+e.index+' has no interaction prompt')
 }
 return e
}
function play(w,p,e,alternate){
 const g={p,w,walker:p.travel,clock:1,mode:'play',sites:{palette}},scene=new Group()
 const doc=globalThis.document
 let a
 try{delete globalThis.document;a=makeHandiwork(scene,g)}finally{if(doc)globalThis.document=doc}
 let done=0
 a.begin(e,()=>done++)
 const root=new Group()
 placeWork(root,workPose(e,w))
 const prop=benchWork.make(root,{},g,e)
 prop.update(0,0);root.updateMatrixWorld()
 root.traverse(o=>{
  if(!o.isMesh)return
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
  o.geometry.dispose()
 })
 for(let n=0;n<6&&a.spots().length;n++){
  const t=alternate&&a.spots().find(o=>o.name==='other')||a.spots()[0],q=p.travel
  q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=Math.atan2(t.y-q.y-(q.swim?1.01:1.67),Math.hypot(t.x-q.x,t.z-q.z))
  assert.ok(Math.abs(q.pitch)<1.45)
  a.offer().go()
  g.clock+=.25;a.update(.25);assert.ok(a.grip())
  g.clock+=.6;a.update(.6)
  assert.equal(a.state().n,n+1)
 }
 g.clock+=5;a.update(.1)
 assert.equal(done,1)
 assert.equal(scene.children.length,0)
}
for(const [id,first,port] of [['chapter3','thorn.oars','thorn'],['glass','lamp.glass','lamp'],['chapter5','ash.nail','ash']])
 test('Two hands and their ships start at '+first,()=>{
  const lake=buildStart(starts.get(id),crew)
  const [a,b]=lake.active.values()
  for(const p of [a,b]){
   assert.equal(p.jobs.track,first)
   assert.equal(p.district,port)
   assert.equal(p.ship.port,port)
   assert.equal(p.jobs.open[first].s,0)
   assert.ok(!p.shipless&&p.awakened)
  }
  assert.ok(a.kin.includes(b.id)&&b.kin.includes(a.id))
  assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.5)
 })
for(const month of [1,7])for(const answer of [0,1])test('Kitto through the Strongbox, month '+month+', answer '+answer,()=>{
 const {world,w,a}=start(month)
 for(const id of [...leads,'tarn.duck','box.lead']){
  assert.ok(a.jobs.open[id],id)
  let worked=0
  for(let j=0;a.jobs.open[id]&&j<9;j++){
   const e=stand(world,a,id),s=e.step
   if(s.work){
    worked++
    assert.equal(stepTask(e,a,w),month===1?s.winter:s.label)
    const rev=a.jobs.rev
    a.travel.x+=20;send(world,a,id);a.travel.x-=20
    assert.equal(a.jobs.rev,rev)
    play(w,a,e,answer)
   }
   send(world,a,id,s.do==='choose'?answer:undefined)
  }
  assert.ok(worked)
  assert.deepEqual(a.jobs.done[id]?.b,[answer],id)
  const gold=a.gold
  send(world,a,id)
  assert.equal(a.gold,gold)
 }
 assert.ok(a.jobs.open['white.stair'])
})
test('A partner takes the hammer but cannot decide the price',()=>{
 const {world,a,b}=start(),id=leads[0]
 for(const p of [a,b])stand(world,p,id)
 send(world,a,id)
 for(const p of [a,b])stand(world,p,id)
 send(world,a,id,1)
 assert.equal(b.jobs.open[id].s,1)
 send(world,b,id,1);send(world,b,id)
 assert.equal(a.jobs.done[id]?.e,'cold')
 assert.equal(b.jobs.done[id]?.e,'cold')
})
for(const [id,s] of [['white.stair',1],['pine.lock',0]])test('A book already at '+id+' stays there for 1200 ticks',()=>{
 const {world,a}=start()
 a.jobs.track=id;a.jobs.open={[id]:{s,n:0,b:[]}}
 if(id==='pine.lock')a.jobs.done['white.stair']=1
 world.remove(a)
 const next=new World(JSON.parse(JSON.stringify(world.save()))),p=next.add('one','Pip')
 for(let i=0;i<1200;i++)next.tick()
 assert.deepEqual(p.jobs.open,a.jobs.open)
 assert.equal(p.jobs.track,id);assert.equal(p.gold,a.gold);assert.equal(p.ship.uid,a.ship.uid)
})
for(const month of [1,7])test('Both ends of the same tow, month '+month,()=>{
 const {world,w,a,b}=start(month)
 const id='stair.tow'
 for(const p of [a,b]){
  p.jobs.open={'white.stair':{s:0,n:0,b:[]}}
  p.jobs.track='white.stair'
  for(const page of ['white.stair','stair.roll']){
   assert.ok(p.jobs.open[page],page)
   for(let i=0;p.jobs.open[page]&&i<6;i++){
    const e=stand(world,p,page)
    if(e.step.work)play(w,p,e)
    send(world,p,page)
   }
   assert.ok(p.jobs.done[page],page)
  }
  while(p.jobs.open[id].s<2){
   const e=stand(world,p,id)
   send(world,p,id)
   assert.equal(p.jobs.open[id].s,e.index+1)
  }
 }
 stand(world,a,id)
 const rec=b.jobs.open[id]
 rec.s=3;stand(world,b,id);rec.s=2
 for(const [i,p] of [a,b,a,b].entries()){
  const e=readJob(id,p.jobs,true)
  assert.equal(e.index,i+2)
  send(world,p===a?b:a,id)
  assert.equal(rec.s,i+2)
  play(w,p,e)
  send(world,p,id)
 }
 for(const p of [a,b]){
  assert.equal(p.jobs.done[id]?.castOff,w.time)
  assert.equal(p.jobs.track,'mill.file')
  assert.ok(p.jobs.open['pine.lock'])
 }
})
test('A turn holds while the other sailor is away. A survivor can finish alone.',()=>{
 const {world,w,a,b}=start(1),id='stair.tow'
 for(const p of [a,b]){
  p.jobs.open={[id]:{s:2,b:[],n:0}}
  p.jobs.done['fair.sail']={e:'ours'}
  p.jobs.track=id
 }
 stand(world,a,id)
 Object.assign(b.travel,a.travel,{x:a.travel.x+4})
 send(world,a,id)
 assert.equal(b.jobs.open[id].s,2)
 assert.equal(a.jobs.open[id].s,3)
 assert.match(readJob(id,a.jobs).step.text,/red hand/)
 world.remove(b)
 for(let i=0;i<100;i++)world.tick()
 for(let i=3;i<6;i++){
  assert.equal(stand(world,a,id).index,i)
  send(world,a,id)
 }
 assert.equal(a.jobs.done[id].castOff,w.time)
 assert.ok(a.jobs.open['pine.lock'])
 assert.equal(b.jobs.open[id].s,2)
})
test('Crow remembered after the patrol returns, even without joining the Order',()=>{
 assert.ok(brokenDrum({jobs:{drum:true}},{fleet:{hunts:{}}}))
 assert.ok(brokenDrum({jobs:{}},{fleet:{hunts:{queen:{lost:{0:true}}}}}))
 assert.ok(!brokenDrum({jobs:{}},{fleet:{hunts:{queen:{lost:{1:true}}}}}))
})
test('Neither a dry player nor a swimmer on the surface can read the drowned roll',()=>{
 const {world,a}=start(7),id='stair.roll'
 a.jobs.open={[id]:{s:1,b:[],n:0}}
 stand(world,a,id)
 for(const swim of [true,false]){
  Object.assign(a.travel,{swim,depth:0})
  send(world,a,id)
  assert.equal(a.jobs.open[id].s,1)
 }
})
test('The last skiff clears the hot end too. The cogs start beyond the posts.',async()=>{
 const {towCourse}=await import('../src/towScene.js')
 const {world}=start()
 for(const ice of [false,true])for(const open of [false,true]){
  const v=ice?80:66
  for(let t=0;t<=38;t+=.125){
   const hulls=[]
   for(let i=0;i<3;i++){
    const h=towCourse(i,t,v,open,ice)
    const {x,z,u,d}=h
    assert.ok(world.atlas.height(x,z)<(open&&!ice?-1:-.33),[i,t,ice,open,x,z])
    if(!open)assert.ok(Math.hypot(Math.max(0,-10-u),d-v-23)>2.5,[t,i,u,d])
    for(const o of hulls)assert.ok(Math.hypot(x-o.x,z-o.z)>5)
    hulls.push(h)
   }
  }
 }
})

for(const month of [1,7])test('The smiths and the two ducks, month '+month,()=>{
 const {world,w,a,b}=start(month,'chapter6')
 assert.ok(a.kin.includes(b.id))
 for(const p of [a,b]){
  assert.equal(p.jobs.track,'mill.file')
  const target=stepTarget(readJob('mill.file',p.jobs),w.time,w)
  assert.ok(Math.hypot(target.x-p.travel.x,target.z-p.travel.z)<3)
  assert.equal(p.ship.port,'pine')
 }
 for(const id of ['mill.file','reed.post']){
  for(let n=0;a.jobs.open[id]&&n<6;n++){
   const e=stand(world,a,id)
   stand(world,b,id)
   if(e.step.work){
    assert.equal(stepTask(e,a,w),month===1?e.step.winter:e.step.label)
    play(w,a,e)
   }
   if(e.step.do==='choose'){
    send(world,a,id,0)
    assert.equal(b.jobs.open[id].s,e.index)
    send(world,b,id,1)
   }else send(world,n%2?b:a,id)
  }
  assert.deepEqual(a.jobs.done[id]?.b,[0],id)
  assert.deepEqual(b.jobs.done[id]?.b,[1],id)
 }
 assert.equal(a.jobs.track,'pine.lock')
 assert.ok(w.province.jobs.changes['mill.file'].nightShift)
})

function follow(world,id,choice=0){
 const [a,b]=world.active.values()
 assert.ok(a.jobs.open[id],id)
 for(let n=0;a.jobs.open[id]&&n<10;n++){
  const e=stand(world,a,id)
  stand(world,b,id)
  if(e.step.work)play(world.w,a,e)
  if(e.step.do==='choose'){
   send(world,a,id,choice)
   send(world,b,id,choice)
  }else send(world,n%2?b:a,id)
 }
 for(const p of [a,b])assert.ok(p.jobs.done[id],id+' '+p.jobs.open[id]?.s)
}
for(const month of [1,7])test('Eleven rings, six knocks, three hems in month '+month,()=>{
 const {world}=start(month,'chapter6')
 for(const id of ['pine.lock','gale.quiet','crown.keys'])follow(world,id,+(month===7))
})
test('Whirra’s guests can finish listening without fighting the watch',()=>{
 const {world,a,b}=start(7,'chapter6')
 for(const p of [a,b]){
  p.jobs.open['gale.quiet']={s:1,n:0,b:[]}
  p.standing={}
  stand(world,p,'gale.quiet')
 }
 for(let i=0;i<400;i++)world.tick()
 const keeper=world.w.province.enemies.find(e=>e.group==='watch:gale-roost')
 assert.ok(keeper?.calm&&!keeper.target)
 assert.deepEqual(keeper.warned,{})
})

import {underWindow,lowHouse} from '../shared/watchPlaces.js'
import {traveller,wizard} from '../shared/rook.js'
for(const month of [1,7])test('A slipped stitch to the window, month '+month,()=>{
 const {world,w,a,b}=start(month,'chapter6')
 follow(world,'pine.lock')
 follow(world,'crown.keys')
 follow(world,'vane.chart')
 const q=stand(world,a,'rook.pay')
 stand(world,b,'rook.pay')
 play(w,a,q)
 send(world,a,'rook.pay')
 // Walk straight in with both halves. A pace to the side meets the wall.
 for(let i=34;i>=-2;i--){
  const t=underWindow(0,i/10)
  assert.ok(walkable(world.atlas,a.travel,t.x,t.z,w.province),i)
 }
 assert.equal(a.travel.y,lowHouse.y)
 const wall=underWindow(2.79,0)
 assert.ok(!walkable(world.atlas,a.travel,wall.x,wall.z,w.province))
 const [guest]=traveller({p:a,walker:a.travel},world.atlas,a.travel,10)
 assert.equal(guest.name,wizard)
 follow(world,'rook.pay',+(month===7))
 assert.equal(b.jobs.done['rook.pay'].e,month===7?'chair':'come')
})

import {bearingIce,iceHeight} from '../shared/ice.js'
import {narrows,watchPlace} from '../shared/watchPlaces.js'
for(const month of [1,7])test('Six come home, with Rook present or by letter, month '+month,()=>{
 const {world,w,a,b}=start(month,'chapter6'),answer=+(month===7)
 for(const id of ['mill.file','reed.post','pine.lock','gale.quiet','crown.keys','vane.chart','rook.pay','spire.glass']){
  for(const p of [a,b])assert.equal(p.jobs.track,id)
  follow(world,id,answer)
 }
 const id='night.door'
 for(const p of [a,b]){
  assert.equal(p.jobs.track,id)
  const step=readJob(id,p.jobs,true).step
  assert.ok(step.text.includes(answer?'sergeant':'polishing'))
  assert.equal(step.afloat,true)
  if(bearingIce(world.atlas,narrows.x,narrows.z)){
   assert.equal(month,1)
   p.travel={...narrows,y:iceHeight,yaw:1.57,pitch:0,steps:0}
   assert.ok(walkable(world.atlas,p.travel,p.travel.x,p.travel.z,w.province)&&!p.travel.swim)
  }else{
   assert.ok(world.atlas.water(narrows.x,narrows.z)&&world.atlas.height(narrows.x,narrows.z)<-2)
   p.travel=null;Object.assign(p.ship,{...narrows,active:true})
  }
 }
 for(const p of [a,b])if(p.jobs.open[id].s===0)send(world,p,id)
 for(const p of [a,b]){
  assert.equal(p.jobs.open[id].s,1)
  assert.ok(readJob(id,p.jobs,true).step.text.includes(answer?'square of paper':'ahead of you'))
  p.ship.active=false
 }
 follow(world,id,answer)
 for(const p of [a,b])assert.equal(p.jobs.track,'night.watch')
 for(let i=0;i<2;i++){
  const e=stand(world,a,'night.watch')
  stand(world,b,'night.watch')
  play(w,a,e)
  send(world,i?b:a,'night.watch')
 }
 for(const [i,p] of [a,b].entries()){
  const e=stand(world,p,'night.watch')
  assert.ok(e.step.text.includes(answer?'letter':'chair up'))
  send(world,p,'night.watch',i)
  assert.equal(p.jobs.done['night.watch'].e,i?'home':'watch')
  const gold=p.gold
  send(world,p,'night.watch',1-i)
  assert.equal(p.gold,gold)
 }
 world.remove(a)
 const reload=new World(JSON.parse(JSON.stringify(world.save()))),sailor=reload.add('one','Pip')
 assert.equal(sailor.jobs.done['night.watch'].e,'watch')
 assert.ok(!sailor.jobs.open['night.watch'])
 assert.equal(sailor.ship.uid,a.ship.uid)
})

test('At the old end of the laundry the next page opens without a second reward',()=>{
 const {world,a}=start(7,'chapter6')
 follow(world,'pine.lock')
 follow(world,'crown.keys')
 world.remove(a)
 a.jobs.open={};a.jobs.track=''
 const gold=a.gold,old=structuredClone(a.jobs.done)
 const saved=new World(JSON.parse(JSON.stringify(world.save()))),p=saved.add('one','Pip')
 assert.equal(p.jobs.track,'vane.chart')
 assert.equal(p.gold,gold)
 assert.deepEqual(p.jobs.done,old)
})

test('Walk up from the landing to the window. Cross the broken arch between its jambs.',()=>{
 const {world,w}=start(1,'chapter6')
 function walk(q,n,point){
  for(let i=0;i<=n;i++){
   const p=point(i/n)
   assert.ok(!reserveAt(p.x,p.z)&&walkable(world.atlas,q,p.x,p.z,w.province),i+' '+JSON.stringify(p))
  }
  return q
 }
 // The trail goes two metres round the trees, then back to the step.
 const bend=underWindow(2,15)
 const q=walk({x:35067,z:4438,y:world.atlas.height(35067,4438)},420,t=>({x:35067+(bend.x-35067)*t,z:4438+(bend.z-4438)*t}))
 walk(q,90,t=>underWindow(2*(1-t),15-(15-3.47)*t))
 assert.equal(q.y,lowHouse.y-.336)
 const r=walk({x:40070,z:4924,y:world.atlas.height(40070,4924)},100,t=>({x:40070,z:4924+18*t}))
 assert.ok(!r.swim)
 const j={x:40071.4,z:4937,y:1.65}
 assert.ok(!walkable(world.atlas,j,40071.4,4937.3,w.province))
})

test('Rook rises in the boat. At breakfast Sal can take over for either sailor.',()=>{
 const {world,a}=start(1,'chapter6')
 const story=(q)=>traveller({p:a,walker:q},world.atlas,q,24)
 a.jobs.done['rook.pay']={e:'come'}
 const at={x:37665,z:4450}
 a.jobs.open['night.door']={s:0}
 assert.equal(story(at)[0].at.clip,'sit')
 a.jobs.open['night.door'].s=1
 assert.equal(story(at)[0].at.clip,'idle')
 delete a.jobs.open['night.door']
 a.jobs.done['night.watch']={e:'home'}
 assert.deepEqual(story({x:40073,z:4941}).map(p=>p.name),[wizard,'Sal Hake'])
})

for(const card of ['chapter5','chapter6'])test(card+' gives both players time to meet the speaker after joining',()=>{
 const {world}=start(7,card)
 const game=new World(JSON.parse(JSON.stringify(world.save())))
 const [a,b]=crew.map(p=>game.add(p.key,p.name)),id=a.jobs.track
 assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.5)
 assert.ok(a.kin.includes(b.id)&&b.kin.includes(a.id))
 for(let i=0;i<240;i++)game.tick()
 for(const p of [a,b]){
  const at=stepTarget(readJob(id,p.jobs),game.w.time,game.w,p.id),q=p.travel
  const angle=Math.atan2(at.x-q.x,q.z-at.z)-q.yaw
  assert.ok(!at.hidden&&Math.hypot(q.x-at.x,q.z-at.z)<2&&Math.cos(angle)>.84,at.name)
 }
 send(game,a,id)
 assert.equal(a.jobs.open[id].s,1)
 assert.equal(b.jobs.open[id].s,1)
})

for(const month of [1,7])test('The piece stays in sight while each player decides, month '+month,()=>{
 const {w,a}=start(month)
 for(const id of [...leads,'tarn.duck','box.lead','mill.file','reed.post','gale.quiet','vane.chart','rook.pay','night.door']){
  const book={open:{[id]:{s:0,b:[]}},done:{}}
  const index=readJob(id,book).job.steps.findIndex(s=>s.do==='choose')
  book.open[id].s=index
  const e=readJob(id,book),view=workAtChoice(e)
  assert.ok(view,id)
  assert.equal(view.settled,id!=='ash.nail')
  const root=new Group(),pose=workPose(view,w)
  assert.ok(Number.isFinite(pose.y),id)
  placeWork(root,pose)
  benchWork.make(root,{},{p:a,w,sites:{palette}},view).update(0,0)
  let faces=0
  root.traverseVisible(o=>{if(o.isMesh)faces+=o.geometry.attributes.position.count})
  assert.ok(faces>30,id)
  root.traverse(o=>o.geometry?.dispose())
  assert.equal(e.step.do,'choose')
 }
})

for(const card of ['chapter3','glass','stair','chapter6'])test(card+' opens with the question before the reply',async()=>{
 const {world,w,a}=start(7,card)
 const id=a.jobs.track,e=readJob(id,a.jobs),[place,person]=e.step.who.split('.')
 let mark
 const jobs=createJobs({w,p:a,walker:a.travel},{chart:()=>world.atlas,converse:(site,m)=>{mark=m}})
 const talk=jobs.conversations(place,person).find(o=>o.job.id===id)
 await talk.run()
 const {first,answer}=mark.talk.nodes
 assert.equal(first.text,e.job.offer)
 assert.equal(first.choices[0].say,e.job.ask)
 assert.equal(first.choices[0].to,'answer')
 assert.equal(answer.text,e.step.text)
 assert.equal(mark.pick(first.choices[0]),false)
 assert.equal(a.jobs.open[id].s,0)
 await talk.run()
 assert.equal(mark.talk.nodes.first.text,e.step.text)
 assert.doesNotMatch(jobs.guide().text,/For .*silver/)
})

test('The gun port clears the quay. At the mill, look at the wheel to work, turn away to trade.',()=>{
 const {world,w,a}=start()
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='ash'))
 for(const [id,s] of [['ash.nail',1],['ash.nail',2],['mill.file',2],['mill.file',3]]){
  a.jobs.track=id
  a.jobs.open={[id]:{s,b:id==='ash.nail'&&s===2?[0]:[],n:0}}
  const e=stand(world,a,id),q=a.travel,work=workAtChoice(e)||e
  q.y=nearbyGround(world.atlas,{...q,y:q.y+4},q.x,q.z,w.province)
  if(id==='ash.nail'){
   const at=workPose(work,w)
   for(const x of [-1.2,0,1.2]){
    assert.ok(!d.runner(at.x+x,at.z))
    const local=d.local(at.x+x,at.z)
    assert.equal(d.level(local.x,local.z),at.y)
   }
  }
  const jobs=createJobs({w,p:a,walker:q},{chart:()=>world.atlas})
  assert.ok(jobs.offer()?.urgent,id+' '+s)
  q.yaw+=Math.PI
  assert.ok(!jobs.offer()?.urgent)
 }
})

test('Last pages name the next speaker on the pinned road, even during cast-off',()=>{
 const {world,w,a}=start()
 const b=a.jobs
 let note
 const jobs=createJobs({w,p:a,places:{say:(title,text,o)=>{note=o.note}}},{chart:()=>world.atlas})
 function finish(id){
  note=''
  jobs.event({op:'done',id})
  return note
 }
 for(const [id,next,who] of [
  ['cairn.brothers','thorn.oars',/Lord Thorn at Tusk Water/],
  ['elm.chain','lamp.glass',/Els Catlow at Stone Keel/],
  ['kiln.bricks','ash.nail',/Old Kitto at Ashen Spit/],
  ['box.lead','white.stair',/Uruul/],
  ['white.stair','stair.roll',/Sal Hake/],
  ['stair.tow','mill.file',/Nora Kestrel at Kestrel Mill/],
  ['reed.post','pine.lock',/Hart Oxley at Valnairia/],
  ['gale.quiet','crown.keys',/Clemency Vale at High-Anchor/]
 ]){
  b.open={[next]:{s:0,n:0,b:[]}}
  b.done={[id]:1}
  b.track=next
  assert.match(finish(id),who)
 }
 b.track='stair.tow'
 b.open={[b.track]:{s:5,n:0,b:[]}}
 b.done={}
 assert.match(finish('stair.tow'),/Nora Kestrel at Kestrel Mill/)
 b.track=''
 assert.equal(finish('night.watch'),'')
})

test('Two readers at Sal’s first page cannot skip her second page by both pressing Go on',async()=>{
 const {world,w,a,b}=start(7,'stair'),id='stair.tow'
 for(const p of [a,b]){
  p.jobs.open={[id]:{s:0,b:[],n:0}}
  p.jobs.track=id
  stand(world,p,id)
 }
 let mark
 const jobs=createJobs({w,p:b,walker:b.travel},{chart:()=>world.atlas,
  converse:(site,m)=>{mark=m},send:(type,m)=>world.action(b,{type,...m}),resume(){}})
 await jobs.conversations('salt-stair','sal').find(t=>t.current).run()
 const {first,answer}=mark.talk.nodes
 mark.pick(first.choices[0])
 send(world,a,id)
 assert.equal(b.jobs.open[id].s,1)
 mark.pick(answer.choices[0])
 assert.equal(b.jobs.open[id].s,1)
 assert.equal(a.jobs.open[id].s,1)
 assert.equal(mark.talk.nodes.first.text,readJob(id,b.jobs).step.text)
})

test('Both approaches to the iron are clear of the sawyers on every shift',()=>{
 const {world,w,a}=start(7,'chapter6')
 const id='mill.file'
 a.jobs.open[id].s=2
 const e=stand(world,a,id),at=workPose(e,w),q=a.travel
 const mill=placeById('kestrel-mill'),stone=mill.props.find(o=>o.type==='grindstone')
 const wheel=placeWorld(mill,stone.x,stone.z)
 assert.ok(Math.hypot(at.x-wheel.x,at.z-wheel.z)<.75)
 for(let time=0;time<2400;time+=5){
  for(const person of ['wallace','alistair','roy','nora']){
   const npc=stepTarget({...e,step:{do:'ask',who:'kestrel-mill.'+person}},time,w,a.id)
   if(!npc||npc.hidden)continue
   for(const spot of [q,at])assert.ok(Math.hypot(spot.x-npc.x,spot.z-npc.z)>.75,person+' at '+time)
  }
 }
})

test('Sal calls to both sailors at cast-off, before the kettle goes on',()=>{
 const {world,w,a,b}=start(7,'chapter6')
 for(const p of [a,b]){
  const lines=[],spoken=[]
  const ui=createJobs({w,p,mode:'play',places:{say:(title,text,o)=>lines.push([text,o])},
   sound:{say:(text,o)=>spoken.push([text,o])}},{chart:()=>world.atlas})
  ui.event({op:'done',id:crossing.id,after:crossing.after,title:crossing.title,sharedWith:p===b?a.name:''})
  assert.deepEqual(lines.map(([text])=>text),[crossing.steps.at(-1).text,crossing.after])
  assert.ok(lines[0][1].now)
  assert.match(lines[1][1].note,/Nora Kestrel/)
  assert.equal(spoken[0][0],lines[0][0])
  assert.ok(spoken[0][1].exact)
 }
})

test('The last page leaves Sal the last word and both players get breakfast',async()=>{
 const {world,w,a,b}=start(7,'chapter6'),id='night.watch',notes=[]
 world.msg=text=>notes.push(text)
 for(const [i,p] of [a,b].entries()){
  p.jobs.open={[id]:{s:2,n:0,b:[]}}
  p.jobs.track=id
  const e=stand(world,p,id)
  assert.equal(watchPlace(p.travel.x,p.travel.z),'Callander Bay')
  const before=p.goods.food||0
  let mark
  const closed=Promise.withResolvers()
  const jobs=createJobs({w,p,walker:p.travel},{chart:()=>world.atlas,
   send:(type,m)=>world.action(p,{type,...m}),converse:(site,m)=>{
    if(mark)closed.resolve(m.talk.nodes.first)
    mark=m
   }})
  await jobs.offer().go()
  mark.pick(mark.talk.nodes.first.choices[i])
  const last=await closed.promise
  assert.equal(last.text,e.step.options[i].after)
  assert.equal(last.tail,'')
  assert.equal(p.goods.food,before+7)
 }
 assert.ok(!notes.some(t=>t.includes('Received')))
 assert.equal(watchPlace(narrows.x,narrows.z),'Callander Narrows')
 assert.equal(watchPlace(0,0),'')
})

for(const month of [1,7])test('From Kitto’s bet to the narrows in one book, month '+month,()=>{
 let {world}=start(month)
 const route=[...leads,'tarn.duck','box.lead','white.stair','stair.roll','stair.tow',
   'mill.file','reed.post','pine.lock','gale.quiet','crown.keys','vane.chart','rook.pay','spire.glass']
 for(const id of route){
  const players=[...world.active.values()]
  for(const p of players)assert.equal(p.jobs.track,id,p.name+' should be reading '+id)
  follow(world,id,+(month===7))
  if(id==='stair.tow'){
   const reload=new World(JSON.parse(JSON.stringify(world.save())))
   for(const p of crew)reload.add(p.key,p.name)
   world=reload
   checkIce(world)
  }
 }
 for(const p of world.active.values()){
  assert.equal(p.jobs.track,'night.door')
  for(const id of route)assert.ok(p.jobs.done[id],id)
 }
})
