import {siteById,markAt} from '../shared/sites.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {vehicles} from '../tools/testyard-vehicles.mjs'
import {priceOf} from '../shared/transport.js'
import {stock,offer} from '../shared/dealers.js'
import {driver} from './driver.mjs'
import {distance} from '../shared/rules.js'

test('the Mac test yard parks five usable vehicles once and preserves ordinary purchases',()=>{
 const world=new World(),p=world.add('wayfarer','Wayfarer'),{w}=world,land=w.province
 const camp={id:++w.serial,name:'Bear Landing',owner:p.id,x:-19640,z:-775}
 land.holds=[camp]
 const rail=offer(land,stock.find(q=>q.kind==='horse'&&q.dealer))
 p.shipless=false;p.gold=priceOf(rail)
 const site=siteById.get(rail.dealer)
 p.travel={...markAt(site,site.marks[0]),pitch:0,steps:0}
 world.action(p,{type:'dealer',op:'buy',at:rail.dealer,id:rail.id})
 const own=land.vehicles[w.serial]
 p.travel={...own};world.action(p,{type:'transport',op:'take',id:own.id});assert.equal(p.travel.ride,own.id)
 assert.equal(own.kind,'horse');assert.equal(p.gold,0)
 world.action(p,{type:'transport',op:'stop'})
 assert(!p.travel.ride)
 const ids=vehicles(world,p),serial=w.serial
 const row=ids.map(id=>land.vehicles[id])
 assert.deepEqual(row.map(v=>v.kind),['horse','buggy','carriage','car','plane'])
 for(const v of row){
  assert(v.owner===p.id&&distance(camp,v)<=120)
  assert(v.kind==='plane'?world.atlas.water(v.x,v.z):v.y>.24)
 }
 land.trunks={[ids[0]]:{goods:{wood:4}}}
 assert.deepEqual(vehicles(world,p,row),ids)
 assert.equal(land.trunks[ids[0]].goods.wood,4)
 assert.equal(w.serial,serial)
 assert.equal(Object.keys(land.vehicles).length,6)
 assert.equal(land.vehicles[own.id],own)
 land.holds=[]
 for(const id of ids){
  const q=land.vehicles[id],plane=q.kind==='plane'
  p.travel={x:q.x,y:plane?-.59:q.y,z:q.z,yaw:q.yaw,pitch:0,steps:0,swim:plane}
  world.action(p,{type:'transport',op:'take',id})
  assert.equal(p.travel.ride,id)
  const start={...q},me=driver(world,p)
  for(let i=0;i<30&&distance(start,q)<1;i++)me.go({go:1})
  assert(distance(start,q)>=1,q.kind)
  for(let i=0;i<50&&Math.abs(q.v)>.6;i++)me.go({brake:true,go:plane?-1:0})
  assert.equal(me.back,null)
  world.action(p,{type:'transport',op:'stop'})
  assert(!p.travel.ride)
 }
})
