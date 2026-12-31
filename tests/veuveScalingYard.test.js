import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {
 VEUVE_YARD_ID,veuveScalingYard,veuveHoistState,
 veuveYardGagState,veuveHoistSabotage,veuveWeighOutcome,veuveBrandOutcome
} from '../shared/settle/veuveScalingYard.js'
import {keeps} from '../shared/keeps.js'
import {cargoNames} from '../shared/goods.js'
import {loadAtlas} from '../server/atlas.js'
import {roadAt} from '../shared/roads.js'

test('Veuve River Scaling Yard is ON by default, voiced, dry on Highway 64, and em-dash free',()=>{
 const site=siteById.get(VEUVE_YARD_ID)
 assert.ok(site,'veuve-scaling-yard must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'road')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 for(const k of ['veuve-cullers-rule','veuve-brass-poise','veuve-crooked-brand']){
  assert.ok(keeps[k],`${k} keep must exist in shared/keeps.js`)
 }

 const atlas=loadAtlas()
 const hCenter=atlas.height(site.x,site.z)
 assert.ok(hCenter>10,`Veuve Scaling Yard must sit dry above lake level (got ${hCenter})`)
 const roadHit=roadAt(site.x+16.7,site.z)
 assert.ok(roadHit,'Highway 64 North centerline must run right through local x = +16.7 m')

 for(const file of [
  'shared/settle/veuveScalingYard.js',
  'src/settle/veuveScalingYardArt.js'
 ]){
  const txt=readFileSync(file,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${file} must not contain em dashes`)
 }
 const artTxt=readFileSync('src/settle/veuveScalingYardArt.js','utf8')
 assert.equal(artTxt.includes('fillText('),false,'Veuve 3D art must use sculptural emblems, zero fillText cream boards')
 assert.equal(veuveScalingYard.buildings.length,4)
 assert.equal(veuveScalingYard.doings.some(d=>d.id==='read-scaling-board'),false,'No signboard reading doing')
})

test('Veuve live 3-act hoist comedy runs continuously and escalates when visitors kick the brake wedge',()=>{
 const calm=veuveHoistState(0.5,0,0)
 const boosted=veuveHoistState(0.5,1,1)
 assert.ok(Number.isFinite(calm.jibYaw)&&Number.isFinite(calm.cableDrop))
 assert.ok(boosted.brandHeat>calm.brandHeat,'Branding boost must increase brazier heat')
 assert.ok(boosted.cableDrop>1.2&&boosted.cableDrop<4.2)

 // Act 0: lunch-tin launches & weigh-beam bounces even at chaosLevel 0
 const act0=veuveYardGagState(8.2,0)
 assert.equal(act0.act,0)
 assert.ok(act0.tinHop>0.5,`Act 0 must launch Philémon's lunch-tin (got ${act0.tinHop})`)
 assert.ok(Math.abs(act0.beamBounce)>0.05,'Act 0 must bounce Eulalie’s weigh-beam')

 // Act 1 (the twist): baulk tips nose-down and spins like a weathervane
 const act1=veuveYardGagState(20,0)
 assert.equal(act1.act,1)
 assert.ok(act1.baulkTilt>0.3,'Act 1 twist must tilt baulk nose-down')
 assert.ok(act1.baulkSpin>1.0,'Act 1 twist must spin baulk like a weathervane')

 // Act 2: double yo-yo slip
 const act2=veuveYardGagState(30.2,0)
 assert.equal(act2.act,2)
 assert.ok(act2.tinHop>0.8,'Act 2 double yo-yo must launch lunch-tin high')

 // Visitor kicking brake-wedge escalates chaos amplitude and shouts
 const calmHop=veuveYardGagState(8.2,0).tinHop
 const wildHop=veuveYardGagState(8.2/(1+3*.55),3).tinHop
 assert.ok(wildHop>calmHop,'Chaos level 3 must amplify lunch-tin hop height')
 const sab=[1,2,3].map(lv=>veuveHoistSabotage(lv))
 assert.equal(new Set(sab.map(r=>r.line)).size,3,'Sabotage levels 1..3 must have distinct Québécois lines')
})

test('Veuve weigh-scale and branding brazier end differently each time with non-gold/non-food rewards',()=>{
 const weighs=[1,2,3,4,5].map(n=>veuveWeighOutcome(n,{isVehicle:false,hasBrassPoise:false}))
 assert.equal(new Set(weighs.map(w=>w.kind)).size,5,'Weigh-scale must have 5 distinct outcomes')
 assert.equal(weighs[2].rewardKeep,'veuve-brass-poise')
 assert.deepEqual(weighs[2].rewardGoods,{peg:2})
 assert.equal(veuveWeighOutcome(3,{hasBrassPoise:true}).rewardKeep,null)

 const brands=[1,2,3].map(n=>veuveBrandOutcome(n,{hasCrookedBrand:false,gotSmokePot:false}))
 assert.equal(new Set(brands.map(b=>b.kind)).size,3,'Branding brazier must have 3 distinct outcomes')
 assert.equal(brands[1].rewardKeep,'veuve-crooked-brand')
 assert.deepEqual(brands[2].rewardGoods,{smokepot:1})

 // Zero gold or food anywhere in finds or job rewards
 const banned=new Set(['gold','bannock','sprucebeer','fish','venison','maple','berries'])
 for(const f of veuveScalingYard.finds){
  for(const k of Object.keys(f.give||{})){
   assert.equal(banned.has(k),false,`Find ${f.id} must not reward gold/food (got ${k})`)
   assert.ok(cargoNames[k],`Find ${f.id} good ${k} must exist in shared/goods.js`)
  }
 }
 for(const j of veuveScalingYard.jobs){
  for(const k of Object.keys(j.reward||{})){
   assert.equal(banned.has(k),false,`Job ${j.id} must not reward gold/food (got ${k})`)
   assert.ok(cargoNames[k],`Job ${j.id} good ${k} must exist in shared/goods.js`)
  }
 }
})

test('Veuve French people speak short, punchy Québec French with zero history lectures',()=>{
 for(const person of veuveScalingYard.people){
  const allLines=Object.values(person.lines).flat()
  assert.ok(allLines.length>=8)
  for(const ln of allLines){
   assert.ok(ln.length<=130,`${person.id} line too long (${ln.length}): ${ln}`)
  }
  const joined=allLines.join(' ')
  assert.match(joined,/\b(pis|astheure|maudit|maudite|faque|ou-?pelaye|tabarouette|balance|grue|treuil|brasier)\b/i,
   `${person.id} must speak real Québec French`)
 }
})
