import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {settleSites} from '../shared/settle/index.js'
import {
 SLIDE_ID,SLIDE_X,SLIDE_Z,wolseleyTimberSlide,wolseleySlideState,
 wolseleyYardGagState,wolseleyTarSabotage,wolseleySluiceOutcome,wolseleyTarOutcome
} from '../shared/settle/wolseleyTimberSlide.js'
import {keeps} from '../shared/keeps.js'
import {cargoNames} from '../shared/goods.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'

test('Wolseley Timber-Slide Landing is ON by default, voiced, dry, emblem-only, and em-dash free',()=>{
 const site=settleSites.find(s=>s.id===SLIDE_ID)
 assert.ok(site,'wolseley-timber-slide should be registered in settleSites by default')
 assert.equal(site.x,SLIDE_X)
 assert.equal(site.z,SLIDE_Z)
 assert.ok(!reserveAt(site.x,site.z),'must stay outside all reserves')
 for(const k of ['wolseley-scaling-stamp','wolseley-caulked-boot','wolseley-tar-ladle']){
  assert.ok(keeps[k],`${k} keep must exist in shared/keeps.js`)
 }

 const atlas=loadAtlas()
 assert.ok(atlas.height(site.x,site.z)>1.5,'site origin should sit on dry granite terrace')
 assert.ok(atlas.height(site.x+32,site.z)>10.0,'upper timber-slide rollway should sit high on the granite bluff')
 assert.ok(atlas.height(site.x-25,site.z+12)<-1.5,'boat wharf head should reach deep navigable water')
 assert.ok(atlas.height(site.x-36,site.z)<-2.5,'floating boom pond should sit in deep navigable West Arm water')

 const place=site.settle
 for(const b of place.buildings){
  assert.ok(atlas.height(site.x+b.x,site.z+b.z)>0.5,`building ${b.id} must stand on dry ground`)
 }
 assert.equal(place.people.length,3)
 for(const p of place.people){
  assert.equal(p.voiceAfter,undefined,`resident ${p.id} must be voiced (no voiceAfter)`)
 }

 for(const f of ['shared/settle/wolseleyTimberSlide.js','src/settle/wolseleyTimberSlideArt.js']){
  const src=fs.readFileSync(f,'utf8')
  assert.ok(!src.includes('\u2014'),`${f} must not contain em dashes`)
 }
 const artSrc=fs.readFileSync('src/settle/wolseleyTimberSlideArt.js','utf8')
 assert.equal(artSrc.includes('fillText('),false,'Wolseley 3D art must use sculptural emblems, zero fillText boards')
 assert.equal(wolseleyTimberSlide.doings.some(d=>d.id==='read-slide-board'),false,'No signboard reading doing')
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

test('Wolseley French people speak short, punchy Québec French with zero history lectures',()=>{
 for(const person of wolseleyTimberSlide.people){
  const allLines=Object.values(person.lines).flat()
  assert.ok(allLines.length>=8)
  for(const ln of allLines){
   assert.ok(ln.length<=130,`${person.id} line too long (${ln.length}): ${ln}`)
  }
  const joined=allLines.join(' ')
  assert.match(joined,/\b(pis|astheure|faque|ou-?pelaye|tabarouette|glissoire|estacade|chaudron|goudron|en titi)\b/i,
   `${person.id} must speak real Québec French`)
 }
})
