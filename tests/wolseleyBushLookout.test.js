import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {LOOKOUT_ID,wolseleyBushLookout,wolseleyLookoutState} from '../shared/settle/wolseleyBushLookout.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'

test('Wolseley Bush-Cruiser Lookout is ON by default, voiced, dry on ridge, and em-dash free',()=>{
 const site=siteById.get(LOOKOUT_ID)
 assert.ok(site,'wolseley-bush-lookout must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'bush')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 assert.ok(keeps['wolseley-cruiser-compass'],'wolseley-cruiser-compass keep must exist in shared/keeps.js')

 const atlas=loadAtlas()
 const hCenter=atlas.height(site.x,site.z)
 assert.ok(hCenter>18,`Wolseley Lookout ridge must sit high and dry (got ${hCenter})`)

 for(const file of [
  'shared/settle/wolseleyBushLookout.js',
  'src/settle/wolseleyBushLookoutArt.js'
 ]){
  const txt=readFileSync(file,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${file} must not contain em dashes`)
 }
 assert.equal(wolseleyBushLookout.buildings.length,3)
})

test('Wolseley lookout heliograph mirror and wind-vane animate deterministically',()=>{
 const calm=wolseleyLookoutState(0.6,0)
 const flashed=wolseleyLookoutState(0.6,1)
 assert.ok(Number.isFinite(calm.mirrorYaw)&&Number.isFinite(calm.vaneYaw))
 assert.ok(flashed.mirrorGlint>=calm.mirrorGlint,'Pulling the signal lanyard must boost heliograph glint')
})
