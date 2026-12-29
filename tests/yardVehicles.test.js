import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {vehicles} from '../tools/testyard-vehicles.mjs'
import {vehicle} from '../shared/transport.js'
import {distance} from '../shared/rules.js'

test('the Mac test yard parks five usable vehicles once and preserves ordinary purchases',()=>{
 const world=new World(),p=world.add('wayfarer','Wayfarer'),{w}=world,land=w.province
 const camp={id:++w.serial,name:'Bear Landing',owner:p.id,x:-19640,z:-775}
 land.holds=[camp]
 const own=vehicle(++w.serial,'horse',p.id,{x:camp.x,y:2,z:camp.z,yaw:1})
 land.vehicles[own.id]=own
 const ids=vehicles(world,p),serial=w.serial
 const row=ids.map(id=>land.vehicles[id])
 assert.deepEqual(row.map(v=>v.kind),['horse','buggy','carriage','car','plane'])
 for(const v of row){
  assert(v.owner===p.id&&distance(camp,v)<=120)
  assert(v.kind==='plane'?world.atlas.water(v.x,v.z):v.y>.24)
 }
 assert.deepEqual(vehicles(world,p,row),ids)
 assert.equal(w.serial,serial)
 assert.equal(Object.keys(land.vehicles).length,6)
 assert.equal(land.vehicles[own.id],own)
 p.first={s:3}
 for(const id of ids){
  const q=land.vehicles[id],plane=q.kind==='plane'
  p.travel={x:q.x,y:plane?-.59:q.y,z:q.z,yaw:q.yaw,pitch:0,steps:0,swim:plane}
  world.action(p,{type:'transport',op:'take',id})
  assert.equal(p.travel.ride,id)
  world.action(p,{type:'transport',op:'stop'})
  assert(!p.travel.ride)
 }
})
