import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {trafficNear} from '../server/marine.js'
import {cities} from '../shared/cities/blocks.js'
import {cityPreview} from '../shared/cities/waterfront.js'
import {around,boatsOf,craft,day,laneBoats,whereAt} from '../shared/traffic.js'
import {barriers,touching} from '../shared/fending.js'
import {crossings} from '../shared/roads.js'

const world=new World(),a=world.atlas
const crown=a.ports.find(o=>o.id==='crown')
const traffic=boatsOf(a,36,-10)
const changed=[3599008,3599032,3599040,3599048]

// Control positions at lake time 800 on the original chart. A turn can
// change the fishing ground. It must never change who stops or when.
test('the fishing boats keep their ids and stops, and their old positions outside the preview',()=>{
 const original=[[32577589,-8144313,1],[32512491,-8131204,1],[32778579,-8170989,0],[32815546,-8267493,0],
  [32683069,-8340993,0],[32956118,-8521396,0],[32160589,-8584168,0]]
 assert.equal(traffic.length,original.length)
 for(const [i,o] of traffic.entries()){
  const q=whereAt(o,800),[x,z,stop]=original[i]
  assert.equal(o.id,3599000+i*8)
  assert.equal(+!!q.stop,stop)
  if(!cityPreview||!changed.includes(o.id))assert.deepEqual([Math.round(q.x*1000),Math.round(q.z*1000)],[x,z])
 }
})

test('the fishing grounds leave enough water under both sides all the way round',{skip:!cityPreview},()=>{
 const neighbours=around(a,805,32740,-8450,1900).filter(o=>!o.lane)
 for(const o of traffic)if(changed.includes(o.id)){
  const {p}=o.loop,c=craft[o.k]
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[u,v]=p[i],n=Math.ceil(Math.hypot(u-x,v-z))
   const yaw=Math.atan2(u-x,z-v),walls=barriers(a,{x,z},60)
   for(let j=0;j<=n;j++){
    const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
    assert.equal(touching(walls,{x:X,z:Z,yaw},c,yaw,25),0,o.id)
    for(const offset of [-c.B/2,0,c.B/2]){
     const x=X+offset*Math.cos(yaw),z=Z+offset*Math.sin(yaw)
     assert.ok(a.water(x,z)&&a.sounding(x,z)>=c.deep&&a.height(x,z)<-c.deep,o.id)
    }
   }
   for(const other of neighbours)if(o.id!==other.id){
    const min=(c.L+craft[other.k].L)/2
    for(const [a,b] of other.loop.p)if(Math.abs(a-x)<min)assert.ok(Math.hypot(a-x,b-z)>min,o.id+' and '+other.id)
   }
  }
 }
})

test('a full day of traffic clears the capital, the river quays and both sets of bridge piers',()=>{
 const fresh=cities.flatMap(s=>s.quays.flatMap(q=>[q.wall,q.landing?.wall,q.boat].filter(Boolean)))
 const old=barriers(a,crown,400).filter(b=>!fresh.includes(b))
 const piers=crossings.filter(b=>['bridge63.500','bridge72.0'].includes(b.id)).flatMap(b=>b.boxes.filter(q=>q.clearance===undefined))
 const callers=new Set(laneBoats(a).filter(o=>o.city).map(o=>'t'+o.id))
 assert.ok(old.length&&piers.length)
 assert.equal(!!fresh.length,cityPreview)
 for(const centre of [{x:-30700,z:3900},{x:32770,z:-8430}]){
  const near=list=>list.filter(b=>Math.hypot(b.x-centre.x,b.z-centre.z)<650)
  const fixed=near(old.concat(piers)),added=near(fresh)
  const seen=new Set()
  for(let t=0;t<day;t+=.5){
   world.w.time=t
   const boats=trafficNear(world,centre)
   for(const q of boats){
    seen.add(q.key)
    const close=walls=>walls.filter(b=>Math.abs(b.x-q.x)<100&&Math.abs(b.z-q.z)<100)
    assert.equal(touching(close(fixed),q,q),0,q.key+' at '+t)
    // Packets calling at the city wharves berth cleanly alongside without grazing any wall; passing craft keep 25 m clear.
    assert.equal(touching(close(added),q,q,q.yaw,callers.has(q.key)?0:25),0,q.key+' at '+t)
    if(cityPreview&&changed.includes(+q.key.slice(1)))for(const other of boats)if(q!==other){
     const gap=(q.L+other.L)/2
     assert.ok(Math.abs(q.x-other.x)>gap||Math.hypot(q.x-other.x,q.z-other.z)>gap,q.key+' and '+other.key+' at '+t)
    }
   }
  }
  assert.ok(seen.size)
 }
})
