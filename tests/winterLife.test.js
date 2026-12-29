import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {yearStartFor,frozenFields} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {bearingIce,iceHeight,iceMargin,iceState,freezeAt} from '../shared/ice.js'
import {ahead,iceWarning,machines,vehicle,groundStep} from '../shared/transport.js'
import {flyStep} from '../shared/floatplane.js'
import {coldFor} from '../shared/armour.js'
import {awake} from '../shared/wildlife.js'
import {jobOf} from '../shared/farmFolk.js'
import {around,boatById} from '../shared/traffic.js'
import {castLane,openWater} from '../shared/angling.js'
import {anglingAction,tickAngling} from '../server/angling.js'

const floe={x:-21760,z:400,y:iceHeight,yaw:Math.PI,pitch:0,steps:0}
function lake(){
 const world=new World(),w=world.w
 w.time=680;w.yearStart=yearStartFor(w.time,1,7)
 checkIce(world)
 const p=world.add('pilot','Pilot')
 p.first={s:5};p.travel={...floe};p.district=''
 return {world,w,p,chart:world.atlas,land:w.province}
}
const mounts=['car','horse','buggy','carriage']
test('all four road vehicles cross deep frozen water, stop short of open channels and back away',()=>{
 const {chart,land}=lake()
 for(const kind of mounts){
  const v=vehicle(10,kind,1,floe)
  assert(chart.height(v.x,v.z)<-1)
  for(let i=0;i<490;i++)if(groundStep(chart,land,v,{go:1,fast:true},.1)===false)break
  assert(v.onIce&&v.z>floe.z+40&&v.v===0,JSON.stringify(v))
  const rim=ahead(v,machines[kind].front+.28),z=v.z
  assert(!bearingIce(chart,rim.x,rim.z),kind)
  assert.match(iceWarning(chart,v),/open water ahead/)
  for(let i=0;i<20;i++)groundStep(chart,land,v,{go:-1},.1)
  assert(v.z<z-4&&v.y===iceHeight,kind)
 }
})
test('the roadster can drive off the bank beside Bear Landing and back up on dry ground',()=>{
 const {chart,land}=lake(),x=-19625.9693,z=-765.4011
 const v=vehicle(40,'car',1,{x,z,y:chart.height(x,z),yaw:Math.PI})
 for(let i=0;i<45;i++)groundStep(chart,land,v,{go:1},.1)
 assert(v.z>z+25&&v.onIce&&v.y===iceHeight)
 for(let i=0;i<105;i++)groundStep(chart,land,v,{go:-1},.1)
 assert(!v.onIce&&v.y>.2&&!chart.water(v.x,v.z),JSON.stringify(v))
})
test('a driver is warned of a weak surface before reaching open water',()=>{
 const {chart}=lake(),ice=iceState(chart)
 for(const kind of mounts){
  const v=vehicle(100,kind,1,floe),front=ahead(v,machines[kind].front)
  v.onIce=true
  ice.level=freezeAt(chart,ice,front.x,front.z)+.015
  assert(bearingIce(chart,front.x,front.z))
  assert.match(iceWarning(chart,v),/Thin ice/)
  ice.level=1
  assert.equal(iceWarning(chart,v),'')
 }
})
test('a floatplane lands, parks, is serviced from ice, takes off again and skims open leads',()=>{
 const {world,p,chart,land}=lake()
 const v=land.vehicles[150]=vehicle(150,'plane',p.id,floe)
 Object.assign(v,{z:337,v:21,y:3,vy:-1,air:true})
 for(let i=0;i<70&&v.air;i++)flyStep(chart,land,v,{go:0,turn:0,climb:-.2},.1)
 assert(!v.air&&v.onIce&&v.v>7&&v.y===iceHeight&&v.hp===100,JSON.stringify(v))
 for(let i=0;i<40;i++)flyStep(chart,land,v,{brake:true,turn:0,go:0},.1)
 const act=(op,data)=>world.action(p,{type:'transport',op,...data})
 p.travel={...floe,x:v.x-2,z:v.z}
 act('take',{id:v.id});assert.equal(p.travel.ride,v.id)
 p.goods.wood=1;act('service');assert(v.fuel>150)
 act('stop');assert(!p.travel.swim&&!p.travel.ride&&p.travel.y===iceHeight)
 act('take',{id:v.id})
 for(let i=0;i<65;i++){act('drive',{go:1,climb:1,turn:0});world.tick()}
 assert(v.air&&!v.onIce&&v.y>4&&v.hp===100,JSON.stringify(v))
 Object.assign(v,{...floe,z:642,air:false,v:7,vy:0,pitch:0,onIce:true})
 for(let i=0;i<20;i++)flyStep(chart,land,v,{go:.5,turn:0},.1)
 assert.equal(v.y,0);assert(!v.onIce&&!v.air&&v.hp===100)
})
test('an unattended fleet survives thaw across a restart, and the floatplane stays afloat at the same place',()=>{
 const {world,p,land}=lake()
 for(const [i,kind] of [...mounts,'plane'].entries())land.vehicles[i+1]=vehicle(i+1,kind,p.id,{...floe,x:floe.x+i*8})
 world.w.time++;checkIce(world);world.remove(p)
 const saved=JSON.parse(JSON.stringify(world.save()))
 saved.w.yearStart=yearStartFor(saved.w.time,6,1)
 const next=new World(saved),all=Object.values(next.w.province.vehicles)
 for(const v of all)for(const u of all)if(v!==u)assert(Math.hypot(v.x-u.x,v.z-u.z)>5)
 assert.equal(all.length,5)
 for(const v of all){
  assert.equal(v.owner,p.id);assert(!v.onIce)
  if(v.kind==='plane')assert(v.y===0&&v.z===floe.z&&v.hp===100)
  else assert(!next.atlas.water(v.x,v.z)&&v.y>0,JSON.stringify(v))
 }
})
test('the fishing hole is over water and holds the line through the bite, never during thaw',()=>{
 const {world,w,p,chart}=lake()
 const lane=castLane(chart,p.travel,0)
 assert(lane.ice&&lane.end===lane.min&&iceMargin(chart,floe.x,floe.z)>.05)
 const fish=op=>anglingAction(world,p,{op,lure:0})
 fish('wind');w.time+=.7;fish('cast')
 const {x,z}=p.fishing
 assert(p.fishing.ice&&!openWater(chart,x,z)&&openWater(chart,x,z,true))
 for(let i=0;i<150&&p.fishing.phase!=='bite';i++){w.time+=.1;tickAngling(world)}
 assert.equal(p.fishing.phase,'bite')
 assert.equal(p.fishing.x,x);assert.equal(p.fishing.z,z)
 assert.equal(coldFor(w.time,p.travel,p,w,p.fishing.ice),0)
 w.yearStart=yearStartFor(w.time,6,1);checkIce(world);tickAngling(world)
 assert(!p.fishing?.ice)
})
test('winter farm work, wildlife, fishing boats and warm clothes follow the same calendar',()=>{
 const {chart,w}=lake(),summer={...w,yearStart:yearStartFor(w.time,7,1)}
 assert(frozenFields(w)&&!frozenFields(summer))
 assert.equal(jobOf(null,null,1,w),'hens')
 for(const k of ['heron','loon','turtle']){
  assert(!awake(k,false,w));assert(awake(k,false,summer))
 }
 assert(awake('deer',false,w))
 const gear={furHat:1,furCoat:1,furMitts:1,furBoots:1},worn={head:'furHat',body:'furCoat',hands:'furMitts',feet:'furBoots'}
 assert(coldFor(1920,floe,{},w)>coldFor(1920,floe,{},summer))
 assert(coldFor(1920,floe,{gear,worn},w)<coldFor(1920,floe,{},w))
 const local=()=>around(chart,w.time,floe.x,floe.z,1700).filter(o=>!o.lane)
 assert(!local().length)
 w.yearStart=summer.yearStart;checkIce({atlas:chart,w,active:new Map()})
 const one=local()[0]
 assert(one&&boatById(chart,one.id))
 w.yearStart=yearStartFor(w.time,1,7);checkIce({atlas:chart,w,active:new Map()})
 assert(!boatById(chart,one.id))
})

