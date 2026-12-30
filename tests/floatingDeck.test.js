import {test} from 'node:test'
import assert from 'node:assert/strict'
import {floatingPose,floatingHeightAt,floatingPoint,floatingLocal,floatingStep} from '../shared/floatingDeck.js'

test('Two clocks sample the same sloping deck, including across a weather boundary',()=>{
 const deck={x:12500,z:1500,yaw:.73,L:20,B:6,floor:1.4,inside:(u,v)=>Math.abs(u)<3&&Math.abs(v)<10&&Math.abs(v)>.2}
 const q=floatingPoint(deck,1,4,639.99),{u,v}=floatingLocal(deck,q.x,q.z)
 assert.ok(Math.abs(u-1)<1e-10&&Math.abs(v-4)<1e-10)
 const at=floatingPoint(deck,1,4,640.01)
 assert.ok(Math.abs(at.y-q.y)<.02)
 assert.equal(at.y,floatingPoint({...deck},1,4,640.01).y)
 const other=floatingPoint(deck,1,-4,641)
 assert.ok(!floatingStep(deck,q,other.x,other.z,641))
 assert.equal(floatingLocal(deck,q.x,q.z).v,v)
 assert.ok(floatingStep(deck,q,q.x,q.z,641))
 assert.equal(q.y,floatingPoint(deck,u,v,641).y)
 assert.equal(floatingPose({...deck,fixed:true},641).y,0)
})

test('Site dimensions, heave and tilt use the same water and the same pivot as hulls',()=>{
 const site={x:21200,z:-6800,length:32,beam:14,heave:.72,tilt:.81}
 const deck={...site,L:32,B:14},t=1482.4
 assert.equal(floatingPoint({...site,floor:1.6},5,8,null).y,1.6)
 assert.equal(floatingHeightAt(site,5,8,t),floatingPoint(deck,5,8,t).y)
 assert.ok(Number.isFinite(floatingPose(site,t).sea))
 assert.equal(floatingHeightAt({...site,tilt:0},5,8,t),floatingPose(site,t).y)
 assert.equal(floatingHeightAt({...site,heave:0},0,0,t),0)
})

test('A walker can reach the wreck chest from both planks but cannot walk across a breach',async()=>{
 const {postDecks}=await import('../shared/seaDecks.js'),deck=postDecks.get('bones')
 for(const side of [-1,1]){
  const q=floatingPoint(deck,side*8,0,8000)
  assert.ok(floatingStep(deck,q,deck.x,deck.z,8001))
  assert.ok(floatingStep(deck,q,deck.x+2,deck.z+2,8002))
  assert.ok(!floatingStep(deck,q,deck.x+2,deck.z+5.9,8003))
  assert.equal(q.z,deck.z+2)
 }
})
