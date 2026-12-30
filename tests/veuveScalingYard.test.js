import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {VEUVE_YARD_ID,veuveScalingYard,veuveHoistState} from '../shared/settle/veuveScalingYard.js'
import {keeps} from '../shared/keeps.js'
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
 assert.ok(keeps['veuve-cullers-rule'],'veuve-cullers-rule keep must exist in shared/keeps.js')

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
 assert.equal(veuveScalingYard.buildings.length,4)
})

test('Veuve timber boom-crane hoist and branding brazier animate deterministically',()=>{
 const calm=veuveHoistState(0.5,0,0)
 const boosted=veuveHoistState(0.5,1,1)
 assert.ok(Number.isFinite(calm.jibYaw)&&Number.isFinite(calm.cableDrop))
 assert.ok(boosted.brandHeat>calm.brandHeat,'Branding boost must increase brazier heat')
 assert.ok(boosted.cableDrop>1.2&&boosted.cableDrop<4.2)
})
