import {cargoNames} from '../shared/goods.js'
import {tickPair,treadCartInput} from '../server/pair.js'
import {siteById,markAt} from '../shared/sites.js'
import {doWonder} from '../server/wonders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {casimirSawState,createMiseryWhipSession} from '../shared/settle/casimirSawCamp.js'
import {scollardTollState,scollardYardGagState,scollardCounterweightSabotage,scollardForgeOutcome,scollardTollDecision} from '../shared/settle/scollardTollSmithy.js'
import {wolseleySlideState,wolseleyYardGagState,wolseleyTarSabotage,wolseleySluiceOutcome,wolseleyTarOutcome} from '../shared/settle/wolseleyTimberSlide.js'
import {wolseleyLookoutState,wolseleyHeliographReply} from '../shared/settle/wolseleyBushLookout.js'
import {VEUVE_CREAMERY_ID,veuveGanderGagState,veuveGanderSabotage,veuveChurnOutcome,veuveDryCornerOutcome} from '../shared/settle/veuveGanderCreamery.js'
import {lavigneKilnState} from '../shared/settle/lavigneLimeWorks.js'

const FOOD_KEYS=new Set(['food','bannock','oatcakes','sugar','maple','sprucebeer','peasoup','fish','grain','trailbread','stew'])

function makeWorld(site,time=42000){
 const msgs=[],emits=[]
 const world={
  w:{
   time,
   province:{sites:{state:{},open:{}},vehicles:{}}
  },
  active:new Map(),
  cool:new Map(),
  msg(text,sound,id){msgs.push({text,sound,id})},
  emit(e){emits.push(e)}
 }
 return {world,msgs,emits}
}

function makePlayer(id,name,site,lx=1.4,lz=-1.8){
 return {
  id,name,hp:100,stamina:40,gold:0,
  tales:[],heard:[],keeps:[],goods:{},wonders:{},
  travel:{x:site.x+lx,y:site.y,z:site.z+lz,yaw:0}
 }
}

test('High Cart Bridge pairs opposite strokes and either rider can brake',()=>{
 const site=siteById.get('trestle-handcar'),mark=site.marks.find(m=>m.doing?.id==='handcar-ride')
 const {world}=makeWorld(site),{w}=world
 for(const id of [1,2]){
  const p=makePlayer(id,'Rider '+id,site)
  Object.assign(p.travel,markAt(site,mark,w.time,w))
  world.active.set(id,p)
 }
 const [a,b]=world.active.values()
 for(const p of [a,b])doWonder(world,p,site,mark,{fail:assert.fail,tell:()=>{}})
 assert.equal(a.doing.k,'treadCart')
 assert.equal(b.doing.track.pair,a.id)
 const cart=w.province.sites.state[site.id+'.trolley']
 for(const p of [a,b]){
  assert.ok(treadCartInput(world,p,'pump',true))
  w.time+=.25
  tickPair(world)
 }
 assert.equal(cart.sync,2)
 assert.ok(cart.u>0)
 for(const rider of [a,b]){
  treadCartInput(world,rider,'brake',true)
  assert.equal(cart.b,1)
  treadCartInput(world,rider,'brake',false)
  assert.equal(cart.b,0)
 }
})

