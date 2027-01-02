import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {roadAt,spans,track} from '../shared/roads.js'
import {anchorWard,anchorCivic,anchorSeats,anchorOpen,wardSolid} from '../shared/anchorWards.js'
import {movedYards} from '../shared/movedYards.js'

test('Ten ward seats stand at real forks with clear ground for the well',()=>{
 assert.equal(new Set(anchorSeats.map(w=>w.name)).size,10)
 for(const {name,x,z,wx,wz} of anchorSeats){
  assert.equal(anchorWard(x,z).name,name)
  assert.ok(spans(x,z,1).filter(s=>s.on&&Math.min(Math.hypot(s.u-x,s.v-z),Math.hypot(s.u+s.dx-x,s.v+s.dz-z))<.5).length>=3,name)
  assert.ok(anchorOpen(wx,wz))
  assert.ok(!track(wx,wz,4))
 }
})

test('Every arch admits a wagon on a surveyed street, the rest of the curtain is solid',()=>{
 const {atlas}=new World()
 assert.equal(anchorCivic.filter(o=>o.kind==='arch').length,13)
 for(const {x,z,kind,w,yaw} of anchorCivic){
  const y=atlas.height(x,z)
  if(kind==='arch'){
   const r=roadAt(x,z)
   assert.ok(r.wagon&&r.gap<.05)
   for(let a=-r.width/2;a<=r.width/2;a+=.1)assert.ok(!wardSolid(x+a*Math.cos(yaw),y+3,z-a*Math.sin(yaw),.15,atlas))
   assert.ok(wardSolid(x,y+1,z,w/2,atlas))
  }else assert.ok(wardSolid(x,y+1,z,.3,atlas))
 }
})

test('The old harbour keeps its homes and carts can follow all three streets between them',()=>{
 const {atlas}=new World()
 let moved=0
 for(const [id,count] of [['crown',126],['lamp',19],['salt',20]]){
  const d=district(atlas,atlas.ports.find(p=>p.id===id))
  const homes=d.lots.filter(l=>l.use==='outskirts')
  assert.equal(homes.length,count)
  for(const l of homes){
   const centre=d.world(l.x,l.z)
   assert.ok(d.yard(centre.x,centre.z),id+" "+l.seed)
   if(!movedYards.has(l.seed))continue
   moved++
   const {x,z}=d.world(l.x,l.z)
   assert.ok(d.blocked(x,z))
   assert.ok(!track(x,z,8),id+' '+l.seed)
   assert.ok(atlas.height(x,z)>.35)
  }
  if(id!=='crown')continue
  for(const s of spans(d.port.landX,d.port.landZ,285)){
   if(!s.on)continue
   for(let k=0;k<s.long;k+=.5){
    const x=s.u+s.dx*k/s.long,z=s.v+s.dz*k/s.long
    assert.ok(!d.runner(x,z),s.road+' '+x+' '+z)
    assert.ok(!wardSolid(x,atlas.height(x,z)+1,z,.75,atlas))
   }
  }
 }
 assert.equal(moved,movedYards.size)
})
