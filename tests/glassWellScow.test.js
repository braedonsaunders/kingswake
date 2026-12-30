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
import {distantGlassWellScow} from '../src/settle/glassWellScowArt.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)
const site=siteById.get('glass-well-scow')
if(site)seatSite(site,atlas.height)

test('Glass-Well Scow sits in the empty Upper French River with clear channel, zero mounds, and safe clearance',()=>{
 assert.ok(site,'glass-well-scow site exists')
 assert.equal(site.settle.floating,true,'site is floating')
 assert.equal(site.settle.on,'water','site is on water')
 assert.equal(site.shape.length,0,'creates zero terrain mounds')
 assert.ok(site.view>=1500,'visible from >= 1.5 km')
 assert.equal(atlas.water(site.x,site.z),true,'centre is open water')
 assert.ok(atlas.height(site.x,site.z)<-5&&atlas.height(site.x,site.z)>-9,`clear French River depth (${atlas.height(site.x,site.z).toFixed(2)} m)`)
 assert.ok(!reserveAt(site.x,site.z),'clear of reserves')
 for(const sp of seaPosts){
  assert.ok(Math.hypot(sp.x-site.x,sp.z-site.z)>15000,'clear of seaPosts')
 }
 let minOther=Infinity
 for(const o of settleSites){
  if(o.id==='glass-well-scow')continue
  minOther=Math.min(minOther,Math.hypot(o.x-site.x,o.z-site.z))
 }
 assert.ok(minOther>1800,`sits in an empty Upper French River gap (nearest site ${Math.round(minOther)} m)`)
 for(let k=0;k<16;k++){
  const a=k*Math.PI*2/16
  const rx=site.x+Math.cos(a)*80,rz=site.z+Math.sin(a)*80
  assert.equal(atlas.water(rx,rz),true,`navigable 80 m out at angle ${k}`)
 }
})

