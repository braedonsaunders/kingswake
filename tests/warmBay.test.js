import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshBasicMaterial} from 'three'
import {nearbyGround,walkable} from '../shared/lakeside.js'
import {onJobClearKill} from '../server/jobs.js'
import {World} from '../server/world.js'
import {readJob,jobById,stepTarget,stepTask,emptyJobs,ready} from '../shared/jobs.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {reserveAt} from '../shared/reserves.js'
import {yearStartFor} from '../shared/season.js'
import {benchWork} from '../src/oarWork.js'

const road=['lamp.glass','lamp.wick','boompoint.pin','saint.graves','acre.haft','salt.casks','salt.dawn','kiln.bricks']
const old=['lamp.glass','saint.graves','salt.casks','kiln.bricks']
function start(month=7){
 const w=new World(),p=w.add('a','Pip')
 w.w.time=720;w.w.yearStart=yearStartFor(720,month,9)
 for(const port of w.atlas.ports)if(['lamp','saint','salt','kiln'].includes(port.id))
  attend(district(w.atlas,port),w.w.time,'',w.w.province.justice)
 p.jobs=emptyJobs()
 p.jobs.open['lamp.glass']={s:0,b:[],n:0}
 p.jobs.done['elm.chain']=1
 return {w,p}
}
function go(w,p,id){
 const e=readJob(id,p.jobs,true),t=stepTarget(e,w.w.time,w.w,p.id)
 assert.ok(t,id)
 assert.ok(!reserveAt(t.x,t.z),id)
 p.travel={x:t.x,z:t.z,y:t.y??w.atlas.height(t.x,t.z),yaw:0,pitch:0,steps:0}
 return e
}
const send=(w,p,id,op='step',choice)=>w.action(p,{type:'job',id,op,choice,rev:p.jobs.rev})
const mat=new MeshBasicMaterial()
const palette=Object.fromEntries(['plain','oak','hemp','glass','canvas','brass'].map(k=>[k,mat]))
function play(w,entry){
 const root=new Group(),reaches=[]
 let read=0
 const say={card(){},sound(){},later(){},read(){read++},grip:p=>reaches.push(p)}
 const a=benchWork.make(root,say,{w:w.w,sites:{palette}},entry)
 const [one,two]=a.list()
 a.use(true,0,two)
 assert.equal(a.state().n,0)
 for(const [i,hit] of [one,two].entries()){
  a.use(true,i+1,hit)
  a.update(.02,i+1.8)
  assert.equal(a.state().n,i+1)
  assert.equal(reaches[i],hit.p)
 }
 assert.equal(a.list().length,0)
 a.update(.04,6)
 assert.equal(read,1)
 root.updateMatrixWorld()
 root.traverse(o=>{
  if(!o.isMesh)return
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
  o.geometry.dispose()
 })
}
for(const month of [1,7])for(const answer of [0,1])test('Eight jobs through Ash Isle without a kill, month '+month+', answer '+answer,()=>{
 const {w,p}=start(month)
 for(const key of road){
  if(!p.jobs.open[key]){
   assert.ok(!old.includes(key)&&ready(jobById(key),p.jobs),key)
   go(w,p,key);send(w,p,key,'accept')
  }
  let n=0
  for(let i=0;p.jobs.open[key]&&i<9;i++){
   const e=go(w,p,key),s=e.step
   if(s.work){
    const {x,z}=p.travel
    p.travel.y=nearbyGround(w.atlas,{x,z,y:p.travel.y+3},x,z,w.w.province)
    assert.ok(p.travel.y>0&&walkable(w.atlas,p.travel,x,z,w.w.province),key+' underfoot')
    assert.ok(s.winter)
    assert.equal(stepTask(e,p,w.w),month===1?s.winter:s.label)
    const rev=p.jobs.rev
    p.travel.x+=50
    send(w,p,key,'step',answer)
    p.travel.x-=50
    assert.equal(p.jobs.rev,rev)
    play(w,e);n++
   }
   if(key==='acre.haft'&&!i)assert.match(s.text,answer?/bone house/:/bundles/)
   send(w,p,key,'step',s.do==='choose'?answer:undefined)
  }
  assert.ok(n&&p.jobs.done[key],key+' '+JSON.stringify(p.jobs.open[key]))
  assert.deepEqual(p.jobs.done[key].b,[answer],key)
  const pay=p.gold
  send(w,p,key,'accept');send(w,p,key,'step',answer)
  assert.equal(p.gold,pay)
  assert.ok(!p.jobs.open[key])
 }
 assert.ok(p.jobs.open['white.stair'])
 assert.equal(p.jobs.done['kiln.bricks'].e,answer?'spoiled':'dropped')
})
test('Either sailor can answer an escort. Neither signs for the other.',()=>{
 const {w,p}=start(1),b=w.add('b','Tom'),c=w.add('c','Will'),id='salt.dawn'
 for(const q of [p,b,c]){
  q.kin=[p,b,c].filter(o=>o!==q).map(o=>o.id)
  q.jobs.open[id]={s:0,b:[],n:0}
  go(w,q,id)
 }
 c.travel.x+=18
 send(w,p,id)
 assert.equal(b.jobs.open[id].s,1)
 assert.equal(c.jobs.open[id].s,0)
 go(w,p,id);go(w,b,id);send(w,b,id)
 assert.equal(p.jobs.open[id].s,2)
 send(w,p,id,'step',0)
 assert.ok(!b.jobs.done[id])
 send(w,b,id,'step',1)
 assert.equal(p.jobs.done[id].e,'aboard')
 assert.equal(b.jobs.done[id].e,'pilot')
})
for(const [id,s,b] of [['saint.graves',4,[1]],['kiln.bricks',3,[0]]])test('Old answer at '+id+' still leads to the same person after 1200 ticks',()=>{
 const {w,p}=start()
 w.remove(p)
 p.jobs.track=id
 p.jobs.open={[id]:{s,b,n:0}}
 for(const key of old.slice(0,old.indexOf(id)))p.jobs.done[key]=1
 const lake=new World(JSON.parse(JSON.stringify(w.save()))),q=lake.add('a','Pip')
 for(let i=0;i<1200;i++)lake.tick()
 assert.equal(q.jobs.track,id)
 assert.deepEqual(q.jobs.open[id],{s,b,n:0})
 assert.equal(readJob(id,q.jobs).step.who,id==='saint.graves'?'quiet-acre.berta':'kiln.market')
 assert.equal(q.gold,p.gold);assert.equal(q.ship.uid,p.ship.uid)
 for(const key of old.slice(0,old.indexOf(id)))assert.ok(q.jobs.done[key])
})

