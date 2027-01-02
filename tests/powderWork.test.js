import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {shores} from '../shared/harbors.js'
import {hand,hands,keelJob,powderJobs,powderWork,slipHeight} from '../shared/powderWork.js'
import {allBranches,readJob,stepTarget,parcelOf,emptyJobs} from '../shared/jobs.js'
import {buildLock,powderLearned} from '../shared/shipTrades.js'
import {profileOf} from '../shared/citizens.js'
import {resident} from '../shared/regard.js'
import {proofClock,prove} from '../server/powderWork.js'
import {commissionError} from '../server/flotilla.js'
import {benchWork} from '../src/oarWork.js'
import {workshopLot,slipWork,yardPatterns} from '../src/powderWork.js'
import {Mason} from '../src/portsMason.js'

function go(world,p,id,choice=0){
 const entry=readJob(id,p.jobs),{w}=world
 const q=stepTarget(entry,w.time,w,p.id)
 assert.ok(q&&Number.isFinite(q.x+q.z),id+' '+entry.index)
 const d=district(world.atlas,shores.powder)
 assert.ok(!d.blocked(q.x,q.z),id+' blocked '+JSON.stringify(d.local(q.x,q.z)))
 Object.assign(p.travel,{x:q.x,z:q.z,y:d.ground(q.x,q.z)})
 const rev=p.jobs.rev
 world.action(p,{type:'job',op:entry.offer?'accept':'step',id,rev,choice})
 assert.ok(p.jobs.rev>rev,id+' stopped at '+(entry.step?.label||entry.step?.who||entry.index))
}

test('a new lake needs the lesson, existing rights and individual machinery survive',()=>{
 const world=new World(),p=world.add('r','Ruth'),d={hull:'trader'}
 p.ship.port='powder'
 assert.match(commissionError(world,p,d),/Rusk/)
 assert.equal(buildLock(world.w.workshop,p.ship,{hull:'swift'}),'')
 const save=structuredClone(world.save())
 delete save.w.workshop.needsKeel
 const old=new World(save),a=old.add('r','Ruth')
 assert.equal(commissionError(old,a,d),'')
 assert.match(buildLock(old.w.workshop,a.ship,{hull:'tug'}),/Research/)
 p.ship.port='west'
 p.ship.owned.push('trader')
 assert.equal(commissionError(world,p,d),'')
 assert.match(buildLock(world.w.workshop,p.ship,{hull:'tug'}),/Research/)
})

test('proof at ten and four, even with no ship at sea, without combat or stray damage',()=>{
 const world=new World(),{w}=world
 world.add('r','Ruth')
 w.time=379.9
 world.tick()
 const effects=()=>w.fleet.events.filter(e=>e.proof)
 assert.equal(effects().length,1)
 proofClock(world)
 assert.equal(effects().length,1)
 for(let i=0;i<14;i++)world.tick()
 assert.equal(effects().at(-1).kind,'splash')
 const {x,z}=effects().at(-1)
 assert.ok(world.atlas.water(x,z),'the range ends over water')
 w.time=979.9
 world.tick()
 assert.equal(effects().at(-1).kind,'gun')
 prove(world)
 assert.equal(w.fleet.shots.length,0)
})

test('each piece of work can be gripped in order and the staged brig has finite positions',()=>{
 const palette=Object.fromEntries(['plain','brass','oak','hemp'].map(name=>[name,new T.MeshBasicMaterial({name})]))
 const g={w:{time:0,fleet:{events:[]}},sites:{palette},p:{jobs:emptyJobs()}}
 for(const work of Object.keys(yardPatterns)){
  const root=new T.Group()
  let read=false,t=1
  const act=benchWork.make(root,{card(){},sound(){},read(){read=true}},g,{step:{work}})
  act.begin()
  for(let i=0;i<6&&act.list().length;i++){
   const first=act.list()[0]
   assert.ok(first.action)
   act.use(true,t,first)
   act.update(.1,++t)
  }
  act.update(.1,t+2)
  assert.ok(read,work)
 }
 const root=new T.Group(),b=new Mason()
 powderWork({level:()=>2.8,walk(){},plot(){},contact(){return {}},lot(type,x,z,y,w,d,a,p){
  for(let k=0;k<=2;k++)workshopLot(b.at(x,y,z,a),p,k)
 }})
 const update=slipWork({root},palette)
 for(const [s,n] of [[4,0],[5,1],[6,2],[7,3]]){
  g.p.jobs.open[keelJob]={s,b:[0]}
  update(g)
  assert.equal(root.children.filter(o=>o.visible&&o.name.startsWith('Brig')).length,n)
 }
 root.add(b.finish(palette))
 root.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
})

