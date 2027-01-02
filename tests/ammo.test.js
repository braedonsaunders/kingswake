import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {burden,cargoKeys} from '../shared/goods.js'
import {rounds} from '../shared/arms.js'

test('a hundred rounds weigh three pounds and a loaded cylinder stays loaded',()=>{
 const world=new World(),p=world.add('player','Elm')
 const start=burden(p).weight
 p.goods.ammo=100
 assert.equal(burden(p).weight-start,3)
 assert.ok(!cargoKeys.includes('powder')&&!cargoKeys.includes('shot'))
 p.loaded={pistol:3}
 const again=new World(JSON.parse(JSON.stringify(world.save()))).add('player','Elm')
 assert.equal(again.goods.ammo,100)
 assert.equal(again.loaded.pistol,3)
})
