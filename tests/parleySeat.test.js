import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {seatAt,approach} from '../src/parleySeat.js'

const head=new Vector3(0,1.7,0),eye=new Vector3(0,1.6,1.4)
const clear=()=>true

test('The conversation lens keeps clear of a hat even when coming round from behind.',()=>{
 const point=new Vector3(),goal=new Vector3(0,1.68,-1.86)
 for(let i=0;i<=60;i++){
  approach(point,head,eye,goal,i/60)
  assert.ok(point.distanceTo(head)>=1.39)
 }
 assert.ok(point.distanceTo(goal)<1e-6)
})

test('In a tight cabin, take a closer seat with a clear line of sight.',()=>{
 const solid=(x,z)=>Math.abs(x)>.72||z>1.5
 const {far,a}=seatAt(head,eye,null,1,solid,(a,r)=>r<1.2)
 assert.equal(far,1.12)
 assert.ok(!solid(Math.sin(a)*far,Math.cos(a)*far))
})

test('A post on the way to the usual seat sends the lens the other way.',()=>{
 const post=(x,z)=>x>.15&&x<.41&&z>1.3
 const seat=seatAt(head,eye,null,1,post,clear)
 assert.equal(seat.a,-.34)
 assert.equal(seat.far,1.86)
})

test('Without a clear seat, stay at the player’s eye.',()=>{
 const {far,a}=seatAt(head,eye,null,-1,null,()=>false)
 assert.equal(far,1.4)
 assert.equal(a,0)
})

test('A clear endpoint on the other side of a wall is still out of reach.',()=>{
 const solid=(x,z)=>z>.92&&z<1.24
 const near=new Vector3(0,1.6,.81)
 const {far,a}=seatAt(head,near,null,1,solid,clear)
 assert.ok(far*Math.cos(a)<.92)
})

test('Starting under a brim still puts the lens outside it.',()=>{
 const point=new Vector3()
 approach(point,head,head,eye,.01)
 assert.ok(point.distanceTo(head)>=.56)
})
