import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor} from '../shared/season.js'
import {iceClock,bearingIce} from '../shared/ice.js'
import {holdLimit} from '../shared/goods.js'
import {iceTrim,freezeWatch,breakerFare} from '../shared/iceLock.js'
import {watchLake,breakers} from '../server/iceLock.js'
import {vessel,plot,hulls,offset} from '../shared/navy.js'

function watch(hull='swift'){
 const world=new World(),p=world.add('one','One'),{w,atlas:t}=world
 w.time=50000;w.yearStart=yearStartFor(w.time,12,3)
 const s=p.ship
 Object.assign(s,vessel(p.id,t.ports[0],hull),{active:true,x:8500,z:0,total:9000})
 p.atYard=false;p.travel=null
 iceClock(t,w,plot)
 const {at,until}=freezeWatch(t,w,s)
 function step(time){
  w.time=time
  iceClock(t,w,plot)
  watchLake(world)
 }
 step(at-4700)
 const order=op=>world.action(p,{type:'winter',op})
 function stay(){
  step(at-200)
  order('stay')
  step(at)
  assert.ok(s.winterCamp)
 }
 return {p,s,w,t,world,at,until,step,order,stay}
}

test('the last watch needs a present captain, including after a restart',()=>{
 for(const how of ['leave','idle','silent','restart']){
  const {p,s,world,at,step,order}=watch()
  assert.ok(s.freezeWatch)
  s.goods.fish=5
  if(how!=='silent')order('stay')
  if(how==='leave')world.remove(p)
  if(how==='idle')world.still.add(p.id)
  if(how==='restart'){
   const lake=new World(JSON.parse(JSON.stringify(world.save())))
   lake.w.time=at;watchLake(lake)
   assert.equal(lake.add('one','One').ship.active,false)
   continue
  }
  step(at)
  assert.equal(s.active,false)
  assert.equal(s.goods.fish,5)
  if(how==='leave')assert.equal(p.winterMail.length,1)
 }
 const {s,step,at}=watch('liner')
 step(at+1)
 assert.ok(s.active&&!s.winterCamp)
})
test('the tent and work survive a night away, helm stays fast until thaw',()=>{
 const {world,p,s,step,at,until,stay,order,t}=watch()
 stay()
 assert.ok(bearingIce(t,s.x,s.z))
 s.winterCamp.quiet=until
 order('cut')
 for(let i=1;i<=240;i++)step(at+i)
 assert.equal(s.winterCamp.work,480)
 assert.ok(!s.winterCamp.cutting)
 world.action(p,{type:'navy',op:'anchor'})
 assert.ok(s.anchor)
 world.remove(p)
 const lake=new World(JSON.parse(JSON.stringify(world.save())))
 const back=lake.add('one','One')
 assert.equal(back.ship.winterCamp.work,480)
 lake.w.time=until+1;watchLake(lake)
 assert.ok(!back.ship.winterCamp&&!back.ship.boundUntil)
})
test('the ironclad only charges once at a harbour and brings the cargo back',()=>{
 const {p,s,world,at,step,order,stay,t}=watch('crown')
 stay()
 assert.equal(breakerFare(s),80)
 assert.equal(breakerFare({hull:'raft'}),12)
 s.goods.wood=9;p.gold=100
 order('hire');assert.equal(p.gold,100)
 p.travel={x:t.ports[0].x,z:t.ports[0].z,y:1}
 order('hire');order('hire')
 assert.equal(p.gold,20)
 const ship=breakers(world)[0]
 assert.ok(ship.crew&&ship.hull==='liner')
 step(at+90)
 assert.notDeepEqual(breakers(world)[0],ship)
 step(at+180)
 assert.ok(!s.winterCamp&&!s.active)
 assert.equal(s.goods.wood,9)
})

