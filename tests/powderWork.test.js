import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {shores} from '../shared/harbors.js'
import {hand,hands,keelJob,proofJob,powderJobs,powderWork,proofWharf,slipHeight,gun} from '../shared/powderWork.js'
import {allBranches,readJob,stepTarget,parcelOf,emptyJobs} from '../shared/jobs.js'
import {build,commissionError} from '../server/flotilla.js'
import {buildLock,powderLearned} from '../shared/shipTrades.js'
import {profileOf} from '../shared/citizens.js'
import {resident} from '../shared/regard.js'
import {proofClock,prove} from '../server/powderWork.js'
import {hasPlan} from '../shared/iceFleet.js'
import {hulls,specs} from '../shared/navy.js'
import {rounds,way} from '../shared/rounds.js'
import {buildStart,starts} from '../server/starts.js'
import {benchWork} from '../src/oarWork.js'
import {workshopLot,slipWork,yardPatterns} from '../src/powderWork.js'
import {Mason,pigments} from '../src/portsMason.js'

function go(world,p,id,choice=0){
 const entry=readJob(id,p.jobs),{w}=world
 const q=stepTarget(entry,w.time,w,p.id)
 assert.ok(q&&Number.isFinite(q.x+q.z),id+' '+entry.index)
 const d=district(world.atlas,shores[entry.job._place])
 const here=d.local(q.x,q.z)
 assert.ok(d.paved(here.x,here.z)&&way(rounds(d).map,{x:0,z:d.tip-5},here),id+' path to '+JSON.stringify(here))
 p.district=d.port.id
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
 a.ship.port='elm'
 assert.match(buildLock(old.w.workshop,a.ship,{hull:'tug'}),/Research/)
 p.ship.port='west'
 p.ship.owned.push('trader')
 assert.equal(commissionError(world,p,d),'')
 assert.match(buildLock(world.w.workshop,p.ship,{hull:'tug'}),/Research/)
})

test('the two lesson cards land both captains at the right offer before its reward',()=>{
 for(const [town,card,id,tier] of [['powder','powder',keelJob,4],['elm','proof',proofJob,5]]){
  const world=buildStart(starts.get(card),[{key:'r',name:'Ruth'},{key:'k',name:'Kit'}])
  for(const p of Object.values(world.people)){
   assert.equal(p.district,town)
   assert.ok(hulls[p.ship.hull].tier<tier)
   assert.equal(p.jobs.track,id)
   assert.ok(readJob(id,p.jobs).offer)
   assert.ok(!powderLearned(world.w.workshop))
   assert.equal(!!world.w.workshop.needsKeel,card==='powder')
   const q=stepTarget(readJob(id,p.jobs))
   assert.ok(Math.hypot(q.x-p.travel.x,q.z-p.travel.z)<110)
  }
 }
})

