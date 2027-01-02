import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {lotWorld} from '../shared/lotPlan.js'
import {setLotExclusions} from '../shared/lots.js'
import {stages,stageHeight,stageFloor,countryBerth,otherBank} from '../shared/countryFerries.js'
import {walkable} from '../shared/lakeside.js'
import {slipOf,floats,landing,reachable} from '../shared/skiffs.js'
import {castsNear,worldPose} from '../shared/population.js'
import {track} from '../shared/roads.js'
import {fare} from '../shared/ferries.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock} from '../shared/ice.js'

const feet=p=>({...p,y:stageHeight,yaw:0,pitch:0,steps:0})
test('walk from both roads to the planks, row away and step back aboard dry',()=>{
 const world=new World(),chart=world.atlas,w=world.w.province,seeds=new Set()
 for(const p of stages){
  assert.ok(track(p.road.x,p.road.z),p.key)
  const q={...feet(p.road),y:chart.height(p.road.x,p.road.z)}
  const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)*4)
  for(let i=1;i<=n;i++){
   const x=p.road.x+(p.x-p.road.x)*i/n,z=p.road.z+(p.z-p.road.z)*i/n
   assert.ok(walkable(chart,q,x,z,w)&&!q.swim,p.key+' approach '+i)
   q.x=x;q.z=z
  }
  for(let i=1;i<34;i++){
   const {x,z}=lotWorld(p,0,i*.25)
   assert.ok(walkable(chart,q,x,z,w)&&!q.swim,p.key+' plank '+i)
   q.x=x;q.z=z
  }
  const s=slipOf(chart,p.key)
  assert.ok(reachable(s,feet(lotWorld(p,Math.sign(p.sideways)*.6,p.along))))
  for(let i=0;i<15;i++)assert.ok(floats(chart,w,{...s,...lotWorld(p,p.sideways,p.along+i)}),p.key)
  const b=otherBank(p)
  if(!p.side)for(let i=12;i<Math.hypot(p.x-b.x,p.z-b.z)-12;i++){
   assert.ok(floats(chart,w,{...s,...lotWorld(p,0,i)}),p.key+' fairway '+i)
  }
  assert.equal(landing(chart,w,s,s.yaw-Math.sign(p.sideways)*Math.PI/2).y,stageHeight)
  const c=castsNear(chart,p,10,world.w).find(c=>c.id==='ferry-'+p.id+'-'+p.side)
  const hand=c.people[0],pose=worldPose(c,hand,world.w,chart)
  assert.equal(pose.x,p.shelter.x)
  assert.equal(pose.z,p.shelter.z)
  assert.ok(!seeds.has(hand.seed));seeds.add(hand.seed)
 }
})

test('only the local bell sells passage, in either direction, and your ship stays put',()=>{
 const world=new World(),p=world.add('p','A'),q=world.add('q','B'),a=stages[6],b=otherBank(a)
 for(const who of [p,q]){
  who.travel=feet(a.call);who.gold=fare*2;who.hp=100
  world.action(who,{type:'ferry',id:b.key})
  assert.equal(who.gold,fare*2)
  const x=who.ship.x
  world.action(who,{type:'ferry',id:a.key})
  assert.equal(who.gold,fare)
  assert.equal(who.ship.x,x)
  assert.ok(Math.hypot(who.travel.x-b.x,who.travel.z-b.z)<5)
  assert.equal(who.travel.y,stageHeight)
 }
 assert.notEqual(p.travel.x,q.travel.x)
 p.travel=feet(b.call)
 world.action(p,{type:'ferry',id:b.key})
 assert.equal(p.gold,0)
 p.travel=feet(a.call)
 world.action(p,{type:'ferry',id:a.key})
 assert.equal(p.travel.x,a.call.x)
})

test('two friends can instead take the actual moored skiff',()=>{
 const world=new World(),p=world.add('p','A'),q=world.add('q','B'),a=stages[6]
 for(const who of [p,q]){
  who.travel=feet(lotWorld(a,.64,6.3));who.hp=100;who.gold=0
  world.action(who,{type:'skiff',id:a.key,op:'take'})
  assert.equal(who.travel.row,a.key)
 }
 assert.notEqual(p.travel.seat,q.travel.seat)
 assert.equal(p.travel.row,q.travel.row)
})

test('a cut hides the planks, crew and boat and shuts the opposite bell, as does bearing ice for boats',()=>{
 const world=new World(),c=world.atlas,p=stages[6],q=feet(otherBank(p).call)
 assert.ok(countryBerth(c,q))
 try{
  setLotExclusions([{x:p.x,z:p.z,r:4}])
  assert.equal(stageFloor(p.x,p.z,1),-Infinity)
  assert.ok(!slipOf(c,p.key)&&!countryBerth(c,q))
  assert.ok(!castsNear(c,p,8,world.w).some(o=>o.id==='ferry-4-0'))
 }finally{setLotExclusions([])}
 world.w.yearStart=yearStartFor(world.w.time,1,15)
 iceClock(c,world.w)
 assert.ok(!countryBerth(c,q))
 assert.equal(stageFloor(p.x,p.z,1),stageHeight)
})
