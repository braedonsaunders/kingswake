import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {readJob,stepTarget,stepTask} from '../shared/jobs.js'
import {reserveAt} from '../shared/reserves.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {postDecks} from '../shared/seaDecks.js'
import {floatingPoint} from '../shared/floatingDeck.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {benchWork,placeWork,workPose} from '../src/oarWork.js'
import {makeHandiwork} from '../src/handiwork.js'

const crew=[{key:'one',name:'Pip'},{key:'two',name:'Sal'}]
const leads=['ash.nail','rook.flight','kiln.tally','fair.sail']
const mat=new MeshBasicMaterial()
const palette=Object.fromEntries(['plain','oak','glass','brass','canvas','hemp'].map(k=>[k,mat]))
const send=(world,p,id,choice)=>world.action(p,{type:'job',id,op:'step',choice,rev:p.jobs.rev})
function start(month=7){
 const world=buildStart(starts.get('chapter5'),crew)
 const {w}=world
 w.yearStart=yearStartFor(w.time,month,9)
 checkIce(world)
 for(const port of world.atlas.ports)if(['ash','rook','kiln','tarn','white'].includes(port.id))attend(district(world.atlas,port),w.time,'',w.province.justice)
 const [a,b]=world.active.values()
 a.kin=[b.id];b.kin=[a.id]
 return {world,w,a,b}
}
function stand(world,p,id){
 const e=readJob(id,p.jobs,true),s=e.step,t=stepTarget(e,world.w.time,world.w,p.id)
 assert.ok(t&&!reserveAt(t.x,t.z),id)
 const {x,z}=t
 const q=p.travel={x,z,y:t.y??world.atlas.height(x,z),yaw:s.yaw??0,pitch:0,steps:0}
 if(s.post&&!t.ice){
  const deck=postDecks.get(s.post)
  assert.ok(deck.inside(x-deck.x,z-deck.z))
  Object.assign(q,floatingPoint(deck,x-deck.x,z-deck.z,world.w.time),{floatPost:s.post,bank:1})
 }else if(s.work){
  q.y=nearbyGround(world.atlas,{x,z,y:q.y+4},x,z,world.w.province)
  assert.ok(walkable(world.atlas,q,x,z,world.w.province),s.work+' underfoot')
  assert.ok(Math.abs(q.y-(t.y??s.floor))<.12,s.work+' '+q.y)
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
  q.yaw=Math.atan2(t.x-q.x,q.z-t.z);q.pitch=Math.atan2(t.y-q.y-1.67,Math.hypot(t.x-q.x,t.z-q.z))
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
for(const [id,first,port] of [['chapter3','thorn.oars','thorn'],['chapter4','lamp.glass','lamp'],['chapter5','ash.nail','ash']])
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
  assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.5)
 })
for(const month of [1,7])for(const answer of [0,1])test('Kitto through the Rag Fair, month '+month+', answer '+answer,()=>{
 const {world,w,a}=start(month)
 for(const id of leads){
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
