import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {testingItems} from '../shared/testing.js'
import {machines,closeTo} from '../shared/transport.js'
import {equipmentKeys} from '../shared/equipment.js'
import {cargoKeys} from '../shared/goods.js'
import {BEST,armour,makes,setOf} from '../shared/armour.js'
import {guns} from '../shared/arms.js'
import {boiler} from '../shared/floatplane.js'

function setup(){
 const world=new World(),p=world.add('one','Test'),x=-18390,z=2271
 p.first={s:9};p.god=true;p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 const run=(id,params={})=>world.action(p,{type:'testing',id,...params})
 return {p,world,run,land:world.w.province}
}
test('only god mode can use Testing, with known ids and bounded choices',()=>{
 const {p,run,land}=setup()
 p.god=false
 const before=structuredClone(p)
 for(const id of testingItems.keys())run(id)
 assert.deepEqual(p,before)
 assert.equal(Object.keys(land.vehicles).length,0)
 p.god=true
 const allowed=structuredClone(p)
 for(const n of [0,-1,2,1.5,'10',null,{},101,Infinity])run('goods.gold',{n})
 for(const grade of [0,null,'1',-1,1.5,4])run('gear.musket',{grade})
 for(const id of ['gear.constructor','goods.__proto__','vehicle.fly','weather',[],{}])run(id)
 run('vehicle.car',{n:10})
 run('piece.coat',{wear:1})
 assert.deepEqual(p,allowed)
 assert.equal(Object.keys(land.vehicles).length,0)
})
test('the whole pack, armoury and wardrobe use normal inventory slots and grades',()=>{
 const {p,run,world}=setup()
 const before=structuredClone(p.skills)
 for(const k of [...cargoKeys,'gold']){
  const account=k==='gold'?p:p.goods,was=account[k]
  run('goods.'+k)
  assert.equal(account[k],was+1,k)
 }
 for(const k of equipmentKeys){
  if(armour[k])continue
  const id='gear.'+k
  assert.ok(testingItems.has(id),id)
  for(let grade=1;grade<=(testingItems.get(id).graded?BEST:1);grade++){
   run(id,{grade})
   assert.equal(+p.gear[k],grade,k)
   if(guns[k])assert.equal(p.loaded[k],guns[k].holds)
  }
 }
 const shot=p.goods.shot,powder=p.goods.powder
 run('rounds.ammo',{n:10})
 assert.equal(p.goods.shot,shot+10);assert.equal(p.goods.powder,powder+10)
 // Everything in the catalogue together is heavier than a full pack.
 for(const k of cargoKeys)p.goods[k]=0
 for(const [k,o] of Object.entries(armour)){
  run('piece.'+k,{grade:o.free?1:BEST})
  if(!o.free)assert.equal(p.gear[k],BEST,k)
  assert.ok(!p.worn[o.at])
  run('piece.'+k,{wear:true})
  assert.equal(p.worn[o.at],k)
  p.worn[o.at]=null
 }
 for(const k of Object.keys(makes)){
  run('set.'+k,{wear:true,grade:BEST})
  assert.equal(setOf(p),k)
 }
 assert.deepEqual(p.skills,before)
 assert.deepEqual(world.w.workshop.made,{})
})
test('every machine fits in front, and undo leaves riders, stores and other owners alone',()=>{
 const {world,p,run,land}=setup()
 const other=world.add('two','Friend');other.god=true
 const start={...p.travel}
 for(const k of Object.keys(machines)){
  p.travel={...start}
  if(k==='plane')Object.assign(p.travel,{x:-5000,z:-5000,y:0})
  run('vehicle.'+k)
  const v=land.vehicles[world.w.serial]
  assert.equal(v?.kind,k,k)
  assert.ok(closeTo(p.travel,v),k)
  assert.equal(v.owner,p.id)
  assert.ok(v.z<p.travel.z)
  world.action(other,{type:'testing',id:'clear'})
  assert.ok(land.vehicles[v.id])
  world.action(p,{type:'transport',op:'take',id:v.id})
  assert.equal(p.travel.ride,v.id)
  run('undo')
  assert.ok(land.vehicles[v.id])
  if(k==='plane'){
   v.hp=v.fuel=10
   run('repair.repair');run('fuel.fuel')
   assert.equal(v.hp,100);assert.equal(v.fuel,boiler)
  }
  world.action(p,{type:'transport',op:'stop'})
  assert.ok(!p.travel.ride)
  ;(land.trunks??={})[v.id]={goods:{wood:1}}
  run('clear');assert.ok(land.vehicles[v.id])
  land.trunks[v.id].goods.wood=0
  run('undo');assert.ok(!land.vehicles[v.id])
 }
})
test('testing restores health and food without taking supplies',()=>{
 const {p,run}=setup()
 p.hp=p.food=20
 run('heal.health');run('feed.food')
 assert.equal(p.hp,100);assert.equal(p.food,100)
})
test('a full pack refuses the whole gun and ammunition together',()=>{
 const {p,run}=setup()
 p.goods.stone=128
 const before=structuredClone(p)
 run('gear.musket')
 assert.deepEqual(p,before)
})

test('Testing uses the chart landing, personal sky and season without changing the date for others',()=>{
 const {p,world,run}=setup(),other=world.add('two','Visitor'),time=world.w.time
 for(const o of testingItems.values()){
  if(o.op==='points'){run(o.id,{n:10});assert.equal(p.skills[o.key],10)}
  if(o.op==='talent'){run(o.id);assert.equal(p.perks[o.key],true)}
  if(o.op==='time'){run(o.id);assert.equal(p.testSky.time,o.key)}
  if(o.op==='weather'){run(o.id);assert.equal(p.testSky.front,o.front)}
  if(o.op==='month'){run(o.id);assert.equal(p.preview||0,+o.key)}
  if(o.op==='go')assert.ok([o.x,o.z].every(Number.isFinite))
 }
 assert.equal(world.w.time,time)
 assert.ok(!other.testSky&&!other.preview)
 run('sky.reset');run('month.0')
 assert.ok(!p.testSky&&!p.preview)
 p.justice={level:2,fine:12,towns:{west:{fine:12}}}
 run('pardon.wanted')
 assert.equal(p.justice.level,0);assert.equal(p.justice.towns.west.fine,0)
 for(const id of ['go.port.thorn','go.site.deux','go.water.westarm']){
  const dest=testingItems.get(id)
  run(id,{x:1,z:1})
  assert.ok(!p.soar&&Math.hypot(p.travel.x-dest.x,p.travel.z-dest.z)<18,id)
 }
})