const wolseleyTimberSlide=siteById.get('wolseley-timber-slide').settle
test('Casimir misery-whip saw state and 2-player cooperative session work solo and paired',()=>{
 const s0=casimirSawState(0,0)
 const s1=casimirSawState(.7,1)
 assert.ok(Number.isFinite(s0.stroke)&&Number.isFinite(s1.stroke))
 assert.ok(s1.chips>s0.chips,'boosted saw pulling throws more sawdust chips')

 // Solo with Hector Belanger (3 pulls = 1 cut)
 const solo=createMiseryWhipSession()
 assert.equal(solo.pull('player').finishedCut,false)
 assert.equal(solo.pull('player').finishedCut,false)
 const cut1=solo.pull('player')
 assert.equal(cut1.finishedCut,true)
 assert.equal(cut1.paired,false)
 assert.equal(cut1.partner,'hector')

 // Paired with a second player alternating handles (faster!)
 const paired=createMiseryWhipSession()
 assert.equal(paired.pull('alice','bob').finishedCut,false)
 const r2=paired.pull('bob','alice')
 assert.equal(r2.paired,true)
 const r3=paired.pull('alice','bob')
 assert.equal(r3.finishedCut,true)
 assert.equal(r3.cuts,1)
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

 // By wagon: 3 crowns solo, 2 with friend, locked if broke
 const wagon=scollardTollDecision('pay',{vehicleKind:'wagon',gold:10})
 assert.equal(wagon.paid,3)
 const wagonFriend=scollardTollDecision('pay',{vehicleKind:'wagon',hasFriend:true,gold:10})
 assert.equal(wagonFriend.paid,2)
 const wagonBroke=scollardTollDecision('pay',{vehicleKind:'wagon',gold:1})
 assert.equal(wagonBroke.barOpens,false)

 // Bluff / gallop / 10th crossing copper pass
 assert.equal(scollardTollDecision('bluff',{gold:5,hasMailShoe:false}).barOpens,false)
 assert.equal(scollardTollDecision('bluff',{gold:0,hasMailShoe:true}).barOpens,true)
 assert.equal(scollardTollDecision('pay',{vehicleKind:'horse',speed:12,gold:5}).paid,2)
 const tenth=scollardTollDecision('pay',{vehicleKind:'wagon',crossings:10,gold:0})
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

test('Wolseley timber-slide sawlogs and live 3-act runaway pine-tar kettle comedy run continuously',()=>{
 const calm=wolseleySlideState(12.5,0)
 assert.equal(calm.logs.length,3)
 const rush=wolseleySlideState(12.5,1)
 assert.ok(rush.gateOpen>calm.gateOpen,'tripping sluice must lift headgate wider')
 assert.ok(rush.frothRate>calm.frothRate,'tripping sluice must increase water froth rate')
 let sawChute=false,sawLeap=false,sawPond=false
 for(let t=0;t<14;t+=0.2){
  const st=wolseleySlideState(t,0)
  for(const lg of st.logs){
   if(lg.stage==='chute')sawChute=true
   if(lg.stage==='leap')sawLeap=true
   if(lg.stage==='pond')sawPond=true
  }
 }
 assert.ok(sawChute&&sawLeap&&sawPond,'logs must pass cleanly through chute, leap, and splash pond stages')

 // Act 0: lid blows skyward & steam geyser shoots up even at chaosLevel 0
 const act0=wolseleyYardGagState(6.8,0)
 assert.equal(act0.act,0)
 assert.ok(act0.lidHop>1.0,`Act 0 must blow kettle lid skyward (got ${act0.lidHop})`)
 assert.ok(act0.tarGeyser>0.5,'Act 0 must trigger tar-steam geyser')

 // Act 1 (twist): jib tar-bucket tips & yellow sou'wester hat takes flight
 const act1=wolseleyYardGagState(20.6,0)
 assert.equal(act1.act,1)
 assert.ok(act1.bucketTip>0.5,'Act 1 twist must tip tar-bucket')
 assert.ok(act1.hatHop>0.8,`Act 1 twist must launch Télesphore’s yellow sou’wester (got ${act1.hatHop})`)

 // Act 2: double boil-over pops both lid & hat
 const act2=wolseleyYardGagState(30.4,0)
 assert.equal(act2.act,2)
 assert.ok(act2.lidHop>1.0&&act2.hatHop>0.7,'Act 2 must launch both lid and hat')

 // Visitor jamming pine knots escalates comedy amplitude & shouts
 const wild=wolseleyYardGagState(6.8/(1+3*.52),3)
 assert.ok(wild.lidHop>act0.lidHop,'Chaos level 3 must amplify lid hop')
 const sab=[1,2,3].map(lv=>wolseleyTarSabotage(lv))
 assert.equal(new Set(sab.map(r=>r.line)).size,3,'Sabotage levels 1..3 must have distinct Québécois lines')
})

test('Wolseley sluice pull & tar stir end differently each time with non-gold/non-food rewards',()=>{
 const sluice=[1,2,3,4,5].map(n=>wolseleySluiceOutcome(n,{hasCaulkedBoot:false}))
 assert.equal(new Set(sluice.map(s=>s.kind)).size,5,'Sluice pull must have 5 distinct outcomes')
 assert.equal(sluice[3].rewardKeep,'wolseley-caulked-boot')
 assert.deepEqual(sluice[3].rewardGoods,{peg:2})
 assert.equal(wolseleySluiceOutcome(4,{hasCaulkedBoot:true}).rewardKeep,null)

 const tars=[1,2,3].map(n=>wolseleyTarOutcome(n,{hasTarLadle:false,gotSmokePot:false}))
 assert.equal(new Set(tars.map(t=>t.kind)).size,3,'Tar kettle stir must have 3 distinct outcomes')
 assert.equal(tars[1].rewardKeep,'wolseley-tar-ladle')
 assert.deepEqual(tars[2].rewardGoods,{smokepot:1})

 const banned=new Set(['gold','bannock','sprucebeer','fish','venison','maple','berries'])
 for(const f of wolseleyTimberSlide.finds){
  for(const k of Object.keys(f.give||{})){
   assert.equal(banned.has(k),false,`Find ${f.id} must not reward gold/food (got ${k})`)
   assert.ok(cargoNames[k],`Find ${f.id} good ${k} must exist in shared/goods.js`)
  }
 }
 for(const j of wolseleyTimberSlide.jobs){
  for(const k of Object.keys(j.reward||{})){
   assert.equal(banned.has(k),false,`Job ${j.id} must not reward gold/food (got ${k})`)
   assert.ok(cargoNames[k],`Job ${j.id} good ${k} must exist in shared/goods.js`)
  }
 }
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

test('Tandem butter-churn finishes unpredictably across 5 distinct outcomes with non-gold/non-food rewards',()=>{
 const outcomes=[1,2,3,4,5].map(n=>veuveChurnOutcome(n,{paired:true,hasButterStamp:false,hasGanderPaddle:false,gotGrease:false}))
 assert.equal(new Set(outcomes.map(o=>o.kind)).size,5,'5 distinct churn endings')
 assert.equal(outcomes[0].rewardKeep,'veuve-butter-stamp')
 assert.equal(outcomes[0].rewardGoods?.cloth,1)
 assert.equal(outcomes[3].rewardGoods?.grease,1)
 assert.equal(outcomes[4].rewardKeep,'veuve-gander-paddle')
 for(const o of outcomes){
  if(o.rewardGoods){
   assert.equal(o.rewardGoods.gold,undefined,'No gold reward')
   for(const k of Object.keys(o.rewardGoods))assert.equal(FOOD_KEYS.has(k),false,`No food reward (${k})`)
  }
 }
})

test('Live 3-act Général Patate yard comedy runs continuously and escalates when visitors clang the milk-can lid',()=>{
 const act0=veuveGanderGagState(8.2,0)
 assert.equal(act0.act,0)
 assert.ok(act0.lidHop>0.4,'Act 0 launches the brass milk-can lid skyward')
 assert.ok(act0.hatHop>0.2,'Act 0 flips Noëlla straw sunhat off the post')

 const act1=veuveGanderGagState(22.2,0)
 assert.equal(act1.act,1)
 assert.ok(act1.gy>0.35,'Act 1 twist: Patate hops onto the churn mounting-block')
 assert.ok(act1.wingFlap>0.4,'Act 1 flares wings like a bishop')

 const act2=veuveGanderGagState(31.5,0)
 assert.equal(act2.act,2)
 assert.ok(act2.pailTilt>0.5,'Act 2 tumbles the enamel cream-pail')
 assert.ok(act2.lidHop>0.4,'Act 2 launches lid high during figure-eight sprint')

 const calmHop=veuveGanderGagState(8.2,0).lidHop
 const wildHop=veuveGanderGagState(8.2/(1+3*.52),3).lidHop
 assert.ok(wildHop>calmHop*1.4,'Riling Patate amplifies lid & hat launch')

 const sabs=[1,2,3].map(lv=>veuveGanderSabotage(lv,{hasGanderQuill:false}))
 assert.equal(new Set(sabs.map(s=>s.line)).size,3,'Three escalating Québécois gander reactions')
 assert.equal(sabs[2].rewardKeep,'veuve-gander-quill')
 assert.equal(sabs[2].rewardGoods?.ink,1)
})

test('Warm dry corner ("Le Coin Sec") seats traveller, restores stamina, reacts to weather, and awards boot-stone',()=>{
 const site=siteById.get(VEUVE_CREAMERY_ID)
 const mark=site.marks.find(m=>m.doing?.id==='warm-dry-corner')
 assert.ok(mark&&mark.doing?.do==='sit','warm-dry-corner uses native do:sit so traveller actually sits by the stove')

 const rainRes=veuveDryCornerOutcome(1,{isRain:true,hasHearthStone:false})
 const eveRes=veuveDryCornerOutcome(1,{isEvening:true,hasHearthStone:false})
 const winterRes=veuveDryCornerOutcome(1,{isWinter:true,hasHearthStone:false})
 const dryRes=veuveDryCornerOutcome(2,{hasHearthStone:true})
 assert.equal(rainRes.kind,'rain-shelter')
 assert.equal(eveRes.kind,'evening-glow')
 assert.equal(winterRes.kind,'winter-hearth')
 assert.equal(dryRes.kind,'dry-rest')
 assert.equal(rainRes.rewardKeep,'veuve-hearth-stone')
 assert.equal(rainRes.rewardGoods?.dressing,1)
 assert.equal(dryRes.rewardKeep,null)

 const {world}=makeWorld(site,42000)
 const p=makePlayer(5,'Claire',site,-7.8,-1.9)
 p.stamina=25
 world.active.set(5,p)
 let said=null
 doWonder(world,p,site,mark,{say:o=>{said=o},fail:m=>{throw new Error(m)},tell:()=>{}})
 assert.equal(p.stamina,100,'Sitting in the warm dry corner restores traveller stamina')
 assert.ok(p.keeps.includes('veuve-hearth-stone'),'First sit awards flannel-wrapped warm boot-stone')
 assert.equal(p.goods.dressing,1,'First sit awards dry linen dressing (non-gold/non-food)')
 assert.ok(said&&said.line.length>10)
})

test('Lavigne beehive kiln state breathes smoothly and flares when banked',()=>{
 const calm=lavigneKilnState(10,0)
 const flared=lavigneKilnState(10,1)
 assert.ok(calm.heat>=.5&&calm.heat<=1)
 assert.ok(flared.heat>calm.heat,'banking flare should raise firebox heat')
 assert.ok(flared.smokeRate>calm.smokeRate,'banking flare should raise smoke rate')
})