test('Gral telegraph, scale to the watch and stand down when the crew leave',()=>{
 for(const n of [1,2,4]){
  const {world,w,at,step,stay,s,t}=watch('brig')
  stay()
  const crew=[...world.active.values()]
  while(crew.length<n){
   const q=world.add('friend'+crew.length,'Friend')
   Object.assign(q,{own:q.ship,ship:s,mate:s.id,travel:null,atYard:false})
   crew.push(q)
  }
  const home=t.height.bind(t)
  t.height=(x,z)=>x===s.x&&z===s.z?-17:home(x,z)
  const hunters=()=>w.province.enemies.filter(o=>o.keel===s.id)
  s.winterCamp.quiet=at+2
  step(at+2)
  assert.ok(s.winterCamp.crack)
  step(at+9)
  assert.equal(hunters().length,0)
  for(const o of crew)world.still.add(o.id)
  step(at+10)
  assert.equal(hunters().length,0)
  world.still.clear()
  step(at+11);step(at+19)
  assert.equal(hunters().length,Math.min(n,3))
  for(const o of hunters())o.hp=0
  const before=crew.map(o=>o.gold)
  world.tick()
  for(const [i,o] of crew.entries()){
   assert.ok(!o.travel)
   assert.equal(o.gold,before[i]+8)
  }
 }
})

test('a sealed keel keeps the Gral out even when the ship is frozen over a trench',()=>{
 const {world,w,at,step,stay,s,t}=watch('sovereign')
 stay()
 const mate=world.add('mate','Mate')
 Object.assign(mate,{own:mate.ship,ship:s,mate:s.id,travel:null,atYard:false})
 const height=t.height.bind(t)
 t.height=(x,z)=>x===s.x&&z===s.z?-17:height(x,z)
 const c=s.winterCamp
 c.quiet=at+2
 step(at+2)
 assert.ok(!c.crack)
 // A saved watch may already have a warning from before the fix.
 c.crack={at:at+2,ids:[s.id,mate.id]}
 step(at+10)
 assert.ok(!c.crack&&!c.fighting)
 assert.ok(!w.province.enemies.some(o=>o.keel===s.id))
 let dusk=at-at%2400+3600
 while((Math.floor(dusk/2400)+s.id)%4)dusk+=2400
 step(dusk)
 assert.ok(!c.knock&&!c.crack)
 assert.equal(s.winterCamp,c)
})

test('two swords can clear all three watches over deep ice',()=>{
 const {world,s,w,t,step,stay,at,p}=watch('brig')
 stay()
 const mate=world.add('mate','Mate')
 Object.assign(mate,{own:mate.ship,ship:s,mate:s.id,travel:null,atYard:false})
 const height=t.height.bind(t)
 t.height=(x,z)=>x===s.x&&z===s.z?-16:height(x,z)
 const c=s.winterCamp,crew=[p,mate],gold=crew.map(o=>o.gold)
 let dusk=at-at%2400+3600
 while((Math.floor(dusk/2400)+s.id)%4)dusk+=2400
 c.quiet=c.until
 step(dusk)
 const announced=c.knock
 assert.equal(announced,dusk+2680)
 for(let wave=0;wave<3;wave++){
  const start=wave?c.next:c.knock
  step(start)
  assert.ok(c.crack)
  step(start+8)
  assert.equal(w.province.enemies.filter(o=>o.keel===s.id&&o.hp>0).length,2)
  assert.equal(c.wave,wave+1)
  for(let i=0;i<600&&p.travel?.deck;i++){
   for(const o of crew){
    const q=o.travel
    if(!q?.deck)continue
    const distance=e=>Math.hypot(q.x-e.x,q.z-e.z)
    const foe=w.province.enemies.filter(e=>e.keel===s.id&&e.hp>0).sort((a,b)=>distance(a)-distance(b))[0]
    if(!foe)continue
    q.yaw=Math.atan2(foe.x-q.x,q.z-foe.z)
    q.deck.yaw=Math.atan2(foe.deck.x-q.deck.x,q.deck.z-foe.deck.z)
    if(i%4===0&&distance(foe)<2.3)world.action(o,{type:'combat',move:'attack',seed:i})
   }
   world.tick()
  }
  for(const o of crew)assert.ok(!o.travel&&o.hp>0,'wave '+wave+' health '+o.hp)
 }
 for(const [i,o] of crew.entries())assert.equal(o.gold,gold[i]+32)
 step(announced+220)
 assert.ok(!c.crack&&!c.next&&!c.wave)
 step(dusk+4*2400)
 assert.equal(c.knock,announced)
})

