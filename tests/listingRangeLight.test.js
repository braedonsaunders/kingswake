import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {siteById,siteFloor,toWorld} from '../shared/sites.js'
import {settleSites} from '../shared/settle/index.js'
import {personAt,seatSite} from '../shared/settle/kit.js'
import {realmLand} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {ways} from '../shared/steamWays.js'
import {Mason} from '../src/portsMason.js'
import {distantListingRangeLight} from '../src/settle/listingRangeLightArt.js'

const SLOPE=Math.tan(6*Math.PI/180)
const atlas=loadAtlas()
const land=realmLand(atlas,[])
const site=siteById.get('listing-range-light')
seatSite(site,(x,z)=>land.height(x,z))

test('Listing Range Light sits on a real South Bay shoal clear of steamer routes, reserves and neighbours',()=>{
 assert.ok(site,'listing-range-light registered')
 assert.equal(site.settle.on,'water')
 assert.equal(site.settle.floating,undefined,'solid masonry crib should not bob as a floating barge')
 // Real submerged shoal center (wet < -0.4m), higher rock under port side, deeper drop-off to starboard!
 const yCenter=land.height(site.x,site.z)
 const yPort=land.height(site.x-10,site.z)
 const yStbd=land.height(site.x+10,site.z)
 assert.ok(yCenter<-0.4,`center should be submerged shoal, got ${yCenter}`)
 assert.ok(yPort>yStbd+1.5,`real shoal must be higher on port (${yPort.toFixed(2)}) than starboard (${yStbd.toFixed(2)})`)
 // Zero reserves
 assert.equal(reserveAt(site.x,site.z),'')
 // Clear of all steamer routes (>= 2500 m)
 let minRoute=Infinity
 for(const segs of Object.values(ways)){
  for(const [,arr] of segs){
   for(let i=0;i<arr.length;i+=3){
    const d=Math.hypot(arr[i]/10-site.x,arr[i+1]/10-site.z)
    if(d<minRoute)minRoute=d
   }
  }
 }
 assert.ok(minRoute>=2500,`must stay well clear of steamer routes, got ${Math.round(minRoute)}m`)
 // Clear of every other settlement (>= 2000 m)
 for(const other of settleSites){
  if(other.id===site.id)continue
  const d=Math.hypot(other.x-site.x,other.z-site.z)
  assert.ok(d>=2000,`too close to ${other.id}: ${Math.round(d)}m`)
 }
})

test('Leaning floors truly tilt 6 degrees under player feet across crib, cellar, keeper room, spiral stairs and gallery',()=>{
 const floorAt=(lx,lz,yRef)=>{
  const w=toWorld(site,lx,lz)
  return siteFloor(w.x,w.z,yRef,.65)
 }
 // 1. Leeward boat landing wharf (flat y = 0.56)
 assert.ok(Math.abs(floorAt(1.5,10.6,0.6)-0.56)<0.02)
 // 2. Main leaning granite crib deck: drops linearly at tan(6 deg) from port (-6) to starboard (+6)
 const yPort=floorAt(-6.0,4.0,2.5)
 const yMid=floorAt(0.0,4.0,2.0)
 const yStbd=floorAt(6.0,4.0,1.2)
 assert.ok(Math.abs((yPort-yMid)-6*SLOPE)<0.02,`port-to-mid crib drop should match tan(6 deg), got ${(yPort-yMid).toFixed(3)}`)
 assert.ok(Math.abs((yMid-yStbd)-6*SLOPE)<0.02,`mid-to-stbd crib drop should match tan(6 deg), got ${(yMid-yStbd).toFixed(3)}`)
 // 3. Half-sunken leaning herring cellar stays dry (> 0.25m) and leans 6 deg
 const cPort=floorAt(3.6,-2.4,0.8)
 const cStbd=floorAt(6.4,-2.4,0.5)
 assert.ok(cStbd>0.25,`cellar low edge must stay dry, got ${cStbd}`)
 assert.ok(Math.abs((cPort-cStbd)-2.8*SLOPE)<0.02)
 // 4. Walkable leaning keeper's room floor leans 6 deg
 const rPort=floorAt(-2.0,0.0,2.1)
 const rStbd=floorAt(2.0,0.0,1.7)
 assert.ok(Math.abs((rPort-rStbd)-4.0*SLOPE)<0.02)
 // 5. Walkable leaning octagonal lantern gallery (~11 m up) leans 6 deg!
 const gPort=floorAt(-1.2,0.0,11.4)
 const gStbd=floorAt(3.2,0.0,11.0)
 assert.ok(gPort>11.0&&gStbd>10.5)
 assert.ok(Math.abs((gPort-gStbd)-4.4*SLOPE)<0.02,`gallery must lean 6 deg, got ${(gPort-gStbd).toFixed(3)}`)
})

