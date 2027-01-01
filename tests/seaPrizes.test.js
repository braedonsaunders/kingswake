import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickPatrols} from '../server/patrols.js'
import {huntById,patrolAt} from '../shared/patrols.js'
import {day} from '../shared/traffic.js'
import {defeat} from '../server/navy.js'
import {targetOf,rigged} from '../shared/seaPrizes.js'
import {form} from '../shared/hullDeck.js'
import {mount} from '../src/prizeRig.js'
import {fightingRail,galleryRise} from '../src/shipCarving.js'
import {hulls,offset,range,bearing,wrap} from '../shared/navy.js'
import {encounter} from './prizeFixture.mjs'
for(const id of ['night','tongs']){
 test(id+' returns at three quarters strength after three days, with the award still safe',()=>{
  const {s,w,p,e,run,f,act}=encounter(id),r=huntById.get(id),hp=e.hp
  defeat(w,e,s)
  assert.equal(f.hunts[id].due,w.w.time+3*day)
  run(2)
  Object.assign(s,{x:-4500,z:500})
  for(const d of [3,3*day]){
   w.w.time+=d
   tickPatrols(w,[s])
   assert.ok(!f.enemies.some(o=>o.hunt===id))
  }
  w.w.time+=2
  Object.assign(s,offset(r.stops?f.hunts[id].course:patrolAt(r,w.w.time),0,1900))
  tickPatrols(w,[s])
  const back=f.enemies.find(o=>o.hunt===id&&!o.post)
  assert.equal(back?.hp,Math.round(hp*.75))
  delete s.relics
  assert.ok(p.seaPrizes[id])
  act('fitting',{key:id})
  assert.ok(rigged(s,id))
 })
 test(id+' can be won by a lone skiff under oars with no weapons',()=>{
  const {s,w,p,e,run,act,offer,f}=encounter(id)
  assert.equal(offer()?.op,'pursue')
  act('pursue');assert.ok(e.ruse)
  act('snatch');assert.ok(!e.dead)
  for(let i=0;i<1000&&!e.dead;i++){
   const {at}=targetOf(f,e,w.w.time)
   const op=offer()?.op
   if(op==='snatch'||op==='unlock'){
    run(1)
    act(op)
    continue
   }
   const angle=wrap(bearing(s,at)-s.yaw)
   act('helm',{helm:Math.min(1,Math.max(-1,angle*3)),oars:1})
   run(1)
  }
  assert.ok(e.dead,JSON.stringify([range(s,e),s.hp,s.speed,s.sail,s.x,s.z,e.x,e.z,e.ruse]))
  assert.ok(s.hp>0&&rigged(s,id))
  assert.equal(p.seaPrizes[id],true)
  assert.ok(!p.ships.length)
  const gold=p.gold
  act('snatch');assert.equal(p.gold,gold)
  assert.ok(f.events.some(o=>o.line==='beaten'))
  const reload=new World(JSON.parse(JSON.stringify(w.save())))
  assert.ok(reload.people.one.seaPrizes[id])
  assert.ok(rigged(reload.people.one.ship,id))
 })
}
test('No raid in a refuge, no challenge at noon, no borrowed or forged fitting',()=>{
 const {s,w,p,e,act,offer}=encounter('night')
 w.w.time=650;assert.equal(offer(),undefined)
 w.w.time=1497;(w.w.province.holds??=[]).push({x:s.x,z:s.z})
 act('pursue');assert.ok(!e.ruse)
 for(const key of ['night','constructor','tongs'])act('fitting',{key})
 assert.ok(!p.seaPrizes&&!s.wakesUntil&&!s.relics)
})
test('A fleet victory credits those aboard. The cage shares sight with a nearby friend.',()=>{
 const {w,s,p,e,act}=encounter('night'),q=w.add('two','Hannah')
 Object.assign(q,{ship:s,own:q.ship,mate:p.id,travel:null,atYard:false})
 defeat(w,e,{escort:p.id})
 assert.equal(w.w.fleet.events.filter(e=>e.line==='beaten').length,1)
 assert.ok(p.seaPrizes.night&&q.seaPrizes.night)
 assert.ok(rigged(q.own,'night'))
 q.ship=q.own;delete q.own;delete q.mate
 Object.assign(q.ship,offset(s,0,100),{active:true})
 act('fitting',{key:'night'})
 assert.equal(q.ship.wakesUntil,w.w.time+22)
 const end=s.wakesUntil;w.w.time++
 act('fitting',{key:'night'});assert.equal(s.wakesUntil,end)
})
test('The key is shared. A second ship opens the prison and both crews earn the shears.',()=>{
 const {s,p,w,e,f,act,run}=encounter('tongs'),q=w.add('two','Hannah')
 Object.assign(q,{travel:null,atYard:false,shipless:false})
 Object.assign(q.ship,offset(s,90,0),{active:true,anchor:true,grace:1e9,ambush:1e9})
 act('pursue');run(75)
 const {at,open}=targetOf(f,e,w.w.time)
 assert.ok(open&&at.post===1)
 Object.assign(s,offset(at,27,0))
 act('snatch')
 assert.ok(!e.dead&&e.ruse.keyUntil>w.w.time)
 act('snatch');assert.ok(!e.dead)
 Object.assign(q.ship,offset(e,24,0))
 w.action(q,{type:'navy',op:'unlock',id:e.id})
 assert.ok(e.dead&&p.seaPrizes.tongs&&q.seaPrizes.tongs)
 for(const ship of [s,q.ship])assert.ok(rigged(ship,'tongs'))
 assert.ok(!f.enemies.some(o=>o.ruse))
 q.ship.snaredUntil=w.w.time+3
 Object.assign(q.ship,offset(s,125,0));act('fitting',{key:'tongs'})
 assert.ok(q.ship.snaredUntil)
 s.hawser='prize'
 Object.assign(q.ship,offset(s,75,0));act('fitting',{key:'tongs'})
 assert.ok(!q.ship.snaredUntil)
 assert.equal(s.hawser,'prize')
 w.w.time+=41;act('fitting',{key:'tongs'})
 assert.ok(!s.hawser)
})
test('A missed crossing snares the quarry alone. A missed key expires.',()=>{
 const {s,e,w,f,run,act}=encounter('tongs')
 act('pursue');run(119)
 const [a,b]=f.enemies.filter(o=>o.hunt==='tongs'&&o.post)
 Object.assign(s,{x:(a.x+b.x)/2,z:(a.z+b.z)/2,speed:0,sail:0,anchor:true})
 run(2)
 assert.ok(s.snaredUntil>w.w.time)
 run(112)
 const key=targetOf(f,e,w.w.time).at
 Object.assign(s,offset(key,30,0));act('snatch')
 assert.ok(e.ruse.keyUntil)
 run(325);assert.ok(!e.ruse?.keyUntil)
 Object.assign(s,offset(e,24,0));act('unlock')
 assert.ok(!e.dead)
})

test('Both prize mounts clear the gunwale and fighting castles on every hull',()=>{
 for(const [hull,h] of Object.entries(hulls)){
  const s={hull},k={...h,...form(hull)}
  for(const sign of [-1,1]){
   const {x,y,z,q}=mount(s,k,sign),t=sign*.87
   assert.ok(sign*x-.29*q>k.width(t),hull)
   assert.ok(y-.30*q>=k.sheer(t)+k.wall(t)+fightingRail(s,k,sign),hull)
   if(sign>0)for(const edge of [-.52,.52]){
    const u=(z+edge*q)/k.half
    const rail=Math.max(fightingRail(s,k,sign)+(fightingRail(s,k,sign)?.35:.08),galleryRise(hull,u)-.19)
    assert.ok(y+.12*q>k.sheer(u)+k.wall(u)+rail,hull+' handle '+edge)
   }
   assert.ok(z*sign>0&&Math.abs(z)<k.half,hull)
  }
 }
})