test('all six contacts and both slip walks are accessible by day and night',()=>{
 const world=new World(),d=district(world.atlas,shores.powder)
 for(const time of [600,1950]){
  attend(d,time)
  for(const role in hands){
   const i=d.npc.findIndex(n=>n.role===role),q=d.npc[i],person=hand(role)
   assert.ok(q,role)
   assert.equal(profileOf(d,q,'settler',i).name,person.name)
   assert.equal(resident('powder',role),person.people)
   assert.deepEqual({x:q.x,z:q.z},d.world(...person.at))
   assert.ok(!d.blocked(q.x,q.z),role)
   assert.ok(Math.abs(q.y-({leth:7.9,silt:1.75}[role]||2.8))<.15,role+' '+q.y)
  }
 }
 for(const x of [-66.2,-57.8])for(let z=14;z<43;z+=.25){
  const q=d.world(x,z)
  assert.ok(!d.blocked(q.x,q.z),x+' '+z)
  assert.ok(Math.abs(slipHeight(z)-d.level(x,z))<.12,z+' '+d.level(x,z))
 }
})

test('two apprentices make their own proofs, keep their fleets and reload both named brigs',()=>{
 const world=new World(),a=world.add('r','Ruth'),b=world.add('k','Kit'),id=keelJob
 a.kin=[b.id];b.kin=[a.id]
 const ship=a.ship
 ship.goods.wood=3
 for(const p of [a,b]){
  world.action(p,{type:'job',op:'accept',id,rev:p.jobs.rev})
  assert.ok(!p.jobs.open[id])
  go(world,p,id)
 }
 // One pupil tries the other timber and gets a second demonstration.
 go(world,a,id,0);go(world,b,id,1)
 assert.equal(readJob(id,b.jobs).step.who,'powder.leth')
 go(world,b,id)
 for(const p of [a,b]){
  for(let i=0;i<12&&!readJob(id,p.jobs).step.proof;i++)go(world,p,id)
  assert.ok(readJob(id,p.jobs).step.proof)
 }
 go(world,a,id)
 assert.ok(readJob(id,b.jobs).step.proof)
 go(world,b,id)
 assert.equal(world.w.fleet.events.filter(e=>e.proof).length,2)
 go(world,a,id,0);go(world,b,id,1)
 assert.equal(a.ship,ship);assert.equal(a.ship.goods.wood,3)
 assert.ok(powderLearned(world.w.workshop))
 assert.match(commissionError(world,a,{hull:'schooner'}),/Narrow Port/)
 a.ship.port='elm'
 assert.equal(commissionError(world,a,{hull:'schooner'}),'')
 const copy=new World(structuredClone(world.save()))
 for(const [key,name] of [['r','First Shilling'],['k','Bubbles']]){
  const p=copy.people[key]
  assert.equal(p.jobs.done[id].e,name)
  const ships=p.ships.filter(s=>s.hull==='brig')
  assert.equal(ships.length,1)
  assert.equal(ships[0].name,name)
  assert.equal(ships[0].port,'powder')
  assert.ok(ships[0].powder)
  assert.ok(p.ship.owned.includes('brig'))
 }
})

test('every side job ending, including picking up a dropped parcel and real repair costs',()=>{
 const world=new World(),p=world.add('r','Ruth'),{w}=world
 assert.ok(powderJobs.length>=9)
 let count=0
 for(const job of powderJobs.slice(1))for(const path of allBranches(job)){
  const choices=path.values(),{id}=job
  p.jobs=emptyJobs()
  p.goods.peg=2
  for(let i=0;i<12&&!p.jobs.done[id];i++){
   const {step}=readJob(id,p.jobs)
   if(step?.do==='carry'){
    const act=op=>world.action(p,{type:'job',op,id,rev:p.jobs.rev})
    act('dropParcel')
    assert.ok(parcelOf(w,p.id,id)?.dropped)
    act('pickupParcel')
    assert.equal(parcelOf(w,p.id,id)?.carrier,p.id)
   }
   const before={...p.goods}
   go(world,p,id,step?.do==='choose'?choices.next().value:0)
   if(step?.do==='mend')for(const [k,n] of Object.entries(step.good))assert.equal(p.goods[k],before[k]-n)
  }
  assert.ok(p.jobs.done[id],id)
  assert.ok(readJob(id,p.jobs).after)
  assert.equal(w.province.jobs.changes[id].keep,job.changes.keep)
  assert.ok(!parcelOf(w,p.id,id))
  count++
 }
 assert.ok(count>=13)
})
