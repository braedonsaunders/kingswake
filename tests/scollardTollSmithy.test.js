import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {SCOLLARD_ID,scollardTollSmithy,scollardTollState,scollardTollDecision} from '../shared/settle/scollardTollSmithy.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {roadAt} from '../shared/roads.js'

test('Scollard Corduroy Toll-Gate & Mail Smithy is ON by default, voiced, dry on Highway 64, and em-dash free',()=>{
 const site=siteById.get(SCOLLARD_ID)
 assert.ok(site,'scollard-toll-smithy must be registered in siteById (ON by default)')
 assert.equal(site.settle.on,'road')
 assert.equal(site.settle.people.length,3)
 for(const p of site.settle.people){
  assert.equal(p.voiceAfter,undefined,`${p.id} must be voiced without voiceAfter gate`)
 }
 assert.ok(keeps['scollard-mail-horseshoe'],'scollard-mail-horseshoe keep must exist in shared/keeps.js')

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
 assert.equal(scollardTollSmithy.buildings.length,4)
 assert.ok(scollardTollSmithy.doings.some(d=>d.id==='bluff-toll-gate'),'must include toll-gate bluff doing')
 assert.ok(scollardTollSmithy.doings.some(d=>d.id==='duck-around-gate'),'must include north ditch walk-around doing')
})

test('Scollard counterweight toll-bar and leather forge bellows animate deterministically',()=>{
 const closed=scollardTollState(0,0,0)
 const open=scollardTollState(0,1,0)
 assert.ok(open.barAngle>closed.barAngle+.7,'Opening the toll-bar must swing upward cleanly')
 const calm=scollardTollState(1.2,0,0)
 const flared=scollardTollState(1.2,0,1)
 assert.ok(flared.forgeHeat>calm.forgeHeat,'Pumping the bellows must increase forge heat')
 assert.ok(flared.bellows>=0&&flared.bellows<=1)
})

test('Scollard toll-gate handles foot, horse, motor, friend, non-payment/bluff, and walking around the gate',()=>{
 // On foot: free and bar opens
 const foot=scollardTollDecision('pay',{gold:0})
 assert.equal(foot.paid,0)
 assert.equal(foot.barOpens,true)
 assert.equal(foot.kind,'foot')

 // By horse: 1 crown when able to pay; locked down if broke; free with Royal Mail horseshoe
 const horsePaid=scollardTollDecision('pay',{vehicleKind:'horse',gold:5})
 assert.equal(horsePaid.paid,1)
 assert.equal(horsePaid.barOpens,true)
 const horseBroke=scollardTollDecision('pay',{vehicleKind:'horse',gold:0})
 assert.equal(horseBroke.paid,0)
 assert.equal(horseBroke.barOpens,false)
 const horseMail=scollardTollDecision('pay',{vehicleKind:'horse',gold:0,hasMailShoe:true})
 assert.equal(horseMail.paid,0)
 assert.equal(horseMail.barOpens,true)

 // By motor: 3 crowns solo, 2 crowns with a friend to push, locked down if short
 const motor=scollardTollDecision('pay',{vehicleKind:'car',gold:10})
 assert.equal(motor.paid,3)
 assert.equal(motor.barOpens,true)
 const motorFriend=scollardTollDecision('pay',{vehicleKind:'car',hasFriend:true,gold:10})
 assert.equal(motorFriend.paid,2)
 assert.equal(motorFriend.barOpens,true)
 const motorBroke=scollardTollDecision('pay',{vehicleKind:'car',gold:1})
 assert.equal(motorBroke.barOpens,false)

 // With a friend on horse: 1 crown flat (companion rides free)
 const horseFriend=scollardTollDecision('pay',{vehicleKind:'horse',hasFriend:true,gold:5})
 assert.equal(horseFriend.paid,1)
 assert.equal(horseFriend.kind,'horse-friend')
 assert.equal(horseFriend.barOpens,true)

 // Bluff / refuse to pay: caught unless carrying Gaston's Royal Mail horseshoe
 const bluffFail=scollardTollDecision('bluff',{gold:5,hasMailShoe:false})
 assert.equal(bluffFail.barOpens,false)
 assert.equal(bluffFail.kind,'bluff-caught')
 const bluffPass=scollardTollDecision('bluff',{gold:0,hasMailShoe:true})
 assert.equal(bluffPass.barOpens,true)
 assert.equal(bluffPass.kind,'royal-mail-pass')

 // Gallop on horseback: 2-crown speeding fine, locked down if broke
 const gallop=scollardTollDecision('pay',{vehicleKind:'horse',speed:12,gold:5})
 assert.equal(gallop.paid,2)
 assert.equal(gallop.kind,'horse-gallop')
 assert.equal(gallop.barOpens,true)
 const gallopBroke=scollardTollDecision('pay',{vehicleKind:'horse',speed:12,gold:1})
 assert.equal(gallopBroke.barOpens,false)

 // Tenth crossing: permanent copper regular pass (free!)
 const tenth=scollardTollDecision('pay',{vehicleKind:'car',crossings:10,gold:0})
 assert.equal(tenth.paid,0)
 assert.equal(tenth.barOpens,true)
 assert.equal(tenth.kind,'tenth-regular')
 assert.equal(tenth.flag,'scollard-regular-pass')

 // Walking around the north end of the gate: muddy boots + cowbell + cheeky 2-crown mud-find on first try only!
 const bypass=scollardTollDecision('walk-around',{gold:10,alreadyCaughtInDitch:false})
 assert.equal(bypass.barOpens,false)
 assert.equal(bypass.muddyBoots,true)
 assert.equal(bypass.rewardGold,2)
 assert.equal(bypass.sound,'bell')
 assert.equal(bypass.flag,'scollard-ditch-caught')
 const bypassAgain=scollardTollDecision('walk-around',{gold:10,alreadyCaughtInDitch:true})
 assert.equal(bypassAgain.rewardGold,0)
})
