import {test} from 'node:test'
import assert from 'node:assert/strict'
import {floatingPose,floatingPoint,floatingLocal,floatingStep} from '../shared/floatingDeck.js'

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
