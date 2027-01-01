import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {placeById} from '../shared/settle/index.js'
import {planPlace,seatSite} from '../shared/settle/kit.js'
import {siteFloor,rideFloatingSite} from '../shared/sites.js'
import {FERRY_ID,FERRY_ORIGIN_X,FERRY_ORIGIN_Z,FERRY_Z,FERRY_DECK_Y,FERRY_WEST_SHORE_X,FERRY_WEST_LIP_X,FERRY_EAST_LIP_X,FERRY_EAST_SHORE_X,FERRY_X_WEST,FERRY_X_EAST,FERRY_LEG_SECS,FERRY_PAUSE_SECS,westArmFerryPose,westArmScowFloor,westArmSlipwayFloor,syncWestArmFerryRide,reconnectOnWestArmFerry,westArmFerryStatus} from '../shared/westArmFerry.js'

test('West Arm Ferry hamlet is ON by default, voiced, dry on both banks, and em-dash free',()=>{
 const place=placeById.get(FERRY_ID)
 assert.ok(place,'west-arm-ferry must be registered and ON by default')
 assert.equal(place.x,FERRY_ORIGIN_X)
 assert.equal(place.z,FERRY_ORIGIN_Z)
 assert.ok((place.people||[]).length>=3,'at least 3 hamlet residents')
 for(const p of place.people){
  assert.ok((p.lines?.hello||[]).length>=2,`resident ${p.id} needs voiced hello lines`)
 }

 const atlas=loadAtlas()
 assert.ok(atlas.height(FERRY_ORIGIN_X,FERRY_ORIGIN_Z)>1.0,'West hamlet bank must be dry')
 assert.ok(atlas.height(FERRY_WEST_SHORE_X,FERRY_Z)>1.0,'West slipway shore approach must be dry')
 assert.ok(atlas.height(FERRY_EAST_SHORE_X,FERRY_Z)>1.5,'East slipway shore approach must be dry')
 assert.ok(atlas.height((FERRY_X_WEST+FERRY_X_EAST)/2,FERRY_Z)<-3.5,'Mid-channel narrows must be deep navigable water')

 for(const file of ['shared/westArmFerry.js','src/settle/westArmFerryArt.js','shared/settle/westArm.js']){
  const src=fs.readFileSync(file,'utf8')
  assert.equal(src.includes('\u2014'),false,`${file} must not contain em dashes`)
 }
})

test('The ferry finds sit on the crib, the indoor shelf and the tea table even on a slope',()=>{
 const site=planPlace(placeById.get(FERRY_ID))
 seatSite(site,(x,z)=>1.2+.07*(z-site.z)-.15*(x-site.x))
 const mark=id=>site.marks.find(m=>m.id==='find.'+id)
 const rag=mark('winch-grease'),jar=mark('toll-jar'),basket=mark('tea-basket')
 const table=site.settle.props.find(p=>p.id==='tea-table')
 const house=site.settle.buildings.find(b=>b.id==='toll-office')
 assert.equal(rag.y+site.y,westArmSlipwayFloor(site.x+rag.x,site.z+rag.z))
 assert.equal(basket.y,site._ground(table.x,table.z)+.8)
 assert.equal(jar.y,house._y+.08+.79)
 // The bowl occupies the centre of the board in the house.
 const dx=jar.x-house.x,dz=jar.z-house.z
 assert.ok(Math.abs(dx*Math.cos(house.a)-dz*Math.sin(house.a)-2.69)<.1)
 assert.ok(Math.abs(dx*Math.sin(house.a)+dz*Math.cos(house.a)-.96)<.1)
})

