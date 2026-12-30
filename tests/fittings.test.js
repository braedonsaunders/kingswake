import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide} from 'three'
import {gunMaterial} from '../src/firearms.js'
import {weaponHand} from '../src/armsHands.js'
import {guns} from '../shared/arms.js'
import {arms} from '../shared/weapons.js'
import {fitting} from '../src/people.js'

test('equipping steel before any person loads keeps the inside face and the iron colours',()=>{
 const kit=['heater','buckler','targe','shield','shield of the watch','greave','vambrace','sabaton','knuckles',
  'knife','steel','sword','claymore','falchion','broadsword','halberd','arrow','axe','pick','hammer','shovel','drill','scabbard']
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

test('hand weapons and gun furniture have their own finishes on arrival',()=>{
 for(const name of [...Object.keys(arms),'throwknife','grenade']){
  const pieces=weaponHand(name).children
  assert.ok(pieces.length,name)
  for(const {material,geometry} of pieces){
   assert.ok(material.isMeshStandardMaterial&&material.vertexColors,name)
   assert.equal(geometry.attributes.color.count,geometry.attributes.position.count,name)
  }
 }
 for(const name of Object.keys(guns)){
  const metal=gunMaterial(name)
  assert.ok(metal.isMeshStandardMaterial&&metal.map&&metal.metalnessMap,name)
 }
})
