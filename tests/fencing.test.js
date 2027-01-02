import test from 'node:test'
import assert from 'node:assert/strict'
import {chooseZone,opponent,stroke,zoneInput} from '../src/fencing.js'
import {linePose} from '../src/bladeMotion.js'
import {zones} from '../shared/duel.js'

test('a short mouse gesture and a thumb flick agree, drift and diagonal jitter leave the guard alone',()=>{
 for(const [x,y,z] of [[0,-1,'top'],[-1,0,'left'],[1,0,'right'],[0,1,'low']]){
  const out=[],input=zoneInput(a=>out.push(a))
  input.mouse(x*6,y*6,1);input.mouse(x*5,y*5,1.18)
  input.stick(.21,.05);input.stick(.57,-.55)
  assert.deepEqual(out,[])
  input.mouse(4*x,4*y,1.21)
  input.stick(x*.69,y*.69);input.stick(x*.87,y*.87)
  assert.deepEqual(out,[z,z])
 }
})
test('a live switch spends just one feint and a held guard sends a pose',()=>{
 const c={...stroke('sword',true),zone:'top',start:5}
 const g={cut:c,mode:'play',zone:'top',p:{tool:'sword'},w:{time:645},swing:.2,clock:5.4}
 const events=[],choose=z=>chooseZone(g,z,(t,m)=>events.push(m),()=>events.push('pose'))
 choose('low');choose('right')
 assert.deepEqual(events,[{move:'feint',zone:'low',seen:645}])
 assert.equal(c.fromZone,'top');assert.equal(c.zone,'low')
 g.p.guard=true;g.swing=0;choose('left')
 assert.equal(events[1],'pose')
 g.p.tool='bow';choose('top');assert.equal(g.zone,'left')
})
test('the four lines keep distinct silhouettes and meet on the point',()=>{
 for(const first of [false,true]){
  const starts=new Set()
  for(const z of zones){
   starts.add(linePose([],first,z,0).join())
   for(const move of ['gap','down','knockback','disarm',null])
    for(let i=0;i<=20;i++){
     const a=linePose([],first,z,i/20,i/20,'left',false,false,move)
     assert.ok(a.every(Number.isFinite))
    }
   assert.ok(linePose([],first,z,.5)[2]<(first?-7:-.7))
  }
  assert.equal(starts.size,4)
 }
})
test('the sign follows the nearest threat in front, never an onlooker or someone behind',()=>{
 const g={p:{tool:'sword',id:1,x:0,z:0,yaw:0},w:{time:10}}
 const crowd=[{x:0,z:-1},{x:0,z:1,target:1},{x:0,z:-3,target:2}]
 assert.equal(opponent(g,crowd),undefined)
 const e={x:0,z:-4,target:1,wind:11}
 assert.equal(opponent(g,[...crowd,{x:0,z:-2,target:1},e]),e)
 g.p.tool='bow';assert.equal(opponent(g,[e]),undefined)
})
