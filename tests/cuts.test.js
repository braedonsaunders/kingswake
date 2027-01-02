import {newGrowth} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {newPockets} from '../server/goods.js'
import {initNavy,joinNavy,navyAction,tickNavy} from '../server/navy.js'
import {vessel,plot,specs,range,bearing,channel,hulls} from '../shared/navy.js'
import {cuts,cutBed,slip} from '../shared/cuts.js'
import {realmLand} from '../shared/lakeside.js'

// The live chart includes dig edits and the granite beside the Big Cut.
const chart=realmLand(loadAtlas())
test('the cuts keep the waterline and a continuous two metre sounding',()=>{
 for(const run of cuts){
  const {x,z}=run[1]
  for(const h of [0,.001,3,-3])assert.equal(cutBed(run,x,z,h),h)
  for(let i=1;i<run.length;i++){
   const a=run[i-1],b=run[i]
   assert.ok(channel(chart,a,b,2,.1))
   for(let k=0;k<=100;k++){
    const x=a.x+(b.x-a.x)*k/100,z=a.z+(b.z-a.z)*k/100
    assert.ok(chart.water(x,z))
    assert.equal(chart.fast(x,z),chart.height(x,z))
    assert.equal(chart.sounding(x,z),-chart.height(x,z))
   }
  }
 }
})

test('saved earth still wins over the revised bed',()=>{
 const x=-35465,z=4899,edits=[{x,z,y:-1.5,r:2,fill:true}]
 const edited=realmLand(chart.source,edits)
 assert.equal(edited.height(x,z),.5)
 assert.equal(edited.water(x,z),false)
 edited.replay([...edits,{x,z,y:-1.5,r:2.5}])
 assert.equal(edited.height(x,z),-4)
 assert.equal(edited.water(x,z),true)
})

function lake(){
 const world={active:new Map(),w:{time:680},msg(){},emit(){}}
 initNavy(world,chart,true)
 function launch(hull,run,via){
  const id=world.active.size+1,p={...newPockets(),id,tales:[],goods:{},growth:newGrowth()}
  world.active.set(id,p)
  joinNavy(world,p,true)
  const s=p.ship,end=run.at(-1),route=via||plot(chart,run[0],end,hulls[hull])
  assert.ok(route.length,hull)
  Object.assign(s,vessel(id,{id:'west',...run[0],yaw:bearing(run[0],route[0])},hull),{active:true,grace:1e8,ambush:1e8,total:9000})
  const act=op=>navyAction(world,p,{type:'navy',op,route,rev:s.rev})
  act('route')
  return {s,go:()=>act('pilot'),check(){
   assert.ok(s.anchor&&!s.aground&&range(s,end)<17,hull+' stopped at '+[s.x,s.z])
   assert.equal(s.hp,specs(s).hp)
  }}
 }
 return {launch,tick(){world.w.time+=.1;tickNavy(world)}}
}

for(const [id,h] of Object.entries(hulls))if(h.tier<=4)test(id+' through both cuts both ways',()=>{
 for(const run of cuts.slice(1))for(const path of [run,[...run].reverse()]){
  const {launch,tick}=lake(),boat=launch(id,path)
  boat.go()
  for(let i=0;i<2200&&boat.s.pilot;i++)tick()
  boat.check()
 }
})

test('opposing canoes pass in open water and take the rock cuts one at a time',()=>{
 for(const [run,delay,side] of [
  [cuts[1],625,[[-36760,5430],[-36760,5487]]],
  [cuts[2],850,[[-35270,4932],[-35321,4932]]]
 ]){
  const {launch,tick}=lake(),out=launch('canoe',run),back=[...run].reverse()
  const home=launch('canoe',back,[...side.map(([x,z])=>({x,z})),...back.slice(1)])
  out.go()
  let gap=Infinity
  for(let i=0;i<3000;i++){
   if(i===delay)home.go()
   tick()
   gap=Math.min(gap,range(out.s,home.s))
   if(i>delay&&!out.s.pilot&&!home.s.pilot)break
  }
  assert.ok(gap>4&&gap<14)
  out.check();home.check()
 }
})

test('the pilot follows the leads from Shanty Bay to the West Arm and back',()=>{
 // A trader needs room for her stern beyond the village canoe slip.
 const arm={x:-34800,z:4876}
 for(const [hull,bay] of [['canoe',slip],['trader',{x:slip.x-8,z:slip.z-23}]]){
  for(const path of [[bay,arm],[arm,bay]]){
   const {launch,tick}=lake(),boat=launch(hull,path)
   boat.go()
   for(let i=0;i<14000&&boat.s.pilot;i++)tick()
   boat.check()
  }
 }
})

// Follow the same compass targets as a player, with the actual paddle,
// keel, current and collisions. No rush stroke, upgrades or time jumps.
test('the ordinary canoe reaches Little Cut in three minutes and Big Cut in nine, even in January',async()=>{
 const {World}=await import('../server/world.js')
 const {checkIce}=await import('../server/ice.js')
 const {yearStartFor}=await import('../shared/season.js')
 const {cutPassage}=await import('../shared/jobs.js')
 const {canoeSpot}=await import('../shared/start.js')
 const {launch,pull}=await import('../shared/skiffs.js')
 for(const month of [7,1]){
  const world=new World(),{w,atlas}=world,land=w.province
  w.time=980;w.yearStart=yearStartFor(w.time,month,9)
  w.shanty.phase='after'
  checkIce(world)
  const first=canoeSpot(atlas,land)
  assert.ok(first&&range(first,slip)<.5,'the guide starts beside the pier')
  const boat=launch(first.x,first.z,first.yaw)
  boat.row='own.1'
  const seconds=[]
  for(const mark of [{x:-36675,z:5650},{x:-35465,z:4899}]){
   const limit=seconds.length?540:180
   while(range(boat,mark)>8){
    const goal=cutPassage(boat,null,'E',w,true)?.target
    assert.ok(goal&&w.time<980+limit,'lost the channel at '+[boat.x,boat.z])
    const delta=bearing(boat,goal)-boat.yaw
    const error=Math.atan2(Math.sin(delta),Math.cos(delta))
    const turn=Math.max(-1,Math.min(1,2.85*error-1.17*boat.w))
    pull(boat,{turn,fwd:Math.abs(error)>.76?0:1},1/30,{chart:atlas,land})
    assert.equal(boat.hit,0)
    w.time+=1/30
   }
   seconds.push(Math.round(w.time-980))
  }
  assert.ok(seconds[0]>=120&&seconds[1]>=420)
 }
})
