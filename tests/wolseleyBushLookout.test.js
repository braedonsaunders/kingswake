import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById,siteFloor,siteBlocked,reachMark,toWorld} from '../shared/sites.js'
import {LOOKOUT_ID,wolseleyBushLookout,wolseleyLookoutState,wolseleyHeliographReply} from '../shared/settle/wolseleyBushLookout.js'
import {keeps} from '../shared/keeps.js'
import {reserves,reserveAt} from '../shared/reserves.js'
import {loadAtlas} from '../server/atlas.js'

test('Wolseley Bush-Cruiser Lookout is ON by default, inside SW atlas bounds, clear of reserves, voiced, and em-dash free',()=>{
 const site=siteById.get(LOOKOUT_ID)
 assert.ok(site,'wolseley-bush-lookout must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'bush')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 assert.ok(keeps['wolseley-cruiser-compass'],'wolseley-cruiser-compass keep must exist in shared/keeps.js')

 const atlas=loadAtlas()
 const {minX,maxX,minZ,maxZ}=atlas.bounds
 assert.ok(site.x>=minX+1000&&site.x<=maxX-1000,`Site X (${site.x}) must be well inside atlas bounds (${minX}..${maxX})`)
 assert.ok(site.z>=minZ+1000&&site.z<=maxZ-1000,`Site Z (${site.z}) must be well inside atlas bounds (${minZ}..${maxZ})`)
 const hCenter=atlas.height(site.x,site.z)
 assert.ok(hCenter>18,`Wolseley Lookout ridge must sit high and dry (got ${hCenter})`)

 assert.equal(reserveAt(site.x,site.z),'','Site must not lie on or beside any reserve')
 let minDist=Infinity
 for(const r of reserves){
  for(const ring of r.rings){
   for(let i=0;i<ring.length;i+=2){
    const d=Math.hypot(ring[i]-site.x,ring[i+1]-site.z)
    if(d<minDist)minDist=d
   }
  }
 }
 assert.ok(minDist>5000,`Site must be > 5 km clear of every reserve (got ${minDist.toFixed(0)} m)`)

 for(const file of [
  'shared/settle/wolseleyBushLookout.js',
  'src/settle/wolseleyBushLookoutArt.js'
 ]){
  const txt=readFileSync(file,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${file} must not contain em dashes`)
 }

 const artSrc=readFileSync('src/settle/wolseleyBushLookoutArt.js','utf8')
 assert.equal(artSrc.includes('fillText('),false,'wolseleyBushLookoutArt.js must not paint long-text signboards')
 assert.equal(wolseleyBushLookout.buildings.length,3)
})

test('Visitor can climb the 10 m lookout tower catwalk and operate the heliograph up top',()=>{
 const site=siteById.get(LOOKOUT_ID)
 const climbMark=site.marks.find(m=>m.doing?.id==='climb-tower')
 const descendMark=site.marks.find(m=>m.doing?.id==='descend-tower')
 const helioMark=site.marks.find(m=>m.doing?.id==='flash-heliograph')
 assert.ok(climbMark,'climb-tower mark must exist at the tower base')
 assert.ok(descendMark,'descend-tower mark must exist on the catwalk')
 assert.ok(helioMark,'flash-heliograph mark must exist on the catwalk')
 assert.equal(climbMark.doing.do,'climb')
 assert.equal(descendMark.doing.do,'climb')
 assert.equal(helioMark.doing.do,'heliograph')

 // Catwalk floor is solid and unblocked at landing spot (0, 2.02, 10.09), railings block falling off
 const catSpot=toWorld(site,0,2.02)
 const catY=site.y+10.09
 assert.ok(Math.abs(siteFloor(catSpot.x,catSpot.z,catY)-catY)<0.05,'Catwalk floor must support the climber at y = 10.09')
 assert.equal(siteBlocked(catSpot.x,catY,catSpot.z),false,'Catwalk landing spot must be unobstructed')
 const railSpot=toWorld(site,0,2.54)
 assert.equal(siteBlocked(railSpot.x,catY,railSpot.z),true,'Catwalk outer railing must block walking off the tower')

 // Heliograph requires climbing onto the catwalk (cannot be reached from ground 10 m below)
 const groundUnderHelio={...toWorld(site,2.02,2.02),y:site.y}
 const onCatwalkByHelio={...toWorld(site,2.02,2.02),y:catY}
 assert.equal(reachMark(groundUnderHelio,site,helioMark,helioMark.reach,0),false,'Heliograph on catwalk must not be reachable from the ground')
 assert.equal(reachMark(onCatwalkByHelio,site,helioMark,helioMark.reach,0),true,'Heliograph must be reachable from the tower catwalk')
})

test('Wolseley lookout heliograph answers back with distinct funny Octave replies and a one-time bet reward',()=>{
 const calm=wolseleyLookoutState(0.6,0)
 const flashed=wolseleyLookoutState(0.6,1)
 assert.ok(Number.isFinite(calm.mirrorYaw)&&Number.isFinite(calm.vaneYaw))
 assert.ok(flashed.mirrorGlint>=calm.mirrorGlint,'Flashing must boost heliograph glint')

 let sawReply=false
 for(let t=0;t<3;t+=0.05){
  if(wolseleyLookoutState(t,0.5).replyBlink>0){sawReply=true;break}
 }
 assert.ok(sawReply,'Flashing the heliograph must trigger a visible distant Morse reply blink')

 const r1=wolseleyHeliographReply(1)
 const r2=wolseleyHeliographReply(2)
 const r3First=wolseleyHeliographReply(3,{alreadyWonBet:false})
 const r3Repeat=wolseleyHeliographReply(3,{alreadyWonBet:true})
 const r4=wolseleyHeliographReply(4)
 const rain=wolseleyHeliographReply(1,{isRain:true})
 const eve=wolseleyHeliographReply(1,{isEvening:true})

 assert.notEqual(r1.line,r2.line)
 assert.notEqual(r2.line,r3First.line)
 assert.notEqual(r3First.line,r4.line)
 assert.equal(r1.rewardGold,0)
 assert.equal(r3First.rewardGold,2,'Third sunny flash wins Octave’s 2-crown bet once')
 assert.equal(r3First.flag,'wolseley-octave-bet')
 assert.equal(r3Repeat.rewardGold,0,'Octave bet reward is paid only once')
 assert.match(rain.line,/pluie|soleil/i)
 assert.match(eve.line,/brunante|moustiques/i)
})
