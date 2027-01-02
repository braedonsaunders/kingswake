import assert from 'node:assert/strict'
import test from 'node:test'
import {buildStart,starts} from '../server/starts.js'
import {buildLock} from '../shared/shipTrades.js'
import {World} from './sailors.js'
import {rigs,icePlans,kitKey,planLock,hasPlan} from '../shared/iceFleet.js'
import {vehicle} from '../shared/transport.js'
import {useError} from '../shared/workshop.js'
import {district} from '../shared/streets.js'

test('on the first page of chapter VI the shipyard and the ice plans open together for both sailors',()=>{
 const lake=buildStart(starts.get('chapter6'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}])
 const quay=id=>district(lake.atlas,lake.atlas.ports.find(o=>o.id===id)).spawn
 for(const p of lake.active.values()){
  assert.equal(p.jobs.track,'mill.file')
  assert.ok(p.jobs.done['stair.tow']&&!p.jobs.done['pine.lock'])
  const buy=()=>lake.action(p,{type:'workshop',op:'icePlan',kind:'dread'})
  const visit=id=>{p.travel={...quay(id),yaw:0,pitch:0,steps:0};p.district=id}
  assert.equal(buildLock(lake.w.workshop,{hull:'swift',owned:[],port:'crown'},{hull:'sovereign'},p.jobs),'')
  p.gold=40
  visit('lamp');buy()
  assert.equal(p.gold,40)
  assert.ok(!hasPlan(p,'dread'))
  visit('crown');buy();buy()
  assert.ok(hasPlan(p,'dread'))
  assert.equal(p.gold,20)
 }
})

function setup(){
 const world=new World(),p=world.add('rowan','Rowan'),{w}=world
 const at=id=>{
  const port=world.atlas.ports.find(o=>o.id===id)
  p.travel={...district(world.atlas,port).spawn,yaw:0,steps:0,pitch:0}
  p.district=id
 }
 p.gold=40
 const order=(kind,op='icePlan')=>world.action(p,{type:'workshop',op,kind})
 return {world,p,w,order,at}
}

test('one plan covers three material grades and the matching house, never a different family',()=>{
 const {world,p,w,order,at}=setup()
 for(const [k,r] of Object.entries(rigs)){
  for(const key of [r.hut,...[0,1,2].map(i=>kitKey(r.first+i))]){
   assert.ok(useError(w,p,null,key).includes(icePlans[k].city),key)
  }
 }
 at('west');order('steam');order('runner')
 assert.equal(p.gold,40)
 assert.ok(hasPlan(p,'runner')&&!hasPlan(p,'steam'))
 at('lamp');order('steam');order('steam')
 assert.equal(p.gold,28)
 assert.ok(hasPlan(p,'steam'))
 at('crown');order('dread')
 assert.equal(p.gold,28)
 p.jobs.open['crown.keys']={s:0}
 order('dread')
 assert.equal(p.gold,8)
 assert.ok(hasPlan(p,'dread'))
 for(const k of ['yacht','cutter']){
  order(k);assert.ok(!hasPlan(p,k))
  p.jobs.done[icePlans[k].job]=1
  assert.equal(planLock(p,rigs[k].hut),'')
 }
 const other=world.add('iris','Iris')
 assert.ok(!hasPlan(other,'steam'))
})

test('a fire takes the same materials as a table, only for a skiff and its hut',()=>{
 const {p,w,order}=setup()
 p.travel={x:-18390,z:2275,y:0,yaw:0,steps:0,pitch:0};p.district=''
 const b={kind:'camp',id:++w.serial,owner:p.id,x:-18390,y:0,z:2271,done:true,r:0}
 w.province.builds.push(b)
 Object.assign(p.goods,{wood1:10,metal1:5,cloth1:7})
 order('runner1','campCraft');assert.equal(p.goods.wood1,10)
 p.jobs.done['still.boat']=1
 order('runner1','campCraft');order('plainHut','campCraft')
 assert.equal(p.workshop.runner1,1);assert.equal(p.workshop.plainHut,1)
 assert.equal(p.goods.wood1,4)
 p.jobs.done['oak.stone']=1
 Object.assign(p.goods,{wood4:20,metal4:20,cloth4:20})
 order('yacht4','campCraft');assert.equal(p.goods.wood4,20)
})

for(const packed of [false,true])test('a purchased plan survives 1200 ticks and another load · '+(packed?'packed':'deployed'),()=>{
 const {world,p,w,order,at}=setup()
 at('crown');p.jobs.open['crown.keys']={s:0};order('dread')
 if(packed)p.workshop.dread14=1
 else {
  const v=vehicle(++w.serial,'dread',p.id,p.travel)
  Object.assign(v,{tier:14,hauled:true,fuel:420})
  w.province.vehicles[v.id]=v
 }
 const load=g=>new World(JSON.parse(JSON.stringify(g.save())))
 let copy=load(world)
 for(let i=0;i<2;i++){
  const who=copy.add('rowan','Rowan')
  assert.equal(planLock(who,'dread15'),'')
  assert.equal(planLock(who,'baseHut'),'')
  if(packed)assert.equal(who.workshop.dread14,1)
  else assert.deepEqual(Object.values(copy.w.province.vehicles).filter(v=>v.kind==='dread').map(v=>v.fuel),[420])
  assert.ok(!hasPlan(who,'steam'))
  if(!i){for(let j=0;j<1200;j++)copy.tick();copy=load(copy)}
 }
})