test('proof at ten and four, even with no ship at sea, without combat or stray damage',()=>{
 const world=new World(),{w}=world
 world.add('r','Ruth')
 w.time=379.9
 world.tick()
 const effects=()=>w.fleet.events.filter(e=>e.proof)
 assert.equal(effects().length,1)
 const d=district(world.atlas,shores.elm)
 const muzzle=d.world(gun.x,gun.z+2.1)
 assert.equal(effects()[0].x,muzzle.x)
 for(let z=16;z<90;z++){
  const p=d.world(gun.x,z)
  assert.ok(world.atlas.water(p.x,p.z)&&!d.paved(gun.x,z),'range at '+z)
 }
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

test('each piece of work can be gripped in order and the staged hull has finite positions',()=>{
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
 const kit={level:()=>2.8,quay:1.7,deck(){return {}},walk(){},plot(){},contact(){return {}},lot(type,x,z,y,w,d,a,p){
  if(type!=='powderWork')return
  for(let k=0;k<=2;k++)workshopLot(b.at(x,y,z,a),{...p,w,d},k)
 }}
 powderWork(kit);proofWharf(kit)
 slipWork({root,d:{port:shores.elm}},palette)(g)
 const update=slipWork({root,d:{port:shores.powder}},palette)
 for(const [s,n] of [[4,0],[5,1],[6,2],[7,3]]){
  g.p.jobs.open[keelJob]={s,b:[0]}
  update(g)
  assert.equal(root.children.filter(o=>o.visible&&o.name.startsWith('Keel')).length,n)
 }
 root.add(b.finish(pigments().palette))
 root.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
})

test('all eight contacts and both slip walks are accessible by day and night',()=>{
 const world=new World(),d=district(world.atlas,shores.powder)
 for(const time of [600,1950]){
  for(const role in hands){
   const town=hands[role].port||'powder',d=district(world.atlas,shores[town])
   attend(d,time)
   const i=d.npc.findIndex(n=>n.role===role),q=d.npc[i],person=hand(town,role)
   assert.ok(q,role)
   assert.equal(profileOf(d,q,'settler',i).name,person.name)
   assert.equal(resident(town,role),person.people)
   const at=d.world(...person.at)
   assert.ok(Math.hypot(q.x-at.x,q.z-at.z)<1e-6)
   assert.ok(!d.blocked(q.x,q.z),role)
   assert.ok(Math.abs(q.y-({leth:7.9,thaw:1.75}[role]||d.quay))<.15,role+' '+q.y)
  }
 }
 for(const x of [-66.2,-57.8])for(let z=14;z<43;z+=.25){
  const q=d.world(x,z)
  assert.ok(!d.blocked(q.x,q.z),x+' '+z)
  assert.ok(Math.abs(slipHeight(z)-d.level(x,z))<.12,z+' '+d.level(x,z))
 }
})

test('a named tier four launch and the Wind-Cutter come before the first gun',()=>{
 const world=new World(),{w}=world
 for(const [i,hull] of ['trader','mackinaw','scow'].entries()){
  const p=world.add('r'+i,'Ruth'+i)
  p.jobs.track=keelJob
  const s=p.ship
  s.goods.wood=3
  go(world,p,keelJob)
  go(world,p,keelJob,i%2)
  if(i===1)assert.equal(readJob(keelJob,p.jobs).step.who,'powder.leth')
  for(let n=0;n<12&&!p.jobs.done[keelJob];n++)go(world,p,keelJob,i)
  assert.equal(p.ship,s)
  assert.equal(s.goods.wood,3)
  assert.equal(p.jobs.track,proofJob)
  assert.ok(hasPlan(p,'cutter'))
  assert.ok(!w.workshop.needsKeel&&!powderLearned(w.workshop))
  assert.match(readJob(keelJob,p.jobs).after,/Wind-Cutter.*Narrow Port/)
  const ship=p.ships.find(o=>o.hull===hull)
  assert.equal(ship.name,p.jobs.done[keelJob].e)
  assert.equal(ship.port,'powder')
  assert.equal(hulls[ship.hull].tier,4)
  assert.ok(!ship.powder&&specs(ship).shot.bow)
  assert.ok(s.owned.includes(hull))
 }
})

test('two apprentices make separate proofs at Narrow Port and reload both armed brigs',()=>{
 const world=new World(),a=world.add('r','Ruth'),b=world.add('k','Kit'),id=proofJob
 a.kin=[b.id];b.kin=[a.id]
 const ship=a.ship
 ship.goods.wood=3
 for(const p of [a,b]){
  for(let i=0;i<12&&!readJob(id,p.jobs).step?.proof;i++)go(world,p,id,p===a?0:1)
  assert.ok(readJob(id,p.jobs).step.proof)
 }
 go(world,a,id)
 assert.ok(readJob(id,b.jobs).step.proof)
 go(world,b,id)
 assert.equal(world.w.fleet.events.filter(e=>e.proof).length,2)
 assert.ok(!powderLearned(world.w.workshop))
 go(world,a,id,0);go(world,b,id,1)
 assert.equal(a.ship,ship);assert.equal(a.ship.goods.wood,3)
 assert.ok(powderLearned(world.w.workshop))
 assert.match(commissionError(world,a,{hull:'schooner'}),/Narrow Port/)
 a.ship.port='elm'
 assert.equal(commissionError(world,a,{hull:'schooner'}),'')
 const copy=new World(structuredClone(world.save()))
 for(const [key,name] of [['r','Little Boots'],['k','Good Ear']]){
  const p=copy.people[key]
  assert.equal(p.jobs.done[id].e,name)
  const ships=p.ships.filter(s=>s.hull==='brig')
  assert.equal(ships.length,1)
  assert.equal(ships[0].name,name)
  assert.equal(ships[0].port,'elm')
  assert.ok(ships[0].powder&&!specs(ships[0]).shot.bow)
  assert.ok(p.ship.owned.includes('brig'))
 }
})

test('a returning captain keeps the original brig, cargo and crew when proving her gun',()=>{
 const world=new World(),p=world.add('r','Ruth')
 const brig=build(p,{hull:'brig',name:'The Wren'},shores.elm)
 brig.goods.wood=7
 p.ships.push(brig)
 p.ship.owned.push('brig')
 const before=structuredClone(brig)
 p.jobs.open[proofJob]={s:7,b:[0],n:0}
 go(world,p,proofJob)
 assert.deepEqual(p.ships.filter(s=>s.hull==='brig'),[{...before,powder:true}])
 assert.ok(world.w.workshop.needsKeel)
})

test('an old keel at the proving step keeps the oak choice and paid plans on reload',()=>{
 for(const choice of [0,1]){
  const world=new World(),p=world.add('r','Ruth')
  const d=district(world.atlas,shores.powder)
  p.district='powder'
  p.travel={...d.world(-87.4,12),y:d.quay,yaw:d.yaw,pitch:0,steps:0}
  p.jobs.open[keelJob]={s:8+choice,b:[choice],n:0}
  p.jobs.track=keelJob
  p.ship.owned.push('brig')
  p.ship.plans={brig:{hull:'brig',name:'Grandfather',powder:true,fit:{...p.ship.fit}}}
  const kept=structuredClone(p.ship.plans.brig)
  const ws=world.w.workshop
  ws.blackPowder=ws.known.locks=true
  delete ws.needsKeel
  const copy=new World(structuredClone(world.save())),q=copy.add('r','Ruth')
  assert.ok(!d.blocked(q.travel.x,q.travel.z))
  const mark=stepTarget(readJob(keelJob,q.jobs))
  assert.ok(Math.hypot(q.travel.x-mark.x,q.travel.z-mark.z)<1)
  for(let n=0;n<1200;n++)copy.tick()
  go(copy,q,keelJob)
  go(copy,q,keelJob,choice)
  assert.equal(q.jobs.done[keelJob].e,choice?'Bubbles':'First Shilling')
  assert.ok(powderLearned(copy.w.workshop))
  assert.deepEqual(q.ship.plans.brig,kept)
 }
})

test('every side job ending, including picking up a dropped parcel and real repair costs',()=>{
 const world=new World(),p=world.add('r','Ruth'),{w}=world
 assert.equal(powderJobs.filter(j=>j.giver.startsWith('powder.')).length,9)
 let count=0
 for(const job of powderJobs.filter(j=>j.changes))for(const path of allBranches(job)){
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