test('a single sword can win on a sloop without losing any of her crew',()=>{
 const {world,s,p,w,t,stay,at,step}=watch()
 stay()
 const height=t.height.bind(t)
 t.height=(x,z)=>x===s.x&&z===s.z?-14:height(x,z)
 const gold=p.gold,crew=s.crew
 s.winterCamp.quiet=at+1
 step(at+1);step(at+9)
 assert.equal(p.tool,'sword')
 const foe=w.province.enemies.find(o=>o.keel===s.id)
 assert.ok(foe)
 for(let i=0;i<350&&p.travel?.deck;i++){
  const q=p.travel
  q.yaw=Math.atan2(foe.x-q.x,q.z-foe.z)
  q.deck.yaw=Math.atan2(foe.deck.x-q.deck.x,q.deck.z-foe.deck.z)
  if(i%4===0&&Math.hypot(q.x-foe.x,q.z-foe.z)<2.3)world.action(p,{type:'combat',move:'attack',seed:i})
  world.tick()
 }
 assert.equal(p.gold,gold+8,'hp '+p.hp+' foe '+foe.hp)
 assert.equal(s.crew,crew)
 assert.ok(!p.travel&&p.hp>0)
})

test('a visitor leaves supper and a held captain can set a line under the rail',()=>{
 const {world,s,p,w,stay,at,step,order}=watch()
 stay()
 const c=s.winterCamp
 c.quiet=c.until
 let day=Math.floor(at/2400)+2
 while((day+s.id)%3)day++
 const time=day*2400+1170
 step(time)
 assert.ok(c.visitor)
 const soup=p.goods.peasoup||0
 order('tea');order('tea')
 assert.equal(p.goods.peasoup,soup+1)
 assert.ok(p.fed>w.time)
 world.action(p,{type:'angling',op:'wind',lure:0,side:1})
 w.time+=.73
 world.action(p,{type:'angling',op:'cast',held:.73,yaw:s.yaw+Math.PI/2})
 assert.ok(p.fishing?.ice&&p.fishing.keel)
})

test('the freeze fixes each waterline at the load then aboard, including a freight charter',()=>{
 for(const [id,h] of Object.entries(hulls)){
  if(h.breaker)continue
  const {s,stay,step,at}=watch(id)
  const capacity=holdLimit(s)
  assert.equal(iceTrim(s,at).sink,0,id)
  s.bill={cargo:capacity/100}
  const charter=iceTrim(s,at)
  delete s.bill
  s.goods.grain=capacity/2
  assert.equal(iceTrim(s,at).sink,charter.sink/2,id)
  s.goods.grain=capacity
  stay()
  assert.equal(s.winterCamp.sink,charter.sink,id)
  assert.ok(s.winterCamp.sink>0&&s.winterCamp.sink<h.H-.075,id)
  delete s.goods.grain
  step(at+1)
  assert.equal(s.winterCamp.sink,charter.sink,id)
 }
})


test('the fixed broadside will not turn to fire across the deck',()=>{
 const {world,p,s,w,stay}=watch('brig')
 stay()
 const yaw=s.yaw,target=offset(s,120,0)
 const fire=bank=>world.action(p,{type:'navy',op:'fire',bank,target,rev:s.rev})
 fire('left')
 assert.ok(!w.fleet.shots.some(q=>q.bank==='left'))
 fire('right')
 assert.ok(w.fleet.shots.some(q=>q.bank==='right'))
 world.action(p,{type:'navy',op:'helm',helm:1,oars:1,rev:s.rev})
 world.tick()
 assert.equal(s.yaw,yaw)
 assert.equal(s.oars,0)
})

test('the third saw watch brings a laden ship safely home',()=>{
 const {s,stay,order,at,step}=watch()
 stay()
 s.goods.wood=12
 s.winterCamp.quiet=s.winterCamp.until
 for(let i=0;i<720;i++){
  if(i%240===0)order('cut')
  step(at+i+1)
 }
 assert.ok(!s.active&&!s.winterCamp&&!s.boundUntil)
 assert.equal(s.goods.wood,12)
})
