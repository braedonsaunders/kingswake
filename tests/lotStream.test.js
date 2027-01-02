import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Mason} from '../src/portsMason.js'
import * as kits from '../src/lots/kits/index.js'
import {makeLots} from '../src/lots/index.js'
import {stageStore} from '../src/webgpu/stageStore.js'
import {groundCame} from '../src/newGround.js'
import {lotDistance2} from '../shared/lots.js'
import {yearStartFor} from '../shared/season.js'
import {lotBase} from '../shared/lotPlan.js'

const house={id:'L1.0',kind:'inn',people:'human',tier:3,x:2,z:-10,w:8,d:10,yaw:.34,floors:2,seed:9,set:3}
function fixture(rows,stage){
 const scene=new T.Scene(),g={day:.1},chart={country:{},height:()=>1}
 const source={lotRevision:0,loadedLots:()=>rows,lotDistance2}
 const material=new T.MeshStandardMaterial()
 const palette=new Proxy({},{get:()=>material})
 const kit={...kits,light(m,lot,opts){
  if(lot.court)chart.courtWinter=opts.winter
  kits.light(m,lot,opts)
 },shell(m,...rest){
  chart.lastFloor=m.y;chart.winter=rest[1].winter
  kits.shell(m,...rest)
 }}
 const lots=makeLots({scene,chart,g,source,palette,stage,kit})
 function render(x=house.x,z=house.z,y=2){
  lots.update({position:{x,y,z}},g,.016)
 }
 function settle(...args){
  for(let i=0;i<1500;i++){
   render(...args)
   const s=lots.stats()
   if(i>4&&!s.indexing&&!s.pending)return s
  }
  assert.fail('Still streaming')
 }
 return {source,scene,chart,lots,settle,render,g}
}
test('a cap gives way to a furnished room at the surveyed floor',async()=>{
 const stage=stageStore(),{lots,scene,chart,settle}=fixture([house],stage)
 try{
  assert.equal(settle().rooms,1)
  assert.equal(chart.lastFloor,lotBase(chart,house))
  assert.equal(settle(36,-10).rooms,0)
  assert.equal(settle(270,-10).light,1)
  assert.equal(settle(270,-10,900).far,1)
  assert.equal(settle().rooms,1)
  chart.height=()=>4
  groundCame(chart.country,-80,-80,160)
  await new Promise(resolve=>setTimeout(resolve,220))
  settle()
  assert.equal(chart.lastFloor,lotBase(chart,house))
 }finally{lots.dispose()}
 assert.equal(stage.count,0)
 assert.equal(scene.children.length,0)
})
test('keep the old shape during upload and release both on a claim or sheet eviction',()=>{
 let ready=true
 const handles=new Set(),place=()=>{
  const h={visible:true,get ready(){return ready},show(on){h.visible=on},remove(){handles.delete(h)}}
  handles.add(h)
  return h
 }
 const rows=[house]
 const {lots,source,settle,render}=fixture(rows,{add:place,crowd:place})
 assert.equal(settle(200,50).light,1)
 const kept=[...handles]
 ready=false
 for(let i=0;i<8;i++)render(1300,0)
 assert.ok(handles.size>kept.length)
 assert.deepEqual([...handles].filter(h=>h.visible),kept)
 rows.pop();source.lotRevision++
 assert.equal(settle().blocks,0)
 assert.equal(handles.size,0)
 lots.dispose()
})
test('15,000 far houses share a bounded set of draw commands, with no per-house meshes',()=>{
 const rows=Array.from({length:15000},(_,i)=>({...house,id:'L1.'+i,x:i%150*13-1600,z:3000+Math.floor(i/150)*15,seed:i}))
 const stage=stageStore(),{lots,settle}=fixture(rows,stage)
 const s=settle()
 assert.equal(s.far,rows.length)
 assert.ok(stage.commands<30)
 assert.ok(s.triangles<=128*rows.length)
 lots.dispose()
 assert.equal(stage.count,0)
})

test('the middle cut keeps the lit faces and pitched roof for every craft',()=>{
 for(const people of ['human','orc','gral','elf','krell','vesk','dwarf']){
  for(let seed=0;seed<24;seed++){
   const m=new Mason()
   kits.light(m,{...house,people,seed,floors:1+seed%4},{rich:true})
   assert.ok(m.batches.lit&&m.batches.slate)
   for(const b of Object.values(m.batches)){
    assert.ok(b.vertices.subarray(0,b.count*11).every(Number.isFinite))
   }
   assert.ok(Object.values(m.batches).reduce((n,b)=>n+b.used/3,0)<640)
  }
 }
})

test('scenery preparation finishes before the GPU is ready, including a high start',()=>{
 let ready=false
 const handle=()=>({get ready(){return ready},remove(){},show(){}})
 const rows=[house,{...house,x:300},{...house,x:-930}]
 const {lots,settle}=fixture(rows,{add:handle,crowd:handle})
 const steps=lots.prepare({position:{x:2,y:126,z:-10}},{})
 let n=0
 while(!steps.next().done)assert.ok(++n<200)
 assert.equal(lots.stats().shell,0)
 assert.equal(lots.stats().pending,2)
 ready=true
 assert.equal(settle(2,-10,126).light,2)
 lots.dispose()
})

test('only street kits and middle-distance courtyards change with snow cover',()=>{
 const {g,chart,lots,settle}=fixture([house,{...house,x:300},{...house,x:408,court:'garden'},{...house,x:1200,court:'garden'}])
 const before=settle().built
 assert.equal(chart.winter,false)
 assert.equal(chart.courtWinter,false)
 g.w={time:680,yearStart:yearStartFor(680,1,7)}
 assert.equal(settle().built,before+2)
 assert.equal(chart.winter,true)
 assert.equal(chart.courtWinter,true)
 assert.equal(settle().built,before+2)
 g.w.yearStart=yearStartFor(680,7,7)
 assert.equal(settle().built,before+4)
 assert.equal(chart.winter,false)
 assert.equal(chart.courtWinter,false)
 lots.dispose()
})

test('one upload fence for a whole street swaps in stages without losing its skyline',()=>{
 let ready=false
 const live=new Set()
 function place(){
  const h={visible:true,get ready(){return ready},show(on){h.visible=on},remove(){live.delete(h)}}
  live.add(h)
  return h
 }
 const rows=Array.from({length:81},(_,i)=>({...house,id:'L1.'+i,x:(i%9-4)*40+2,z:(Math.floor(i/9)-4)*40+2}))
 const {lots,render,source,settle}=fixture(rows,{add:place,crowd:place})
 try{
  const camera={position:{x:2,y:150,z:2}}
  for(const step of lots.prepare(camera,{})){}
  assert.equal(lots.stats().far,rows.length)
  ready=true
  render(2,2,150)
  assert.ok(lots.stats().far>0)
  for(let i=0;i<500;i++){
   const s=lots.stats()
   assert.equal(s.light+s.far,rows.length)
   assert.ok([...live].some(h=>h.visible))
   if(!s.pending)break
   render(2,2,150)
  }
  assert.equal(lots.stats().light,rows.length)
  rows.length=0;source.lotRevision++
  assert.equal(settle().blocks,0)
  assert.equal(live.size,0)
 }finally{lots.dispose()}
})
