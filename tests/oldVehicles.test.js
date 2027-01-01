import {readCoins} from '../server/coinSave.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {readSave} from '../server/readSave.js'
import {World} from '../server/world.js'
import {startSpot} from '../shared/start.js'

test('aircraft owners are paid once and wagons keep their drivers, loads and equipment',()=>{
 const world=new World(),a=world.add('a','A'),b=world.add('b','B')
 const save=JSON.parse(JSON.stringify(readCoins(world.save()))),land=save.w.province
 const owner=save.people.a,guest=save.people.b
 for(const [id,kind,cost] of [[91,'car',147],[92,'plane',187],[93,'car'],[94,'buggy',23],[95,'tractor',15]])land.vehicles[id]={id,owner:a.id,kind,cost,x:0,y:0,z:0,yaw:0,v:0}
 land.trunks={91:{goods:{wood:14}},92:{goods:{ore:5},rack:{bow:[2,18],drill:[1,4]}},94:{goods:{ore:1}}}
 owner.gear.drill=2
 owner.travel={ride:92,y:410};guest.travel={ride:91,passenger:1}
 guest.haul={ride:91};owner.goods.airframe=1
 const before=a.held.wood
 let next=save
 for(let i=0;i<2;i++){
  const lake=new World(next),{people,w}=lake
  assert.equal(people.a.gold,a.gold+187)
  assert.equal(people.b.gold,b.gold)
  assert.equal(people.a.held.wood,before+10)
  assert.equal(people.a.held.ore,(a.held.ore||0)+5)
  assert.equal(people.a.gear.bow,2)
  assert.equal(people.a.condition.bow,18)
  assert.equal(people.a.gear.drill,2)
  assert.deepEqual(w.province.piles.filter(q=>q.rack?.drill).map(q=>q.rack),[{drill:[1,4]}])
  assert.ok(!w.province.trunks[92])
  assert.equal(people.a.goods.airframe,undefined)
  assert.equal(people.b.haul.ride,91)
  assert.equal(people.b.travel.passenger,1)
  assert.equal(people.a.travel.ride,undefined)
  assert.equal(people.a.travel.y,startSpot(lake.atlas,people.a.id).y)
  assert.deepEqual(Object.keys(w.province.vehicles),['91','93','94','95'])
  assert.equal(w.province.trunks[94].goods.ore,1)
  assert.equal(w.province.trunks[91].goods.wood,14)
  for(const id of [91,93,95])assert.equal(w.province.vehicles[id].kind,'wagon')
  next=JSON.parse(JSON.stringify(lake.save()))
 }
})

test('an old slipway and its unfinished work are returned on the first load from disk',()=>{
 const dir=mkdtempSync(join(tmpdir(),'old-lake-')),file=join(dir,'lake.json')
 try{
  const world=new World(),p=world.add('a','A'),saved=readCoins(world.save())
  saved.w.province.builds.push({id:81,kind:'airSlip',owner:p.id,paid:{gold:17,wood:2},planeStage:1})
  saved.w.province.vehicles={82:{id:82,kind:'plane',owner:p.id,cost:147}}
  let lake=world
  for(let i=0;i<2;i++){
   writeFileSync(file,JSON.stringify(i?lake.save():saved))
   lake=new World(readSave(file,false))
   assert.equal(lake.people.a.gold,p.gold+164)
   assert.equal(lake.people.a.held.wood,p.held.wood+12)
   assert.ok(!lake.w.province.builds.some(b=>b.id===81))
   assert.ok(!lake.w.province.vehicles[82])
  }
 }finally{rmSync(dir,{recursive:true,force:true})}
})
