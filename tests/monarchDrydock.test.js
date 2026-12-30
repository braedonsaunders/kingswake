import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteById,siteFloor,toWorld,floatPose,floatHeightAt} from '../shared/sites.js'
import {settleSites} from '../shared/settle/index.js'
import {personAt,settlePeople,seatSite} from '../shared/settle/kit.js'
import {realmLand,nearbyGround,walkable} from '../shared/lakeside.js'
import {floats,landing} from '../shared/skiffs.js'
import {reserveAt} from '../shared/reserves.js'
import {seaPosts} from '../shared/rovers.js'
import {cargoKeys} from '../shared/goods.js'
import {keeps} from '../shared/keeps.js'
import {siteAction} from '../server/places.js'
import {Mason} from '../src/portsMason.js'
import {distantMonarchDrydock} from '../src/settle/monarchDrydockArt.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)
const site=siteById.get('monarch-drydock')
if(site)seatSite(site,atlas.height)

test('S.S. Monarch Drydock sits in the empty Lower French River gorge with clear water, zero mounds, and safe clearance',()=>{
 assert.ok(site,'monarch-drydock site exists')
 assert.equal(site.settle.floating,true,'site is floating')
 assert.equal(site.settle.on,'water','site is on water')
 assert.equal(site.shape.length,0,'creates zero terrain mounds')
 assert.ok(site.view>=1500,'visible from >= 1.5 km')
 assert.equal(atlas.water(site.x,site.z),true,'centre is open water')
 assert.ok(atlas.height(site.x,site.z)<-5&&atlas.height(site.x,site.z)>-10,`clear gorge depth (${atlas.height(site.x,site.z).toFixed(2)} m)`)
 assert.ok(!reserveAt(site.x,site.z),'clear of reserves')
 for(const sp of seaPosts){
  assert.ok(Math.hypot(sp.x-site.x,sp.z-site.z)>15000,'clear of seaPosts')
 }
 let minOther=Infinity
 for(const o of settleSites){
  if(o.id==='monarch-drydock')continue
  minOther=Math.min(minOther,Math.hypot(o.x-site.x,o.z-site.z))
 }
 assert.ok(minOther>3000,`sits in an empty Lower French River gorge gap (nearest site ${Math.round(minOther)} m)`)
 for(let k=0;k<16;k++){
  const a=k*Math.PI*2/16
  const rx=site.x+Math.cos(a)*80,rz=site.z+Math.sin(a)*80
  assert.equal(atlas.water(rx,rz),true,`navigable 80 m out at angle ${k}`)
 }
})

