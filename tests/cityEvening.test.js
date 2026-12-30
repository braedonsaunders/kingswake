import './cityPreview.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {from} from '../shared/plan.js'
import {cities} from '../shared/cities/blocks.js'
import {evening} from '../shared/cities/evening.js'
import {siteBlocked} from '../shared/sites.js'

const [river,pier,station,fork]=cities
const chart=new World().atlas
const places=[
 [river,[[85,-169],[-85,-23],[-60,-140],[-176,-108],[-152,221],[-101,171],[-118,-84],[-229,19]].map(p=>from(river,...p))],
 [pier,[pier.end,from(pier.origin,0,206)]],
 [station,[station.light,station.route[26].start,station.route[9].start,station.route[63].start,from(station,0,32),station.route[41].start]],
 [fork,[[0,-14],[-24,-31],[0,1],[-40,25],[32,-39],[-36,-28],[2,-29],[58,-27]].map(p=>from(fork,...p))]
]
function nearby(s,eye,time){
 const people=new Map()
 evening(s,eye,time,(id,p,a,as,clip,prop,job,group)=>{
  if(Math.hypot(p.x-eye.x,p.z-eye.z)>60)return
  assert.ok(!people.has(id)&&job&&group&&Number.isFinite(a))
  people.set(id,{...p,a,as,clip,prop,job,group})
 })
 return people
}

test('two walkers find the same people on the night shift, including the far bank and middle of the pier',()=>{
 for(const [s,spots] of places)for(const eye of spots){
  const crowd=nearby(s,eye,1630),late=nearby(s,eye,2080)
  assert.ok(crowd.size>=12&&late.size>0&&late.size<crowd.size,s.id+' '+[eye.x,eye.z,crowd.size,late.size])
  assert.deepEqual(crowd,nearby(s,eye,1630))
  for(const p of [...crowd.values(),...late.values()]){
   const y=p.y??chart.height(p.x,p.z)+.065
   assert.ok(y>.55&&!siteBlocked(p.x,y,p.z),s.id+' '+[p.x,y,p.z])
  }
 }
})
test('theatre, band, police and night trade take different shifts',()=>{
 const jobs=(q,t)=>new Set([...nearby(river,q,t).values()].map(p=>p.job))
 const [market,council]=river.squares
 for(const job of ['theatre','fiddler','dance','argument'])assert.ok(jobs(council,1630).has(job),job)
 assert.ok(jobs(market,1630).has('vendor'))
 assert.ok(jobs(market,2080).has('baker'))
 assert.ok(!jobs(council,2080).has('fiddler'))
 assert.ok(jobs(council,2080).has('patrol'))
})
