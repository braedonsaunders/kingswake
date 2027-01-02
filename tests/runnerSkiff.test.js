import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickConditions} from '../server/conditions.js'
import {lakeDay,yearStartFor} from '../shared/season.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {towing,towPlace,rigSpeed,sailStep,runnerWarning} from '../shared/iceRig.js'
import {ahead,travelSeat} from '../shared/transport.js'
import {park,country,driveStep,report} from '../shared/driving.js'
import {warmAt} from '../shared/conditions.js'
import {castLane,spot} from '../shared/angling.js'
import {placementError} from '../shared/workshop.js'
import {windAt} from '../shared/navy.js'
import {anglingAction} from '../server/angling.js'
import {checkIce} from '../server/ice.js'
import {tickTransport} from '../server/transport.js'
import {followRide} from '../src/rideMotion.js'
import {rideInput} from '../src/rideInput.js'

const stand=(p,q)=>{p.shipless=false;p.district='';p.travel={y:iceHeight,yaw:0,pitch:0,steps:0,...q}}
function start(){
 const world=new World(),{w,atlas}=world,p=world.add('rowan','Rowan')
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(world)
 const notices=[];world.emit=m=>notices.push(m)
 const act=(op,options={},who=p)=>world.action(who,{type:'transport',op,...options})
 p.jobs.done['still.boat']=1
 stand(p,{x:-23000,z:850})
 const bench={kind:'deck',owner:p.id,id:++w.serial,done:true,...p.travel,furniture:[{kind:'table',x:p.travel.x,z:p.travel.z,id:++w.serial,r:0}]}
 w.province.builds.push(bench)
 Object.assign(p.goods,{wood1:3,metal1:1,cloth1:3,wood3:3,metal3:1,cloth3:2})
 for(const kind of ['runner3','plainHut'])world.action(p,{type:'workshop',base:bench.id,id:bench.furniture[0].id,op:'craft',kind})
 assert.equal(p.workshop?.runner3,1,JSON.stringify(notices))
 assert.equal(p.workshop.plainHut,1)
 w.province.builds.pop()
 act('launch',{tier:3})
 const v=Object.values(w.province.vehicles).find(o=>o.kind==='runner')
 assert.ok(v,JSON.stringify(notices))
 assert.equal(p.workshop.runner3,0)
 act('hitch',{id:v.id})
 assert.ok(towing(v),JSON.stringify(notices))
 return {world,w,atlas,p,v,act,notices}
}

test('A crew camps, shares a hole, packs its furniture and finds it after thaw and relaunch',()=>{
 const {world,w,atlas,p,v,act,notices}=start(),id=v.id
 stand(p,ahead(v,0,2))
 act('bolt',{id})
 const h=v.hut
 assert.ok(h.bolted,JSON.stringify(notices))
 const guest=world.add('iris','Iris')
 for(const [who,side] of [[p,0],[guest,.62]]){
  stand(who,{x:h.x+side,z:h.z+.69})
  assert.ok(warmAt(w,who,atlas))
  const lane=castLane(atlas,who.travel,1),point=spot(atlas,who.travel,lane,.5,w.time)
  assert.ok(lane.ice)
  assert.ok(Math.hypot(point.x-h.x-.12,point.z-h.z+.53)<.001)
 }
 for(const angler of [p,guest])anglingAction(world,angler,{op:'wind',lure:0})
 w.time+=.7
 for(const angler of [p,guest]){
  anglingAction(world,angler,{op:'cast',held:.7})
  assert.equal(angler.fishing?.phase,'flight')
  assert.ok(angler.fishing.ice)
  assert.ok(Math.hypot(angler.fishing.x-h.x-.12,angler.fishing.z-h.z+.53)<.001)
 }
 for(const angler of [p,guest])anglingAction(world,angler,{op:'stop'})
 assert.match(placementError(h,{kind:'stool',x:h.x+.12,z:h.z-.53,r:0}),/hatch/)
 const place={type:'workshop',op:'place',base:h.id,kind:'stool',x:h.x+.95,z:h.z+1.26,r:0,source:'buy'}
 guest.gold=p.gold=100
 world.action(guest,place)
 assert.equal(h.furniture.length,3)
 world.action(p,place)
 assert.equal(h.furniture.length,4,JSON.stringify(notices))
 world.action(p,{type:'workshop',op:'store',base:h.id,id:h.furniture[0].id,rev:0})
 assert.equal(h.furniture.length,4)
 stand(p,ahead(v,0,2))
 act('hitch',{id})
 assert.ok(h.bolted)
 stand(guest,ahead(v,0,-2))
 guest.kin=[p.id]
 act('hitch',{id},guest)
 assert.ok(towing(v))
 assert.equal(h.furniture[3].x,.95)
 act('bolt',{id})
 assert.ok(h.bolted)
 world.remove(p)
 w.yearStart=yearStartFor(w.time,7,8);checkIce(world)
 assert.ok(v.hauled&&!atlas.water(v.x,v.z))
 assert.ok(!atlas.water(towPlace(v).x,towPlace(v).z))
 assert.equal(v.hut.furniture.length,4)
 const save=JSON.parse(JSON.stringify(world.save()))
 const lake=new World(save),again=lake.add('rowan','Rowan'),notes=[]
 lake.emit=m=>notes.push(m);tickTransport(lake);tickTransport(lake)
 assert.equal(notes.filter(m=>m.text?.includes('came ashore')).length,1)
 lake.w.yearStart=yearStartFor(lake.w.time,1,7);checkIce(lake)
 stand(again,{x:-23000,z:850})
 lake.action(again,{type:'transport',op:'launch',id})
 const rig=lake.w.province.vehicles[id]
 assert.ok(!rig.hauled&&towing(rig))
 assert.equal(rig.hut.furniture[3].kind,'stool')
})

