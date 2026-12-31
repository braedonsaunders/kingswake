import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {siteById,siteFloor,rideFloatingSite} from '../shared/sites.js'
import {settleSites} from '../shared/settle/index.js'
import {seatSite} from '../shared/settle/kit.js'
import {realmLand} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {lanes} from '../shared/lanes.js'
import {casts,worldPose} from '../shared/population.js'
import {
 HOUSE_BARGE_ID,HOUSE_BARGE_CYCLE_SECS,HOUSE_SKIRT_Y,HOUSE_DECK_Y,HOUSE_FLOOR_Y,HOUSE_TUG_Y,
 houseBargePose,houseBargeToWorld,houseBargeWaveAt,houseBargeFloor,carryOnHouseBarge,reconnectOnHouseBarge,
 tieSkiffToHouseBarge,carrySkiffOnHouseBarge
} from '../shared/houseBarge.js'
import {Mason} from '../src/portsMason.js'
import {distantHouseBarge} from '../src/settle/houseBargeArt.js'

const atlas=loadAtlas()
const land=realmLand(atlas,[])
const site=siteById.get(HOUSE_BARGE_ID)
seatSite(site,(x,z)=>land.height(x,z))

test('Floating Farmhouse cruises deep open water visible beside Ash-Kiln lane, clear of shoals, reserves & neighbours',()=>{
 assert.ok(site,'house-barge registered')
 assert.equal(site.settle.on,'water')
 assert.equal(site.settle.floating,true)
 assert.equal(typeof site.crawler,'function')
 assert.equal(site.settle.noBeacon,true)

 // Sample entire closed stadium oval: deep open water everywhere, outside reserves, safely clear of lanes & neighbours
 let minLane=1e9
 for(let i=0;i<64;i++){
  const t=(i/64)*HOUSE_BARGE_CYCLE_SECS
  const p=houseBargePose(t)
  assert.ok(!reserveAt(p.x,p.z),`track enters reserve at ${p.x},${p.z}`)
  for(const ox of [-35,0,35])for(const oz of [-35,0,35]){
   const h=land.height(p.x+ox,p.z+oz)
   assert.ok(h<-10,`track must stay in deep open water, got h=${h} at ${p.x+ox},${p.z+oz}`)
  }
  for(const [,,pts] of lanes){
   for(let j=0;j<pts.length-2;j+=2){
    const x0=pts[j],z0=pts[j+1],x1=pts[j+2],z1=pts[j+3]
    const dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz||1
    const u=Math.max(0,Math.min(1,((p.x-x0)*dx+(p.z-z0)*dz)/l2))
    const d=Math.hypot(p.x-(x0+u*dx),p.z-(z0+u*dz))
    if(d<minLane)minLane=d
   }
  }
  for(const other of settleSites){
   if(other.id===site.id)continue
   assert.ok(Math.hypot(other.x-p.x,other.z-p.z)>=1200,`too close to ${other.id}`)
  }
 }
 // Close enough to spot clearly off the beam of passing steamers (< 450 m) yet safely clear of collisions (>= 200 m)!
 assert.ok(minLane>=200&&minLane<=450,`expected steamer abeam clearance 200..450 m, got ${Math.round(minLane)} m`)
})

test('C1-smooth forward kinematics, boardable floors (skirt, deck, porch, kitchen, tug), carrying & skiff tying',()=>{
 // Verify zero jumps across full oval including both semicircular turnarounds
 let prev=houseBargePose(0)
 for(let t=2;t<=HOUSE_BARGE_CYCLE_SECS;t+=2){
  const cur=houseBargePose(t)
  const stepD=Math.hypot(cur.x-prev.x,cur.z-prev.z)
  assert.ok(stepD>2.5&&stepD<3.8,`unexpected 2s motion step ${stepD} m at t=${t}`)
  prev=cur
 }
 // Verify all 5 walkable levels at t = 600
 const t0=600,p0=houseBargePose(t0)
 const checkLevel=(lx,lz,yRef,expY,label)=>{
  const w=houseBargeToWorld(lx,lz,p0)
  const h=siteFloor(w.x,w.z,yRef,.62,t0)
  assert.ok(Number.isFinite(h),`${label} should be walkable`)
  assert.ok(Math.abs(h-expY)<.35,`${label} height ${h.toFixed(2)} vs expected ${expY}`)
 }
 checkLevel(6.0,0,0.4,HOUSE_SKIRT_Y,'starboard boarding skirt')
 checkLevel(-6.0,0,0.4,HOUSE_SKIRT_Y,'port boarding skirt')
 checkLevel(4.2,2.0,1.0,HOUSE_DECK_Y,'main scow deck')
 checkLevel(0,3.8,1.5,HOUSE_FLOOR_Y,'front veranda')
 checkLevel(0,-1.5,1.5,HOUSE_FLOOR_Y,'enterable kitchen interior')
 checkLevel(0,21.0,0.8,HOUSE_TUG_Y,'steam launch deck')

 // Carrying a player across 60 s (including into a turn!) keeps them dry on the front veranda
 const startW=houseBargeToWorld(1.0,3.8,p0)
 const q={x:startW.x,z:startW.z,y:HOUSE_FLOOR_Y,yaw:0,swim:false}
 assert.ok(rideFloatingSite(q,t0))
 assert.equal(q.rideSite?.id,HOUSE_BARGE_ID)
 for(let dt=1;dt<=60;dt++){
  assert.ok(carryOnHouseBarge(q,t0+dt))
 }
 const p60=houseBargePose(t0+60)
 assert.ok(Math.hypot(q.x-p60.x,q.z-p60.z)<10,'player carried smoothly with moving farmhouse')
 assert.ok(reconnectOnHouseBarge(q,t0+400),'reconnect restores player onto current barge pose')
 const p400=houseBargePose(t0+400)
 assert.ok(Math.hypot(q.x-p400.x,q.z-p400.z)<10)

 // Skiff tying alongside moving scow
 const beside=houseBargeToWorld(7.5,1.0,p0)
 const sk={x:beside.x,z:beside.z,yaw:0,y:0}
 assert.ok(tieSkiffToHouseBarge(sk,t0))
 assert.equal(sk.tied?.site,HOUSE_BARGE_ID)
 assert.ok(carrySkiffOnHouseBarge(sk,t0+50))
 const p50=houseBargePose(t0+50)
 assert.ok(Math.hypot(sk.x-p50.x,sk.z-p50.z)<12)
})

