import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {SCOLLARD_ID,scollardTollSmithy,scollardTollState} from '../shared/settle/scollardTollSmithy.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {roadAt} from '../shared/roads.js'

test('Scollard Corduroy Toll-Gate & Mail Smithy is ON by default, voiced, dry on Highway 64, and em-dash free',()=>{
 const site=siteById.get(SCOLLARD_ID)
 assert.ok(site,'scollard-toll-smithy must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'road')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 assert.ok(keeps['scollard-mail-horseshoe'],'scollard-mail-horseshoe keep must exist in shared/keeps.js')

 const atlas=loadAtlas()
 const hCenter=atlas.height(site.x,site.z)
 assert.ok(hCenter>10,`Scollard yard must sit dry above lake level (got ${hCenter})`)
 const roadHit=roadAt(site.x,site.z-15.5)
 assert.ok(roadHit,'Highway 64 centerline must run right through local z = -15.5 m')

 for(const file of [
  'shared/settle/scollardTollSmithy.js',
  'src/settle/scollardTollSmithyArt.js'
 ]){
  const txt=readFileSync(file,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${file} must not contain em dashes`)
 }
 assert.equal(scollardTollSmithy.buildings.length,4)
})

test('Scollard counterweight toll-bar and leather forge bellows animate deterministically',()=>{
 const closed=scollardTollState(0,0,0)
 const open=scollardTollState(0,1,0)
 assert.ok(open.barAngle>closed.barAngle+.7,'Opening the toll-bar must swing upward cleanly')
 const calm=scollardTollState(1.2,0,0)
 const flared=scollardTollState(1.2,0,1)
 assert.ok(flared.forgeHeat>calm.forgeHeat,'Pumping the bellows must increase forge heat')
 assert.ok(flared.bellows>=0&&flared.bellows<=1)
})
