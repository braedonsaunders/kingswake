import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {startSpot} from '../shared/start.js'
import {absent} from '../shared/citizens.js'

// At Shanty Bay there is no watch. Whoever has finished the cutlass can be
// shown by Annis. There is one of her: while she shows one, the other waits.
test('Annis herself steps out to show one player at a time how to stop a blow',()=>{
 const world=new World(),crew=[world.add('a','A'),world.add('b','B')]
 crew.forEach((p,i)=>{p.tool='sword';p.travel={...startSpot(world.atlas,i),yaw:startSpot(world.atlas,i).yaw,steps:0}})
 const ask=p=>world.action(p,{type:'combat',move:'practice'}),stands=()=>world.w.province.enemies.filter(e=>e.hp>0&&e.stand==='shanty-bay.annis')
 const away=()=>absent(world.w,'shanty-bay.annis')
 for(const p of crew){ask(p);assert.equal(p.travel.practice,undefined,'not before there is a blade to hold')}
 for(const p of crew)p.jobs.done['shanty.morning']=1
 ask(crew[0])
 assert.equal(stands().length,1);assert.equal(stands()[0].name,'Annis Holt');assert.ok(away(),'and is not at home as well')
 ask(crew[1])
 assert.equal(crew[1].travel.practice,undefined,'the other has to watch');assert.equal(stands().length,1,'there is still one of her')
 // It can be left at any moment, and then it is the next one's turn.
 world.tick();ask(crew[0]);world.tick()
 assert.equal(stands().length,0,'asking again ends it');assert.ok(!away(),'and she is home again')
 ask(crew[1])
 assert.equal(stands().length,1);assert.equal(stands()[0].trainer,crew[1].id)
 // Somebody who goes away leaves her free too.
 world.remove(world.active.get(crew[1].id));for(let i=0;i<30;i++)world.tick()
 assert.ok(!away(),'nobody is left waiting for her')
})
