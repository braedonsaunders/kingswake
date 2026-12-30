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
import {distantIceHutHamlet} from '../src/settle/iceHutHamletArt.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)
const site=siteById.get('ice-hut-hamlet')
if(site)seatSite(site,atlas.height)

test('Ice-Hut Hamlet sits in the emptiest lower-lake basin with deep water, zero mounds, and safe clearance',()=>{
 assert.ok(site,'ice-hut-hamlet site exists')
 assert.equal(site.settle.floating,true,'site is floating')
 assert.equal(site.settle.on,'water','site is on water')
 assert.equal(site.shape.length,0,'creates zero terrain mounds')
 assert.ok(site.view>=1500,'visible from >= 1.5 km')
 assert.equal(atlas.water(site.x,site.z),true,'centre is open water')
 assert.ok(atlas.height(site.x,site.z)<-10,`deep lower-lake water (${atlas.height(site.x,site.z).toFixed(1)} m)`)
 assert.ok(!reserveAt(site.x,site.z),'clear of reserves')
 for(const sp of seaPosts){
  assert.ok(Math.hypot(sp.x-site.x,sp.z-site.z)>5000,'clear of seaPosts')
 }
 let minOther=Infinity
 for(const o of settleSites){
  if(o.id==='ice-hut-hamlet')continue
  minOther=Math.min(minOther,Math.hypot(o.x-site.x,o.z-site.z))
 }
 assert.ok(minOther>4000,`sits in a 4+ km empty lower-lake gap (nearest site ${Math.round(minOther)} m)`)
})

test('Decks, catwalks, skiff boarding, and all four residents stay dry above water all day',()=>{
 const now=120
 const land={time:now,builds:[],province:{sites:{state:{}}}}
 const fp=floatPose(site,now)
 assert.ok(Number.isFinite(fp.y)&&Number.isFinite(fp.pitch)&&Number.isFinite(fp.roll),'valid floating pose')

 const walkPts=[
  [0,2.2],[0,6.1],[-5.3,.4],[-6.8,.6],[0,-5.2],[0,-7.6],[5.3,.4],[6.9,.6],[-4.6,-4.6],[-6.4,-5.0]
 ]
 for(const [lx,lz] of walkPts){
  const w=toWorld(site,lx,lz)
  const expected=site.y+(lz>4?-.14:0)+floatHeightAt(site,lx,lz,now)
  const fy=siteFloor(w.x,w.z,expected,.62,now)
  assert.ok(Number.isFinite(fy)&&Math.abs(fy-expected)<.03,`deck floor matches floating height at (${lx},${lz})`)
  const q={x:w.x,z:w.z,y:expected,swim:false,depth:0}
  assert.equal(walkable(chart,q,w.x,w.z,land),true,`walkable at (${lx},${lz})`)
  assert.ok(!q.swim&&q.y>=.1,`dry above water at (${lx},${lz})`)
 }

 // Swimmer can climb up onto the south landing stage, and a skiff moors & disembarks dry-shod!
 const landW=toWorld(site,0,8.0)
 const climbY=nearbyGround(chart,{x:landW.x,z:landW.z,y:-.59,swim:true},landW.x,landW.z,land)
 assert.ok(climbY>=site.y-.22,`swimmer climbs onto south landing (${climbY})`)
 const skW=toWorld(site,3.4,6.4)
 const boat={x:skW.x,z:skW.z,yaw:-site.yaw,y:0}
 assert.equal(floats(chart,land,boat),true,'skiff floats cleanly alongside south landing')
 const step=landing(chart,land,boat,-site.yaw)
 assert.ok(step&&step.y>=.25,`player disembarks skiff dry-shod onto deck (got ${step?.y})`)

 // All 4 residents stay visible & dry on deck all day, valid trade goods, zero voiceAfter, zero em dashes
 assert.equal(site.settle.people.length,4,'four stubborn spring-refuser residents')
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
 assert.equal(folk.length,4,'all four residents active at noon')
 assert.ok(!JSON.stringify(site.settle).includes('\u2014'),'site copy contains zero em dashes')
})

test('Two-player iron-dip-reel awards Iron Island Pocket Lodestone keepsake and raw ore; solo fallback works',()=>{
 assert.ok(keeps['ice-hut-lodestone'],'lodestone keepsake registered')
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
 const p1=makePlayer(1,'Alice',.4,-.2)
 const p2=makePlayer(2,'Bob',1.0,-.2)

 siteAction(world,p1,{site:'ice-hut-hamlet',mark:'do.iron-dip-reel'})
 assert.ok(p1.pair,'p1 waits for second player at dip-reel')
 siteAction(world,p2,{site:'ice-hut-hamlet',mark:'do.iron-dip-reel'})
 assert.ok(p1.keeps.includes('ice-hut-lodestone'),'p1 receives Iron Island Pocket Lodestone')
 assert.ok(p2.keeps.includes('ice-hut-lodestone'),'p2 receives Iron Island Pocket Lodestone')
 assert.equal(p1.goods.ore,1,'p1 receives bottom iron ore')
 assert.equal(p2.goods.ore,1,'p2 receives bottom iron ore')
 const st=world.w.province.sites.state['ice-hut-hamlet.reel']
 assert.ok(st&&st.paired&&st.until>world.w.time,'live reel state recorded for client animation')

 // Solo fallback when alone -> pairs immediately with Nora Lindqvist
 world.active.delete(1);world.active.delete(2)
 world.w.time+=30
 const p3=makePlayer(3,'Charlie',.4,-.2)
 siteAction(world,p3,{site:'ice-hut-hamlet',mark:'do.iron-dip-reel'})
 assert.ok(p3.doing&&p3.doing.track.solo==='nora','solo fallback pairs with Nora Lindqvist')
})

test('Solo doings and hidden grease-tin find work cleanly',()=>{
 const world=new World(atlas)
 world.w.time=500
 world.msg=()=>{}
 const wp=toWorld(site,7.0,1.5)
 const p=world.add(9,'Scout')
 p.first={s:9};p.gold=50;p.goods={}
 p.travel={x:wp.x,y:site.y,z:wp.z,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 siteAction(world,p,{site:'ice-hut-hamlet',mark:'find.runner-grease-tin'})
 assert.equal(p.gold,54,'grants 4 silver dollars')
 assert.equal(p.goods.oil,1,'grants 1 lamp oil')
})

test('Distant Ice-Hut Hamlet silhouette renders cleanly into Mason',()=>{
 const m=new Mason({},{})
 distantIceHutHamlet(m,site)
 assert.ok(Object.keys(m.buckets||m.parts||m).length>0,'distant stand-in emitted geometry')
})
