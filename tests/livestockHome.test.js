import test from 'node:test'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {partOf} from '../shared/holds.js'
import {owns,holdTool} from '../shared/kit.js'
import {createYardHerd,stepYardHerd,holdingFeed,segsCross} from '../shared/yardHerd.js'

test('30 animals in a yard update well under 1 ms per frame',()=>{
 const herd=createYardHerd('sheepfold',30,42,{
  minX:-9,maxX:9,minZ:-7,maxZ:7,
  fences:[{ax:-4,az:0,bx:3,bz:0}]
 })
 assert.equal(herd.animals.length,30)
 // Warm up JIT before timing.
 for(let i=0;i<60;i++)stepYardHerd(herd,1/60,600+i/60,{watch:{x:0,z:8}})
 const times=[]
 for(let i=0;i<240;i++){
  const t0=performance.now()
  stepYardHerd(herd,1/60,610+i/60,{feeder:i<120?{x:0,z:7.5}:null,watch:{x:0,z:7.5}})
  times.push(performance.now()-t0)
 }
 times.sort((a,b)=>a-b)
 const mean=times.reduce((a,b)=>a+b,0)/times.length
 const p95=times[Math.floor(times.length*.95)]
 assert.ok(mean<1,`mean frame time ${mean.toFixed(3)} ms exceeded 1 ms`)
 assert.ok(p95<1,`p95 frame time ${p95.toFixed(3)} ms exceeded 1 ms`)
 for(const a of herd.animals){
  assert.ok(a.x>=herd.layout.minX+a.r&&a.x<=herd.layout.maxX-a.r,'inside X fence')
  assert.ok(a.z>=herd.layout.minZ+a.r&&a.z<=herd.layout.maxZ-a.r,'inside Z fence')
 }
})

test('animals walk round interior fences without ever crossing or getting stuck',()=>{
 // Case 1: centre fence with openings on both sides.
 const fence={ax:-3.2,az:0,bx:3.2,bz:0}
 const herd=createYardHerd('sheepfold',8,7,{
  minX:-6.5,maxX:6.5,minZ:-5.5,maxZ:5.5,
  fences:[fence],boxes:[],circles:[]
 })
 herd.animals.forEach((a,i)=>{
  a.x=-2.2+i*.6;a.z=-3.2;a.vx=a.vz=0
 })
 let crossed=0
 for(let f=0;f<1500;f++){
  const prev=herd.animals.map(a=>[a.x,a.z])
  stepYardHerd(herd,1/30,600+f/30,{feeder:{x:0,z:4.8}})
  for(let i=0;i<herd.animals.length;i++){
   const [px,pz]=prev[i],a=herd.animals[i]
   if(segsCross(px,pz,a.x,a.z,fence.ax,fence.az,fence.bx,fence.bz))crossed++
  }
 }
 assert.equal(crossed,0,'no animal may cross a fence segment')
 for(const a of herd.animals){
  assert.ok(a.z>1.2,`animal ${a.i} walked round fence to reach +Z side (z=${a.z.toFixed(2)})`)
 }

 // Case 2: fence touching the left outer rail — must route round the open right end.
 const wallFence={ax:-6.5,az:0,bx:2.2,bz:0}
 const herd2=createYardHerd('pigsty',4,11,{
  minX:-6.5,maxX:6.5,minZ:-5.5,maxZ:5.5,
  fences:[wallFence],boxes:[],circles:[]
 })
 herd2.animals.forEach((a,i)=>{a.x=-4+i*.8;a.z=-3;a.vx=a.vz=0})
 let crossed2=0
 for(let f=0;f<1800;f++){
  const prev=herd2.animals.map(a=>[a.x,a.z])
  stepYardHerd(herd2,1/30,600+f/30,{feeder:{x:-3,z:4.8}})
  for(let i=0;i<herd2.animals.length;i++){
   const [px,pz]=prev[i],a=herd2.animals[i]
   if(segsCross(px,pz,a.x,a.z,wallFence.ax,wallFence.az,wallFence.bx,wallFence.bz))crossed2++
  }
 }
 assert.equal(crossed2,0,'no animal may cross wall-anchored fence')
 for(const a of herd2.animals){
  assert.ok(a.z>1.2,`animal ${a.i} routed round open right end (z=${a.z.toFixed(2)})`)
 }
})

