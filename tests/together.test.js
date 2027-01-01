import {few} from './few.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newcomer} from '../shared/holds.js'
import {holdAction} from '../server/holds.js'
import {World} from '../server/world.js'
import {journeys,placement,travelling} from '../shared/wayfarers.js'
import {tickTraffic,hitRoad,wayAction} from '../server/wayfarers.js'
import {harm,neighbours,streetPeople} from '../server/citizens.js'
import {siteById} from '../shared/sites.js'
import {tidings} from '../shared/tidings.js'
import {district} from '../shared/streets.js'
import {actorStep} from '../src/tread.js'
import {justiceAction,jurisdiction,finishJustice} from '../server/justice.js'
import {streetTime,stopped} from '../shared/rounds.js'
import {remember,targetsAt,cameraRay} from '../server/shotPose.js'
import {walkDog,dogAt} from '../shared/dogWalk.js'
import {grazeAt} from '../shared/paddock.js'
import {villager} from '../shared/villager.js'

const pair=()=>{const heard=[],world=new World(undefined,m=>heard.push(m)),a=world.add('aa','Anne'),b=world.add('bb','Bo');for(const p of [a,b])p.shipless=false;return {world,a,b,heard}}
test('two people meet the same traveller in the same place, and one finishes what the other began',()=>{
 const {world,a,b}=pair(),j=journeys.find(j=>j.kind==='horse')
 world.w.time=605;const v=placement(j,605);a.travel={...v,x:v.x+3};b.travel={...v,x:v.x-3}
 tickTraffic(world);const t=world.traffic.get(j.id)
 // Everybody is told the same: the picture of the road is made once.
 const tale=tidings();tale.look(world.snap());assert.equal(tale.since(0),tale.since(0))
 const e=()=>({id:j.id,hp:world.w.roadBook?.[j.id]?.hp})
 hitRoad(world,e(),a,20);const left=e().hp;assert.ok(left>0,'still up after the first shot')
 hitRoad(world,e(),b,left);assert.equal(e().hp,0)
 assert.equal((world.w.province.bodies||[]).filter(o=>o.actor===j.id).length,1,'one body')
})
test('two people wound the same villager',{skip:few(3)},()=>{
 const {world,a,b}=pair();let hit=0
 for(const s of siteById.values())if(s.settle?.size==='village'&&hit<3){
  for(const h of [9,13,17]){
   world.w.time=h*100;const at={x:s.x,z:s.z,y:world.atlas.height(s.x,s.z),yaw:0,pitch:0,steps:0};a.travel={...at};b.travel={...at,x:at.x+4}
   const seenA=neighbours(world,a.travel),seenB=neighbours(world,b.travel),t=seenA.find(t=>t.key.includes(s.settle.id)&&seenB.some(o=>o.key===t.key));if(!t)continue
   const same=seenB.find(o=>o.key===t.key);assert.deepEqual([t.x,t.y,t.z],[same.x,same.y,same.z])
   const first=harm(world,a,t,30,null,seenA,()=>true).hp,then=harm(world,b,same,30,null,seenB,()=>true).hp
   assert.equal(then,Math.max(0,first-30));hit++;break
  }
 }
 assert.ok(hit>=3,hit+' villages with somebody to hit')
})


test('a greeting freezes one schedule for both observers and the watch, then expires',()=>{
 const {world,a,b}=pair(),w=world.w,law=w.province.justice
 w.time=700
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='west'))
 const t=streetPeople(d,w).find(t=>t.walk&&jurisdiction(world,t))
 assert.ok(t)
 const hail=p=>justiceAction(world,p,{op:'greet',key:t.key})
 a.travel={...t,x:t.x+10};hail(a);assert.ok(!law.stops)
 a.travel={...t,x:t.x+.5};b.travel={...t,x:t.x-.5}
 hail(a);hail(b)
 const stop=stopped(law,t.key,w.time)
 assert.equal(stop.by,a.id)
 w.time+=3
 const remote=JSON.parse(JSON.stringify({time:w.time,province:{justice:law},shops:w.shops}))
 for(const state of [w,remote]){
  const still=streetPeople(d,state).find(o=>o.key===t.key)
  assert.deepEqual([still.x,still.z],[t.x,t.z])
  assert.equal(streetTime(state.province.justice,t.key,w.time),700)
 }
 assert.equal(streetTime(law,t.key,stop.until),700)
 assert.ok(streetTime(law,t.key,stop.until+.1)>700)
 w.time+=23;finishJustice(world)
 assert.ok(!law.stops[t.key])
 assert.equal(streetTime(law,t.key,w.time),w.time)
})


