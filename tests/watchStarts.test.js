import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'

const people=['Rowan','Iris'].map(name=>({name,key:name.toLowerCase()}))
for(const [id,stars,wing] of [['three-stars',3,3],['six-stars',6,5]]){
 test(id+' starts two helms with only one name on the receipt',()=>{
  const game=buildStart(starts.get(id),people)
  const w=new World(JSON.parse(JSON.stringify(game.save())))
  const [host,friend]=people.map(q=>w.add(q.key,q.name))
  assert.equal(host.justice.level,stars)
  assert.equal(host.ship.hp,host.ship.rating)
  const hp=friend.ship.hp
  for(let i=0;i<222;i++)w.tick()
  const ships=w.w.fleet.enemies.filter(e=>e.warrant)
  assert.equal(ships.length,wing)
  assert.ok(ships.every(e=>e.quarry===host.ship.id&&e.warrant===host.id))
  assert.equal(friend.ship.hp,hp)
  assert.ok(!friend.justice?.level)
 })
}
