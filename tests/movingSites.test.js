import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {siteById,siteFloor,rideFloatingSite} from '../shared/sites.js'
import {planks,passage,deckY} from '../shared/longSlip.js'
import {movingSites,movingToLocal,movingToWorld,movingWaveAt,shuttleLegProfile,movingSiteFloor,movingSiteCraftAt,carryOnMovingSite,syncMovingSiteRide,reconnectOnMovingSite,movingSiteTieSpot,tieSkiffToMovingSite,carrySkiffOnMovingSite,isTiedToMovingSite} from '../shared/movingSites.js'

function walkJs(dir,out=[]){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const full=path.join(dir,entry.name)
  if(entry.isDirectory())walkJs(full,out)
  else if(entry.name.endsWith('.js'))out.push(full.replace(/\\/g,'/'))
 }
 return out
}

function findCraftStand(m,t,state,height=2.5){
 const p=m.pose(t,state)
 const probes=[[0,0],[4.3,0],[-4.3,0],[0,4],[2,0],[-2,0]]
 for(const [lx,lz] of probes){
  const w=movingToWorld(lx,lz,p)
  const h=m.craftFloor(w.x,w.z,height,2.5,t,state)
  if(Number.isFinite(h)&&h>-Infinity)return {lx,lz,x:w.x,z:w.z,y:h}
 }
 return null
}

test('Census over all places: every moving site runs through shared/movingSites.js with zero faults',()=>{
 const list=movingSites()
 assert.ok(list.length,`expected all moving sites registered, found ${list.length}`)
 const faults=[]

 // Every registered moving site must pass full unified lifecycle checks
 for(const m of list){
  // Sunday is built at the Long Slip. Sample the actual casting off,
  // turn and automatic return, with a reconnect at the outside berth.
  const s=siteById.get(m.siteId)
  const launch=m.id==='sunday'
  const state=launch?{[planks]:true,[passage]:{gate:595,off:600,helm:621,angle:1.1}}:undefined
  const height=launch?deckY:2.5
  if(launch&&findCraftStand(m,600,undefined,height))faults.push('Sunday has a deck before planking')
  if(!s)faults.push(`${m.id}: missing from siteById`)
  if(!m.label||typeof m.label!=='string')faults.push(`${m.id}: missing label`)
  if(!(m.reach>0&&m.trackRadius>0))faults.push(`${m.id}: invalid reach/trackRadius`)

  // Pose finiteness, actual motion, and world<->local round-trip across lake times
  const poses=[0,600,625,1200,2400].map(t=>({t,p:m.pose(t,state)}))
  let moved=0
  for(let i=0;i<poses.length;i++){
   const {t,p}=poses[i]
   if(![p.x,p.y,p.z,p.yaw||0,p.pitch||0,p.roll||0].every(Number.isFinite)){
    faults.push(`${m.id}: non-finite pose at t=${t}`)
   }
   const w=movingToWorld(3.2,-2.1,p),back=movingToLocal(w.x,w.z,p)
   if(Math.hypot(back.lx-3.2,back.lz+2.1)>1e-9)faults.push(`${m.id}: local/world transform mismatch at t=${t}`)
   if(!Number.isFinite(movingWaveAt(3.2,-2.1,p)))faults.push(`${m.id}: non-finite waveAt at t=${t}`)
   if(i>0)moved=Math.max(moved,Math.hypot(p.x-poses[i-1].p.x,p.z-poses[i-1].p.z))
  }
  if(moved<10)faults.push(`${m.id}: did not move appreciably across sample times (${moved.toFixed(2)} m)`)

  // Walkable floor, unified craft lookup, sync, 30s live carry, swim clear, and reconnect
  const t0=600,stand=findCraftStand(m,t0,state,height)
  if(!stand){faults.push(`${m.id}: no walkable craft floor found at t=${t0}`);continue}
  const sf=siteFloor(stand.x,stand.z,stand.y,.62,t0,state)
  const mf=movingSiteFloor(stand.x,stand.z,stand.y,.62,t0,state)
  if(Math.abs(sf-stand.y)>.01||Math.abs(mf-stand.y)>.01)faults.push(`${m.id}: siteFloor/movingSiteFloor mismatch`)
  if(movingSiteCraftAt(stand.x,stand.z,stand.y,.75,t0,state)!==m)faults.push(`${m.id}: movingSiteCraftAt missed craft`)

  const q={x:stand.x,y:stand.y,z:stand.z,yaw:.25,swim:false}
  if(!syncMovingSiteRide(q,t0,state)||q.rideSite?.id!==m.id)faults.push(`${m.id}: syncMovingSiteRide failed to lock`)
  for(let dt=1;dt<=30;dt++){
   if(!rideFloatingSite(q,t0+dt,state)){faults.push(`${m.id}: carry failed at t=${t0+dt}`);break}
  }
  const p30=m.pose(t0+30,state),loc30=movingToLocal(q.x,q.z,p30)
  if(Math.hypot(loc30.lx-stand.lx,loc30.lz-stand.lz)>.05)faults.push(`${m.id}: rider drifted in local coords during 30s carry`)

  // Reconnect restore onto live position 250 s later
  const qRec={x:0,y:0,z:0,swim:true,rideSite:{...q.rideSite}}
  if(!reconnectOnMovingSite(qRec,t0+250,state)||qRec.swim)faults.push(`${m.id}: reconnectOnMovingSite failed`)
  const p250=m.pose(t0+250,state)
  if(Math.hypot(qRec.x-p250.x,qRec.z-p250.z)>m.reach)faults.push(`${m.id}: reconnect landed off craft`)

  // Entering water clears rideSite cleanly
  q.swim=true
  if(carryOnMovingSite(q,t0+31,state)||q.rideSite)faults.push(`${m.id}: swimming did not clear rideSite`)

  // Skiff tying & carrying if enabled on this craft
  if(m.tie){
   const p0=m.pose(t0,state)
   const sideW=movingToWorld(m.tie.tieLx,0,p0)
   const sk={x:sideW.x,z:sideW.z,yaw:0,y:0}
   const spot=movingSiteTieSpot(sk,t0,state)
   if(!spot||spot.site!==m.id||spot.label!==m.label)faults.push(`${m.id}: movingSiteTieSpot failed`)
   if(!tieSkiffToMovingSite(sk,t0,state)||!isTiedToMovingSite(sk))faults.push(`${m.id}: tieSkiffToMovingSite failed`)
   if(!carrySkiffOnMovingSite(sk,t0+45,state))faults.push(`${m.id}: carrySkiffOnMovingSite failed`)
   const p45=m.pose(t0+45,state),skLoc=movingToLocal(sk.x,sk.z,p45)
   if(Math.hypot(skLoc.lx-m.tie.tieLx,skLoc.lz)>.05)faults.push(`${m.id}: tied skiff drifted in local coords`)
   if(sk.y!==0)faults.push(`${m.id}: tied skiff mutated lake water level y=${sk.y}`)
  }
 }

 assert.deepEqual(faults,[],`moving-site census faults:\n${faults.join('\n')}`)
})