test('A fight already half done still counts, and old completed pages keep their text',()=>{
 const {w,p}=start(),id='salt.casks'
 p.jobs.open={[id]:{s:2,n:3,b:[]}}
 p.jobs.done['lamp.glass']=1
 assert.match(readJob('lamp.glass',p.jobs).after,/dips the pen/)
 assert.match(readJob('lamp.glass',p.jobs).logs.at(-1),/abbey/)
 assert.match(readJob(id,{done:{[id]:1}}).logs.at(-1),/eighty-eight/)
 assert.equal(readJob(id,p.jobs,true).step.work,'brake')
 for(let i=0;i<2;i++)onJobClearKill(w,p,{jobSpawn:{owner:p.id,jobId:id}})
 assert.equal(readJob(id,p.jobs).step.work,'salt')
 go(w,p,id);send(w,p,id,'step',0)
 assert.equal(p.jobs.done[id].e,'gap')
 assert.ok(p.jobs.open['kiln.bricks'])
})

test('Open and close the work scene itself, with or without a harbour',async t=>{
 const {makeHandiwork}=await import('../src/handiwork.js')
 const {w,p}=start(1),scene=new Group(),g={p,w:w.w,clock:0,sites:{palette},mode:'play'}
 // The server supplies a canvas stub. Run the renderer without its HUD.
 const doc=globalThis.document
 t.after(()=>{if(doc)globalThis.document=doc})
 delete globalThis.document
 const hands=makeHandiwork(scene,g)
 for(const [id,s] of [['lamp.glass',2],['acre.haft',0],['salt.dawn',0],['salt.dawn',1]]){
  p.jobs.open[id]={s,b:[],n:0}
  const entry=go(w,p,id)
  g.walker=p.travel
  g.townAt=()=>id==='salt.dawn'?{port:{id:'salt'},yaw:-.83}:null
  hands.begin(entry,()=>{})
  assert.equal(hands.spots().length,2)
  const q=g.walker,spot=hands.spots()[0]
  q.yaw=Math.atan2(spot.x-q.x,q.z-spot.z)
  q.pitch=Math.atan2(spot.y-q.y-1.67,Math.hypot(spot.x-q.x,spot.z-q.z))
  hands.offer().go()
  g.clock+=.25
  hands.update(.04)
  assert.equal(hands.grip().k,1)
  hands.stop()
  assert.equal(hands.grip(),null)
  assert.equal(scene.children.length,0)
 }
})
