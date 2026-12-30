import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'

// The driver, rig, other players, enemies and the fallen. Until migration is
// complete this also lists every old producer. Delete each name with its loop.
const allowed=`
admirer.js
balloons.js
boarders.js
boatwright.js
cutpurse.js
dress.js
folk.js
holdFolk.js
justice.js
kitMirror.js
lakeHazards.js
marines.js
mineCrew.js
people.js
portsCitizens.js
remains.js
road.js
shipCompany.js
stationHand.js
throng.js
waterMeetingsPair2.js
waterMeetingsPair3.js
wayfarers.js
webgpu/roadBridges.js
wonders/travellers.js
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
 const existing=new Set(['bustle.js','farmPeople.js','holdFolk.js','livestock.js','population.js',
  'shipCompany.js','stationHand.js','steamFolk.js','traffic.js'])
 const root=new URL('../src/',import.meta.url)
 for(const f of readdirSync(root,{recursive:true}))if(/\.[cm]?js$/.test(f)&&!existing.has(f))
  assert.doesNotMatch(readFileSync(new URL(f,root),'utf8'),/\bstationHand\s*\(/,f)
})
