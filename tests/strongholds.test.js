import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {barriers,touching} from '../shared/fending.js'
import {hulls,range} from '../shared/navy.js'
import {floats} from '../shared/skiffs.js'
import {district} from '../shared/streets.js'
import {reserveAt} from '../shared/reserves.js'
import {portFinds} from '../shared/dives.js'
import {ways} from '../shared/galleyWays.js'
const lake=new World(),chart=lake.atlas
const town=id=>district(chart,chart.ports.find(p=>p.id===id))
const site=id=>portFinds.find(p=>p.id===id)

test('A canoe and a pulling boat can follow the three bends into the shrine',()=>{
 const d=town('veil'),pens=d.front.list.filter(p=>p.kind==='pen')
 assert.equal(pens.length,2)
 assert.ok(pens.every(p=>d.height(p.x,p.z)<-2))
 const walls=barriers(chart,d.world(122,92),60),stakes=walls.filter(p=>p.material==='spikes')
 assert.equal(stakes.length,9)
 const road=[[118,135],[118,122],[128,99],[118,76],[122,61]]
 for(const [i,[x,z]] of road.slice(1).entries()){
  const [X,Z]=road[i],yaw=d.yaw+Math.atan2(x-X,Z-z)
  for(let j=0;j<=50;j++){
   const q={...d.world(X+(x-X)*j/50,Z+(z-Z)*j/50),yaw}
   assert.equal(touching(walls,q,hulls.canoe,yaw,.35),0,JSON.stringify({x,z,j,q}))
   assert.ok(floats(chart,lake.w.province,q))
   assert.equal(reserveAt(q.x,q.z),'')
  }
  if(z===61)assert.ok(range(site('veil'),d.world(x,z))<.01)
  else{
   const blind={...d.world(123,z),yaw:d.yaw}
   assert.ok(touching(stakes,blind,hulls.canoe)>0)
   assert.ok(!floats(chart,lake.w.province,blind))
  }
 }
})

test('The stake line damages a charging hull, but a gentle touch is safe',()=>{
 for(const fast of [false,true]){
  const world=new World(),p=world.add('steersman','Rowan'),s=p.ship,d=town('veil')
  p.travel=null;p.atYard=false;delete p.shipless
  Object.assign(s,{...d.world(128,126.9),hull:'canoe',active:true,anchor:false,grace:0,ambush:1e8,yaw:d.yaw,speed:fast?7:1,sail:0,canvas:0})
  const before=s.hp
  for(let i=0;i<22;i++)world.tick()
  assert.ok(d.local(s.x,s.z).z>125)
  assert.equal(s.hp<before,fast)
 }
})

test('The packets have clear water past the stronghold works',()=>{
 for(const id of ['veil','white']){
  const d=town(id),obstacles=d.front.list.filter(p=>p.hazard)
  for(const p of obstacles){
   const q=d.world(p.x,p.z)
   assert.equal(reserveAt(q.x,q.z),'')
   assert.ok(d.blocked(q.x,q.z))
  }
  let poses=0
  for(const [route,legs] of Object.entries(ways))if(route.split('>').includes(id))for(const [,track] of legs){
   for(let i=0;i<track.length;i+=3){
    const q={x:track[i]/10,z:track[i+1]/10,yaw:track[i+2]/1000}
    if(range(q,{x:d.port.landX,z:d.port.landZ})>210)continue
    poses++
    assert.equal(touching(barriers(chart,q,32).filter(b=>b.material==='spikes'||b.material==='rock'||b.material==='raft'),q,{L:46,B:15},q.yaw,1),0,route)
   }
  }
  assert.ok(poses>0)
 }
})

test('The second slip opens into a ring of bell ships with a navigable mouth and a reachable coffer',()=>{
 const d=town('white'),ships=d.front.list.filter(p=>p.kind==='bellShip')
 assert.equal(ships.length,4)
 assert.equal(d.front.list.filter(p=>p.kind==='prow').length,8)
 assert.ok(range(site('white'),d.world(70,30))<.01)
 const walls=barriers(chart,d.world(70,30),32)
 for(const h of ships)assert.ok(touching(walls,{...d.world(h.x,h.z),yaw:d.yaw-h.a},hulls.canoe)>0)
 for(let z=52;z>=30;z-=.25){
  const q={...d.world(70,z),yaw:d.yaw}
  assert.equal(touching(walls,q,hulls.canoe,q.yaw,.35),0,'at '+z)
  assert.ok(floats(chart,lake.w.province,q))
 }
})
