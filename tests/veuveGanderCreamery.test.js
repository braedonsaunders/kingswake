import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {siteById} from '../shared/sites.js'
import {keeps} from '../shared/keeps.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'
import {churnPos,churnRiderLocal} from '../shared/pair.js'
import {pairAction,churnInput,leavePair,tickPair} from '../server/pair.js'
import {doWonder} from '../server/wonders.js'
import {
 VEUVE_CREAMERY_ID,veuveGanderCreamery,
 veuveGanderGagState,veuveGanderSabotage,
 veuveChurnOutcome,veuveDryCornerOutcome
} from '../shared/settle/veuveGanderCreamery.js'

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

test('Veuve Pedal-Churn Creamery is ON by default, dry on Highway 64, outside reserves, and em-dash/fillText free',()=>{
 const site=siteById.get(VEUVE_CREAMERY_ID)
 assert.ok(site,'veuve-gander-creamery must be registered in siteById (ON by default)')
 assert.equal(site.x,-16242)
 assert.equal(site.z,-15025)
 assert.equal(site.settle.people.length,3,'3 voiced residents (Noëlla, Aldéric, Côme)')
 assert.equal(Boolean(reserveAt(site.x,site.z)),false,'Must stay clear of real communities in shared/reserves.js')
 for(const k of ['veuve-butter-stamp','veuve-gander-paddle','veuve-gander-quill','veuve-hearth-stone']){
  assert.ok(keeps[k],`keepsake ${k} must exist in shared/keeps.js`)
  assert.equal(keeps[k].text.includes('\u2014'),false,`No em dash in keepsake ${k}`)
 }
 const hCenter=loadAtlas().height(site.x,site.z)
 assert.ok(hCenter>10,`Veuve Pedal-Churn Creamery must sit dry above lake level (got ${hCenter})`)

 for(const path of [
  'shared/settle/veuveGanderCreamery.js',
  'src/settle/veuveGanderCreameryArt.js'
 ]){
  const txt=readFileSync(path,'utf8')
  assert.equal(txt.includes('\u2014'),false,`No em dash allowed in ${path}`)
 }
 const artTxt=readFileSync('src/settle/veuveGanderCreameryArt.js','utf8')
 assert.equal(artTxt.includes('fillText('),false,'Must use sculptural emblems, zero fillText cream boards')
 assert.equal(/\b(?:throng\s*\.\s*add|makePerson)\s*\(/.test(artTxt),false,'Must never add/move people itself')
})

test('Tandem pedal butter-churn is a real server-authoritative two-player shared doing with solo fallback',()=>{
 const site=siteById.get(VEUVE_CREAMERY_ID)
 const mark=site.marks.find(m=>m.doing?.id==='pedal-butter-churn')
 assert.ok(mark&&mark.doing?.pair?.kind==='churn','pedal-butter-churn mark must configure pair kind churn')

 // 1. Two nearby players pair up cleanly without a clan
 const {world,msgs}=makeWorld(site,42000)
 const p1=makePlayer(1,'Benoît',site,1.2,-1.6)
 const p2=makePlayer(2,'Solange',site,2.4,-1.8)
 world.active.set(1,p1);world.active.set(2,p2)
 const told=[]
 const tell=(w,p)=>told.push(p.id)
 const fail=m=>{throw new Error('Unexpected fail: '+m)}

 // First player offers; waits because second player is nearby
 assert.equal(pairAction(world,p1,site,mark,{fail,tell}),true)
 assert.ok(p1.pair&&p1.pair.m==='do.pedal-butter-churn','Host holds a short waiting offer when another player is nearby')

 // Second player joins -> BOTH enter doing.k === 'churn' on opposite saddles!
 assert.equal(pairAction(world,p2,site,mark,{fail,tell}),true)
 assert.equal(p1.doing?.k,'churn')
 assert.equal(p2.doing?.k,'churn')
 assert.equal(p1.doing.track.role,0)
 assert.equal(p2.doing.track.role,1)
 assert.equal(p1.doing.track.pair,2)
 assert.equal(p2.doing.track.pair,1)

 // Alternating strokes build sync, spin crank/drum/flywheel, and finish the batch together!
 for(let step=0;step<14&&(p1.doing||p2.doing);step++){
  world.w.time+=0.45
  churnInput(world,step%2===0?p1:p2,tell)
 }
 assert.equal(p1.doing,undefined,'Both players leave churn cleanly on batch finish')
 assert.equal(p2.doing,undefined)
 assert.ok(p1.keeps.includes('veuve-butter-stamp'),'Paired win awards Aldéric maple-leaf butter stamp to host')
 assert.ok(p2.keeps.includes('veuve-butter-stamp'),'Paired win awards Aldéric maple-leaf butter stamp to guest')
 assert.equal(p1.goods.cloth,1,'Paired win awards waxed dairy cloth (non-gold, non-food)')
 assert.equal(p2.goods.cloth,1)
 assert.equal(p1.gold,0,'No gold reward')

 // 2. Mid-churn step-off frees BOTH players on the exact same tick
 world.w.time+=12
 tickPair(world,tell)
 assert.equal(pairAction(world,p1,site,mark,{fail,tell}),true)
 assert.equal(pairAction(world,p2,site,mark,{fail,tell}),true)
 assert.equal(p1.doing?.k,'churn')
 assert.equal(p2.doing?.k,'churn')
 leavePair(world,p1,'step')
 assert.equal(p1.doing,undefined)
 assert.equal(p2.doing,undefined,'Partner freed on same tick when host steps off')

 // 3. Solo player pairs cleanly with Aldéric Beauchamp who counter-pedals automatically!
 const solo=makeWorld(site,43000)
 const pSolo=makePlayer(9,'Marcel',site,1.2,-1.6)
 solo.world.active.set(9,pSolo)
 assert.equal(pairAction(solo.world,pSolo,site,mark,{fail,tell}),true)
 assert.equal(pSolo.doing?.k,'churn')
 assert.equal(pSolo.doing.track.solo,'alderic')
 const beforeProg=solo.world.w.province.sites.state[VEUVE_CREAMERY_ID+'.churn'].prog
 solo.world.w.time+=0.5
 churnInput(solo.world,pSolo,tell)
 const midProg=solo.world.w.province.sites.state[VEUVE_CREAMERY_ID+'.churn'].prog
 assert.ok(midProg>beforeProg,'Solo player pedal advances progress')
 solo.world.w.time+=0.55
 tickPair(solo.world,tell)
 const afterAlderic=solo.world.w.province.sites.state[VEUVE_CREAMERY_ID+'.churn'].prog
 assert.ok(afterAlderic>midProg,'Aldéric counter-pedals automatically in solo mode')

 // Shared churnPos & churnRiderLocal seat role 0 and role 1 opposite each other
 const st=solo.world.w.province.sites.state[VEUVE_CREAMERY_ID+'.churn']
 const r0=churnRiderLocal(st,solo.world.w.time,0)
 const r1=churnRiderLocal(st,solo.world.w.time,1)
 assert.ok(r0.x<r1.x,'Role 0 sits west of barrel, Role 1 east')
 assert.ok(churnPos(st,solo.world.w.time).drum>0,'Drum angle advances smoothly')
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

test('All Veuve Creamery finds, jobs, and Québec-French voices avoid gold/food rewards and history lectures',()=>{
 for(const f of veuveGanderCreamery.finds){
  assert.equal(f.give.gold,undefined,`Find ${f.id} must not award gold`)
  for(const k of Object.keys(f.give)){
   assert.equal(FOOD_KEYS.has(k),false,`Find ${f.id} must not award food (${k})`)
  }
 }
 for(const j of veuveGanderCreamery.jobs){
  assert.equal(j.reward.gold,undefined,`Job ${j.id} must not award gold`)
  for(const k of Object.keys(j.reward)){
   assert.equal(FOOD_KEYS.has(k),false,`Job ${j.id} must not award food (${k})`)
  }
 }
 for(const person of veuveGanderCreamery.people){
  const all=[...(person.lines.hello||[]),...(person.lines.again||[]),...(person.lines.about||[])]
  for(const line of all){
   assert.ok(line.length<=160,`Spoken line too long (${line.length}): ${line}`)
   assert.equal(/18[0-9]{2}|19[0-9]{2}|since the|chartered|founded in/i.test(line),false,`No history lectures: ${line}`)
  }
 }
})