test('snow tracks share one bounded batch, split across teleports and fade after the driver stops',async()=>{
 const {snowTracks}=await import('../src/snowTracks.js')
 const {Scene,Group}=await import('three')
 const scene=new Scene(),tracks=snowTracks(scene),horse={root:new Group(),yaw:0},car={root:new Group(),yaw:0}
 const batch=scene.getObjectByName('Tracks in snow')
 function sample(t){
  tracks.pass(horse,{kind:'horse',v:7},t)
  tracks.pass(car,{kind:'car',v:12},t)
  tracks.finish(t)
 }
 sample(0)
 horse.root.position.z=-2
 car.root.position.z=-1
 sample(.1)
 assert(batch.visible&&batch.count>=5)
 assert([...batch.instanceColor.array].some((n,i)=>i%3===1&&n===1))
 const count=batch.count
 car.root.position.z-=1000
 sample(.2)
 assert.equal(batch.count,count)
 for(let k=1;k<=500;k++){
  horse.root.position.z-=.48
  car.root.position.z-=.7
  sample(.2+k/20)
 }
 assert.equal(scene.children.length,1)
 assert.equal(batch.count,batch.instanceMatrix.count)
 tracks.finish(36)
 assert.equal(batch.count,0)
 assert(!batch.visible)
})
