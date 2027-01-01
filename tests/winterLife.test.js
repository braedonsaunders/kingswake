import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor,frozenFields} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {bearingIce,iceHeight,iceMargin,iceState,freezeAt} from '../shared/ice.js'
import {ahead,iceWarning,machines,vehicle,travelSeat} from '../shared/transport.js'
import {driver} from './driver.mjs'
import {coldFor} from '../shared/armour.js'
import {awake} from '../shared/wildlife.js'
import {jobOf} from '../shared/farmFolk.js'
import {around,boatById} from '../shared/traffic.js'
import {castLane,openWater} from '../shared/angling.js'
import {anglingAction,tickAngling} from '../server/angling.js'

const floe={x:-32786,z:2610,y:iceHeight,yaw:Math.PI,pitch:0,steps:0}
function lake(){
 const world=new World(),w=world.w
 w.time=680;w.yearStart=yearStartFor(w.time,1,7)
 checkIce(world)
 const p=world.add('pilot','Pilot')
 p.shipless=false;p.travel={...floe};p.district=''
 return {world,w,p,chart:world.atlas,land:w.province}
}
const mounts=['wagon','horse','buggy','carriage']
test('all four road vehicles cross deep frozen water, stop short of open channels and back away',()=>{
 for(const kind of mounts){
  const {world,p,chart,land}=lake()
  const v=land.vehicles[10]=vehicle(10,kind,p.id,floe)
  p.travel=travelSeat(v)
  const me=driver(world,p)
  assert(chart.height(v.x,v.z)<-1)
  let warned=''
  for(let i=0;i<490&&me.s.knock<1;i++){
   warned=iceWarning(chart,v)||warned
   me.go({go:1,fast:true})
  }
  assert.equal(me.back,null)
  assert(v.onIce&&v.z>floe.z+40&&me.s.knock>1&&v.v<3,JSON.stringify(v))
  const m=machines[kind],z=v.z
  assert([-m.width,0,m.width].some(r=>[0,.5,1,1.5].some(d=>{const q=ahead(v,m.front+d,r);return !bearingIce(chart,q.x,q.z)})),JSON.stringify(v))
  me.go({brake:true},12)
  assert(Math.abs(v.v)<.2,kind)
  assert.match(warned,/open water ahead/)
  me.go({go:-1},55)
  assert(v.z<z-4&&v.onIce&&Math.abs(v.y-iceHeight)<.04,kind)
 }
})
test('the wagon can drive off the bank beside Bear Landing and back up on dry ground',()=>{
 const {world,p,chart,land}=lake(),x=-19625.9693,z=-765.4011
 const v=land.vehicles[40]=vehicle(40,'wagon',p.id,{x,z,y:chart.height(x,z),yaw:Math.PI})
 p.travel=travelSeat(v)
 const me=driver(world,p).go({go:1},51)
 assert(v.z>z+25&&v.onIce&&Math.abs(v.y-iceHeight)<.04)
 me.go({go:-1},155)
 assert.equal(me.back,null)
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
test('thaw takes a moving wagon and its driver ashore together',()=>{
 const {world,w,p,chart,land}=lake()
 const v=land.vehicles[41]=vehicle(41,'wagon',p.id,floe)
 p.travel=travelSeat(v)
 const me=driver(world,p).go({go:1},30)
 assert(v.onIce&&v.v>1&&!me.back)
 w.yearStart=yearStartFor(w.time,6,1);checkIce(world)
 assert.equal(me.back.why,'thaw')
 assert(!v.onIce&&!chart.water(v.x,v.z)&&v.v===0)
 assert.deepEqual(p.travel,travelSeat(v))
})
test('an unattended fleet survives thaw across a restart',()=>{
 const {world,p,land}=lake()
 for(const [i,kind] of mounts.entries())land.vehicles[i+1]=vehicle(i+1,kind,p.id,{...floe,x:floe.x+i*8})
 world.w.time++;checkIce(world);world.remove(p)
 const saved=JSON.parse(JSON.stringify(world.save()))
 saved.w.yearStart=yearStartFor(saved.w.time,6,1)
 const next=new World(saved),all=Object.values(next.w.province.vehicles)
 for(const v of all)for(const u of all)if(v!==u)assert(Math.hypot(v.x-u.x,v.z-u.z)>5)
 assert.equal(all.length,mounts.length)
 for(const v of all){
  assert.equal(v.owner,p.id);assert(!v.onIce)
  assert(!next.atlas.water(v.x,v.z)&&v.y>0,JSON.stringify(v))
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
 const scene=new Scene(),tracks=snowTracks(scene),horse={root:new Group(),yaw:0},wagon={root:new Group(),yaw:0}
 const batch=scene.getObjectByName('Tracks in snow')
 function sample(t){
  tracks.pass(horse,{kind:'horse',v:7},t)
  tracks.pass(wagon,{kind:'wagon',v:12},t)
  tracks.finish(t)
 }
 sample(0)
 horse.root.position.z=-2
 wagon.root.position.z=-1
 sample(.1)
 assert(batch.visible&&batch.count>=5)
 const mark=batch.geometry.getAttribute('mark')
 assert(mark.isInstancedBufferAttribute&&mark.itemSize===3)
 assert([...mark.array].some((n,i)=>i%3===1&&n===1))
 const count=batch.count
 wagon.root.position.z-=1000
 sample(.2)
 assert.equal(batch.count,count)
 for(let k=1;k<=500;k++){
  horse.root.position.z-=.48
  wagon.root.position.z-=.7
  sample(.2+k/20)
 }
 assert.equal(scene.children.length,1)
 assert.equal(batch.count,batch.instanceMatrix.count)
 tracks.finish(36)
 assert.equal(batch.count,0)
 assert(!batch.visible)
})

test('ice traders, diners, skaters and shoppers use the same people on both sides of the lake clock',async()=>{
 const {fair}=await import('../shared/winter.js')
 const {castsNear,worldPose}=await import('../shared/population.js')
 const {peopleNear,noticeWeapon}=await import('../server/citizens.js')
 const {reactionAt}=await import('../shared/citizens.js')
 const {world,w,p,chart}=lake()
 const c=castsNear(chart,fair,40,w).find(c=>c.id==='iceFair')
 const roster=c.roster(w,chart)
 assert.equal(roster.length,29)
 assert.equal(new Set(roster.map(p=>p.name)).size,29)
 const contacts=new Map(peopleNear(world,fair,40).map(o=>[o.key,o]))
 for(const person of roster){
  const t=contacts.get(person.key),o=worldPose(c,person,w,chart)
  assert.ok(t&&t.name===person.name)
  assert.equal(!!person.kid,t.kid)
  assert.deepEqual([o.x,o.y,o.z],[t.x,t.y,t.z])
  p.travel={x:t.x,y:t.y,z:t.z+3,yaw:0};p.tool='musket'
  noticeWeapon(world,p,[t],null,()=>true)
  assert.ok(reactionAt(w,t.key))
  delete w.province.casualties[t.key]
 }
 const q=roster.find(o=>o.id==='buyer1'),clips=new Set()
 for(let t=0;t<33;t+=.2){
  const o={}
  c.pose(q,t,o)
  assert.equal(o.prop,'handbasket')
  clips.add(o.clip)
 }
 assert.deepEqual(clips,new Set(['walk','browse']))
 assert.equal(c.roster({...w,time:1800},chart).length,0)
 assert.equal(c.roster({...w,yearStart:yearStartFor(w.time,7,4)},chart).length,0)
})
