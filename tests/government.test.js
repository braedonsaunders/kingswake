import './cityPreview.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {from} from '../shared/plan.js'
import {markAt,siteFloor,siteBlocked} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {barriers,touching} from '../shared/fending.js'
import {hulls} from '../shared/navy.js'
import {loadAtlas} from '../server/atlas.js'
import {walkable} from '../shared/lakeside.js'
import {World} from '../server/world.js'
import {settleCities} from '../server/cities.js'

const chart=loadAtlas(),s=cities.find(c=>c.id==='government')
const at=(x,z,y)=>from(s.origin,x,z,y)
test('the government pier leads from the elevator across the shoal to a clear berth',()=>{
 let last=s.house.y
 for(let i=-56;i<=s.head+7;i+=.25){
  const {x,z}=at(i<-40?-3.42:-2.03,i)
  assert.ok(!reserveAt(x,z))
  const y=siteFloor(x,z,last)
  assert.ok(Math.abs(last-y)<.04,'floor at '+i)
  assert.ok(!siteBlocked(x,y,z))
  assert.ok(chart.height(x,z)<y+.01,'deck at '+i)
  last=y
 }
 const w=new World(),p=at(-2.1,-39,s.house.y)
 for(let i=-39;i<s.head+7;i+=.28){
  const {x,z}=at(-2.1,i)
  assert.ok(walkable(w.atlas,p,x,z,w.w.province)&&!p.swim,'walk at '+i)
 }
 for(const q of s.quays)assert.ok(barriers({source:chart},q.wall,1).includes(q.wall))
 const h=hulls.schooner
 for(let i=0;i<90;i++){
  const q={...at(0,s.head+10+h.B/2+i),yaw:Math.PI/2-s.origin.a}
  assert.ok(chart.sounding(q.x,q.z)>3)
  assert.equal(touching(barriers({source:chart},q,40),q,h),0)
 }
 for(const t of s.steps.plot.floors){
  const x=s.steps.x+t.x,z=s.steps.z+t.z
  assert.equal(siteFloor(x,z,t.y),t.y)
 }
})

test('both stops of the baggage car and the stamped short tally work on the server',()=>{
 const w=new World(),p=w.add('tally','Tally'),q=w.add('clerk','Clerk')
 w.w.time=395
 const act=(p,id,node,choice)=>{
  const m=s.marks.find(m=>m.id===id)
  p.travel={...markAt(s.site,m),yaw:0,pitch:0,steps:0}
  if(m.talk)Object.assign(p.travel,from({...p.travel,a:s.origin.a},0,1.7))
  assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z))
  w.action(p,{type:'site',site:s.id,mark:id,node,choice})
  w.w.time++
  if(m.go){
   assert.equal(p.travel.z,markAt(s.site,m.go).z)
   assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z))
  }
 }
 const gold=p.gold
 act(p,'cargo','first',0)
 act(p,'scales','first',1)
 assert.ok(!p.tales.includes('crown-short')&&!p.tales.includes('crown-scale'))
 act(p,'scales','first',2)
 act(p,'out')
 act(p,'cargo','first',0)
 act(p,'in')
 act(p,'scales','stamp',0)
 act(p,'scales','stamp',0)
 assert.equal(p.gold,gold+6)
 assert.ok(!q.tales.includes('crown-paid'))
})

test('the new survey leaves each saved dig, boat and building untouched and retires the whole affected structure',()=>{
 const dock=at(0,240),b=at(0,s.house.v)
 const trial=(earth,builds,ship)=>{
  const province={cityPlan:1,builds,vehicles:{},wayGone:['old']}
  const w={earth,w:{province},people:{one:{ship}}},before=structuredClone({earth,builds,ship})
  settleCities(w,true)
  const saved=structuredClone(province)
  settleCities(w,true)
  assert.deepEqual(province,saved)
  assert.deepEqual({earth,builds,ship},before)
  assert.ok(province.wayGone.includes('old'))
 }
 try{
  trial([{...dock,r:6}],[])
  assert.ok(s.quays.every(q=>q.plot.gone)&&!s.house.plot.gone)
  assert.ok(!s.marks.find(m=>m.id==='out').when())
  assert.ok(!barriers({source:chart},dock,5).some(w=>s.quays.some(q=>q.wall===w)))
  trial([],[{...b,kind:'house',r:0}])
  assert.ok(s.house.plot.gone&&s.quays.every(q=>!q.plot.gone))
  trial([],[],at(20,s.head))
  assert.ok(s.quays.every(q=>q.plot.gone))
 }finally{leavePlots([])}
})

test('the freight gang stays at work while passengers follow the actual steamer call',async()=>{
 const {dockShift}=await import('../src/portsCitiesDock.js')
 const {callsAt,stay}=await import('../shared/steamers.js')
 const roster=(time,state)=>{
  const people=new Set()
  dockShift(s,false,time,(id,q)=>{
   if(Math.hypot(q.x-s.end.x,q.z-s.end.z)>40)return
   assert.ok(!siteBlocked(q.x,q.y,q.z),'dock hand '+id)
   people.add(id)
  },state)
  return people.size
 }
 const {at,ship}=callsAt('crown',0,{},1)[0]
 const gang=roster(at-1)
 assert.ok(gang>=10&&gang<=15)
 assert.equal(roster(at+1),gang+6)
 assert.equal(roster(at+stay+1),gang)
 assert.equal(roster(at+1,{[ship.id]:{drive:true}}),gang)
})
