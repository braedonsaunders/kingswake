import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {
 SCOLLARD_ID,
 scollardTollSmithy,
 scollardTollState,
 scollardYardGagState,
 scollardCounterweightSabotage,
 scollardForgeOutcome,
 scollardTollDecision
} from '../shared/settle/scollardTollSmithy.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {roadAt} from '../shared/roads.js'

test('Scollard Corduroy Toll-Gate & Mail Smithy is ON by default, voiced, dry, emblem-only, and em-dash free',()=>{
 const site=siteById.get(SCOLLARD_ID)
 assert.ok(site,'scollard-toll-smithy must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'road')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 for(const k of ['scollard-mail-horseshoe','scollard-mud-boot','scollard-corkscrew-nail','scollard-copper-pass']){
  assert.ok(keeps[k],`${k} keep must exist in shared/keeps.js`)
 }

 const atlas=loadAtlas()
 const hCenter=atlas.height(site.x,site.z)
 assert.ok(hCenter>10,`Scollard yard must sit dry above lake level (got ${hCenter})`)
 const roadHit=roadAt(site.x,site.z-15.5)
 assert.ok(roadHit,'Highway 64 centerline must run right through local z = -15.5 m')

 for(const file of [
  'shared/settle/scollardTollSmithy.js',
  'src/settle/scollardTollSmithyArt.js'
 ]){
  const txt=readFileSync(file,'utf8')
  assert.equal(txt.includes('\u2014'),false,`${file} must not contain em dashes`)
 }
 const artTxt=readFileSync('src/settle/scollardTollSmithyArt.js','utf8')
 assert.equal(artTxt.includes('fillText('),false,'Scollard art must have zero painted text signboards')

 assert.equal(scollardTollSmithy.buildings.length,4)
 assert.ok(scollardTollSmithy.doings.some(d=>d.id==='sabotage-counterweight'),'must include visitor gag sabotage doing')
 assert.ok(scollardTollSmithy.doings.some(d=>d.id==='bluff-toll-gate'),'must include toll-gate bluff doing')
 assert.ok(scollardTollSmithy.doings.some(d=>d.id==='duck-around-gate'),'must include north ditch walk-around doing')
 assert.equal(scollardTollSmithy.doings.some(d=>d.do==='read'),false,'must not have a signboard reading doing')

 // Non-gold, non-food rewards everywhere at Scollard!
 for(const j of scollardTollSmithy.jobs){
  assert.equal(j.reward.gold,undefined,'Scollard job reward must not be gold')
  assert.equal(j.reward.bannock,undefined,'Scollard job reward must not be bannock')
  assert.equal(j.reward.sprucebeer,undefined,'Scollard job reward must not be sprucebeer')
  assert.ok(Object.keys(j.reward).length>=2,'Scollard job must award non-gold craft/tool goods')
 }
 for(const f of scollardTollSmithy.finds){
  assert.equal(f.give.gold,undefined,`find ${f.id} must not award gold`)
  assert.equal(f.give.bannock,undefined,`find ${f.id} must not award food`)
 }
})

test('Scollard live counterweight yard comedy runs 3 distinct acts and worsens when a visitor piles rocks on it',()=>{
 const calm0=scollardYardGagState(4.2,0) // Act 0 mid-slip
 const calm1=scollardYardGagState(18.5,0) // Act 1 stuck-halfway rattle twist
 const calm2=scollardYardGagState(30.1,0) // Act 2 double seesaw launching pail & boot
 assert.equal(calm0.act,0)
 assert.equal(calm1.act,1)
 assert.equal(calm2.act,2)
 assert.ok(calm0.barKick>0.25&&calm0.pailHeight>0.5,'Act 0 must catapult bar and red tin pail')
 assert.ok(calm1.barKick>0.3&&calm1.bellJangle!==0,'Act 1 twist must jam halfway and rattle bell')
 assert.ok(calm2.bootHop>0.4,'Act 2 must launch Armel spare boot as well as pail')

 // Visitor rock sabotage boosts chaos amplitude & escalating dialogue!
 const peakCalm=Math.max(...Array.from({length:84},(_,i)=>scollardYardGagState(i*.5,0).pailHeight))
 const peakChaos=Math.max(...Array.from({length:84},(_,i)=>scollardYardGagState(i*.5,3).pailHeight))
 assert.ok(peakChaos>peakCalm*1.4,'Visitor rock sabotage must amplify the counterweight comedy')
 const lv1=scollardCounterweightSabotage(1)
 const lv2=scollardCounterweightSabotage(2)
 const lv3=scollardCounterweightSabotage(3)
 assert.notEqual(lv1.line,lv2.line)
 assert.notEqual(lv2.line,lv3.line)
})