test('animals settle and sleep at night, and wake cleanly at morning',()=>{
 assert.equal(partOf(600),'work')
 assert.equal(partOf(1900),'night')
 assert.equal(partOf(2310),'morning')

 const herd=createYardHerd('henHouse',30,19,{minX:-8,maxX:8,minZ:-6,maxZ:6})
 // Daytime: awake.
 for(let f=0;f<180;f++)stepYardHerd(herd,1/30,600+f/30)
 assert.ok(herd.animals.every(a=>a.sleep<.05),'awake during work hours')

 // Night: walk to sheltered bed spots and sleep.
 for(let f=0;f<1200;f++)stepYardHerd(herd,1/30,1900+f/30)
 for(const a of herd.animals){
  assert.ok(a.sleep>.95,`animal ${a.i} sleeping at night (${a.sleep.toFixed(2)})`)
  assert.ok(a.sit>.95,`animal ${a.i} lying down at night (${a.sit.toFixed(2)})`)
  assert.ok(a.speed<.05,`animal ${a.i} still while sleeping (${a.speed.toFixed(2)})`)
 }

 // Morning: wake up.
 for(let f=0;f<300;f++)stepYardHerd(herd,1/30,2310+f/30)
 assert.ok(herd.animals.every(a=>a.sleep<.1),'awake again at morning')
})

test('holding grain in hand calls awake animals to the fence, while empty hands do not',()=>{
 const p={tool:'hands',gear:{},goods:{grain:0}}
 assert.equal(owns(p,'grain'),false)
 assert.equal(holdTool(p,'grain'),false)
 assert.equal(holdingFeed(p),false)

 p.goods.grain=3
 assert.equal(owns(p,'grain'),true)
 assert.equal(holdTool(p,'grain'),true)
 assert.equal(p.tool,'grain')
 assert.equal(holdingFeed(p),true)

 // Running out of grain stops counting as holding feed.
 p.goods.grain=0
 assert.equal(holdingFeed(p),false)
 // Carrying farm hay also counts as holding feed.
 assert.equal(holdingFeed({tool:'hands',farm:{carry:'hay'}}),true)

 const herd=createYardHerd('byre',12,5,{minX:-8,maxX:8,minZ:-6,maxZ:6})
 // Start everyone near the back of the yard.
 herd.animals.forEach((a,i)=>{a.x=-5+i*.85;a.z=-3.5;a.vx=a.vz=0})
 const gatePt={x:0,z:6.6}
 const meanDist=()=>herd.animals.reduce((s,a)=>s+Math.hypot(a.x-gatePt.x,a.z-gatePt.z),0)/herd.animals.length
 const before=meanDist()

 // Empty-handed observer at the gate: herd does not stampede to the gate.
 for(let f=0;f<300;f++)stepYardHerd(herd,1/30,700+f/30,{watch:gatePt})
 const noFeedDist=meanDist()
 assert.ok(noFeedDist>4.5,`without feed animals stay spread out (dist=${noFeedDist.toFixed(2)})`)

 // Now the person at the gate holds feed.
 for(let f=0;f<600;f++)stepYardHerd(herd,1/30,720+f/30,{feeder:gatePt,watch:gatePt})
 const fedDist=meanDist()
 assert.ok(fedDist<before-4,`feed brings the herd to the fence (${before.toFixed(2)} -> ${fedDist.toFixed(2)})`)
 assert.ok(herd.animals.every(a=>a.z>1.5&&a.up>.25),'every animal gathered near front fence with head up')
})
