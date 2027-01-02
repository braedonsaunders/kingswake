import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {fitLegends,legendSlots,legendary} from '../shared/legendParts.js'
import {seaPrizes} from '../shared/seaPrizes.js'
import {earnFitting} from '../server/seaPrizes.js'
import {buildStart,starts} from '../server/starts.js'
import {lanternLit} from '../shared/legendParts.js'
import {offset,specs,vessel,drive} from '../shared/navy.js'
import {hasPrint} from '../shared/slipPatterns.js'
import {courseOf,huntById} from '../shared/patrols.js'
import {tickBlood} from '../server/greatBeasts.js'
import {patrolTip} from '../server/patrols.js'

test('a broken flagship shares its part with the hands on board, once per owner',()=>{
 const world=new World(),a=world.add('a','Kit'),b=world.add('b','Bell')
 Object.assign(b,{own:b.ship,ship:a.ship,mate:a.id})
 const e={hunt:'raid',ruse:{broken:true}}
 earnFitting(world,e,[a,b])
 for(const s of [a.ship,b.own]){
  assert.ok(legendary(s,'weapons'))
  assert.equal(s.relics.stern,'raid')
  assert.ok(!legendary(s,'armour'))
 }
 const stored=b.own
 b.own={relics:{bow:'toll'}}
 fitLegends(b,stored)
 assert.ok(legendary(b.own,'weapons')&&!legendary(stored,'weapons'))
 assert.equal(stored.relics.stern,'raid')
 assert.equal(b.own.relics.bow,'toll')
 assert.ok(legendary(a.ship,'weapons'))
})

test('ten equipped parts survive a restart without replacing either working trophy',()=>{
 assert.deepEqual(Object.values(legendSlots).sort(),Object.keys(seaPrizes).sort())
 const world=new World(),a=world.add('a','Kit'),b=world.add('b','Bell')
 a.seaPrizes=Object.fromEntries(Object.keys(seaPrizes).map(k=>[k,true]))
 a.ship.relics={bow:'ox',stern:'gold'}
 fitLegends(a)
 b.seaFlags={assize:23}
 b.jobs.orders={wakewrights:{prints:{night:true}}}
 const restored=new World(JSON.parse(JSON.stringify(world.save())))
 const {a:owner,b:copy}=restored.people
 for(const slot of Object.keys(legendSlots)){
  assert.ok(legendary(owner.ship,slot),slot)
  assert.ok(!legendary(copy.ship,slot))
 }
 assert.equal(owner.ship.relics.bow,'ox')
 assert.equal(owner.ship.relics.stern,'gold')
})

const pair=id=>buildStart(starts.get('ship-'+id),[{key:'a',name:'Elm'},{key:'b',name:'Oak'}])
test('the Black Wake comes to West Bay and both winners can load fast swivels with real grape',()=>{
 const world=pair('queen'),a=world.people.a,s=a.ship,f=world.w.fleet
 const e=f.enemies.find(o=>o.hunt==='queen')
 assert.equal(e.name,'The Black Wake')
 assert.ok(e.x< -19000)
 e.ruse={broken:true}
 earnFitting(world,e,[a,world.people.b])
 for(const p of [a,world.people.b])assert.ok(legendary(p.ship,'swivel'))
 const gun=specs(s).gun
 s.ammo='grape';s.mag.grape=1
 assert.ok(specs(s).gun.load<gun.load)
 world.action(a,{type:'navy',op:'fire',bank:'deck',target:offset(s,0,-110),rev:s.rev})
 assert.equal(f.shots.at(-1)?.kind,'grape')
 assert.equal(s.mag.grape,0)
 assert.equal(specs(s).gun,gun)
})
test('Wick keeps her summer drawing and both sailors can upgrade on the ice without losing a fitted bow',()=>{
 const world=pair('night'),crew=[world.people.a,world.people.b],f=world.w.fleet
 const e=courseOf(f,huntById.get('night'),world.w.time)
 assert.equal(e.name,'The Pale Lantern')
 assert.ok(e.pale&&e.x>29000)
 earnFitting(world,{hunt:'night',ruse:{broken:true}},crew)
 for(const p of crew){
  assert.ok(hasPrint(p,'night'))
  assert.equal(p.ship.relics.bow,'night')
  assert.ok(!lanternLit(p))
  p.ship.relics.bow='match'
 }
 e.ruse={broken:true}
 earnFitting(world,e,crew)
 for(const p of crew){
  assert.ok(lanternLit(p))
  assert.equal(p.ship.relics.bow,'match')
  p.awakened=true;p.will=0
 }
 const a=crew[0]
 tickBlood(world)
 assert.ok(a.will>=.17-1e-6)
 a.travel={x:0,z:0}
 assert.ok(!lanternLit(a))
})

test('a sailor marks a fresh local course once a day and knows the winter name',()=>{
 const world=pair('night'),p=world.people.a
 p.hunts={}
 patrolTip(world,p,'Hand')
 assert.deepEqual(p.hunts,{night:true})
 patrolTip(world,p,'Docker')
 assert.deepEqual(p.hunts,{night:true})
})

