import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,toWorld,siteBlocked,markAt} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'
import {loadAtlas} from '../server/atlas.js'
import {spotter} from '../tools/lib/spotPlan.mjs'
import {landPlaces} from '../shared/landPlaces.js'
import {cargoNames} from '../shared/goods.js'

test('Land stops have a source or a model, a working lead or known goods',()=>{
 const all=new Set(landPlaces.map(t=>t.id))
 assert.equal(all.size,landPlaces.length)
 for(const t of landPlaces){
  assert.ok(t.text&&t.name&&(t.invented?t.model:t.year)&&t.action.label,t.id)
  if(t.action.type==='work')for(const k of Object.keys(t.action.need))assert.ok(!t.action.give[k],t.id+' pays in its own input')
  if(t.action.target)assert.ok(all.has(t.action.target),t.id)
  for(const k of Object.keys({...t.action.give,...t.action.need}))assert.ok(k==='gold'||cargoNames[k],k)
 }
})
test('Dry approaches, clear plots, no reserve or road under a stop',()=>{
 const atlas=loadAtlas(),plan=spotter(atlas)
 for(const s of sites)if(s.way&&!s.land)plan.take(s.id,s,s.r,5)
 for(const s of sites.filter(s=>s.land)){
  assert.equal(!!plan.claimed(s.x,s.z,s.r),false,s.id+' '+plan.claimed(s.x,s.z,s.r))
  plan.take(s.id,s,s.r,5)
  assert.ok(Math.abs(atlas.height(s.x,s.z)-s.y)<.08,s.id+' is off the ground')
  for(const o of s.solids)assert.ok([o.x,o.z,o.top].every(Number.isFinite),s.id)
  for(const m of s.marks)if(m.talk)for(const page of Object.values(m.talk.nodes))assert.ok(page.text,s.id)
  const {w,d}=s.shape[0]
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const {x,z}=toWorld(s,i*w/8,j*d/8)
   assert.ok(!reserveAt(x,z)&&!track(x,z,2)&&!atlas.water(x,z)&&atlas.still(x,z)===null,s.id+' at '+x+','+z)
  }
  for(const m of [...s.marks,...s.folk]){
   const q=markAt(s,m)
   assert.ok(!siteBlocked(q.x,q.y,q.z,{}),s.id+' '+m.id)
  }
 }
})

import {World} from '../server/world.js'
import {give} from '../server/goods.js'
import {purse} from '../shared/stores.js'
import {siteAction} from '../server/places.js'

test('A meal costs berries, directions mark the map, one tool and a night in a bunk',()=>{
 const world=new World(null,()=>{}),p=world.add('walker','Walker')
 const act=(id,mark)=>{
  const s=sites.find(s=>s.land?.id===id),m=s.marks.find(o=>o.id===mark)
  world.w.time+=1
  p.travel={...markAt(s,m),steps:0,yaw:0,pitch:0}
  siteAction(world,p,{site:s.id,mark,node:'first',choice:0})
 }
 act('bearpan','keeper')
 assert.equal(purse(p,'grunt'),0)
 give(p,{berries:1})
 act('bearpan','keeper')
 assert.equal(purse(p,'berries'),0)
 assert.equal(purse(p,'grunt'),1)
 act('letters-for-a-bear','look')
 assert.ok(p.heard.includes('land.bearpan'))
 act('the-red-wheel','look')
 act('the-red-wheel','look')
 assert.equal(purse(p,'tools'),1)
 world.w.time=1600
 act('oats-at-all-hours','bunk')
 assert.equal(world.rest.till,2434)
})

test('Every road has a stop within 900 metres and a change of scene at each one',()=>{
 for(const line of spotter(loadAtlas()).lines){
  const road=line.from+'-'+line.to
  const group=landPlaces.filter(t=>t.road===road&&t.distance<60).sort((a,b)=>a.along-b.along)
  assert.ok(group.length,road)
  let at=0,last
  for(const t of group){
   assert.notEqual(t.kind,last,t.id)
   assert.ok(t.along-at<=900,t.id)
   at=t.along;last=t.kind
  }
  // The existing end of Salt to Rook enters the exclusion area.
  for(let m=at+900;m<line.long;m+=20){
   const q=line.at(m)
   assert.ok(reserveAt(q.x,q.z),road+' at '+m)
  }
 }
})
