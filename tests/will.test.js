import test from 'node:test'
import assert from 'node:assert/strict'
import {will,spend} from '../shared/will.js'

test('Will cannot be spent asleep, twice or with a bad amount',()=>{
 const p={}
 assert.deepEqual(will(p),{now:100,max:100,awake:false})
 assert.equal(spend(p,1),false)
 p.awakened=true
 for(const n of [0,-5,NaN,Infinity,'2',101])assert.equal(spend(p,n),false)
 assert.ok(spend(p,100))
 assert.equal(spend(p,1),false)
 assert.equal(will(p).now,0)
})

import {World} from '../server/world.js'
import {launch} from '../shared/skiffs.js'
import {cutPoint} from '../shared/spells.js'
const ticks=(lake,n)=>{while(n--)lake.tick()}
function canoe(lake,p,i=0){
 const {x,z}=cutPoint(6,2),id='own.1'
 const v=lake.w.province
 ;(v.skiffs??={})[id]=launch(x,z,1.995)
 p.travel={x,z,y:-.5,row:id,seat:i,yaw:1.995,pitch:0,steps:0}
}
test('both seats wake on the real water, once, without losing the oars',()=>{
 const lake=new World(),a=lake.add('a','A'),b=lake.add('b','B')
 canoe(lake,a);canoe(lake,b,1)
 const {x,z}=a.travel,h=lake.atlas.height(x,z)
 assert.ok(h<0)
 ticks(lake,190)
 assert.ok(a.wisp&&b.wisp&&!a.awakened)
 ticks(lake,60)
 assert.ok(a.awakened&&b.awakened)
 assert.equal(a.travel.row,b.travel.row)
 assert.equal(lake.atlas.height(x,z),h)
 a.will=2;ticks(lake,15)
 assert.ok(a.will<10&&!a.waking)
})
for(const place of ['boat','fire'])test('old save past the Cut at a quiet '+place+' keeps its possessions through 1200 ticks',()=>{
 const orig=new World(),o=orig.add('a','A')
 delete o.awakened;o.breath=57;o.gifts={packscent:{at:123}};o.blood='packscent'
 o.jobs.done['shanty.cut']=1;o.gear.coat=1;o.gear.bow=1;o.goods.gold=37
 if(place==='boat'){
  canoe(orig,o)
  Object.assign(orig.w.province.skiffs['own.1'],{x:8500,z:120})
  Object.assign(o.travel,{x:8500,z:120})
 }else orig.w.province.builds.push({kind:'camp',owner:o.id,done:true,id:902,x:o.travel.x,z:o.travel.z,y:o.travel.y})
 const save=w=>JSON.parse(JSON.stringify(w.save()))
 const lake=new World(save(orig)),p=lake.add('a','A')
 assert.equal(will(p).now,57);assert.ok(!('breath'in p))
 ticks(lake,1200)
 assert.ok(p.awakened)
 const again=new World(save(lake)),a=again.add('a','A')
 assert.ok(a.awakened&&a.gear.coat&&a.gear.bow&&a.gifts.packscent)
 assert.equal(a.goods.gold,37)
 assert.equal(a.ship.hull,o.ship.hull)
})