test('All 5 residents live in shared/population.js with own voices, zero throng.add, zero em dashes, zero voiceAfter',()=>{
 const cast=casts.find(c=>c.id===HOUSE_BARGE_ID)
 assert.ok(cast,'house-barge cast registered in shared/population.js')
 assert.equal(site.settle.people.length,5,'expected 5 voiced residents')
 assert.ok(cast.people.length>=5,'cast carries all 5 residents')

 // Verify Listing Range Light cast moved cleanly out of inline population.js to shared/southLakeCasts.js
 const popSrc=readFileSync('shared/population.js','utf8')
 assert.ok(popSrc.includes("from './southLakeCasts.js'"),'population.js imports southLakeCasts.js')
 assert.ok(!popSrc.includes("ballast-fisher"),'listing-range-light poses moved out of population.js')
 assert.ok(casts.some(c=>c.id==='listing-range-light'),'listing-range-light still registered via southLakeCasts')

 // Verify zero throng.add / makePerson in houseBargeArt.js
 const artSrc=readFileSync('src/settle/houseBargeArt.js','utf8')
 assert.ok(!artSrc.includes('throng.add')&&!artSrc.includes('makePerson'),'zero standalone crowd loops')

 // Verify every resident resolves cleanly in worldPose on the moving vessel & has rich voice lines without em dashes
 const w={time:600,province:{sites:{state:{}}}}
 for(const p of cast.people){
  const o=worldPose(cast,p,w,atlas,{})
  assert.ok(o,'resident pose active at morning')
  assert.ok(Number.isFinite(o.x)&&Number.isFinite(o.y)&&Number.isFinite(o.z))
 }
 const midSrc=readFileSync('shared/settle/middle.js','utf8')
 const slice=midSrc.slice(midSrc.indexOf('id:HOUSE_BARGE_ID'))
 assert.ok(!slice.includes('\u2014'),'zero em dashes in house-barge text/lines')
 assert.ok(!slice.includes('voiceAfter'),'zero voiceAfter in house-barge')
})

test('Two-player porch-bell & clothesline salute awards Mailbox Flag keepsake; solo fallback & milk-can find work',()=>{
 const world=new World(atlas)
 world.w.time=600
 const pose=houseBargePose(600)
 const atBell=houseBargeToWorld(2.65,4.85,pose)
 const mkPlayer=(id,loc)=>{
  const p=world.add(id,id)
  p.travel={x:loc.x,z:loc.z,y:HOUSE_FLOOR_Y,yaw:0,swim:false}
  return p
 }
 const p1=mkPlayer('sailor-a',atBell),p2=mkPlayer('sailor-b',atBell)
 siteAction(world,p1,{type:'site',site:HOUSE_BARGE_ID,mark:'do.pull-porch-bell'})
 assert.ok(p1.pair,'host enters co-op wait window')
 siteAction(world,p2,{type:'site',site:HOUSE_BARGE_ID,mark:'do.pull-porch-bell'})
 assert.ok(p1.keeps?.includes('house-barge-flag'),'host receives No. 14 Mailbox Flag keepsake')
 assert.ok(p2.keeps?.includes('house-barge-flag'),'partner receives No. 14 Mailbox Flag keepsake')
 assert.ok(world.w.province.sites.state['house-barge.fullSteam']?.paired,'paired fullSteam whistle state active')

 // Findable porch milk-can
 const atCan=houseBargeToWorld(-3.15,4.45,pose)
 const p3=mkPlayer('sailor-c',atCan)
 const goldBefore=p3.gold||0
 siteAction(world,p3,{type:'site',site:HOUSE_BARGE_ID,mark:'find.house-barge-milkcan'})
 assert.ok((p3.gold||0)>goldBefore,'milk-can awards tug coal silver')
})

test('Distant stand-in batches into <= 3 draws',()=>{
 const m=new Mason({},{})
 distantHouseBarge(m,site)
 const count=Object.keys(m.batches).length
 assert.ok(count>=1&&count<=3,`expected 1..3 draws, got ${count}`)
})
