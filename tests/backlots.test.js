import test from 'node:test'
import assert from 'node:assert/strict'
import {lotCleared,lotsNear,setLotExclusions,lotAt} from '../shared/lots.js'
import {backlot,behind,yardBlocked,yardClearance,yardHeight} from '../shared/backlots.js'
import {lotBlocked} from '../shared/lotRules.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'
import {bushNear,forgetFeatures} from '../shared/forestThings.js'
import {loadAtlas} from '../server/atlas.js'
import {Mason} from '../src/portsMason.js'
import {backyard} from '../src/lots/backyards.js'
import {impression} from '../src/lots/yardSoil.js'

const rows=lotsNear(33900,-9000,270),chart={height:()=>5}
const gardens=rows.map(q=>[q,backlot(q)]).filter(([,p])=>p)

test('the east wards have working courts, shared orchards and a walk past every back wall',()=>{
 assert.ok(gardens.length>100)
 const types=new Set(),trees=new Set()
 for(const [q,p] of gardens){
  for(const o of p.items){
   types.add(o.type)
   if(o.common){
    const key=o.x+','+o.z
    assert.ok(!trees.has(key))
    trees.add(key)
   }
   assert.ok(yardClearance(o.x,o.z,.4),q.id)
   for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
    const {x,z}=behind(q,o.u+u*o.w,o.t+v*o.d)
    assert.ok(!lotCleared(x,z,.1)&&!reserveAt(x,z)&&!track(x,z,1.25),q.id)
   }
   if(!o.h)continue
   assert.ok(lotBlocked(chart,o.x,5,o.z),q.id+' '+o.type)
   assert.ok(!yardBlocked(chart,o.x,12,o.z,0,0))
   assert.equal(yardHeight({height:()=>-.1},q,o),null)
  }
  for(let t=1;t<p.end;t+=.5){
   assert.ok([0,.42,-.42].some(u=>{
    const {x,z}=behind(q,u,t)
    return !yardBlocked(chart,x,5,z,.32,1.7)
   }),q.id+' '+t)
  }
  const s=behind(q,0,-q.d)
  for(let t=0;t<=1;t+=.04){
   assert.ok(!yardBlocked(chart,s.x+t*(q.road.x-s.x),5,s.z+t*(q.road.z-s.z),.46,1.7),q.id)
  }
 }
 assert.ok(trees.size>10)
 for(const name of ['wall','rail','well','apple','pole','bed','logs','shed','run','privy'])assert.ok(types.has(name),name)
})

test('same plan after a sheet is decoded again, and the same solids after a cut comes and goes',()=>{
 const [q,p]=gardens.find(([,p])=>p.end>15)
 assert.deepEqual(backlot({...q}),p)
 const o=p.items[0]
 assert.ok(yardBlocked(chart,o.x,5,o.z,.2,1.7))
 try{
  setLotExclusions([{x:o.x,z:o.z,r:.42}])
  assert.equal(lotAt(q.x,q.z)?.id,q.id)
  assert.ok(!yardBlocked(chart,o.x,5,o.z,.2,1.7))
 }finally{setLotExclusions([])}
 assert.deepEqual(backlot(q),p)
})

test('the terrain mask has paths, beds and cobbles independent of sheet order, without changing heights',()=>{
 const a=new Uint8Array(1024*1024*4),b=new Uint8Array(a.length)
 for(const _ of impression(a,33900,-9000,rows)){}
 for(const _ of impression(b,33900,-9000,[...rows].reverse())){}
 assert.ok(Buffer.from(a.buffer).equals(Buffer.from(b.buffer)))
 const peaks=[0,0,0,0]
 for(let i=0;i<a.length;i++)peaks[i%4]=Math.max(peaks[i%4],a[i])
 assert.ok(peaks.every(n=>n>190))
 // East camera, between the diagonal row and the trees. The nearest
 // rows here face north and south, with no close row to the east.
 const u=Math.floor(512+51/1.25),v=Math.floor(512+138/1.25)
 assert.ok(a[(v*1024+u)*4]>220)
})

test('winter takes in the laundry and strips leaves and food from the garden at both distances',()=>{
 for(const near of [true,false]){
  const summer=new Mason(),snow=new Mason()
  for(const kind of ['linen','greens','orchard']){
   const [q]=gardens.find(([,p])=>p.kind===kind&&p.end>9)
   for(const [m,winter] of [[summer,false],[snow,true]])backyard(m,q,chart,near,winter)
  }
  assert.ok(summer.batches.green)
  assert.ok(!snow.batches.green&&!snow.batches.washing)
  if(near)assert.ok(summer.batches.washing)
 }
})

test('a newly delivered ground sheet can clear both the forest meshes and the footprint cache',()=>{
 const land=loadAtlas()
 const cache=new Map([[3,[]]])
 bushNear(land,33922,-8830,3)
 forgetFeatures(land,cache,()=>true)
 assert.equal(cache.size,0)
 assert.equal(bushNear(land,33922,-8830,3).length,0)
})

test('a shed beyond a narrow brook is omitted in the mason and on both sides of the walk',()=>{
 const [q,p]=gardens.find(([,p])=>p.items.some(o=>o.type==='shed'))
 const shed=p.items.find(o=>o.type==='shed'),bank=behind(q,0,3)
 const brook={height:()=>5,still:(x,z)=>Math.hypot(x-bank.x,z-bank.z)<.5?6:null}
 assert.equal(yardHeight(brook,q,shed),null)
 assert.equal(yardBlocked(brook,shed.x,5,shed.z,.18,1.7),false)
 const m=new Mason()
 backyard(m,q,brook,true,false)
 assert.ok(!m.batches.slate)
})

test('the spare soil texture clears in slices even when the next ward is empty',()=>{
 const spare=new Uint8Array(1024*1024*4).fill(255)
 const steps=impression(spare,0,0,[])
 assert.equal(steps.next().done,false)
 assert.equal(spare[0],0)
 assert.equal(spare.at(-1),255)
 for(const step of steps){}
 assert.ok(!spare.some(Boolean))
})
