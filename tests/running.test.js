import assert from 'node:assert/strict'
import {test} from 'node:test'
import {World} from './sailors.js'
import {give,hold} from '../server/goods.js'
import {inspectCargo} from '../server/running.js'
import {holdLimit,shipLoad} from '../shared/goods.js'
import {offerFor,runs} from '../shared/running.js'

function crossing(standing=9){
 const world=new World(),p=world.add('salmon','Salmon'),s=p.ship,w=world.w
 w.time=600
 p.jobs.orders={shoalwalkers:{state:'joined',standing}}
 p.gold=90;p.travel=null
 const pier=world.atlas.ports[0]
 Object.assign(s,{x:pier.x,z:pier.z,speed:0,active:true})
 const act=action=>world.action(p,{type:'navy',op:'runCargo',action})
 const check=(ticks=1)=>{while(ticks-->0){w.time+=.1;inspectCargo(world,p)}}
 return {world,w,s,p,act,check}
}
test('The hidden goods still fill the hold. The fence pays once, at a real market.',()=>{
 const {world,w,s,p,act}=crossing()
 for(const run of runs){
  assert.ok(world.atlas.height(run.x,run.z)<-3)
  const before=p.gold
  s.goods[run.key]=100
  const load=shipLoad(s)
  act(run.key)
  assert.equal(s.pocket?.n,100)
  assert.equal(s.goods[run.key],0)
  assert.equal(shipLoad(s),load)
  assert.ok(!give(hold(s),{wood:holdLimit(s)-load+1}))
  act('sell')
  assert.equal(p.gold,before)
  act('open');act('open')
  assert.equal(s.goods[run.key],100)
  act(run.key);act('dark')
  assert.ok(s.unlit)
  s.x=run.x;s.z=run.z
  const price=offerFor(w,p,run,100)
  act('sell');act('sell')
  assert.equal(p.gold,before+price)
  assert.ok(!s.pocket&&!s.unlit)
  assert.ok(w.market[run.port][run.key][0]<0)
  s.goods[run.key]=100
  act(run.key);assert.ok(!s.pocket,'no resealing alongside the buyer')
  s.goods[run.key]=0
 }
})
test('Harbour search, a bribe, a real patrol and an exposed lie',()=>{
 const {s,p,w,act,check}=crossing(0)
 s.goods.fish=120
 act('fish')
 assert.equal(s.pocket.n,50)
 s.speed=3;check()
 assert.ok(s.pocket.hail)
 s.speed=0
 act('coin');act('coin')
 assert.equal(p.gold,81)
 s.x=15000;s.z=3100
 w.time+=70
 w.fleet.enemies.push({id:998,hunt:'night',x:s.x,z:s.z+31,hp:40})
 s.speed=3;check();s.speed=0
 assert.ok(s.pocket.hail)
 act('lie')
 assert.ok(!s.pocket)
 assert.equal(p.justice.charge,'smuggling')
 assert.equal(s.goods.fish,70)
})
test('The lookout buys one warning. Turn away, return under colours, then run out the clock.',()=>{
 const {s,w,act,check,p}=crossing(20)
 s.goods.furs=130
 act('furs');s.speed=3
 check();assert.ok(!s.pocket.hail&&s.pocket.pass>w.time)
 w.time+=20;check();assert.ok(s.pocket.hail)
 const x=s.x;s.x=15500;check();assert.ok(!s.pocket.hail)
 s.x=x;s.ensign='elf';w.time+=5;check()
 s.speed=0;act('lie');assert.ok(s.pocket&&!s.pocket.hail)
 s.speed=3;w.time+=75;check(245)
 assert.equal(s.goods.furs,30);assert.ok(!s.pocket)
 assert.equal(p.justice.charge,'smuggling')
})
test('Seal and shutters survive a save. Leaving the order never strands a load.',()=>{
 const {world,s,act}=crossing()
 s.goods.ore=122
 act('ore');act('dark')
 const lake=new World(JSON.parse(JSON.stringify(world.save()))),other=lake.add('salmon','Salmon')
 assert.equal(other.ship.pocket?.n,100)
 assert.equal(other.ship.goods.ore,22)
 assert.ok(other.ship.unlit)
 other.jobs.orders={}
 other.travel=null;other.ship.speed=0;other.ship.active=true
 const open=()=>lake.action(other,{type:'navy',op:'runCargo',action:'open'})
 open();open()
 assert.equal(other.ship.goods.ore,122)
 assert.ok(!other.ship.pocket&&!other.ship.unlit)
})
test('Running dark in sheltered water breaks a search and the night rate rewards the green silk.',()=>{
 const {w,s,p,act,check}=crossing(4)
 s.goods.cloth=75
 act('cloth')
 s.speed=3;check()
 assert.ok(s.pocket.hail)
 s.speed=0;act('dark')
 w.time=1700;check()
 assert.ok(s.pocket&&!s.pocket.hail)
 const quote=()=>offerFor(w,p,runs[2],50)
 const ordinary=quote()
 p.keeps=['shoal-silk']
 assert.ok(quote()>ordinary)
})
