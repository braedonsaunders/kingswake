import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial} from 'three'
import {lines} from '../src/shipLines.js'
import {prizeRig} from '../src/prizeRig.js'
import {Mason} from '../src/portsMason.js'
import {encounter} from './prizeFixture.mjs'
import {trainedGun} from '../shared/hullDeck.js'
import {range,specs} from '../shared/navy.js'

test('Brass Tooth drops a pot from the actual cup onto the warned bubbles',()=>{
 const {e,s,act,f,run}=encounter('ox',{winter:true,hull:'liner',time:1080})
 assert.equal(specs(e).deck,'pot')
 act('pursue')
 s.anchor=true
 for(let i=0;i<160;i++){
  const mark=e.ruse.bubbles?.find(a=>a.id===s.id)
  const from=mark&&trainedGun(e,specs(e),'deck',0,mark)
  run(1)
  const shot=f.shots.find(b=>b.id===e.id&&b.bank==='deck')
  if(!shot)continue
  assert.equal(shot.kind,'pot')
  assert.equal(shot.quarry,s.id)
  assert.ok(Math.abs(shot.y-from.y)<.01)
  const d=shot.v*(shot.life-.06-shot.age)
  assert.ok(range(mark,{x:shot.x+d*Math.sin(shot.yaw),z:shot.z-d*Math.cos(shot.yaw)})<.01)
  return
 }
 assert.fail('No shot on the first pass')
})

test('The valves go dark, the vent bank loses pressure, and the moving chains drop out at distance',()=>{
 const ship={hull:'liner',hunt:'ox',fit:{},yaw:.7,ruse:{stage:0}}
 const b=new Mason(),fine=new Mason(),root=new Group(),k=lines(ship)
 const palette={brass:new MeshStandardMaterial()}
 const move=prizeRig(b,k,ship,[],root,palette,fine)
 for(const batch of [...Object.values(b.batches),...Object.values(fine.batches)]){
  assert.ok(batch.vertices.subarray(0,batch.count*11).every(Number.isFinite))
 }
 const [chains,pressure,steam]=root.children
 move(ship,1,4)
 assert.ok(chains.visible&&pressure.visible&&steam.visible)
 const all=steam.geometry.instanceCount,angle=chains.rotation.x
 ship.ruse.stage=1
 move(ship,3,10)
 assert.notEqual(angle,chains.rotation.x)
 assert.ok(!pressure.visible&&all>0)
 ship.ruse.stage=2
 move(ship,4,400)
 assert.equal(steam.geometry.instanceCount,all/2)
 assert.ok(!chains.visible)
 ship.ruse.broken=true
 move(ship,5,4)
 assert.ok(!pressure.visible&&!steam.visible)
})

test('One throwing arm alternates between two helms, with one release per pass',async()=>{
 const {trial}=await import('./prizeTrials.mjs')
 const seen=new Set(),casts=new Map()
 const {stats}=await trial('ox','pair',0,{observe:({e,f})=>{
  for(const b of f.shots){
   if(b.id!==e.id||b.bank!=='deck'||seen.has(b.n))continue
   seen.add(b.n)
   assert.equal(b.kind,'pot')
   assert.ok(!casts.has(e.ruse.pass),'Two shots from one arm')
   casts.set(e.ruse.pass,b.quarry)
  }
 }})
 assert.equal(stats.result,'won')
 assert.ok(casts.size>=2)
 assert.equal(new Set(casts.values()).size,2)
})