test('Scollard forge bellows ends differently every time and grants bespoke non-gold keepsake',()=>{
 const outs=[1,2,3,4,5].map(n=>scollardForgeOutcome(n,{hasCorkscrewNail:false,gotSmokePot:false}))
 const kinds=new Set(outs.map(o=>o.kind))
 assert.equal(kinds.size,5,'Five consecutive forge pulls must yield 5 distinct outcomes')
 assert.equal(outs[1].rewardGoods?.smokepot,1,'Cinder volcano awards a forge smoke pot')
 assert.equal(outs[3].rewardKeep,'scollard-corkscrew-nail','Corkscrew outcome awards bespoke keepsake')
 assert.equal(outs[3].rewardGoods?.spikes,1,'Corkscrew outcome awards forged caltrops')
 const repeatNail=scollardForgeOutcome(4,{hasCorkscrewNail:true})
 assert.equal(repeatNail.rewardKeep,null,'Corkscrew keepsake only granted once')
})

test('Scollard counterweight toll-bar, bellows, and toll decisions work with non-gold rewards',()=>{
 const closed=scollardTollState(0,0,0)
 const open=scollardTollState(0,1,0)
 assert.ok(open.barAngle>closed.barAngle+.7,'Opening the toll-bar must swing upward cleanly')
 const calm=scollardTollState(1.2,0,0)
 const flared=scollardTollState(1.2,0,1)
 assert.ok(flared.forgeHeat>calm.forgeHeat,'Pumping the bellows must increase forge heat')

 // On foot: free
 const foot=scollardTollDecision('pay',{gold:0})
 assert.equal(foot.paid,0)
 assert.equal(foot.barOpens,true)
 assert.equal(foot.kind,'foot')

 // By horse: 1 crown, or free with Royal Mail shoe or Copper Pass
 const horsePaid=scollardTollDecision('pay',{vehicleKind:'horse',gold:5})
 assert.equal(horsePaid.paid,1)
 assert.equal(horsePaid.barOpens,true)
 const horseBroke=scollardTollDecision('pay',{vehicleKind:'horse',gold:0})
 assert.equal(horseBroke.barOpens,false)
 const horsePass=scollardTollDecision('pay',{vehicleKind:'horse',gold:0,hasCopperPass:true})
 assert.equal(horsePass.paid,0)
 assert.equal(horsePass.barOpens,true)

 // By motor: 3 crowns solo, 2 with friend, locked if broke
 const motor=scollardTollDecision('pay',{vehicleKind:'car',gold:10})
 assert.equal(motor.paid,3)
 const motorFriend=scollardTollDecision('pay',{vehicleKind:'car',hasFriend:true,gold:10})
 assert.equal(motorFriend.paid,2)
 const motorBroke=scollardTollDecision('pay',{vehicleKind:'car',gold:1})
 assert.equal(motorBroke.barOpens,false)

 // Bluff / gallop / 10th crossing copper pass
 assert.equal(scollardTollDecision('bluff',{gold:5,hasMailShoe:false}).barOpens,false)
 assert.equal(scollardTollDecision('bluff',{gold:0,hasMailShoe:true}).barOpens,true)
 assert.equal(scollardTollDecision('pay',{vehicleKind:'horse',speed:12,gold:5}).paid,2)
 const tenth=scollardTollDecision('pay',{vehicleKind:'car',crossings:10,gold:0})
 assert.equal(tenth.paid,0)
 assert.equal(tenth.barOpens,true)
 assert.equal(tenth.rewardKeep,'scollard-copper-pass')

 // North ditch bypass: muddy boots + cowbell + Armel Ditch Boot keepsake & alarm-line (zero gold!)
 const bypass=scollardTollDecision('walk-around',{gold:10,alreadyCaughtInDitch:false})
 assert.equal(bypass.barOpens,false)
 assert.equal(bypass.muddyBoots,true)
 assert.equal(bypass.rewardGold,0)
 assert.equal(bypass.rewardKeep,'scollard-mud-boot')
 assert.equal(bypass.rewardGoods?.tripbell,1)
 const bypassAgain=scollardTollDecision('walk-around',{gold:10,alreadyCaughtInDitch:true})
 assert.equal(bypassAgain.rewardKeep,null)
})
