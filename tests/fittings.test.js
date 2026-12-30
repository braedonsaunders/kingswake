import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide} from 'three'
import {fitting} from '../src/people.js'

test('equipping steel before any person loads keeps the inside face and the iron colours',()=>{
 const kit=['heater','targe','shield','shield of the watch','greave','vambrace','sabaton','knuckles',
  'knife','steel','sword','claymore','falchion','broadsword','halberd','arrow','pick','hammer','shovel']
 const iron=fitting('heater').material
 assert.ok(iron.isMeshStandardMaterial&&iron.vertexColors&&iron.metalnessMap)
 assert.equal(iron.side,DoubleSide)
 for(const name of kit){
  const {geometry,material}=fitting(name)
  assert.equal(material,iron,name)
  const {position,color,uv}=geometry.attributes
  assert.ok(position.count&&color.count===position.count&&uv.count===position.count,name)
  assert.ok(color.array.every(Number.isFinite),name)
 }
})
