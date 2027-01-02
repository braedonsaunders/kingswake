import {test} from 'node:test'
import assert from 'node:assert/strict'
import {journeys,byRoad,station,placement,travelling} from '../shared/wayfarers.js'
import {roadLines,roadAt} from '../shared/roads.js'
import {siteBlocked} from '../shared/sites.js'
import {overlap} from '../shared/bodies.js'
import {start,advance,tickTraffic,hitRoad,roadTargets,fright} from '../server/wayfarers.js'
import {World} from './sailors.js'
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
test('a day on every carrier route, never leaving the carriageway',()=>{
 let metres=0,people=0,night=0
 for(const [i,r] of roadLines.entries())if(r.traffic){
  assert.ok(byRoad.has(i))
  metres+=r.length_
  for(const j of byRoad.get(i)){
   for(let t=0;t<2400;t+=11){
    const v=placement(j,t)
    assert.ok(roadAt(v.x,v.z)?.edge<=0)
    assert.ok(!siteBlocked(v.x,v.y,v.z,{}))
    if(travelling(j,t,v)){if(t<1400)people++;else night++}
    const a=start(j,t)
    advance(a,[a.v],[],{time:t+.1,province:{sites:{}}},.1)
    assert.ok(gap(a.v,placement(j,t+.1,a.delay))<.001)
   }
  }
 }
 const seconds=metres/(people/128)/18
 assert.ok(seconds>=40&&seconds<=60,seconds+' seconds')
 assert.ok(night<people*.33)
})
test('a stopped cart in the lane is never driven through',()=>{
 for(const j of journeys){
  const t=700,a=start(j,t,t+(j.phase-100)/j.speed)
  const wagon={...station(j,122),kind:'buggy',v:0}
  for(let i=0;i<120;i++){
   advance(a,[a.v,wagon],[],{time:t+i/10,province:{sites:{}}},.1)
   assert.ok(!overlap(a.v,wagon,.04),j.id)
  }
 }
})
test('a traveller held up by a walker hands back at the same point and survives a save',()=>{
 const world=new World(),p=world.add('aa','Anne'),j=journeys.find(o=>o.kind==="horse"&&o.speed<7&&o.length>1600&&o.duty<.6)
 world.w.time=700;world.w.roadTime={[j.id]:700+(j.phase-300)/j.speed}
 p.travel=station(j,315);world.beats=0
 tickTraffic(world)
 for(let i=0;i<60;i++){world.w.time+=.1;tickTraffic(world)}
 const a=world.traffic.get(j.id)
 assert.ok(a.v.v===0&&a.delay)
 p.travel=null;tickTraffic(world)
 assert.ok(!world.traffic.size)
 const saved=new World(structuredClone(world.save()))
 assert.ok(gap(a.v,placement(j,saved.w.time,saved.w.roadTime[j.id]))<.001)
})

function waitingFor(role){
 const world=new World(),p=world.add('test','Lynn'),j=journeys.find(j=>j.role===role&&travelling(j,605,placement(j,605))&&!siteBlocked(placement(j,605).x,placement(j,605).y,placement(j,605).z,{})&&placement(j,605).end>25)
 world.w.time=605;world.beats=5
 const v=placement(j,605)
 p.shipless=false;p.travel={...v,x:v.x+1.9};p.gold=20
 tickTraffic(world)
 return {world,p,j,a:world.traffic.get(j.id)}
}
test('only the stopped carrier takes passengers, and carries them into the next stretch',()=>{
 const {world,p,a,j}=waitingFor('carrier')
 assert.ok(a.v.stop>0)
 const board=()=>world.action(p,{type:'transport',op:'passenger',id:j.id})
 board()
 assert.ok(p.travel.passenger)
 const first={...p.travel}
 for(let i=0;i<230;i++){
  world.w.time=605+(i+1)/10;world.beats++;tickTraffic(world)
 }
 assert.ok(gap(first,p.travel)>10)
 assert.ok(gap(p.travel,a.v)<1.2)
 world.action(p,{type:'transport',op:'stop'})
 assert.ok(!p.travel.ride)
 board();assert.ok(!p.travel.ride)
})
test('a stopped peddler charges exactly the posted price and refuses distant orders',()=>{
 const {world,p,j,a}=waitingFor('pedlar')
 assert.ok(a.v.stop)
 const order=()=>world.action(p,{type:'wayfarer',op:'buy',id:j.id})
 order();assert.equal(p.gold,17);assert.equal(p.goods.cloth,1)
 p.travel.x+=100;order();assert.equal(p.gold,17)
})