test('Stern wharf, caisson bridge, wing-walls, gangplanks, steamer deck, skiff landing, and all 3 residents stay dry all day',()=>{
 const now=120
 const land={time:now,builds:[],province:{sites:{state:{}}}}
 const fp=floatPose(site,now)
 assert.ok(Number.isFinite(fp.y)&&Number.isFinite(fp.pitch)&&Number.isFinite(fp.roll),'valid floating pose')

 const walkPts=[
  [0,11.4,-.32],
  [0,9.3,0],
  [-5.1,2.0,0],
  [4.8,1.0,0],
  [0,-9.5,0],
  [-3.2,2.0,.36],
  [3.1,-3.2,.36],
  [0,2.0,.72],
  [.9,3.8,.72]
 ]
 for(const [lx,lz,dy] of walkPts){
  const w=toWorld(site,lx,lz)
  const expected=site.y+dy+floatHeightAt(site,lx,lz,now)
  const fy=siteFloor(w.x,w.z,expected,.62,now)
  assert.ok(Number.isFinite(fy)&&Math.abs(fy-expected)<.04,`deck floor matches at (${lx},${lz}): got ${fy}, want ${expected}`)
  const q={x:w.x,z:w.z,y:expected,swim:false,depth:0}
  assert.equal(walkable(chart,q,w.x,w.z,land),true,`walkable at (${lx},${lz})`)
  assert.ok(!q.swim&&q.y>=.35,`dry above water at (${lx},${lz})`)
 }

 // Smooth upward step chain from stern wharf -> caisson -> port wing-wall -> port gangplank -> S.S. Monarch deck!
 let curY=site.y-.32+floatHeightAt(site,0,11.4,now)
 for(const [lx,lz] of [[0,9.3],[-4.8,2.0],[-3.2,2.0],[-1.5,2.0]]){
  const w=toWorld(site,lx,lz)
  const nextY=siteFloor(w.x,w.z,curY,.62,now)
  assert.ok(Number.isFinite(nextY)&&Math.abs(nextY-curY)<=.45,`smooth step to (${lx},${lz}): delta ${(nextY-curY).toFixed(2)} m`)
  curY=nextY
 }

 // Swimmer can climb straight onto stern skiff wharf, and skiff disembarks dry-shod!
 const landW=toWorld(site,0,12.2)
 const climbY=nearbyGround(chart,{x:landW.x,z:landW.z,y:-.59,swim:true},landW.x,landW.z,land)
 assert.ok(climbY>=.28,`swimmer climbs onto stern wharf (${climbY})`)
 const skW=toWorld(site,0,14.2)
 const boat={x:skW.x,z:skW.z,yaw:-site.yaw+Math.PI/2,y:0}
 assert.equal(floats(chart,land,boat),true,'skiff floats cleanly alongside stern wharf')
 const step=landing(chart,land,boat,-site.yaw+Math.PI/2)
 assert.ok(step&&step.y>=.30,`player disembarks skiff dry-shod onto stern wharf (got ${step?.y})`)

 // All 3 residents stay dry & visible all day, valid trade goods, zero voiceAfter, zero em dashes
 assert.equal(site.settle.people.length,3,'three residents aboard S.S. Monarch Drydock')
 const cargoSet=new Set(cargoKeys)
 const times=[100,400,650,950,1250]
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} has no voiceAfter`)
  const json=JSON.stringify(p)
  assert.ok(!json.includes('\u2014'),`${p.id} contains zero em dashes`)
  for(const t of times){
   const at=personAt(site,p,t,{rain:0,storm:0})
   assert.equal(at.hidden,false,`${p.id} visible at t=${t}`)
   assert.equal(at.elevated,true,`${p.id} uses explicit floating deck elevation at t=${t}`)
   const wantY=p.id==='alistair'?.72:0
   assert.ok(Math.abs((at.y??0)-wantY)<.05,`${p.id} boots match deck height ${wantY} at t=${t} (got ${at.y})`)
  }
  if(p.trade){
   for(const k of [...Object.keys(p.trade.sells||{}),...Object.keys(p.trade.buys||{})]){
    assert.ok(cargoSet.has(k),`${p.id} trade good '${k}' is valid`)
   }
  }
 }
 const folk=settlePeople(site,()=>0,600,{rain:0,storm:0})
 assert.equal(folk.length,3,'all three residents active at noon')
 assert.ok(!JSON.stringify(site.settle).includes('\u2014'),'site copy contains zero em dashes')
})

test('Two-player bell pour awards Monarch Bronze Bell-Test Striker keepsake; solo fallback, bilge pump & finds work',()=>{
 assert.ok(keeps['monarch-bell-clapper'],'monarch-bell-clapper keepsake registered')
 const world=new World(atlas)
 world.w.time=500
 world.msg=()=>{}
 const makePlayer=(id,name,lx,lz,dy=0)=>{
  const wp=toWorld(site,lx,lz)
  const fy=site.y+dy+floatHeightAt(site,lx,lz,world.w.time)
  const p=world.add(id,name)
  p.first={s:9};p.gold=100;p.goods={}
  p.travel={x:wp.x,y:fy,z:wp.z,yaw:0,pitch:0,steps:0,swim:false,depth:0}
  return p
 }
 // Bilge pump timed action
 const p0=makePlayer(10,'Pumper',-5.2,-3.8)
 siteAction(world,p0,{site:'monarch-drydock',mark:'do.monarch-bilge-pump'})
 assert.equal(world.w.province.sites.state['monarch-drydock.monarch-bilge-pump.at'],500,'bilge pump records live timestamp')

 // Two-player foundry pour
 const p1=makePlayer(1,'Alice',4.9,-.8)
 const p2=makePlayer(2,'Bob',4.6,-.2)
 siteAction(world,p1,{site:'monarch-drydock',mark:'do.monarch-bell-pour'})
 assert.ok(p1.pair,'p1 waits for second player at cupola bellows')
 siteAction(world,p2,{site:'monarch-drydock',mark:'do.monarch-bell-pour'})
 assert.ok(p1.keeps.includes('monarch-bell-clapper'),'p1 receives Monarch Bronze Bell-Test Striker')
 assert.ok(p2.keeps.includes('monarch-bell-clapper'),'p2 receives Monarch Bronze Bell-Test Striker')
 assert.equal(p1.goods.ore,1,'p1 receives bonus foundry ore')
 assert.equal(p2.goods.ore,1,'p2 receives bonus foundry ore')
 const st=world.w.province.sites.state['monarch-drydock.bellPour']
 assert.ok(st&&st.paired&&st.until>world.w.time,'live bellPour state recorded for molten pour animation')

 // Solo fallback pairs with Gilles Pelletier
 world.active.delete(1);world.active.delete(2)
 world.w.time+=30
 const p3=makePlayer(3,'Charlie',4.9,-.8)
 siteAction(world,p3,{site:'monarch-drydock',mark:'do.monarch-bell-pour'})
 assert.ok(p3.doing&&p3.doing.track.solo==='gilles','solo fallback pairs with Gilles Pelletier')

 // Finds work cleanly
 const p4=makePlayer(4,'Scout',-5.5,5.4)
 siteAction(world,p4,{site:'monarch-drydock',mark:'find.rivet-keg'})
 assert.equal(p4.gold,105,'rivet-keg grants 5 silver dollars')
 assert.equal(p4.goods.tools,1,'rivet-keg grants 1 tools')
})

test('Distant silhouette builds into <= 3 batched draws',()=>{
 const m=new Mason({},{})
 distantMonarchDrydock(m,site)
 const count=Object.keys(m.batches).length
 assert.ok(count>=1&&count<=3,`distantMonarchDrydock uses ${count} batched draws`)
})
