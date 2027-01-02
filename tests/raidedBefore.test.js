import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {owns} from '../shared/kit.js'

test('a lake begun before the raid could be seen lets everybody back in with rod and cutlass',()=>{
 const world=new World(),p=world.add('a','Rowan')
 p.travel={x:-34450,z:4700,y:world.atlas.height(-34450,4700),yaw:0,pitch:0,steps:0}
 p.issued.sword=1
 p.belt[3]='sword'
 delete p.angling.rod
 const o=world.add('c','Wick')
 o.issued.sword=1;o.gear.sword=5
 const old=JSON.parse(JSON.stringify(world.save()))
 delete old.w.shanty
 const again=new World(old),q=again.add('a','Rowan')
 for(let i=0;i<20;i++)again.tick()
 assert.equal(again.w.shanty.phase,'after')
 assert.ok(q.angling.rod&&owns(q,'sword')&&q.belt.includes('sword'))
 assert.ok(!q.jobs.open['shanty.watch'])
 assert.equal(q.gear.sword,1)
 assert.equal(again.people.c.gear.sword,5,'a better blade stays as it was')
 // Somebody new starts with tools and makes the first blade.
 const fresh=again.add('b','Iris')
 assert.ok(!owns(fresh,'sword')&&owns(fresh,'axe'))
})