test('highway robbery empties one load, witnesses raise the alarm, death leaves a claimable wagon',()=>{
 const {world,p,j,a}=waitingFor('pedlar'),{w}=world
 const action=op=>world.action(p,{type:'wayfarer',op,id:j.id})
 p.tool='hands';action('hold');action('rob')
 assert.equal(p.gold,20)
 p.tool='sword';action('hold')
 assert.equal(a.v.hands,true);assert.ok(p.justice.level>=2)
 action('rob');action('rob')
 assert.equal(p.gold,22+j.seed%7);assert.equal(p.goods.cloth,5)
 const target=roadTargets(world,p.travel).find(e=>e.id===j.id)
 hitRoad(world,target,p,20)
 assert.equal(target.hp,37)
 const witness=world.add('witness','Ferry hand')
 witness.travel={...p.travel,x:a.v.x+4,z:a.v.z}
 hitRoad(world,target,p,60)
 assert.ok(!world.traffic.has(j.id))
 assert.equal(p.justice.level,3)
 assert.equal(w.province.bodies.at(-1).actor,j.id)
 assert.deepEqual(w.province.loot.at(-1).goods,{})
 const parked=Object.values(w.province.vehicles).at(-1)
 assert.equal(parked.owner,0)
 world.action(p,{type:'transport',op:'take',id:parked.id})
 assert.equal(parked.owner,p.id)
 const saved=new World(structuredClone(world.save()))
 assert.ok(saved.w.roadBook[j.id].gone>saved.w.time)
 assert.equal(saved.w.province.vehicles[parked.id].owner,p.id)
})
test('a real cut reaches a traveller and a report frightens the horses',()=>{
 const {world,p,a}=waitingFor('axle')
 p.tool='sword';p.district=''
 p.travel={x:a.v.x,y:a.v.y,z:a.v.z+1.4,yaw:0,pitch:0,steps:0}
 world.action(p,{type:'expedition',op:'attack'})
 for(let i=0;i<6;i++)world.tick()
 assert.ok(a.v.hurt)
 const rider=waitingFor('bolted')
 fright(rider.world,rider.a.v)
 assert.ok(rider.a.run>rider.world.w.time)
})
test('a repair or catching a mare pays once, and timber is consumed only for the axle',()=>{
 for(const role of ['axle','bolted']){
  const {world,p,j,a}=waitingFor(role)
  assert.ok(a.v.need)
  const help=()=>world.action(p,{type:'wayfarer',id:j.id,op:role==='axle'?'mend':'calm'})
  if(role==='axle'){help();assert.ok(a.v.need);p.goods.wood=1}
  help();help()
  assert.equal(p.gold,23);assert.equal(p.goods.wood,0);assert.ok(!a.v.need)
 }
})
test('count crossings while driving both ways along every main road, including storm fronts',()=>{
 let seconds=0,met=0
 for(const [road,list] of byRoad)if(roadLines[road][2]>3)for(const direction of [1,-1]){
  const previous={}
  for(let t=0;t<list[0].length/18;t++){
   const at=21+(direction===1?t*18:list[0].length-t*18)
   seconds++
   for(const j of list){
    const p=placement(j,t+50),distance=p.at-at
    if(previous[j.id]*distance<=0&&travelling(j,t+50,p))met++
    previous[j.id]=distance
   }
  }
 }
 assert.ok(seconds/met>=40&&seconds/met<=60,seconds/met+' seconds')
})

test('a walker steps out to pass the shepherd and the other walkers leave room too',()=>{
 for(const group of byRoad.values()){
  const feet=group.filter(j=>j.kind==='walk')
  if(feet.length<2)continue
  for(let t=18000;t<27600;t+=2){
  const here=[]
  for(const j of feet){
   const p=placement(j,t)
   if(!travelling(j,t,p))continue
   for(const q of here)assert.ok(gap(p,q)>=.6,j.id+' and '+q.id+' at '+t)
   here.push({x:p.x,z:p.z,id:j.id})
  }
  }
 }
})

import {prepareJustice} from '../server/justice.js'
test('the wagon driver has a numeric rewind pose and returns without taking a claimed wagon',()=>{
 const {world,p,a,j}=waitingFor('carrier'),{w}=world
 p.tool='musket'
 prepareJustice(world)
 assert.ok(world.watch.poses.has(j.id))
 const e=roadTargets(world,p.travel).find(e=>e.id===j.id)
 assert.equal(e.hp,57)
 hitRoad(world,e,p,57)
 const parked=w.province.vehicles[w.roadBook[j.id].parked]
 parked.owner=p.id
 const visitor=world.add('other','Ada')
 visitor.travel={...p.travel}
 p.travel.x+=550;world.beats=10;w.time++
 tickTraffic(world)
 assert.equal(w.roadBook[j.id].hp,0)
 visitor.travel.x+=550;w.time++;world.beats+=10
 tickTraffic(world)
 assert.equal(w.roadBook[j.id].hp,57)
 assert.equal(w.province.vehicles[parked.id].owner,p.id)
 assert.ok(!w.province.bodies.some(o=>o.actor===j.id))
 assert.deepEqual(w.roadBook[j.id].goods,{})
})