test('contact ids can change while the person in the sights stays the same, up to 250 ms',()=>{
 const key='town.west.5',contacts=new Map(),poses=new Map()
 const game={combat:{},active:new Map(),w:{time:10,enemies:[]},world:{watch:{contacts,poses}}}
 for(let i=0;i<=5;i++){
  game.w.time=10+i*.1
  poses.set(key,{x:i*.2,y:0,z:-5})
  remember(game)
 }
 const p={x:0,y:0,z:0,pitch:0,yaw:0}
 for(const [i,ms] of [0,80,200,250,400].entries()){
  const id=-2e8-i
  contacts.set(id,{t:{key}})
  const shot=cameraRay(p,{eye:{x:0,y:1.67,z:0},pitch:0,yaw:0,time:10.5-ms/1000},10.5)
  const [r]=targetsAt(game,[{contact:true,id,x:1,y:0,z:-5}],shot)
  assert.ok(Math.abs(r.at.x-(1-Math.min(250,ms)*.002))<1e-6)
 }
})
test('a dog leg, a grazing animal and a village alarm can be joined midway',{skip:few(1)},()=>{
 const {world}=pair(),w=world.w,law=w.province.justice
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='west'))
 walkDog(d,law,700,[])
 const leg=law.dogs.west
 const o={x:2,z:9,r:3},site=siteById.get('riviere-aux-joncs')
 w.province.sites={state:{[site.id+'.shot']:700}}
 for(const dt of [0,.4,1,3,9,18,26]){
  w.time=700+dt
  const remote=JSON.parse(JSON.stringify({time:w.time,province:{justice:law,sites:w.province.sites}}))
  assert.deepEqual(dogAt(d,remote.province.justice.dogs.west,w.time),dogAt(d,leg,w.time))
  assert.deepEqual(grazeAt(o,.3,w.time,.75),grazeAt(o,.3,remote.time,.75))
  for(const p of site.settle.people)assert.deepEqual(villager(site,p,w),villager(site,p,remote))
 }
})
test('two lethal hits on the same tick produce one body, one inventory and one killer',{skip:few(1)},()=>{
 const {world,a,b}=pair(),w=world.w,s=siteById.get('riviere-aux-joncs')
 w.time=700;a.travel=b.travel={x:s.x,z:s.z,y:s.y}
 const list=neighbours(world,a.travel),t={...list[0],saved:false,name:undefined}
 const first=harm(world,a,t,27,null,list,()=>true)
 assert.equal(first.hp,30)
 harm(world,b,t,30,null,list,()=>true)
 assert.equal(harm(world,a,t,50,null,list,()=>true),undefined)
 assert.equal(first.by,b.id)
 assert.deepEqual([a.justice.charge,a.justice.record,b.justice.charge,b.justice.record],['assault',1,'killing',1])
 assert.ok(b.justice.fine>a.justice.fine&&a.justice.fine>0)
 const bodies=w.province.bodies.filter(o=>o.actor===t.key)
 assert.equal(bodies.length,1)
 assert.equal(w.province.loot.filter(o=>o.id===bodies[0].id).length,1)
})

test('a road party answers once and has only one reward and one purse',()=>{
 const {world,a,b}=pair(),j=journeys.find(j=>j.role==='axle'&&travelling(j,605,placement(j,605))),{w}=world
 w.time=605;world.beats=5
 const v=placement(j,w.time)
 for(const p of [a,b]){p.travel={...v,x:v.x+2};p.gold=20;p.goods.wood=1}
 tickTraffic(world)
 const t=world.traffic.get(j.id).v
 const both=op=>{for(const p of [a,b])wayAction(world,p,{id:j.id,op})}
 both('talk')
 assert.deepEqual(t.talking,{by:a.id,at:605})
 both('mend')
 assert.deepEqual([a.gold,b.gold,a.goods.wood,b.goods.wood],[23,20,0,1])
 a.tool=b.tool='sword'
 both('hold')
 assert.equal(t.talking,undefined)
 assert.equal(t.heldBy,a.id)
 both('rob');both('rob')
 assert.deepEqual([a.gold,b.gold],[25+j.seed%7,20])
 assert.equal(w.roadBook[j.id].robbed,true)
})

test('a second caller cannot turn or release the worker and each friend gets their own warning',()=>{
 const {world,a,b}=pair(),w=world.w,x=-18350,z=2231
 w.time=700
 a.travel={x,z:z+6,y:world.atlas.height(x,z+6),steps:0,yaw:0,pitch:0};a.goods.wood=2
 world.action(a,{type:'expedition',op:'plan',kind:'camp',x,z,r:0})
 const h=w.province.holds[0],d=w.province.hearths[h.id]
 const q={...newcomer(++w.serial,d.folk),x,z:z+3,a:'idle',at:700,c:700}
 d.folk.push(q)
 b.travel={...a.travel,x:x+1}
 const ask=(p,op)=>holdAction(world,p,{op,hold:h.id,id:q.id})
 ask(a,'talk')
 const first={...q.held}
 assert.equal(first.by,a.id)
 ask(b,'talk');ask(b,'bye');assert.deepEqual(q.held,first)
 const list=neighbours(world,a.travel),t=list.find(o=>o.key==='worker.'+h.id+'.'+q.id)
 const hit=p=>harm(world,p,t,48,null,list,()=>true)
 assert.equal(hit(a),undefined);assert.equal(hit(b),undefined)
 assert.equal(hit(a).hp,9);assert.equal(hit(b).hp,0)
 assert.equal(w.province.casualties[t.key].by,b.id)
})

test('server samples at different arrival times agree with hit rewind, including a three second stall',()=>{
 const guard={id:4,x:0,y:1,z:0,angle:0},a={},b={}
 const game={w:{time:12,enemies:[guard]},combat:{},active:new Map()}
 for(let i=0;i<7;i++){
  const stamp=12+i*.1
  guard.x=i*.35
  game.w.time=stamp;remember(game)
  const u=actorStep(a,guard,{time:stamp,stamp})
  if(!i)continue
  const v=actorStep(b,{...guard,x:guard.x-.35},{time:stamp,stamp:stamp-.1})
  if(i<3)continue
  assert.ok(Math.abs(u.x-v.x)<1e-6)
  const p={x:0,y:0,z:0,pitch:0,yaw:0}
  const shot=cameraRay(p,{time:stamp,smooth:1,yaw:0,pitch:0,eye:{x:0,y:1.67,z:0}},stamp)
  const [r]=targetsAt(game,[guard],shot)
  assert.ok(Math.abs(r.at.x-u.x)<1e-6)
 }
 const stopped=actorStep(a,guard,{time:15.6,stamp:12.6})
 assert.ok(stopped.x<guard.x+.31)
 assert.equal(actorStep(a,{...guard,x:8},{time:15.7,stamp:15.7}).x,8)
})
