import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {settleSites} from '../shared/settle/index.js'
import {SLIDE_ID,SLIDE_X,SLIDE_Z,wolseleySlideState} from '../shared/settle/wolseleyTimberSlide.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'

test('Wolseley Timber-Slide Landing is ON by default, voiced, dry on bluff above deep navigable water, and em-dash free',()=>{
 const site=settleSites.find(s=>s.id===SLIDE_ID)
 assert.ok(site,'wolseley-timber-slide should be registered in settleSites by default')
 assert.equal(site.x,SLIDE_X)
 assert.equal(site.z,SLIDE_Z)
 assert.ok(!reserveAt(site.x,site.z),'must stay outside all reserves')
 assert.ok(keeps['wolseley-scaling-stamp'],'timber-scaling stamp keep should be registered')

 const atlas=loadAtlas()
 assert.ok(atlas.height(site.x,site.z)>1.5,'site origin should sit on dry granite terrace')
 assert.ok(atlas.height(site.x+32,site.z)>10.0,'upper timber-slide rollway should sit high on the granite bluff')
 assert.ok(atlas.height(site.x-25,site.z+12)<-1.5,'boat wharf head should reach deep navigable water')
 assert.ok(atlas.height(site.x-36,site.z)<-2.5,'floating boom pond should sit in deep navigable West Arm water')

 const place=site.settle
 for(const b of place.buildings){
  assert.ok(atlas.height(site.x+b.x,site.z+b.z)>0.5,`building ${b.id} must stand on dry ground`)
 }
 assert.equal(place.people.length,3)
 for(const p of place.people){
  assert.equal(p.voiceAfter,undefined,`resident ${p.id} must be voiced (no voiceAfter)`)
 }

 for(const f of ['shared/settle/wolseleyTimberSlide.js','src/settle/wolseleyTimberSlideArt.js']){
  const src=fs.readFileSync(f,'utf8')
  assert.ok(!src.includes('\u2014'),`${f} must not contain em dashes`)
 }
})

test('Wolseley timber-slide sawlogs advance deterministically down chute into splash pond',()=>{
 const calm=wolseleySlideState(12.5,0)
 assert.equal(calm.logs.length,3)
 const rush=wolseleySlideState(12.5,1)
 assert.ok(rush.gateOpen>calm.gateOpen,'tripping sluice must lift headgate wider')
 assert.ok(rush.frothRate>calm.frothRate,'tripping sluice must increase water froth rate')
 let sawChute=false,sawLeap=false,sawPond=false
 for(let t=0;t<14;t+=0.2){
  const st=wolseleySlideState(t,0)
  for(const lg of st.logs){
   if(lg.stage==='chute')sawChute=true
   if(lg.stage==='leap')sawLeap=true
   if(lg.stage==='pond')sawPond=true
  }
 }
 assert.ok(sawChute&&sawLeap&&sawPond,'logs must pass cleanly through chute, leap, and splash pond stages')
})
