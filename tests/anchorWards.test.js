import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {roadAt,spans,track} from '../shared/roads.js'
import {anchorWard,anchorCivic,anchorSeats,anchorOpen,wardReserved,wardSolid} from '../shared/anchorWards.js'
import {harbourBanks} from '../shared/harbourBanks.js'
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
 assert.equal(anchorCivic.filter(o=>o.kind==='arch').length,19)
 for(const {x,z,kind,w,yaw} of anchorCivic){
  const y=atlas.height(x,z)
  if(kind==='arch'){
   const r=roadAt(x,z)
   assert.ok(r.wagon&&r.gap<.05)
   for(let a=-r.width/2;a<=r.width/2;a+=.1)assert.ok(!wardSolid(x+a*Math.cos(yaw),y+3,z-a*Math.sin(yaw),.15,atlas))
   assert.ok(wardSolid(x,y+1,z,w/2,atlas))
  }else if(kind==='stall')assert.ok(wardSolid(x+.8*Math.sin(yaw),y+.75,z+.8*Math.cos(yaw),.3,atlas))
  else assert.ok(wardSolid(x,y+1,z,.3,atlas))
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

test('The ten halls are open buildings on the survey, the booths leave the road clear',async()=>{
 const {lotById,lotAt}=await import('../shared/lots.js')
 const {lotPlan}=await import('../shared/lotPlan.js')
 for(const s of anchorSeats){
  const q=lotById(s.hall)
  assert.equal(q?.seat,s.name)
  assert.equal(q.kind,'hall')
  assert.ok(Math.hypot(q.road.x-s.x,q.road.z-s.z)<40)
  assert.ok(lotPlan(q).enter)
 }
 for(const o of anchorCivic){
  assert.equal(lotAt(o.x,o.z,o.w/2),null)
  if(o.kind==='stall')assert.ok(!track(o.x,o.z,3))
 }
})

test('The square and both tiers have stone on the road texture, gutters outside the wheels',async()=>{
 const {roadMap}=await import('../src/roads.js')
 const m=roadMap(),tex=m.uniforms.roadbed.value,{data,width}=tex.image
 const read=(x,z)=>{
  const c=m.uniforms.roadCentre.value
  return 4*(Math.floor((x-c.x)*2+width/2)+Math.floor((z-c.y)*2+width/2)*width)
 }
 const tiers=new Set()
 for(const {x,z} of anchorSeats){
  tiers.add(anchorWard(x,z).tier)
  m.update(x,z)
  const q=read(x,z)
  assert.equal(data[q+2],255)
  assert.equal(data[q+3],255)
 }
 assert.equal(tiers.size,2)
 m.update(33167,-8709)
 assert.equal(data[read(33167,-8709)+2],255)
 const gate=anchorCivic.find(o=>o.kind==='arch')
 m.update(gate.x,gate.z)
 const section=[]
 for(let i=-8;i<=8;i++)section.push(data[read(gate.x+i*.5*Math.cos(gate.yaw),gate.z-i*.5*Math.sin(gate.yaw))+3])
 assert.equal(section[8],255)
 for(const edge of [section.slice(0,8),section.slice(9)])assert.ok(edge.some(q=>q<=24)&&edge.some(q=>q>24&&q<245))
 tex.dispose()
})

test('The keeper can stand behind a solid counter and see a customer over it',()=>{
 const {atlas}=new World(),stalls=anchorCivic.filter(o=>o.kind==='stall')
 assert.equal(stalls.length,24)
 for(const o of stalls){
  const y=atlas.height(o.x,o.z)
  const blocked=(d,h,pad)=>wardSolid(o.x+d*Math.sin(o.yaw),y+h,o.z+d*Math.cos(o.yaw),pad,atlas)
  assert.ok(!blocked(-.45,0,.3))
  assert.ok(blocked(.8,0,.3))
  assert.ok(blocked(.8,.88,0))
  for(let d=-.45;d<=1.7;d+=.1)assert.ok(!blocked(d,1.36,0))
 }
})

test('Courts have packed earth from the gutter to the whole yard, including from the air',async()=>{
 const {lotsNear}=await import('../shared/lots.js')
 const {lotWorld}=await import('../shared/lotPlan.js')
 const {roadMap}=await import('../src/roads.js')
 const m=roadMap(),tex=m.uniforms.roadbed.value,{data,width}=tex.image
 const x=33888,z=-8980
 const courts=lotsNear(x,z,72).filter(q=>q.court&&q.city==='crown')
 assert.ok(courts.length)
 m.update(x,z)
 const at=(q,u,v,far=false)=>{
  const p=lotWorld(q,u,q.d/2+v),step=far?.2:2
  const i=Math.floor((p.x-x)*step+width/2),j=Math.floor((p.z-z)*step+width/2)
  return 4*(i+(j+(far?width:0))*width)
 }
 for(const q of courts){
  const centre=at(q,0,3.5)
  assert.equal(data[centre],255)
  assert.equal(data[centre+2],0)
  assert.ok(data[at(q,0,3.5,true)+3]>100)
  for(let v=1;v<=6;v++)for(const u of [1-q.w/2,0,q.w/2-1])assert.equal(data[at(q,u,v)],255,q.id)
  for(let v=7;v<q.set;v+=.5)assert.equal(data[at(q,0,v)],255,q.id)
 }
 tex.dispose()
})

test('The survey can skip bank ledges while their walls stay solid in play',()=>{
 const banks=harbourBanks.filter(b=>b.city==='crown')
 assert.ok(banks.length)
 const flat={height:()=>0}
 for(const {x,z} of banks){
  assert.ok(anchorOpen(x,z))
  assert.ok(wardReserved(x,z))
  assert.ok(wardSolid(x,0,z,0,flat))
  assert.ok(!wardReserved(x,z,0,false))
  assert.ok(!anchorOpen(x,z,0,false))
 }
 for(const {x,z} of anchorCivic)assert.ok(anchorOpen(x,z,0,false))
})
