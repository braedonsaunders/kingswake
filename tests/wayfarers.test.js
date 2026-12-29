import {test} from 'node:test'
import assert from 'node:assert/strict'
import {journeys,byRoad,progress,station,placement,travelling} from '../shared/wayfarers.js'
import {roadLines,roadAt} from '../shared/roads.js'
import {siteBlocked} from '../shared/sites.js'
import {overlap} from '../shared/bodies.js'
import {start,advance,tickTraffic} from '../server/wayfarers.js'
import {World} from '../server/world.js'
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
test('a day on every road, including the five spurs, never leaving the carriageway',()=>{
 let metres=0,people=0,night=0
 for(const [i,r] of roadLines.entries())if(r[4]){
  assert.ok(byRoad.has(i))
  metres+=r.length_
  for(const j of byRoad.get(i)){
   for(let t=0;t<2400;t+=11){
    const v=placement(j,t)
    assert.ok(roadAt(v.x,v.z)?.edge<=0)
    assert.ok(!siteBlocked(v.x,v.y,v.z,{}))
    if(travelling(j,t,v)){if(t<1400)people++;else night++}
    const a=start(j,t)
    advance(a,[a.v],[],{time:t,province:{sites:{}}},.1)
    assert.ok(gap(a.v,placement(j,t+.1,a.delay))<.001)
   }
  }
 }
 const seconds=metres/(people/128)/18
 assert.ok(seconds>=40&&seconds<=60,seconds+' seconds')
 assert.ok(night<people*.33)
})
test('a stopped car in the lane is never driven through',()=>{
 for(const j of journeys){
  const t=700,a=start(j,t,t+(j.phase-100)/j.speed)
  const car={...station(j,122),kind:'car',v:0}
  for(let i=0;i<120;i++){
   advance(a,[a.v,car],[],{time:t+i/10,province:{sites:{}}},.1)
   assert.ok(!overlap(a.v,car,.04),j.id)
  }
 }
})
test('a traveller held up by a walker hands back at the same point and survives a save',()=>{
 const world=new World(),p=world.add('aa','Anne'),j=journeys[0]
 world.w.time=700;world.w.roadTime={[j.id]:700+(j.phase-300)/j.speed}
 p.travel=station(j,315);world.beats=0
 tickTraffic(world)
 for(let i=0;i<60;i++){world.w.time+=.1;tickTraffic(world)}
 const a=world.traffic.get(j.id)
 assert.ok(a.v.v===0&&a.delay)
 p.travel=null;tickTraffic(world)
 assert.ok(!world.traffic.size)
 const saved=new World(structuredClone(world.save()))
 assert.ok(gap(a.v,placement(j,saved.w.time,saved.w.roadTime[j.id]))<.001)
})