test('Urvek’s wheel answers faster by hand and limits leeway in a gale',()=>{
 const steer=(wheel,helm,wind=20)=>{
  const s=vessel(1,{id:1,x:0,z:0},'brig')
  Object.assign(s,{speed:5,sail:3,canvas:1,anchor:false,relics:wheel?{wheel:'warden'}:{}})
  const h=specs(s)
  for(let i=0;i<10;i++)drive(s,h,{rel:Math.PI/2,top:5,crew:1,wind:{speed:wind}},helm,.05)
  return s
 }
 assert.ok(steer(true,1).turn>1.15*steer(false,1).turn)
 assert.ok(steer(true,0).sway<.4*steer(false,0).sway)
 assert.ok(steer(true,0).sway<steer(true,0,5).sway)
})

test('only the host starts wanted at six stars, with a clear invitation window at High-Anchor',()=>{
 const w=pair('assize'),a=w.people.a,b=w.people.b
 assert.equal(a.justice.level,6)
 assert.ok(!b.justice?.level)
 assert.ok(a.justice.grace>=w.w.time+179)
 const debt=w.w.fleet.enemies.find(e=>!e.post&&e.hunt==='assize')
 assert.equal(debt.name,'The Sovereign’s Debt')
 assert.ok(debt.x>31000&&debt.z< -7000)
 const s=a.ship
 s.powder=true
 const standard=specs(s).shot
 s.relics={cannons:'assize'}
 const gun=specs(s).shot
 assert.ok(gun.piercing&&gun.reach>1.25*standard.reach)
 assert.equal(gun.load,standard.load)
 assert.ok(!standard.piercing)
 s.powder=false
 assert.ok(specs(s).shot.bow&&!specs(s).shot.piercing)
})
test('the Sedge-Barge’s resin takes one hit in five from a keel strike',async()=>{
 const {keelHit}=await import('../server/navy.js')
 const w=pair('tongs'),s=w.people.a.ship
 const e=w.w.fleet.enemies.find(e=>!e.post&&e.hunt==='tongs')
 assert.equal(e.name,'The Sedge-Barge')
 assert.ok(e.x< -23000)
 const before=s.hp
 keelHit(w,s,e,25)
 assert.equal(s.hp,before-25)
 s.relics={hull:'tongs'}
 keelHit(w,s,e,25)
 assert.equal(s.hp,before-45)
})

test('the ram equips both crews for sound ice and silk beats ordinary canvas outside a race',async()=>{
 const {freezeIn}=await import('../server/ice.js')
 const {yearStartFor}=await import('../shared/season.js')
 const {checkIce}=await import('../server/ice.js')
 const {beset}=await import('../shared/iceHull.js')
 const w=pair('match'),crew=[w.people.a,w.people.b]
 const e=w.w.fleet.enemies.find(o=>o.hunt==='match'&&!o.post)
 assert.equal(e.name,'The Red Tusk')
 w.w.yearStart=yearStartFor(w.w.time,1,9)
 checkIce(w)
 for(const {ship:s} of crew){
  s.fit.cloth='silk'
  assert.ok(beset(w.atlas,specs(s),s).fast>0)
 }
 const speed=specs(crew[0].ship).speed
 earnFitting(w,{...e,ruse:{broken:true}},crew)
 earnFitting(w,{hunt:'needle',ruse:{broken:true}},crew)
 for(const {ship:s} of crew){
  const h=specs(s)
  assert.ok(h.tusk&&h.speed>speed)
  assert.equal(beset(w.atlas,h,s).fast,0)
  assert.equal(freezeIn(w,s,crew),false)
  s.racing=true
  assert.equal(specs(s).speed,speed)
 }
})

test('Pike’s arms, Ashwing’s mail and the Forge-Breaker’s pitch reach both crews',async()=>{
 const {loseHands,strikingPower}=await import('../server/shipHands.js')
 const {prizePeople,prizeMate}=await import('../shared/seaPrizes.js')
 const {fitKey}=await import('../shared/navy.js')
 const w=pair('ox'),crew=[w.people.a,w.people.b],s=crew[0].ship
 assert.equal(prizePeople({hunt:'raid'},2),'human')
 assert.equal(prizePeople({hunt:'bellows'},1),'krell')
 assert.equal(prizeMate({hunt:'bellows'},0),'Reed')
 assert.equal(prizePeople({hunt:'bellows'},0),'vesk')
 const before=fitKey(s)
 for(const id of ['ox','raid','bellows'])earnFitting(w,{hunt:id,ruse:{broken:true}},crew)
 assert.notEqual(fitKey(s),before)
 for(const {ship} of crew){
  assert.equal(strikingPower(ship),1.2)
  assert.equal(loseHands(w,ship,5,true),4)
  const h=specs(ship)
  assert.equal(h.deck,'pot')
  assert.ok(h.gun.reach>220)
 }
 w.action(crew[0],{type:'navy',op:'fire',bank:'deck',target:offset(s,0,-230),rev:s.rev})
 assert.equal(w.w.fleet.shots.at(-1)?.kind,'pot')
})
