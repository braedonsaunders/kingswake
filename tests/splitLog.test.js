import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {burden} from '../shared/goods.js'

for(const [k,n] of [['maple',1],['gum',2]])test('a pack with space for only the timber leaves the entire '+k+' log for the next swing',()=>{
 const lake=new World(),p=lake.add('birch','Birch'),{w}=lake
 const x=-19640,z=-770,y=lake.atlas.height(x,z)
 p.travel={x,z,y,yaw:0,pitch:-.3,steps:0}
 p.tool='axe';delete p.district;w.time=790
 p.goods.wood=193
 assert.equal(burden(p).weight,388)
 const logs=w.province.logs
 logs.last={id:'last',x,z:z-2.35,y,dx:0,dz:-1,at:780,hits:1,wood:6,[k]:n}
 const split=()=>lake.action(p,{type:'expedition',op:'attack'})
 split()
 assert.equal(logs.last.hits,1)
 assert.equal(p.goods.wood,193)
 assert.equal(p.goods[k],0)
 p.goods.wood--;w.time+=2;split()
 assert.equal(logs.last,undefined)
 assert.equal(p.goods.wood,198)
 assert.equal(p.goods[k],n)
})
