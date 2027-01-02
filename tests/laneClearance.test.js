import test from 'node:test'
import assert from 'node:assert/strict'
import {laneBoats,laneWidth} from '../shared/traffic.js'
import {loadAtlas} from '../server/atlas.js'

test('a fresh server can place lane traffic without sounding the entire lake during a tick',()=>{
 const chart=loadAtlas(),fresh=Object.create(chart)
 let samples=0
 Object.defineProperty(fresh,'height',{value:(x,z)=>{samples++;return chart.height(x,z)}})
 const boats=laneBoats(fresh)
 assert.ok(boats.length>10)
 assert.equal(samples,0)
})

test('charted offsets match the lake survey in both directions',()=>{
 const chart=loadAtlas(),seen=new Set()
 for(const o of laneBoats(chart)){
  const key=[o.a,o.b,o.k].join('/')
  if(seen.has(key))continue
  seen.add(key)
  assert.equal(o.side,laneWidth(chart,o.loop,o.k),key)
 }
})
