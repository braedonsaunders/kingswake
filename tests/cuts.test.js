import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {newPockets} from '../server/goods.js'
import {initNavy,joinNavy,navyAction,tickNavy} from '../server/navy.js'
import {vessel,plot,specs,range,bearing,channel,hulls} from '../shared/navy.js'
import {cuts,cutBed} from '../shared/cuts.js'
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
  const id=world.active.size+1,p={...newPockets(),id,tales:[],goods:{},skills:{sailing:0}}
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
 for(const [hull,bay] of [['canoe',{x:-36509.34,z:8011.9}],['trader',{x:-36487,z:8000}]]){
  for(const path of [[bay,arm],[arm,bay]]){
   const {launch,tick}=lake(),boat=launch(hull,path)
   boat.go()
   for(let i=0;i<14000&&boat.s.pilot;i++)tick()
   boat.check()
  }
 }
})