test('Plain canvas ends cold exposure without fuel. Wet clothes still dry at the outdoor rate.',()=>{
 const {world,w,v,p,act}=start()
 stand(p,ahead(v,0,2))
 act('bolt',{id:v.id})
 const h=v.hut
 w.yearStart=0;w.time=4*lakeDay+10
 p.worn={};p.wet=66
 const clock={}
 tickConditions(world,p,1,clock)
 assert.ok(p.exposure>0)
 stand(p,{x:h.x,z:h.z+.6})
 tickConditions(world,p,1,clock)
 assert.ok(!p.exposure&&!p.chill)
 assert.equal(p.wet,64)
})

test('The same sheet and brake work on keys and triggers. Towing limits top speed.',()=>{
 const {w,atlas,v}=start(),ground=country(atlas,w.province,{time:w.time}),h=v.hut
 const wind={yaw:0,speed:11}
 for(const [key,trigger] of [['KeyW',7],['KeyS',6]]){
  const keys=rideInput('runner',{},k=>k===key,{on:false})
  const pad=rideInput('runner',{},()=>false,{on:true,value:k=>+(k===trigger),down:()=>false,L:{x:0,y:0}})
  assert.equal(keys.go,pad.go)
 }
 for(const tow of [true,false]){
  h.bolted=!tow
  const s=park(ground,v)
  for(let i=0;i<150;i++)sailStep(ground,s,{go:1},.1,wind)
  assert.equal(s.u,rigSpeed(3,tow))
  assert.ok(Math.abs(s.u/.44704-(tow?9.84:12))<.01)
  const coasting=s.u
  sailStep(ground,s,{go:0},.1,wind)
  assert.ok(s.u>coasting-.2)
  for(let i=0;i<48;i++)sailStep(ground,s,{brake:true},.1,wind)
  assert.equal(s.u,0)
  for(let i=0;i<25;i++)sailStep(ground,s,{go:1},.1,{...wind,yaw:Math.PI})
  assert.ok(s.u<2)
 }
})

test('Two seats round the same turn. A lead wets both riders and costs fifteen seconds.',()=>{
 const {world,w,atlas,v,p,act}=start(),id=v.id,other=world.add('iris','Iris')
 stand(other,ahead(v,0,-2));act('take',{id});act('passenger',{id},other)
 assert.equal(other.travel.passenger,1)
 const ground=country(atlas,w.province,{time:w.time})
 v.yaw=windAt(w.time).yaw
 const s=park(ground,v)
 for(let i=0;i<30;i++){
  driveStep(ground,s,{go:1,turn:.18},.1)
  act('move',report(id,s));w.time+=.1
  assert.equal(other.travel.x,travelSeat(v,1).x)
 }
 assert.ok(v.v>1&&Math.abs(towPlace(v).yaw-v.yaw)>.01)
 let z=2490
 while(z<2800&&iceMargin(atlas,-32834,z)>=.095)z+=.1
 assert.ok(z<2800)
 Object.assign(v,{x:-32834,z:z-1.9,yaw:Math.PI,v:4,articulation:0})
 assert.match(runnerWarning(atlas,v),/ice|lead/i)
 const before=v.z
 act('move',{id,x:v.x,y:v.y,z:z+.36,yaw:v.yaw,v:4})
 assert.equal(v.z,before)
 assert.equal(v.haulingUntil,w.time+15)
 assert.equal(p.wet,66);assert.equal(other.wet,66)
 act('move',{id,x:v.x,y:v.y,z:before-1,yaw:v.yaw,v:-1})
 assert.equal(v.z,before)
 w.time+=16
 act('move',{id,x:v.x,y:v.y,z:before-1,yaw:v.yaw,v:-1})
 assert.equal(v.z,Math.round((before-1)*1000)/1000)
 assert.ok(towing(v))
})

test('The back seat follows a delayed tow through acceleration, turns and braking',()=>{
 const {w,atlas,v}=start(),ground=country(atlas,w.province,{time:w.time}),s=park(ground,v)
 const m={at:{...v,roll:0,pitch:0}},delta=.01,reports=[]
 let at={...v,roll:0,pitch:0},peak=0
 for(let i=0;i<1500;i++){
  sailStep(ground,s,{go:i<1000?1:0,brake:i>=1000,turn:i<910?.17*Math.sin(.014*i):0},delta,{yaw:0,speed:10})
  if(i%10===0)reports.push({...v,...report(v.id,s),due:i+9})
  if(reports[0]?.due===i)at=reports.shift()
  const old=travelSeat(m.at,1)
  followRide(m,at,atlas,delta,i*delta)
  const now=travelSeat(m.at,1)
  assert.ok(Math.hypot(now.x-old.x,now.z-old.z)<.21)
  assert.ok(Math.hypot(s.x-m.at.x,s.z-m.at.z)<2.5)
  peak=Math.max(peak,s.u)
 }
 assert.ok(peak>4.2)
 assert.ok(Math.hypot(s.x-m.at.x,s.z-m.at.z)<.01)
})
