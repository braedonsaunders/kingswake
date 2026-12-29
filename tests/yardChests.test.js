import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {found} from '../server/holds.js'
import {stock,kit} from '../tools/testyard.mjs'
import {cargoKeys,nearby} from '../shared/goods.js'
import {arms} from '../shared/weapons.js'
import {guns} from '../shared/arms.js'
import {armourKeys,armour} from '../shared/armour.js'
import {placementError,furniture} from '../shared/workshop.js'
import {works} from '../shared/works.js'

test('the yard has one of everything, once, and takes nothing back',()=>{
 const world=new World(),p=world.add('wayfarer','Wayfarer'),{w}=world,v=w.province
 const at={x:-19638.5,z:-774.5},fire={id:++w.serial,kind:'camp',...at,y:2.18,r:0,owner:p.id,done:true,paid:{wood:2}}
 v.builds.push(fire);p.travel={...at,y:2.2,yaw:0,pitch:0,steps:0};delete p.district;found(world,p,fire).name='Bear Landing'
 v.builds.push({id:++w.serial,kind:'cottage',x:-19645,z:-785,y:4.13,r:0,owner:p.id,done:true})
 p.gear.maul=2;p.gold=9000
 const {row,bays}=stock(world,p),rack=Object.assign({},...row.map(b=>b.rack||{}))
 assert.equal(row.length,4);for(const k of cargoKeys)assert.ok(row.some(b=>b.goods[k]>0),k)
 for(const k of [...Object.keys(arms),...Object.keys(guns),...armourKeys.filter(k=>!armour[k].free)])assert.equal(!!rack[k],k!=='maul',k)
 assert.equal(p.gold,9000);assert.deepEqual(bays.flatMap(b=>b.furniture.map(f=>f.kind)).sort(),Object.keys(furniture).filter(k=>furniture[k].group==='Stations').sort());assert.ok(!v.builds.find(b=>b.kind==='cottage').furniture,'their house is left alone')
 for(const b of bays)for(const f of b.furniture)assert.equal(placementError(b,f),'')
 p.travel={x:row[0].x,z:row[0].z+2,y:row[0].y,yaw:0,pitch:0,steps:0};delete p.district
 assert.equal(nearby(w,p).find(o=>o.id===row[0].id).name,kit[0].label);assert.ok(works.largeChest)
 world.action(p,{type:'goods',op:'draw',id:row[0].id,key:'musket'});assert.equal(p.gear.musket,1)
 world.action(p,{type:'goods',op:'move',from:'chest',to:'pack',id:row[0].id,key:'powder',n:10})
 const builds=v.builds.length,serial=w.serial;row[0].goods.stone=5;stock(world,p)
 assert.equal(v.builds.length,builds);assert.equal(w.serial,serial);assert.equal(row[0].goods.powder,40);assert.equal(row[0].goods.stone,5)
 assert.ok(!row[0].rack.musket,'they have that one');assert.equal(p.goods.powder,10)
})
