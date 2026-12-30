import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three/webgpu'
import {makePerson} from '../src/people.js'
import {wearTownKit} from '../src/kitOutWear.js'

test('The watch grips both ends of a musket, draws a second weapon and returns the borrowed figure bare',()=>{
 const who={clip:'idle',setArmour(){}},q={kit:{hand:{key:'musket',grade:1},second:{key:'boardingaxe',grade:1}},fighting:'musket'}
 for(const kind of ['smith','goodwife']){
  const man=makePerson('settler',kind)
  function pose(fighting){
   wearTownKit(who,{...q,fighting})
   who.drawn=true
   man.update(.5)
   who.fitKit(man)
   man.group.updateMatrixWorld(true)
  }
  pose('musket')
  const [gun,axe]=man.slings
  const palm=k=>new Vector3(0,-.07,0).applyMatrix4(man.bones[k].matrixWorld)
  assert.equal(gun.parent,man.group)
  assert.ok(palm('hand1').distanceTo(gun.position)<.005)
  assert.ok(palm('hand-1').distanceTo(gun.position.clone().add(man.foreGrip))<.005)
  pose('boardingaxe')
  assert.ok(!gun.parent&&!axe.parent)
  assert.equal(man.slings[0].parent,man.bones.chest)
  assert.equal(man.slings[1].parent,man.bones.hand1)
  const held=man.slings
  who.fitKit(man,true)
  assert.ok(held.every(m=>!m.parent))
 }
})

test('Returning the leather coat clears the turned collar on the same borrowed figure',()=>{
 const who={clip:'idle',setArmour(){}},man=makePerson('settler','sailor')
 wearTownKit(who,{kit:{body:{key:'jerkin',grade:1}},kitRev:1})
 who.fitKit(man)
 const rim=man.jerkinEdge
 assert.equal(rim.parent,man.bones.chest)
 who.fitKit(man)
 assert.equal(man.jerkinEdge,rim)
 wearTownKit(who,{kit:{},kitRev:2})
 who.fitKit(man)
 assert.equal(rim.parent,null)
})
