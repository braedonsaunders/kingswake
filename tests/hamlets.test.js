import test from 'node:test'
import assert from 'node:assert/strict'
import {settleSites} from '../shared/settle/index.js'
import {planPlace,buildingSpec,buildSeed,folkOf,roofsOf} from '../shared/settle/kit.js'
import {frame} from '../shared/settle/frame.js'
import {from} from '../shared/plan.js'

test('the raid leaves eleven homes, two survivors and a clear beach',()=>{
 const bay=settleSites.find(s=>s.id==='shanty-bay')
 assert.deepEqual(bay.survivors.map(p=>p.id),['annis','pip'])
 assert.equal(folkOf(bay.settle).length,25)
 assert.equal(bay.settle.buildings.filter(b=>['house','cabin'].includes(b.type)).length,11)
 for(const o of bay.solids){
  const r=o.r||Math.hypot(o.w,o.d)/2
  assert.ok(o.x+r< -20||o.x-r>0||o.z+r<26||o.z-r>40)
 }
 assert.deepEqual(folkOf(settleSites.find(s=>s.id==='big-cut').settle).map(p=>p.id),['dorn'])
})
test('as the roof and walls fall, only the surviving frame stops a walker',()=>{
 for(const race of ['human','elf','orc','gral','vesk','dwarf']){
  let previous=Infinity
  for(const ruin of [.1,.5,1]){
   const b={id:'test',type:'house',ruin,x:2,z:1,a:.63}
   const site=planPlace({id:'burn',name:'Burn',race,size:'stop',x:0,z:0,r:20,buildings:[b],people:[],household:{size:'curio'}})
   assert.equal(site.settle.race,race)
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

test('each of the six town kits can raise and burn the same hamlet',async()=>{
 await import('../tools/solidBake.mjs')
 const {Mason}=await import('../src/portsMason.js')
 const {croft}=await import('../src/settle/buildings.js')
 const roofs=new Set()
 for(const race of ['human','elf','orc','gral','vesk','dwarf']){
  for(const type of ['house','inn','smithy','boathouse','netshed','barn','store','leanto','tent']){
   let previous=Infinity
   for(const ruin of [0,.1,.5,1]){
    const m=new Mason(),kit={doors:[],chimneys:[],part(draw){draw(new Mason());return {userData:{}}}}
    croft(m,{id:type,type,x:0,z:0,open:true,ruin},0,{id:'hamlet',race},kit)
    let count=0
    for(const g of Object.values(m.batches)){
     assert.ok(g.vertices.subarray(0,g.count*11).every(Number.isFinite),race+' '+type+' '+ruin)
     count+=g.used
    }
    if(type==='house'&&!ruin)roofs.add(count)
    if(ruin===.5&&type==='house')assert.ok(count<previous)
    previous=count
   }
  }
 }
 assert.equal(roofs.size,6)
})

test('both ferrymen turn with the bar on both legs and stand still at the ends',async()=>{
 const {casts,worldPose}=await import('../shared/population.js')
 const {FERRY_ID,westArmFerryPose,westArmScowFloor,barTurn,spindleZ}=await import('../shared/westArmFerry.js')
 const cast=casts.find(c=>c.id===FERRY_ID&&c.people.some(p=>p.deckPose))
 const crew=cast.people.filter(p=>p.deckPose)
 assert.equal(crew.length,2)
 for(let time=600;time<690;time+=.5){
  const pose=westArmFerryPose(time)
  for(const p of crew){
   const q=worldPose(cast,p,{time,province:{sites:{state:{}}}},null)
   const a=barTurn(pose)+p.bar*Math.PI
   if(!pose.docked){
    const dx=q.x-pose.x+.29*pose.dir*Math.sin(a)
    const dz=q.z-pose.z-spindleZ+.29*pose.dir*Math.cos(a)
    assert.ok(Math.abs(dx-1.16*Math.cos(a))<.05)
    assert.ok(Math.abs(dz+1.16*Math.sin(a))<.05)
   }
   assert.ok(Math.abs(q.y-westArmScowFloor(q.x,q.z,q.y,.62,time))<.02)
   if(pose.docked)assert.equal(q.clip,'idle')
   assert.ok(p.mobile)
  }
 }
})

test('a canoe carries a single paddle at each thwart and follows the old seats',async()=>{
 await import('../tools/solidBake.mjs')
 const {Group}=await import('three')
 const {seats}=await import('../shared/skiffs.js')
 const {paddles}=await import('../src/birch.js')
 const canoe=new Group()
 paddles(canoe)
 assert.equal(canoe.blades.length,2)
 assert.notEqual(canoe.grips[0].parent,canoe.second.grips[0].parent)
 canoe.oars(1,1,0,1,2,0,true)
 for(const [i,v] of canoe.blades.entries()){
  const p=v.parent.position
  assert.ok(Math.abs(p.z+seats[i].u+.32)<.001)
  assert.ok(i?p.x>0:p.x<0)
 }
})

test('the Quiet Acre and the Salt Stair seat people where the beds and benches are',async()=>{
 await import('../tools/solidBake.mjs')
 const {placesIn}=await import('../shared/settle/interiors.js')
 const {Mason}=await import('../src/portsMason.js')
 const {croft}=await import('../src/settle/buildings.js')
 for(const [id,n] of [['quiet-acre',7],['salt-stair',6]]){
  const s=settleSites.find(o=>o.id===id),b=s.settle.buildings[0]
  const m=new Mason(),kit={chimneys:[],doors:[],part(draw){draw(new Mason());return {userData:{}}}}
  croft(m,b,0,s.settle,kit)
  const {seats}=placesIn(b,buildingSpec(b))
  assert.equal(seats.length,n)
  assert.equal(m.goods.seats.length,n)
  for(const q of seats){
   const point=from(b,q.x,q.z)
   assert.ok(m.goods.seats.some(([x,y,z,a])=>Math.hypot(x-point.x,z-point.z)<.001&&Math.abs(a-b.a-q.a)<.001))
  }
  if(id==='quiet-acre'){
   const graves=s.settle.props.find(p=>p.id==='graves')
   assert.equal(s.solids.filter(q=>q._prop===graves).length,7)
   assert.equal(graves.boards[3],'HOB MARLOE')
   assert.ok(kit.chimneys.some(q=>q.always))
  }else{
   assert.equal(kit.doors.length,0)
   assert.equal(s.solids.filter(q=>q._b===b).length,9)
  }
 }
})
