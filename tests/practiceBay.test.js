import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {startSpot} from '../shared/start.js'

// At Shanty Bay there is no watch. Whoever has finished the cutlass can be
// shown by Annis, and two people can be shown at once.
test('Annis shows anybody with the cutlass finished how to stop a blow, one or two at a time',()=>{
 const world=new World(),crew=[world.add('a','A'),world.add('b','B')]
 crew.forEach((p,i)=>{p.tool='sword';p.travel={...startSpot(world.atlas,i),yaw:startSpot(world.atlas,i).yaw,steps:0}})
 const ask=p=>world.action(p,{type:'combat',move:'practice'})
 for(const p of crew){ask(p);assert.equal(p.travel.practice,undefined,'not before there is a blade to hold')}
 for(const p of crew){p.jobs.done['shanty.morning']=1;ask(p)}
 const partners=crew.map(p=>world.w.province.enemies.find(e=>e.trainer===p.id))
 for(const e of partners){assert.ok(e,'a partner for each');assert.equal(e.name,'Annis Holt');assert.equal(e.stand,'shanty-bay.annis')}
 // It can be left at any moment.
 world.tick();ask(crew[0]);world.tick()
 assert.ok(!(partners[0].hp>0),'asking again ends it')
 assert.ok(partners[1].hp>0,'the other goes on')
})