test('Source census: zero private moving-site copies or per-ID branches outside moving-site definitions',()=>{
 const craftDefs=new Set([
  'shared/westArmFerry.js'
 ])
 const allowedPlaceFiles=new Set([
  ...craftDefs,
  'shared/yardCasts.js',
  'shared/settle/westArm.js',
  'src/settle/westArmFerryArt.js',
  'src/settle/index.js'
 ])
 const craftImportRe=/from\s+['"][^'"]*westArmFerry\.js['"]/
 const perIdLeakRe=/\b(?:FERRY_ID|carryOnWestArmFerry|syncWestArmFerryRide|reconnectOnWestArmFerry)\b/

 const violations=[]
 for(const dir of ['shared','server','src']){
  for(const file of walkJs(dir)){
   const src=fs.readFileSync(file,'utf8')
   if(file==='shared/movingSites.js'){
    if(src.includes('\u2014'))violations.push(`${file}: contains em dash`)
    if(craftImportRe.test(src))violations.push(`${file}: base must not import individual crafts`)
    continue
   }
   if(craftDefs.has(file)){
    if(!src.includes('registerMovingSite('))violations.push(`${file}: must register through shared/movingSites.js`)
    if(/\bq\.rideSite\s*=/.test(src))violations.push(`${file}: private q.rideSite copy found`)
    if(/\bs\.tied\s*=/.test(src))violations.push(`${file}: private s.tied copy found`)
    if(/\bfunction\s+legProfile\b/.test(src))violations.push(`${file}: private legProfile copy found`)
    if(src.includes('\u2014'))violations.push(`${file}: contains em dash`)
    continue
   }
   if(allowedPlaceFiles.has(file))continue
   if(craftImportRe.test(src))violations.push(`${file}: imports individual moving-site module instead of shared/movingSites.js`)
   if(perIdLeakRe.test(src))violations.push(`${file}: references per-craft moving-site symbol directly`)
  }
 }
 assert.deepEqual(violations,[],`source census violations:\n${violations.join('\n')}`)
})

test('Shared shuttleLegProfile is C1-smooth and reaches exact span',()=>{
 const spec={pause:10,ramp:5,speed:2,span:100}
 const total=spec.pause+2*spec.ramp+(spec.span-spec.speed*spec.ramp)/spec.speed
 assert.deepEqual(shuttleLegProfile(0,spec),{d:0,v:0})
 assert.deepEqual(shuttleLegProfile(9.99,spec),{d:0,v:0})
 const mid=shuttleLegProfile(total/2,spec)
 assert.equal(mid.v,spec.speed)
 const end=shuttleLegProfile(total,spec)
 assert.ok(Math.abs(end.d-spec.span)<1e-9,`expected exact span ${spec.span}, got ${end.d}`)
 assert.ok(Math.abs(end.v)<1e-9,`expected zero end speed, got ${end.v}`)
})
