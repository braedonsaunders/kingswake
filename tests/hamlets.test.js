import test from 'node:test'
import assert from 'node:assert/strict'
import {settleSites} from '../shared/settle/index.js'
import {planPlace,buildingSpec,buildSeed,folkOf,roofsOf} from '../shared/settle/kit.js'
import {frame} from '../shared/settle/frame.js'
import {from} from '../shared/plan.js'

test('the raid leaves eleven homes, two survivors and a clear beach',()=>{
 const bay=settleSites.find(s=>s.id==='shanty-bay')
 assert.deepEqual(folkOf(bay.settle).map(p=>p.id),['annis','pip'])
 assert.equal(bay.settle.buildings.filter(b=>['house','cabin'].includes(b.type)).length,11)
 for(const o of bay.solids){
  const r=o.r||Math.hypot(o.w,o.d)/2
  assert.ok(o.x+r< -20||o.x-r>0||o.z+r<26||o.z-r>40)
 }
 assert.deepEqual(folkOf(settleSites.find(s=>s.id==='big-cut').settle).map(p=>p.id),['dorn'])
})
test('as the roof and walls fall, only the surviving frame stops a walker',()=>{
 for(const folk of ['human','elf','orc','gral','vesk','dwarf']){
  let previous=Infinity
  for(const ruin of [.1,.5,1]){
   const b={id:'test',type:'house',ruin,x:2,z:1,a:.63}
   const site=planPlace({id:'burn',name:'Burn',folk,size:'stop',x:0,z:0,r:20,buildings:[b],people:[],household:{size:'curio'}})
   assert.equal(site.settle.folk,folk)
   assert.equal(roofsOf(site).length,ruin<.4?1:0)
   assert.equal(site.rooms.length,ruin<.4?1:0)
   const standing=frame(b,buildingSpec(b),buildSeed(b)).filter(p=>p.h>=.32)
   const solids=site.solids.filter(o=>o._b===b)
   assert.equal(standing.length,solids.length)
   for(const [i,q] of standing.entries()){
    const {x,z}=from(b,q.x,q.z)
    assert.equal(solids[i].x,x)
    assert.equal(solids[i].z,z)
    assert.equal(solids[i].a,b.a+q.a)
    assert.equal(solids[i]._h,q.h)
   }
   assert.ok(solids.length<previous)
   previous=solids.length
   if(ruin===1)assert.ok(standing.every(q=>q.post||q.stack))
  }
 }
})
