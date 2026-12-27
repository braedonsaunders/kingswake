import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makeHands} from '../src/hands.js'
import {makeSwimHands} from '../src/swimHands.js'
import {makePerson} from '../src/people.js'

test('swim arms share geometry, keep armour and alternate at speed',()=>{
 const hands=makeHands(),arms=[]
 const swim=makeSwimHands(()=>{
  const arm=hands.swimArm()
  arms.push(arm)
  return arm
 })
 const state={phase:0,pace:1,depth:0,forward:1}
 const game={clock:0,p:{gear:{coat:true}},swimmer:state}
 function frame(){
  game.clock+=1/60
  swim.update(1/60,game,16/9)
  swim.scene.updateMatrixWorld()
 }
 frame()
 const [a,b]=arms
 assert.equal(a.hand.children[0].geometry,b.hand.children[0].geometry)
 assert.ok(a.plates.visible&&b.plates.visible)
 assert.ok(Math.abs(a.hand.position.z-b.hand.position.z)<.1)
 state.sprint=true
 for(let i=0;i<60;i++){
  state.phase=(i+1)%60/60
  frame()
 }
 assert.ok(Math.abs(a.hand.position.z-b.hand.position.z)>2)
 state.submerged=true
 state.depth=3
 game.p.gear.coat=false
 frame()
 assert.ok(!a.plates.visible&&!b.plates.visible)
 for(const {hand,sleeve,heel:cuff} of arms){
  const heel=cuff.clone().applyMatrix4(hand.matrixWorld)
  assert.ok(heel.distanceTo(sleeve.getWorldPosition(new Vector3()))<1e-6)
 }
})

test('remote swimmers hold their head above water and put tools away on both shores',()=>{
 const {group,update}=makePerson('player')
 group.position.y=-.59
 const head=group.getObjectByName('head')
 const pos=new Vector3()
 let t=0
 for(const state of [{swim:true},{travel:{swim:true}}]){
  for(let i=0;i<100;i++){
   update(t+=.02,i<35?0:1,0,false,{...state,tool:'axe'})
   head.getWorldPosition(pos)
   assert.ok(pos.y>-.05&&pos.y<.22)
   assert.ok(!group.getObjectByName('axe'))
  }
  update(t+=.02,0,0,false,{tool:'axe'})
  assert.ok(group.getObjectByName('axe').visible)
 }
})
