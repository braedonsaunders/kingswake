import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {mooring} from '../shared/harbours.js'
import {hulls,vessel,draught,range,offset} from '../shared/navy.js'
import {slipOf} from '../shared/skiffs.js'
import {barriers,touching} from '../shared/fending.js'
import {hull as galley,routeOf,ships,galleyAt} from '../shared/galleys.js'
import {laneBoats,craft,whereAt,around,boatById} from '../shared/traffic.js'
import {merchant} from '../shared/afloat.js'
import {World} from './sailors.js'
import {trafficNear} from '../server/marine.js'
import {steerTraffic} from '../server/rightOfWay.js'
const {sin,cos,abs,max}=Math,chart=realmLand(loadAtlas())
function gap(a,b){
 let far=-1e9
 for(const o of [a,b])for(const [x,z] of [[sin(o.yaw),-cos(o.yaw)],[cos(o.yaw),sin(o.yaw)]]){
  const reach=s=>abs(sin(s.yaw)*x-cos(s.yaw)*z)*s.L/2+abs(cos(s.yaw)*x+sin(s.yaw)*z)*s.B/2
  far=max(far,abs((a.x-b.x)*x+(a.z-b.z)*z)-reach(a)-reach(b))
 }
 return far
}
const quays=[]
for(const id of ['elm','saint','crown','powder']){
 const port=chart.ports.find(p=>p.id===id)
 const traders=around(chart,680,port.x,port.z,250).filter(o=>o.quay&&o.a===id)
 quays.push(...traders.map(o=>o.quay))
 test(port.name+' · five working ships, in sound water, each with a line to the wharf',()=>{
  const d=district(chart.source,port),walls=barriers(chart,port,230)
  assert.ok(traders.length>=5)
  assert.equal(new Set(traders.map(o=>o.id)).size,traders.length)
  const others=Object.entries(hulls).map(([k,h])=>({...mooring(port,vessel(1,port,k),chart),L:h.L,B:h.B,name:k}))
  for(const b of d.boats)others.push({...d.world(b.x,b.z),yaw:d.yaw,L:b.rig?7.7:5,B:2.5,name:'tied boat'})
  others.push({...slipOf(chart,id),L:5,B:2,name:'skiff'})
  for(const o of traders){
   const q=o.quay,h=hulls[q.hull]
   assert.equal(boatById(chart,o.id),o)
   assert.ok(!merchant(o))
   assert.ok(q.ring.y>0,q.hull+' has a submerged ring')
   assert.equal(whereAt(o,740).pier,id)
   assert.deepEqual(whereAt(o,2320),whereAt(o,740))
   assert.ok(!touching(walls,q,h,q.yaw,.6),q.hull+' touches the pier')
   for(const side of [-.42,0,.42])for(let i=-5;i<=5;i++){
    const u=offset(q,q.B*side,q.L*i/10)
    assert.ok(-chart.height(u.x,u.z)>draught(h),q.hull+' needs deeper water')
   }
   for(const b of others)assert.ok(gap(q,b)>.7,q.hull+' fouls '+b.name)
   others.push(q)
  }
 })
}
test('All the scheduled galleys, packets, barges and traders clear the loading berths',()=>{
 const out={}
 function check(o,L,B){
  if(!o||o.gone)return
  for(const q of quays)if(abs(q.x-o.x)<50&&abs(q.z-o.z)<50&&range(q,o)<L/2+q.L/2+4)
   assert.ok(gap(q,{...o,L,B})>.6,q.name+' fouls a scheduled crossing')
 }
 for(const s of new Map(ships.map(s=>[s.round.id,s])).values()){
  const {P}=routeOf(s.round)
  for(let t=0;t<P;t++)check(galleyAt(chart,s,t,null,out),galley.L,galley.W)
 }
 for(const o of laneBoats(chart))for(let t=0;t<o.P;t++)check(whereAt(o,t,out),craft[o.k].L,craft[o.k].B)
})

test('The server sees those same twenty keels, steers around them and remembers damage',()=>{
 const world=new World(),p=world.add('dockhand','Rowan'),{w}=world
 w.time=680
 for(const port of world.atlas.ports.filter(o=>['elm','saint','crown','powder'].includes(o.id))){
  p.travel={x:port.x,z:port.z}
  const watch=around(world.atlas,w.time,port.x,port.z,250).filter(o=>o.quay)
  const seen=trafficNear(world,p.travel)
  assert.equal(watch.length,5)
  steerTraffic(world,[],.1)
  for(const {id,quay:q} of watch){
   const matches=seen.filter(o=>o.key==='t'+id)
   assert.equal(matches.length,1)
   const [boat]=matches
   assert.deepEqual([boat.x,boat.z,boat.L,boat.B],[q.x,q.z,q.L,q.B])
   assert.ok(!w.province.yielding?.[id])
  }
  const key='t'+watch[0].id
  ;(w.province.damageAtSea??={})[key]={sunk:w.time}
  w.time+=1
  assert.ok(!trafficNear(world,p.travel).some(o=>o.key===key))
 }
})
