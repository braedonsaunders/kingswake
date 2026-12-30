import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {settleSites} from '../shared/settle/index.js'
import {LIME_ID,LIME_X,LIME_Z,lavigneKilnState} from '../shared/settle/lavigneLimeWorks.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {roadLines} from '../shared/roads.js'
import {reserveAt} from '../shared/reserves.js'

test('Lavigne Fieldstone Lime-Works is ON by default, voiced, dry on Highway 64, and em-dash free',()=>{
 const site=settleSites.find(s=>s.id===LIME_ID)
 assert.ok(site,'lavigne-lime-works should be registered in settleSites by default')
 assert.equal(site.x,LIME_X)
 assert.equal(site.z,LIME_Z)
 assert.ok(!reserveAt(site.x,site.z),'must stay outside all reserves')
 assert.ok(keeps['lavigne-sleigh-stone'],'warm granite sleigh-stone keep should be registered')

 // Dry flat Shield ground across the whole compound and right next to Highway 64
 const atlas=loadAtlas()
 for(const [dx,dz] of [[0,0],[0,1.5],[-15,9.5],[15.5,-4.2],[-11.5,-2.8],[13,12]]){
  const h=atlas.height(site.x+dx,site.z+dz)
  assert.ok(h>=10.0&&h<=13.0,`point (${dx},${dz}) should sit dry around 11m, got ${h}`)
 }
 let dRoad=1e9
 for(const r of roadLines){
  const line=r[3]
  for(let i=0;i<line.length;i+=2){
   const d=Math.hypot(line[i]-site.x,line[i+1]-site.z)
   if(d<dRoad)dRoad=d
  }
 }
 assert.ok(dRoad<25,`should front Highway 64 within 25 m, got ${dRoad.toFixed(1)} m`)

 // Three voiced residents (voiceAfter omitted so merge records voices)
 const people=site.settle.people
 assert.equal(people.length,3)
 for(const p of people){
  assert.equal(p.voiceAfter,undefined,`resident ${p.id} should have voiceAfter omitted`)
 }

 // Zero em dashes across new files
 for(const f of ['shared/settle/lavigneLimeWorks.js','src/settle/lavigneLimeWorksArt.js']){
  const txt=fs.readFileSync(f,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${f} must not contain em dashes`)
 }
})

test('Lavigne beehive kiln state breathes smoothly and flares when banked',()=>{
 const calm=lavigneKilnState(10,0)
 const flared=lavigneKilnState(10,1)
 assert.ok(calm.heat>=.5&&calm.heat<=1)
 assert.ok(flared.heat>calm.heat,'banking flare should raise firebox heat')
 assert.ok(flared.smokeRate>calm.smokeRate,'banking flare should raise smoke rate')
})
