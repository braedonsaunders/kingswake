import {loadBuilder} from '../src/siteBuilders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {settleSites} from '../shared/settle/index.js'
import {buildingSpec,buildTalk,folkOf} from '../shared/settle/kit.js'
import {villageCasts} from '../shared/villageCasts.js'
import {reserveAt} from '../shared/reserves.js'
import {dug} from '../shared/fairways.js'
import {customBuildings,customProps} from '../src/settle/registry.js'

await loadBuilder('roadside')
const roads=settleSites.filter(s=>s.settle.roadside)
test('the restored plans keep their shops, specialist art and working days',()=>{
 const casts=new Map()
 villageCasts(roads,c=>casts.set(c.id,c))
 const buildings=roads.flatMap(s=>s.settle.buildings||[])
 assert.equal(roads.length,458)
 assert.equal(buildings.length,499)
 assert.equal(buildings.filter(b=>buildingSpec(b).open).length,285)
 assert.equal(new Set(roads.map(s=>s.settle.race)).size,7)
 for(const s of roads){
  const p=s.settle
  assert.ok(!reserveAt(s.x,s.z),s.id)
  assert.ok(!dug.some(q=>Math.hypot(s.x-q.x,s.z-q.z)<q.r+p.r),s.id)
  for(const b of p.buildings||[])if(b.custom)assert.ok(customBuildings.has(b.custom),b.custom)
  for(const b of p.props||[])if(b.custom)assert.ok(customProps.has(b.custom),b.custom)
  for(const o of folkOf(p)){
   const id=s.id+'.'+o.id
   assert.ok(casts.get(s.id)?.people.some(q=>q.person===o),id)
   assert.ok(o.day?.length,id)
   if(p.people?.includes(o)){
    assert.ok(o.lines?.hello?.length,id)
    assert.ok(buildTalk(p,o).nodes.first.line,id)
   }
  }
 }
})

for(const n of [1,2])test('a pre-road lake keeps its people, belongings and discovery book for 1200 ticks, lake '+n,()=>{
 const old=new World()
 for(let i=0;i<n;i++){
  const p=old.add('keeper'+i,'Keeper '+i)
  p.keeps=['glass','pan']
  p.gold=311+i
  p.goods.wood=7+i
 }
 const saved=JSON.parse(JSON.stringify(old.save()))
 const v=saved.w.province
 v.sites={found:{'west-arm-ferry.fare':true},open:{}}
 if(n===2)v.sites.state={'casimir-saw-camp.saw':{c:.25}}
 const restored=new World(saved)
 for(let i=0;i<n;i++)restored.add('keeper'+i,'Keeper '+i)
 for(let i=0;i<1200;i++)restored.tick()
 const again=restored.save()
 for(let i=0;i<n;i++){
  const p=again.people['keeper'+i]
  assert.ok(p.ship)
  assert.deepEqual(p.keeps,['glass','pan'])
  assert.equal(p.gold,311+i)
  assert.equal(p.goods.wood,7+i)
 }
 assert.ok(again.w.province.sites.found['west-arm-ferry.fare'])
 if(n===2)assert.equal(again.w.province.sites.state['casimir-saw-camp.saw'].c,.25)
})