test('Working cable ferry carries a player dry across the 76.4 m West Arm narrows and back',()=>{
 // At t = 600 the ferry is docked at West Slipway with west drop-ramp flat open!
 const t0=600
 const p0=westArmFerryPose(t0)
 assert.equal(p0.atWest,true,'ferry starts docked at West Slipway at t=600')
 assert.equal(p0.westRamp,1,'west drop-ramp is flat down for boarding')
 assert.equal(p0.eastRamp,0,'east drop-ramp is raised while docked at West')

 // Walk continuously from dry West shore -> West slipway -> lowered West drop-ramp -> scow centre (0.5 m steps!)
 let curY=1.40
 for(let x=FERRY_WEST_SHORE_X;x<=FERRY_X_WEST;x+=.5){
  const h=siteFloor(x,FERRY_Z,curY,.62,t0)
  assert.ok(h>-Infinity,`walkable floor must exist at x=${x.toFixed(1)} while boarding West Slipway`)
  curY=h
 }
 assert.ok(Math.abs(curY-FERRY_DECK_Y)<.15,'player lands cleanly on scow deck height')

 // Board and ride eastbound across the full 76.4 m deep channel!
 const q={x:FERRY_X_WEST+.5,y:curY,z:FERRY_Z+.4}
 assert.equal(syncWestArmFerryRide(q,t0),true,'player locks onto scow ride state')
 let sawUnderway=false,sawRaisedRamps=false,sawMidChannel=false
 let t=t0
 while(t<t0+FERRY_LEG_SECS+4){
  t+=.25
  const ok=rideFloatingSite(q,t)
  assert.equal(ok,true,`player stays carried dry on deck at t=${t.toFixed(2)}`)
  const pose=westArmFerryPose(t)
  if(Math.abs(pose.vx)>2.5){
   sawUnderway=true
   if(pose.westRamp===0&&pose.eastRamp===0)sawRaisedRamps=true
  }
  if(Math.abs(q.x-(FERRY_X_WEST+FERRY_X_EAST)/2)<2.5)sawMidChannel=true
  if(pose.atEast&&pose.eastRamp>.95)break
 }
 assert.equal(sawUnderway,true,'ferry actually cruised underway')
 assert.equal(sawRaisedRamps,true,'both drop-ramps raised safely during open-water crossing')
 assert.equal(sawMidChannel,true,'player was carried cleanly across mid-channel deep water')
 assert.ok(Math.abs(q.x-(FERRY_X_EAST+.5))<.05,'player carried exact 76.4 m span with zero drift')

 // Walk continuously off scow -> lowered East drop-ramp -> East Slipway -> dry East Bank!
 let exitY=q.y
 for(let x=q.x;x<=FERRY_EAST_SHORE_X;x+=.5){
  const h=siteFloor(x,FERRY_Z,exitY,.62,t)
  assert.ok(h>-Infinity,`walkable exit floor must exist at x=${x.toFixed(1)} on East Slipway`)
  exitY=h
 }
 assert.ok(exitY>1.9,'player disembarks cleanly onto dry East Bank (+2.1 m)')

 // Verify return trip westbound & reconnect restore!
 const tMidReturn=t+FERRY_PAUSE_SECS+14
 const pRet=westArmFerryPose(tMidReturn)
 assert.equal(pRet.phase,'westbound','ferry returns westbound on second leg')
 assert.ok(westArmFerryStatus(tMidReturn).includes('west'),'live status reports westbound crossing')

 const qReconn={x:0,y:0,z:0,rideSite:{id:FERRY_ID,lx:1.2,lz:-.5,yOff:FERRY_DECK_Y,t:t0}}
 assert.equal(reconnectOnWestArmFerry(qReconn,tMidReturn),true)
 assert.ok(Math.abs(qReconn.x-(pRet.x+1.2))<1e-6,'reconnect snaps player onto live moving ferry X')
 assert.ok(westArmScowFloor(qReconn.x,qReconn.z,qReconn.y,.62,tMidReturn)>-Infinity)
 assert.ok(westArmSlipwayFloor(FERRY_WEST_LIP_X,FERRY_Z)===FERRY_DECK_Y)
 assert.ok(westArmSlipwayFloor(FERRY_EAST_LIP_X,FERRY_Z)===FERRY_DECK_Y)
})