test('Shared beacons, data-only residents, zero em dashes, zero voiceAfter, dry all day with zero jumps, and authentic French lines',()=>{
 assert.ok(Array.isArray(site.beacon)&&site.beacon.length===1,'uses shared single sweeping site.beacon')
 assert.equal(site.beacon[0].colour,0xffdea2)
 assert.equal(site.beacon[0].size,16)
 assert.equal(site.beacon[0].sweep,0.32)
 assert.equal(site.beacon[0].reach,2000)
 const people=site.settle.people
 assert.equal(people.length,3)
 for(const p of people){
  assert.equal(p.voiceAfter,undefined,`no voiceAfter on ${p.id}`)
  const allText=JSON.stringify(p.lines)
  assert.ok(!allText.includes('—'),`no em dashes in ${p.id}`)
  // Every resident stays dry on the leaning decks/gallery and never jumps across the whole 24h cycle
  let last=null
  for(let t=-320;t<2080;t+=2){
   const at=personAt(site,p,t)
   if(at.hidden){last=null;continue}
   assert.ok(at.y>0.25,`${p.id} at t=${t} must stay dry above water, got y=${at.y}`)
   if(last){
    const d=Math.hypot(at.x-last.x,at.z-last.z)
    assert.ok(d<3,`${p.id} jumped ${d.toFixed(2)}m at t=${t}`)
   }
   last=at
  }
 }
 const fernand=people.find(p=>p.id==='fernand')
 assert.ok(/[éèêàûç]/i.test(JSON.stringify(fernand.lines)),'Fernand speaks authentic French with diacritics')
})

test('Two-player cellar winch & gallery Fresnel brake co-op awards True Spirit Level keepsake; solo fallback & rolling keg work',()=>{
 const world=new World({atlas})
 const a=world.add('p1','Captain One'),b=world.add('p2','Mate Two')
 const wWinch=toWorld(site,4.8,-2.4)
 const wWinch2=toWorld(site,4.1,-2.1)
 a.travel={x:wWinch.x,y:0.49,z:wWinch.z,yaw:0}
 b.travel={x:wWinch2.x,y:0.56,z:wWinch2.z,yaw:0}
 // Player 1 winds cellar counterweight drum (opens co-op window)
 siteAction(world,a,{type:'site',site:site.id,mark:'do.rlight-winch'})
 assert.ok(a.pair,'P1 enters co-op wait window')
 // Player 2 joins the cellar counterweight co-op
 siteAction(world,b,{type:'site',site:site.id,mark:'do.rlight-winch'})
 assert.ok(a.keeps?.includes('true-spirit-level'),'P1 receives True Spirit Level keepsake')
 assert.ok(b.keeps?.includes('true-spirit-level'),'P2 receives True Spirit Level keepsake')
 assert.ok(world.w.province?.sites?.state?.[site.id+'.rangeSweep']?.paired,'paired rangeSweep state recorded')
 // Solo fallback on the gallery Fresnel brake with Morag MacNab works cleanly
 const c=world.add('p3','Solo Sailor')
 const wBrake=toWorld(site,1.0,2.0)
 c.travel={x:wBrake.x,y:11.03,z:wBrake.z,yaw:0}
 siteAction(world,c,{type:'site',site:site.id,mark:'do.rlight-brake'})
 assert.ok(c.doing?.track?.solo==='morag','solo gallery brake runs with Morag MacNab')
 // Rolling keg interaction works cleanly
 const d=world.add('p4','Deckhand Four')
 const wKeg=toWorld(site,-1.8,3.6)
 d.travel={x:wKeg.x,y:1.87,z:wKeg.z,yaw:0}
 siteAction(world,d,{type:'site',site:site.id,mark:'do.rlight-keg'})
 assert.ok((world.w.province?.sites?.state?.[site.id+'.do.rlight-keg']||0)>=1,'rolling keg shove increments state')
})

test('Distant stand-in builds into <= 3 batched draws',()=>{
 const m=new Mason({},{})
 distantListingRangeLight(m,site)
 const count=Object.keys(m.batches).length
 assert.ok(count>=1&&count<=3,`expected 1..3 draws, got ${count}`)
})
