import test from 'node:test'
import assert from 'node:assert/strict'
import {settleSites} from '../shared/settle/index.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'
import {
 CASIMIR_ID,CASIMIR_X,CASIMIR_Z,casimirSawCamp,
 casimirSawState,createMiseryWhipSession
} from '../shared/settle/casimirSawCamp.js'

test('Casimir Saw-Camp is ON by default, voiced, dry on Highway 535, and em-dash free',()=>{
 const site=settleSites.find(s=>s.id===CASIMIR_ID)
 assert.ok(site,'casimir-saw-camp should be registered in settleSites by default')
 assert.equal(site.x,CASIMIR_X)
 assert.equal(site.z,CASIMIR_Z)
 assert.ok(!reserveAt(site.x,site.z),'must stay outside all reserves')
 assert.ok(keeps['casimir-raker-gauge'],'casimir-raker-gauge keep should exist')

 const atlas=loadAtlas()
 for(const [dx,dz] of [[0,0],[11.5,5.5],[11.5,-7.8],[-6.5,-10.5],[-2.5,6.5],[3.4,14.8]]){
  const h=atlas.height(site.x+dx,site.z+dz)
  assert.ok(h>=4.5&&h<=8.5,`point (${dx},${dz}) should sit dry around 6 m, got ${h}`)
 }

 assert.equal(casimirSawCamp.people.length,3)
 for(const p of casimirSawCamp.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced (voiceAfter omitted)`)
 }

 const json=JSON.stringify(casimirSawCamp)
 assert.equal(json.includes('\u2014'),false,'casimirSawCamp must contain zero em dashes')
})

test('Casimir misery-whip saw state and 2-player cooperative session work solo and paired',()=>{
 const s0=casimirSawState(0,0)
 const s1=casimirSawState(.7,1)
 assert.ok(Number.isFinite(s0.stroke)&&Number.isFinite(s1.stroke))
 assert.ok(s1.chips>s0.chips,'boosted saw pulling throws more sawdust chips')

 // Solo with Hector Belanger (3 pulls = 1 cut)
 const solo=createMiseryWhipSession()
 assert.equal(solo.pull('player').finishedCut,false)
 assert.equal(solo.pull('player').finishedCut,false)
 const cut1=solo.pull('player')
 assert.equal(cut1.finishedCut,true)
 assert.equal(cut1.paired,false)
 assert.equal(cut1.partner,'hector')

 // Paired with a second player alternating handles (faster!)
 const paired=createMiseryWhipSession()
 assert.equal(paired.pull('alice','bob').finishedCut,false)
 const r2=paired.pull('bob','alice')
 assert.equal(r2.paired,true)
 const r3=paired.pull('alice','bob')
 assert.equal(r3.finishedCut,true)
 assert.equal(r3.cuts,1)
})
