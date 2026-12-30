import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makePerson} from '../src/people.js'
import {errand} from '../src/errands.js'
import {grips,grasped} from '../src/propGrips.js'

// Work in the actor's frame. Faces look along -Z. The player's own left
// is also -X, even though that hand appears on the right from the front.
function worker(as){
 const p=makePerson('settler',as),action=errand(p.group)
 return (name,clip,t)=>{
  p.update(t,0,0,false,{id:1},t)
  action.do(clip,1,t,{since:t})
  p.group.updateMatrixWorld(true)
  const on=['hand1','hand-1','chest'][grips[name].on||0]
  const m=p.bones[on].matrixWorld.clone().multiply(grasped(name))
  const point=(...v)=>new Vector3(...v).applyMatrix4(m)
  const axis=(...v)=>new Vector3(...v).transformDirection(m)
  const hand=f=>new Vector3(0,-.085,0).applyMatrix4(p.bones['hand'+f].matrixWorld)
  return {axis,point,hand}
 }
}

for(const as of ['docker','deckhand','lad','lass']){
 test(as+' strikes with the edge of the axe',()=>{
  const pose=worker(as)
  for(const t of [.88,.91,1,1.1]){
   const {axis,point,hand}=pose('axe','chop',t)
   assert.ok(axis(0,0,1).y<-.75)
   assert.ok(axis(0,1,0).z<-.8)
   assert.ok(point(0,.4,-.06).distanceTo(hand(1))<.01)
  }
 })
 test(as+' pushes the saw away with the teeth underneath',()=>{
  const pose=worker(as)
  for(let i=0;i<24;i++){
   const {axis}=pose('saw','saw',i*.1)
   assert.ok(axis(0,0,1).z<-.94)
   assert.ok(axis(0,-1,0).y<-.94)
  }
 })
 test(as+' holds the lute by the neck and strums the outside',()=>{
  const pose=worker(as)
  for(let i=0;i<34;i++){
   const {axis,point,hand}=pose('lute','lute',i*.1)
   assert.ok(axis(0,0,1).z<-.95)
   assert.ok(axis(0,1,0).x<-.75)
   assert.ok(hand(-1).distanceTo(point(0,.55,.105))<.075)
   assert.ok(hand(1).distanceTo(point(0,.168,.134))<.08)
  }
 })
}
