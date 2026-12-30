import './cityPreview.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {tickRails,settleCities} from '../server/cities.js'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {railCompanion,railPosition} from '../shared/cities/station.js'
import {markAt,siteBlocked,siteFloor} from '../shared/sites.js'
import {vehicle} from '../shared/transport.js'
import {from} from '../shared/plan.js'
import {reserveAt} from '../shared/reserves.js'
import {walkable} from '../shared/lakeside.js'

const s=cities.find(s=>s.rails),{tram,train}=s.rails
function board(world,key,line=tram,end=0){
 const p=world.add(key,key)
 const m=s.marks.find(m=>m.line===line.id&&m.end===end)
 p.travel={...markAt(s.site,m),yaw:0,pitch:0,steps:0}
 world.action(p,{type:'site',site:s.id,mark:m.id})
 assert.equal(p.travel.rail?.id,line.id)
 return p
}
const run=(w,t)=>{w.w.time=t;tickRails(w);return railPosition(tram,t,w.w.province.rail)}
const clear=q=>!siteBlocked(q.x,q.y,q.z)
test('two streetcar passengers stay in their own seats and step off together on Kite Hill',()=>{
 const w=new World()
 w.w.time=1
 const a=board(w,'first'),b=board(w,'second')
 assert.notEqual(a.travel.rail.seat,b.travel.rail.seat)
 for(let t=2;t<62;t+=.1){
  const pos=run(w,t)
  for(const p of [a,b]){
   const q=p.travel,x=q.x-pos.x,z=q.z-pos.z
   assert.ok(Math.abs(x*Math.cos(pos.yaw)+z*Math.sin(pos.yaw)-(p===a?.78:-.78))<.001)
   assert.ok(Math.abs(q.y-pos.seats[0].y-.06)<.001)
   const remote=railCompanion({...q,x:q.x-1,z:q.z+1},tram,w.w)
   assert.deepEqual([remote.x,remote.y,remote.z],[q.x,q.y,q.z])
  }
 }
 run(w,62.1)
 assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.7)
 for(const p of [a,b]){
  assert.ok(!p.travel.rail&&clear(p.travel))
  assert.ok(p.travel.y>23)
 }
})
test('jumping off and reconnecting both leave the rider on the verge, outside the moving car',()=>{
 const w=new World()
 w.w.time=1
 const a=board(w,'jump'),b=board(w,'stay')
 const pos=run(w,37)
 w.action(a,{type:'site',site:s.id,mark:'step-off'})
 w.remove(b)
 run(w,54)
 const c=w.add('stay','stay')
 for(const q of [a.travel,c.travel]){
  assert.ok(!q.rail&&clear(q))
  const d=Math.hypot(q.x-pos.x,q.z-pos.z)
  assert.ok(d>2&&d<4)
  assert.ok(Math.abs(q.y-pos.y)<.4)
 }
})
test('a walker, a horse or the team of a carriage holds the car until the track clears',()=>{
 for(const kind of ['walker','horse','cart','carriage']){
  const w=new World(),v=w.w.province
  const spot=railPosition(tram,35)
  if(kind==='walker')w.add('one','one').travel=spot
  else v.vehicles[100]=kind==='cart'?{kind,...spot}:vehicle(100,kind,1,spot)
  for(let t=20;t<36;t+=.1)run(w,t)
  const held=v.rail.tram.held
  assert.ok(held<35)
  const q=run(w,40)
  assert.equal(held,v.rail.tram.held)
  assert.ok(Math.hypot(q.x-spot.x,q.z-spot.z)>tram.half)
  if(kind==='walker')w.remove(w.active.values().next().value)
  else delete v.vehicles[100]
  run(w,41)
  assert.ok(run(w,42).s>q.s)
 }
})
test('the railway carries passengers between Glasshouse and East Yard',()=>{
 const w=new World()
 w.w.time=1
 const p=board(w,'rail',train)
 run(w,48)
 assert.ok(!p.travel.rail&&clear(p.travel))
 assert.ok(Math.hypot(p.travel.x-s.x,p.travel.z-s.z)>150)
})
test('the footbridge reaches the streetcar platform and both lines stay outside reserves',()=>{
 const w=new World()
 const p=from(s,29,15,s.y)
 for(const [x,z] of [[43.5,15],[43.5,-15],[29,-15]]){
  const q=from(s,x,z)
  const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.15),start={...p}
  for(let i=1;i<=n;i++)assert.ok(walkable(w.atlas,p,start.x+(q.x-start.x)*i/n,start.z+(q.z-start.z)*i/n,w.w.province))
 }
 assert.ok(Math.abs(s.y-p.y)<.2)
 for(const b of s.lots)assert.ok(!reserveAt(b.x,b.z))
 for(const m of s.marks)if(m.line){
  const q=markAt(s.site,m)
  assert.ok(clear(q))
  assert.ok(Math.abs(siteFloor(q.x,q.z,q.y)-q.y)<.22)
 }
})
test('a saved dig withdraws the whole streetcar without losing the station',()=>{
 const q=railPosition(tram,35)
 const v={cityPlan:2,vehicles:{},builds:[],wayGone:[]}
 const w={earth:[{x:q.x,z:q.z,r:4}],w:{province:v},people:{}}
 try{
  settleCities(w,true)
  assert.ok(s.track.every(b=>b.plot.gone)&&!s.ledge.plot.gone)
  assert.ok(!s.marks.find(m=>m.line==='tram').when())
  assert.deepEqual(v.wayGone,['crown.streetcar'])
 }finally{leavePlots([])}
})
test('a build on the East Yard approach keeps all trains and the station off the plot',()=>{
 const q=from(s,198,7)
 const builds=[{...q,w:5,d:4,kind:'wall'}],before=structuredClone(builds)
 const v={cityPlan:2,vehicles:{},builds,wayGone:[]}
 const w={earth:[],w:{province:v},people:{}}
 try{
  settleCities(w,true)
  assert.ok(s.lots.every(b=>b.plot.gone))
  assert.ok(s.marks.every(m=>!m.when()))
  assert.deepEqual(builds,before)
  assert.deepEqual(v.wayGone,['crown.station'])
 }finally{leavePlots([])}
})
test('from the forecourt a passenger reaches both boarding marks on foot',()=>{
 const w=new World(),p=from(s,0,48,s.y)
 const walk=q=>{
  const start={...p},n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.16)
  for(let i=1;i<=n;i++)assert.ok(walkable(w.atlas,p,start.x+(q.x-start.x)*i/n,start.z+(q.z-start.z)*i/n,w.w.province))
 }
 const mark=id=>markAt(s.site,s.marks.find(m=>m.id===id))
 walk(mark('train0'))
 for(const [x,z] of [[0,15],[43.5,15],[43.5,-15],[-18,-15],[-18,-30]])walk(from(s,x,z))
 walk(mark('tram0'))
 assert.ok(Math.abs(p.y-mark('tram0').y)<.18)
})
