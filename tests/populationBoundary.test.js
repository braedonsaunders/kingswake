import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'

// The driver of a cart, the crew of a passing boat or a barge below it, the rig, other players, enemies and the fallen. Until migration is
// complete this also lists every old producer. Delete each name with its loop.
const allowed=`
admirer.js
balloons.js
carriages.js
crossings.js
cutpurse.js
dress.js
folk.js
kitMirror.js
mineCrew.js
officer.js
people.js
portsCitizens.js
remains.js
road.js
stationHand.js
sturgeon.js
throng.js
waterMeetingsPair2.js
waterMeetingsPair3.js
wayfarers.js
webgpu/roadBridges.js
winter.js
`.trim().split(/\s+/)
test('new places may register data, never draw people themselves',()=>{
 const root=new URL('../src/',import.meta.url)
 const calls=/\b(?:throng\s*\.\s*add|makePerson)\s*\(/
 const found=readdirSync(root,{recursive:true}).filter(f=>/\.[cm]?js$/.test(f)&&calls.test(readFileSync(new URL(f,root),'utf8'))).sort()
 assert.deepEqual(found,allowed)
})

// These existing stations attach to a deck, yard or town simulation. A new
// place should supply a cast, even if it could borrow the station adapter.
test('the station adapter cannot become a second way to add local crowds',()=>{
 const existing=new Set(['bustle.js','farmPeople.js','holdFolk.js','livestock.js','population.js','stationHand.js'])
 const root=new URL('../src/',import.meta.url)
 for(const f of readdirSync(root,{recursive:true}))if(/\.[cm]?js$/.test(f)&&!existing.has(f))
  assert.doesNotMatch(readFileSync(new URL(f,root),'utf8'),/\bstationHand\s*\(/,f)
})
