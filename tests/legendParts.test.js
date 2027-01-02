import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {fitLegends,legendSlots,legendary} from '../shared/legendParts.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {earnFitting} from '../server/seaPrizes.js'

test('a broken flagship shares its part with the hands on board, once per owner',()=>{
 const world=new World(),a=world.add('a','Kit'),b=world.add('b','Bell')
 Object.assign(b,{own:b.ship,ship:a.ship,mate:a.id})
 const e={hunt:'raid',ruse:{broken:true}}
 earnFitting(world,e,[a,b])
 for(const s of [a.ship,b.own]){
  assert.ok(legendary(s,'weapons'))
  assert.equal(s.relics.stern,'raid')
  assert.ok(!legendary(s,'armour'))
 }
 const stored=b.own
 b.own={relics:{bow:'toll'}}
 fitLegends(b,stored)
 assert.ok(legendary(b.own,'weapons')&&!legendary(stored,'weapons'))
 assert.equal(stored.relics.stern,'raid')
 assert.equal(b.own.relics.bow,'toll')
 assert.ok(legendary(a.ship,'weapons'))
})

test('old victories fill ten distinct slots on load without replacing either working trophy',()=>{
 assert.deepEqual(Object.values(legendSlots).sort(),Object.keys(seaPrizes).sort())
 const world=new World(),a=world.add('a','Kit'),b=world.add('b','Bell')
 a.seaPrizes=Object.fromEntries(Object.keys(seaPrizes).map(k=>[k,true]))
 a.ship.relics={bow:'ox',stern:'gold'}
 b.seaFlags={assize:23}
 b.jobs.orders={wakewrights:{prints:{night:true}}}
 const restored=new World(JSON.parse(JSON.stringify(world.save())))
 const {a:owner,b:copy}=restored.people
 for(const slot of Object.keys(legendSlots)){
  assert.ok(legendary(owner.ship,slot),slot)
  assert.ok(!legendary(copy.ship,slot))
 }
 assert.equal(owner.ship.relics.bow,'ox')
 assert.equal(owner.ship.relics.stern,'gold')
})
