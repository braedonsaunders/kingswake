import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {startSpot} from '../shared/start.js'

test('aircraft owners are paid once and wagons keep their drivers, loads and equipment',()=>{
 const world=new World(),a=world.add('a','A'),b=world.add('b','B')
 const save=JSON.parse(JSON.stringify(world.save())),land=save.w.province
 const owner=save.people.a,guest=save.people.b
 for(const [id,kind,cost] of [[91,'car',147],[92,'plane',187],[93,'car'],[94,'buggy',23],[95,'tractor',15]])land.vehicles[id]={id,owner:a.id,kind,cost,x:0,y:0,z:0,yaw:0,v:0}
 land.trunks={91:{goods:{wood:14}},94:{goods:{ore:1}}}
 owner.travel={ride:92,y:410};guest.travel={ride:91,passenger:1}
 guest.haul={ride:91};owner.goods.airframe=1
 const before=a.held.wood
 let next=save
 for(let i=0;i<2;i++){
  const lake=new World(next),{people,w}=lake
  assert.equal(people.a.gold,a.gold+187)
  assert.equal(people.b.gold,b.gold)
  assert.equal(people.a.held.wood,before+10)
  assert.equal(people.a.goods.airframe,undefined)
  assert.equal(people.b.haul.ride,91)
  assert.equal(people.b.travel.passenger,1)
  for(const p of [people.a]){
   assert.equal(p.travel.ride,undefined)
   assert.equal(p.travel.y,startSpot(lake.atlas,p.id).y)
  }
  assert.deepEqual(Object.keys(w.province.vehicles),['91','93','94','95'])
  assert.equal(w.province.trunks[94].goods.ore,1)
  assert.equal(w.province.trunks[91].goods.wood,14)
  for(const id of [91,93,95])assert.equal(w.province.vehicles[id].kind,'wagon')
  next=JSON.parse(JSON.stringify(lake.save()))
 }
})
