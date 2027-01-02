import {walkable} from '../shared/lakeside.js'
import {attend} from '../shared/attend.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {allBranches,jobById,readJob,stepTarget,stepTask,ready,emptyJobs} from '../shared/jobs.js'
import {tickJobs} from '../server/jobs.js'
import {reserveAt} from '../shared/reserves.js'
import {yearStartFor} from '../shared/season.js'
import {district} from '../shared/streets.js'
import {floats,spotOn,seats} from '../shared/skiffs.js'
import {Group,MeshBasicMaterial} from 'three'
import {carryingBaby,benchWork,crossingMark} from '../src/oarWork.js'
const id='carry.cradle'
const jobs=['thorn.oars','thorn.tub','veil.wire','still.coats',id,'elm.chain','elm.lining','elm.lift']
const start=(month=7)=>{
 const w=new World(),p=w.add('a','Jon')
 w.w.time=720;w.w.yearStart=yearStartFor(720,month,9)
 for(const port of w.atlas.ports)if(['thorn','veil','elm','west'].includes(port.id))
  attend(district(w.atlas,port),w.w.time,'',w.w.province.justice)
 p.jobs=emptyJobs()
 p.jobs.done['cairn.brothers']=1
 p.jobs.open['thorn.oars']={s:0,b:[],n:0}
 return {w,p}
}
const send=(w,p,key,op,choice)=>w.action(p,{type:'job',id:key,op,choice,rev:p.jobs.rev})
function go(w,p,key){
 const e=readJob(key,p.jobs,true),t=stepTarget(e,w.w.time,w.w,p.id)
 assert.ok(t,key)
 assert.ok(!reserveAt(t.x,t.z),key)
 p.travel={x:t.x,z:t.z,y:w.atlas.height(t.x,t.z),yaw:0,pitch:0,steps:0}
 return e
}
for(const month of [1,7])for(const answer of [0,1])test('The eight crossings without a kill, month '+month+', choice '+answer,()=>{
 const {p,w}=start(month)
 for(const key of jobs){
  if(!p.jobs.open[key]){
   assert.ok(ready(jobById(key),p.jobs),key)
   go(w,p,key)
   send(w,p,key,'accept')
  }
  assert.ok(p.jobs.open[key],key)
  let hands=false,season=false
  for(let i=0;p.jobs.open[key]&&i<8;i++){
   const e=go(w,p,key),st=e.step
   if(st.winter){
    assert.equal(stepTask(e,p,w.w),month===1?st.winter:st.label)
    season=true
   }
   if(st.work||key===id&&st.do==='find'){
    hands=true
    const old=p.jobs.rev
    p.travel.x+=90
    send(w,p,key,'step',answer)
    assert.equal(p.jobs.rev,old,'out of reach')
    p.travel.x-=90
   }
   send(w,p,key,'step',st.do==='choose'?answer:undefined)
  }
  assert.ok(p.jobs.done[key],key)
  assert.ok(hands&&season,key)
  assert.deepEqual(p.jobs.done[key].b,[answer],key)
  const pay=p.gold
  send(w,p,key,'step',answer);send(w,p,key,'accept')
  assert.equal(p.gold,pay)
  assert.ok(!p.jobs.open[key])
 }
 assert.ok(p.jobs.open['lamp.glass'])
 assert.equal(readJob('thorn.oars',p.jobs).end,answer?'whole':'first')
 assert.match(readJob('elm.lift',p.jobs).after,answer?/wanted to see/:/forty oars/)
 assert.deepEqual(allBranches(jobById('thorn.oars')),[[],[0],[1]])
})
test('The old hunt still gives its reward, leaving the meat route closed',()=>{
 const {p,w}=start()
 p.jobs.track='thorn.oars'
 p.jobs.open['thorn.oars'].s=2
 p.gifts={beastward:{at:640}}
 tickJobs(w)
 assert.ok(p.jobs.done['thorn.oars'])
 assert.match(readJob('thorn.oars',p.jobs).logs.at(-1),/antlers/)
 assert.ok(p.jobs.open['elm.chain'])
 assert.equal(p.jobs.track,'powder.keel')
})
for(const [key,s,b] of [['thorn.oars',2,[]],['elm.chain',3,[1]]])test(key+' stays put through 1200 ticks on an old journal',()=>{
 const {p,w}=start()
 w.remove(p)
 p.jobs.track=key
 p.jobs.open={[key]:{s,b,n:0}}
 if(key==='elm.chain')p.jobs.done['thorn.oars']=1
 const save=JSON.parse(JSON.stringify(w.save())),lake=new World(save),q=lake.add('a','Jon')
 for(let i=0;i<1200;i++)lake.tick()
 assert.equal(q.jobs.track,key)
 assert.deepEqual(q.jobs.open[key],{s,b,n:0})
 assert.equal(p.ship.uid,q.ship.uid)
 assert.equal(p.gold,q.gold)
 assert.ok(!q.jobs.open['thorn.tub'])
})
test('Three ports and the reed walk have solid footing, no quay props seal the route',()=>{
 const {w}=start()
 for(const [key,town] of [['thorn.oars','thorn'],['thorn.tub','thorn'],['veil.wire','veil'],['still.coats','west'],['elm.chain','elm'],['elm.lining','elm']]){
  const d=district(w.atlas,w.atlas.ports.find(o=>o.id===town)),last=jobById(key).steps.at(-1),st=last.or||last
  const {x,z}=d.local(st.x,st.z)
  assert.ok(!d.blocked(x,z,.4)&&d.level(x,z)>.8,key)
 }
})
test('A sleeper in the stern, a friend at the oars, and nobody handed off by the other bank',()=>{
 const {p,w}=start(),b=w.add('b','Odo'),c=w.add('c','Kit')
 for(const q of [p,b,c]){
  q.kin=[p.id,b.id,c.id].filter(i=>i!==q.id)
  q.jobs.open[id]={s:0,b:[],n:0}
  go(w,q,id)
 }
 c.travel.z-=36
 const boat=w.w.province.skiffs.test={x:-16781,z:11418.5,yaw:0}
 const seat=()=>[p,b].forEach((o,i)=>Object.assign(o.travel,spotOn(boat,seats[i].u,seats[i].v),{row:'test',seat:i,y:-.5}))
 seat()
 send(w,p,id,'step')
 assert.equal(p.jobs.open[id].s,0,'passenger takes the cradle')
 send(w,b,id,'step')
 assert.equal(p.jobs.open[id].s,1)
 assert.equal(b.jobs.open[id].s,1)
 assert.equal(c.jobs.open[id].s,0)
 assert.ok(carryingBaby({walker:b.travel,p:b}))
 assert.ok(!carryingBaby({walker:p.travel,p}))
 for(let z=11418.5;z>=11382;z-=.25){
  const f=(11418.5-z)/36.5
  boat.z=z;boat.x=-16781+2*f+9*Math.sin(f*Math.PI)
  assert.ok(floats(w.atlas,w.w.province,boat),'grounded at '+boat.z)
 }
 seat();send(w,b,id,'step')
 for(const q of [p,b])assert.equal(q.jobs.open[id].s,2)
 send(w,b,id,'step',0);send(w,p,id,'step',1)
 assert.equal(b.jobs.done[id].e,'stay')
 assert.equal(p.jobs.done[id].e,'lottie')
 assert.equal(c.jobs.open[id].s,0)
})
test('A lone carrier can walk the bank between the pillows without swimming',()=>{
 const {w}=start(1)
 for(const {x,z} of jobById(id).steps.slice(0,2)){
  const y=w.atlas.height(x,z)
  for(const u of [-.47,0,.47])for(const v of [-.27,0,.27])
   assert.ok(Math.abs(w.atlas.height(x+u,z+v)-y)<.2,'level ground beneath the basket')
 }
 const path=z=>-16787+Math.min(11418-z,5)*.6
 for(let z=11418;z>11380;z-=.25){
  const x=path(z),p={x,z,y:w.atlas.height(x,z),swim:false}
  assert.ok(p.y>0&&walkable(w.atlas,p,path(z-.25),z-.25,w.w.province),'blocked at '+z)
 }
})
test('Work stays in order, the answer comes before the lift, and each bench clears once',()=>{
 const paint=new MeshBasicMaterial(),palette=Object.fromEntries(['plain','oak','canvas','hemp','glass','brass'].map(key=>[key,paint]))
 function check(model){
  model.updateMatrixWorld()
  model.traverse(m=>{
   if(!m.isMesh)return
   assert.ok(m.geometry.boundingSphere.radius>0)
   assert.ok(m.matrixWorld.elements.every(Number.isFinite))
   m.geometry.dispose()
  })
 }
 for(const kind of ['pillow','pillow-full','ring','oars'])check(crossingMark(kind,palette))
 for(const month of [1,7])for(const key of jobs){
  const last=jobById(key).steps.at(-1),step=last.or||last
  if(!step.work)continue
  const root=new Group(),g={w:{time:720,yearStart:yearStartFor(720,month,9)},sites:{palette}}
  let done=0
  const sounds=[],later=[]
  const a=benchWork.make(root,{card(){},read(){done++},sound(k){sounds.push(k)},later(t,f){later.push(f)}},g,{step})
  const spots=a.list()
  assert.equal(spots.length,step.work==='hem'?3:2)
  a.use(true,0,spots.at(-1))
  assert.equal(a.state().n,0)
  for(const [i,spot] of spots.entries()){
   if(step.work==='litter'&&i){
    a.use(true,.8,spot)
    assert.equal(a.state().n,1)
    assert.equal(later.length,2)
    for(const f of later)f()
    assert.equal(sounds.length,3)
   }
   a.use(true,3*i,spot)
   a.update(.05,3*i+.5)
   assert.equal(a.state().n,i+1)
   assert.equal(done,0)
  }
  assert.equal(a.list().length,0)
  a.update(.05,12)
  assert.equal(done,1)
  check(root)
 }
 paint.dispose()
})