test('Multi-tier stern skiff dock, oak steps, raised observation deck, glass floor, and residents stay dry all day',()=>{
 const now=120
 const land={time:now,builds:[],province:{sites:{state:{}}}}
 const fp=floatPose(site,now)
 assert.ok(Number.isFinite(fp.y)&&Number.isFinite(fp.pitch)&&Number.isFinite(fp.roll),'valid floating pose')

 const walkPts=[
  [0,10.6,-1.44],
  [0,8.95,-1.08],
  [0,8.25,-.72],
  [0,7.55,-.36],
  [0,4.8,0],
  [-3.7,1.4,0],
  [3.7,-.2,0],
  [0,0,0],
  [0,-4.2,0]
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

 // Stepping from stern dock up through all 3 steps onto raised observation deck stays inside 0.62 m step limit!
 let curY=site.y-1.44+floatHeightAt(site,0,10.6,now)
 for(const lz of [8.95,8.25,7.55,5.5]){
  const w=toWorld(site,0,lz)
  const nextY=siteFloor(w.x,w.z,curY,.62,now)
  assert.ok(nextY>curY+.15&&nextY-curY<.55,`smooth upward step to z=${lz}: +${(nextY-curY).toFixed(2)} m`)
  curY=nextY
 }

 // Swimmer can climb up onto the low stern dock, and a skiff moors & disembarks dry-shod!
 const landW=toWorld(site,0,11.4)
 const climbY=nearbyGround(chart,{x:landW.x,z:landW.z,y:-.59,swim:true},landW.x,landW.z,land)
 assert.ok(climbY>=.28,`swimmer climbs onto stern dock (${climbY})`)
 const skW=toWorld(site,3.4,10.8)
 const boat={x:skW.x,z:skW.z,yaw:-site.yaw,y:0}
 assert.equal(floats(chart,land,boat),true,'skiff floats cleanly alongside stern dock')
 const step=landing(chart,land,boat,-site.yaw)
 assert.ok(step&&step.y>=.30,`player disembarks skiff dry-shod onto stern dock (got ${step?.y})`)

 // All 3 residents stay visible & dry on raised deck all day, valid trade goods, zero voiceAfter, zero em dashes
 assert.equal(site.settle.people.length,3,'three residents aboard the Glass-Well Scow')
 const cargoSet=new Set(cargoKeys)
 const times=[100,400,650,950,1250]
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} has no voiceAfter`)
  const json=JSON.stringify(p)
  assert.ok(!json.includes('\u2014'),`${p.id} contains zero em dashes`)
  for(const t of times){
   const at=personAt(site,p,t,{rain:0,storm:0})
   assert.equal(at.hidden,false,`${p.id} visible at t=${t}`)
   assert.ok((at.y??0)>=-.05,`${p.id} stands dry on deck at t=${t} (y=${at.y})`)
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

test('Copper drop-lantern reveal, two-player grapple haul, solo fallback, and finds work',()=>{
 assert.ok(keeps['mill-race-key'],'mill-race-key keepsake registered')
 const world=new World(atlas)
 world.w.time=400
 world.msg=()=>{}
 const makePlayer=(id,name,lx,lz)=>{
  const wp=toWorld(site,lx,lz)
  const fy=site.y+floatHeightAt(site,lx,lz,world.w.time)
  const p=world.add(id,name)
  p.first={s:9};p.gold=100;p.goods={}
  p.travel={x:wp.x,y:fy,z:wp.z,yaw:0,pitch:0,steps:0,swim:false,depth:0}
  return p
 }
 const p0=makePlayer(10,'Watcher',-3.4,1.2)
 siteAction(world,p0,{site:'glass-well-scow',mark:'do.copper-drop-lantern'})
 assert.equal(world.w.province.sites.state['glass-well-scow.copper-drop-lantern.at'],400,'copper drop-lantern records reveal timestamp for all players')

 const p1=makePlayer(1,'Alice',3.55,-.2)
 const p2=makePlayer(2,'Bob',2.8,-.2)

 siteAction(world,p1,{site:'glass-well-scow',mark:'do.mill-grapple-winch'})
 assert.ok(p1.pair,'p1 waits for second player at grapple winch')
 siteAction(world,p2,{site:'glass-well-scow',mark:'do.mill-grapple-winch'})
 assert.ok(p1.keeps.includes('mill-race-key'),'p1 receives Drowned Miller Sluice-Key')
 assert.ok(p2.keeps.includes('mill-race-key'),'p2 receives Drowned Miller Sluice-Key')
 assert.equal(p1.goods.ore,1,'p1 receives millstone ore')
 assert.equal(p2.goods.ore,1,'p2 receives millstone ore')
 const st=world.w.province.sites.state['glass-well-scow.grapple']
 assert.ok(st&&st.paired&&st.until>world.w.time,'live grapple state recorded for client animation')

 // Solo fallback when alone -> pairs with Hector Pelletier
 world.active.delete(1);world.active.delete(2)
 world.w.time+=30
 const p3=makePlayer(3,'Charlie',3.55,-.2)
 siteAction(world,p3,{site:'glass-well-scow',mark:'do.mill-grapple-winch'})
 assert.ok(p3.doing&&p3.doing.track.solo==='hector','solo fallback pairs with Hector Pelletier')

 // Finds work cleanly
 const p4=makePlayer(4,'Scout',3.7,-2.2)
 siteAction(world,p4,{site:'glass-well-scow',mark:'find.salvage-tray'})
 assert.equal(p4.gold,104,'salvage-tray grants 4 silver dollars')
 assert.equal(p4.goods.oil,1,'salvage-tray grants 1 lamp oil')
})

test('Distant silhouette builds into <= 3 batched draws',()=>{
 const m=new Mason({},{})
 distantGlassWellScow(m,site)
 const count=Object.keys(m.batches).length
 assert.ok(count>=1&&count<=3,`distantGlassWellScow uses ${count} batched draws`)
})
