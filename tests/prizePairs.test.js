import test from 'node:test'
import assert from 'node:assert/strict'
import {boats,trial} from './prizeTrials.mjs'
import {encounter} from './prizeFixture.mjs'
import {boardTrial} from './prizeBoard.mjs'
import {rigged,seaPrizes} from '../shared/seaPrizes.js'
for(const [id,[hull,time]] of Object.entries(boats)){
 const part=seaPrizes[id]
 test(part.ship+' · three passes alone or together, every helm shares the prize',async()=>{
  for(const mode of ['solo','pair']){
   const stages=new Set()
   const {p,s,stats}=await trial(id,mode,0,{observe:({e})=>stages.add(e.ruse.stage)})
   assert.equal(stats.result,'won',JSON.stringify(stats))
   assert.deepEqual([...stages],[0,1,2])
   assert.ok(stats.loss.every(n=>n>0))
   assert.ok(p.seaPrizes[id]&&rigged(s,id))
   for(const [seen,missed] of stats.warnings)assert.equal(missed,Math.floor((seen+1)/3))
  }
 })
 test(part.ship+' · ordinary sword and guard to the colours',async()=>{
  const stats=await boardTrial(id)
  assert.equal(stats.captain,part.captain)
  assert.equal(stats.result,'won',JSON.stringify(stats))
 })
 test(part.ship+' · turning down a hunt leaves it on passage',()=>{
  const {e,offer,act,p}=encounter(id,{time,hull})
  assert.equal(offer().op,'pursue')
  act('snatch')
  assert.ok(!e.ruse&&!p.seaPrizes?.[id])
 })
}
test('The pennant draws a pursuer off and the scales spend a broadside directing a captain',()=>{
 const {w,p,e,s,act}=encounter('raid',{time:122,hull:'swift'})
 p.seaPrizes={raid:true,assize:true}
 e.quiet=false
 const use=key=>{act('fitting',{key});act('fitting',{key})}
 use('raid');assert.equal(e.decoy.until,w.w.time+16)
 const escort={...s,escort:p.id}
 p.ships=[escort]
 use('assize')
 assert.equal(escort.signal,'Attack');assert.equal(escort.quarry,e.id)
 assert.equal(Math.max(s.ready.left,s.ready.right),w.w.time+11)
})
test('The spindle needs firm ground and the drum only hauls a ship ready to board',()=>{
 const {s,w,e,act,p,run}=encounter('queen',{time:1140,hull:'brig',distance:100})
 p.seaPrizes={queen:true,needle:true}
 const use=key=>act('fitting',{key})
 use('queen');use('queen');assert.ok(!s.winch)
 e.hp=1;use('queen');assert.equal(s.winch.id,e.id)
 run(1)
 assert.ok(Math.hypot(s.x-e.x,s.z-e.z)<100)
 use('needle');use('needle')
 assert.ok(!s.spindle)
 const old=w.atlas.height
 try{
  s.yaw=0
  w.atlas.height=(x,z)=>x>s.x+15?1:-30
  use('needle')
  assert.equal(s.spindle.side,1)
 }finally{w.atlas.height=old}
})
test('Old Kiln saves another burning ship. Reed puts a lookout up for both crews.',()=>{
 const {w,s,p,act}=encounter('match',{time:900,hull:'scow'})
 const other=w.add('friend','Tess')
 Object.assign(other,{travel:null,shipless:false})
 Object.assign(other.ship,{x:s.x+52,z:s.z,fire:7,active:true})
 p.seaPrizes={match:true,bellows:true}
 for(const key of ['match','bellows'])for(let i=0;i<2;i++)act('fitting',{key})
 assert.equal(other.ship.fire,0)
 assert.equal(other.ship.birdUntil,w.w.time+28)
 assert.equal(s.birdUntil,other.ship.birdUntil)
})
