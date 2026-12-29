import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {journeys,placement} from '../shared/wayfarers.js'
import {tickTraffic,hitRoad} from '../server/wayfarers.js'
import {harm,neighbours} from '../server/citizens.js'
import {siteById} from '../shared/sites.js'
import {tidings} from '../shared/tidings.js'

const pair=()=>{const heard=[],world=new World(undefined,m=>heard.push(m)),a=world.add('aa','Anne'),b=world.add('bb','Bo');for(const p of [a,b])p.first={s:9};return {world,a,b,heard}}
test('two people meet the same traveller in the same place, and one finishes what the other began',()=>{
 const {world,a,b}=pair(),j=journeys.find(j=>j.kind==='horse')
 world.w.time=605;const v=placement(j,605);a.travel={...v,x:v.x+3};b.travel={...v,x:v.x-3}
 tickTraffic(world);const t=world.traffic.get(j.id)
 // Everybody is told the same: the picture of the road is made once.
 const tale=tidings();tale.look(world.snap());assert.equal(tale.since(0),tale.since(0))
 const e=()=>({id:j.id,hp:world.w.roadBook?.[j.id]?.hp})
 hitRoad(world,e(),a,20);const left=e().hp;assert.ok(left>0,'still up after the first shot')
 hitRoad(world,e(),b,left);assert.equal(e().hp,0)
 assert.equal((world.w.province.bodies||[]).filter(o=>o.actor===j.id).length,1,'one body')
})
test('two people wound the same villager',()=>{
 const {world,a,b}=pair();let hit=0
 for(const s of siteById.values())if(s.settle?.size==='village'&&hit<3){
  for(const h of [9,13,17]){
   world.w.time=h*100;const at={x:s.x,z:s.z,y:world.atlas.height(s.x,s.z),yaw:0,pitch:0,steps:0};a.travel={...at};b.travel={...at,x:at.x+4}
   const seenA=neighbours(world,a.travel),seenB=neighbours(world,b.travel),t=seenA.find(t=>t.key.includes(s.settle.id)&&seenB.some(o=>o.key===t.key));if(!t)continue
   const same=seenB.find(o=>o.key===t.key);assert.deepEqual([t.x,t.y,t.z],[same.x,same.y,same.z])
   const first=harm(world,a,t,30,null,seenA,()=>true).hp,then=harm(world,b,same,30,null,seenB,()=>true).hp
   assert.equal(then,first-30);hit++;break
  }
 }
 assert.ok(hit>=3,hit+' villages with somebody to hit')
})

import {district} from '../shared/streets.js'
import {streetPeople} from '../server/citizens.js'
import {justiceAction,jurisdiction,finishJustice} from '../server/justice.js'
import {streetTime,stopped} from '../shared/rounds.js'

test('a greeting freezes one schedule for both observers and the watch, then expires',()=>{
 const {world,a,b}=pair(),w=world.w,law=w.province.justice
 w.time=700
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='west'))
 const t=streetPeople(d,w).find(t=>t.walk&&jurisdiction(world,t))
 assert.ok(t)
 const hail=p=>justiceAction(world,p,{op:'greet',key:t.key})
 a.travel={...t,x:t.x+10};hail(a);assert.ok(!law.stops)
 a.travel={...t,x:t.x+.5};b.travel={...t,x:t.x-.5}
 hail(a);hail(b)
 const stop=stopped(law,t.key,w.time)
 assert.equal(stop.by,a.id)
 w.time+=3
 const remote=JSON.parse(JSON.stringify({time:w.time,province:{justice:law},shops:w.shops}))
 for(const state of [w,remote]){
  const still=streetPeople(d,state).find(o=>o.key===t.key)
  assert.deepEqual([still.x,still.z],[t.x,t.z])
  assert.equal(streetTime(state.province.justice,t.key,w.time),700)
 }
 assert.equal(streetTime(law,t.key,stop.until),700)
 assert.ok(streetTime(law,t.key,stop.until+.1)>700)
 w.time+=23;finishJustice(world)
 assert.ok(!law.stops[t.key])
 assert.equal(streetTime(law,t.key,w.time),w.time)
})
