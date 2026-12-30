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
bustle.js
camps.js
cutpurse.js
dress.js
farmPeople.js
ferries.js
folk.js
foundering.js
harbourBattery.js
holdFolk.js
jobs.js
justice.js
lakeHazards.js
livestock.js
marines.js
mineCrew.js
people.js
population.js
portsCities.js
portsCitizens.js
quayCompany.js
remains.js
road.js
seaPosts.js
settle/casimirSawCampArt.js
settle/glassWellScowArt.js
settle/iceHutHamletArt.js
settle/lavigneLimeWorksArt.js
settle/mistHookArt.js
settle/monarchDrydockArt.js
settle/openLake.js
settle/scollardTollSmithyArt.js
settle/stCharlesCreamery.js
settle/veuveScalingYardArt.js
settle/westArmFerryArt.js
settle/wolseleyBushLookoutArt.js
settle/wolseleyTimberSlideArt.js
shipCompany.js
steamFolk.js
throng.js
traffic.js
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
