import {warningArc} from '../src/navyGuns.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickPatrols} from '../server/patrols.js'
import {huntById,patrolAt} from '../shared/patrols.js'
import {day} from '../shared/traffic.js'
import {defeat} from '../server/navy.js'
import {boardTrial} from './prizeBoard.mjs'
import {trial} from './prizeTrials.mjs'
import {targetOf,prizeShot,rigged,seaPrizes} from '../shared/seaPrizes.js'
import {form,hullPlan} from '../shared/hullDeck.js'
import {lookout} from '../src/shipwright.js'
import {mount} from '../src/prizeRig.js'
import {fightingRail,galleryRise} from '../shared/hullDeck.js'
import {hulls,offset,boardCheck,boardable} from '../shared/navy.js'
import {encounter} from './prizeFixture.mjs'
for(const id of ['night','tongs']){
 test(id+' returns at three quarters strength after three days, with the award still safe',()=>{
  const {s,w,p,e,run,f,act}=encounter(id),r=huntById.get(id),hp=e.hp
  act('pursue');e.ruse.broken=true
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
 test(id+' needs all three signals, two minutes and a working battery',async()=>{
  const seen=new Set()
  const {g,p,e,s,stats}=await trial(id,'solo',0,{observe:({e})=>seen.add(e.ruse.stage)})
  assert.deepEqual([...seen],[0,1,2])
  assert.equal(stats.result,'won')
  assert.ok(stats.seconds>=120&&stats.seconds<=240)
  assert.ok(stats.loss[0]>=35&&stats.loss[0]<=50,JSON.stringify(stats))
  assert.ok(e.dead&&rigged(s,id))
  const reload=new World(JSON.parse(JSON.stringify(g.save())))
  assert.ok(reload.people.one.seaPrizes[id])
  assert.ok(rigged(reload.people.one.ship,id))
  assert.ok(p.seaPrizes[id])
 })
 test(id+' gives a quicker victory to two boats and threatens both',async()=>{
  const {stats}=await trial(id,'pair',0)
  assert.equal(stats.result,'won')
  assert.ok(stats.seconds<120)
  assert.ok(stats.loss.every(n=>n>0&&n<100))
 })
 for(const mode of ['idle','straight'])test(id+' beats the '+mode+' helm and leaves a rematch',async()=>{
  const {stats,g,s,e}=await trial(id,mode,0)
  assert.equal(stats.result,'lost')
  g.tick()
  assert.ok(s.rematch[id]>g.w.time)
  assert.ok(!e.ruse&&!e.dead)
 })
 test(id+' a rower can reach the captain by ducking every volley',async()=>{
  const {g,s,p,e,stats}=await trial(id,'board',0,{boat:'skiff',perfect:true})
  assert.equal(stats.result,'captain')
  assert.ok(stats.seconds>240)
  const foes=g.w.province.enemies.filter(o=>o.deck?.id===p.travel.deck.id)
  const captain=foes.find(o=>o.kind==='captain')
  assert.equal(captain.name,seaPrizes[id].captain)
  assert.equal(captain.people,id==='tongs'?'vesk':'human')
  assert.equal(captain.as,id==='night'?'captain':'lord')
  assert.equal(captain.danger,'blade')
  assert.ok(!p.seaPrizes)
  // Isolate the victory trigger. The timed trial ends at the rail.
  for(const o of foes)if(o!==captain)o.hp=0
  g.tick();assert.ok(!s.board.clear)
  captain.hp=0;g.tick();g.tick()
  assert.ok(s.board.clear)
  Object.assign(p.travel.deck,hullPlan(e.hull).colours)
  g.action(p,{type:'boarders',op:'colours'})
  assert.ok(e.dead&&rigged(s,id)&&p.seaPrizes[id])
 })
 test(id+' can be taken by boarding, fighting with the sword and walking to her colours',async()=>{
  const stats=await boardTrial(id)
  assert.equal(stats.captain,seaPrizes[id].captain)
  assert.equal(stats.result,'won')
  assert.equal(stats.prisoner,stats.captain)
  assert.ok(stats.low>0&&stats.low<100)
 })
 test(id+' a regular prize does not give the legendary part',()=>{
  const {w,e,s,p}=encounter(id)
  defeat(w,e,s);assert.ok(!p.seaPrizes)
 })
}
test('A shuttered lantern gives no target. Only the participating helm can shoot the float or board.',()=>{
 const {s,w,e,f,act,run}=encounter('night',{hull:'swift'})
 act('pursue')
 const other={...s,id:234}
 assert.ok(!prizeShot(f,s,w.w.time))
 e.ruse.stage=1
 run(51)
 assert.ok(e.ruse.float)
 assert.equal(prizeShot(f,s,w.w.time),e.ruse.float)
 assert.ok(!prizeShot(f,other,w.w.time))
 e.ruse.broken=true
 Object.assign(s,offset(e,20,0));Object.assign(other,offset(e,30,0))
 assert.ok(boardCheck(s,e).ok)
 assert.ok(!boardCheck(other,e).ok)
 Object.assign(s,offset(e,800,0));run(2)
 assert.ok(!e.ruse&&!e.dead)
})
test('The captain cannot call a warship or a warrant crew away from its duty',()=>{
 const {e,w,offer,act}=encounter('tongs')
 for(const status of ['battle','warrant','retreat']){
  e[status]=w.w.time+60
  assert.equal(offer(),undefined)
  act('pursue')
  assert.ok(!e.ruse)
  delete e[status]
 }
 assert.equal(offer()?.op,'pursue')
})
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
 act('pursue')
 e.ruse.broken=true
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
test('The key opens the second phase and a friend can open the prison. Neither defeats Bell.',()=>{
 const {s,p,w,e,f,act,run}=encounter('tongs'),q=w.add('two','Hannah')
 Object.assign(q,{travel:null,atYard:false,shipless:false})
 Object.assign(q.ship,offset(s,60,0),{active:true,anchor:true,grace:1e9,ambush:1e9})
 act('pursue')
 const join=op=>w.action(q,{type:'navy',op,id:e.id})
 join('pursue');run(60)
 const {at,open}=targetOf(f,e,w.w.time)
 assert.ok(open&&at.post===1)
 Object.assign(s,offset(at,27,0))
 act('snatch');act('snatch')
 assert.equal(e.ruse.left,7)
 e.ruse.left=0;act('snatch')
 assert.equal(e.ruse.stage,1)
 Object.assign(q.ship,offset(e,24,0));join('unlock')
 assert.equal(e.ruse.stage,1)
 run(55);e.ruse.left=0;Object.assign(q.ship,offset(e,24,0));join('unlock')
 assert.equal(e.ruse.stage,2)
 assert.ok(!boardable(e)&&!e.dead&&!p.seaPrizes&&!q.seaPrizes)
 e.ruse.broken=true
 defeat(w,e,s)
 assert.ok(!f.enemies.some(o=>o.ruse))
 const wings=f.enemies.filter(o=>o.post&&o.hunt==='tongs')
 assert.equal(wings.length,2)
 assert.ok(wings.every(o=>o.run&&o.retreat>w.w.time&&!o.hookAt&&!o.aimAt))
 for(const ship of [s,q.ship])assert.ok(rigged(ship,'tongs'))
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
test('A missed crossing snares only the quarry and tears the rig.',()=>{
 const {s,w,f,run,act}=encounter('tongs')
 act('pursue');run(49)
 const [a,b]=f.enemies.filter(o=>o.hunt==='tongs'&&o.post)
 Object.assign(s,{x:(a.x+b.x)/2,z:(a.z+b.z)/2,speed:0,sail:0,anchor:true})
 run(2)
 assert.ok(s.snaredUntil>w.w.time)
 assert.ok(s.rig<=86)
})

test('The brig’s aft shield boards leave the horizon visible from the wheel',()=>{
 const hull='brig',k={...hulls[hull],...form(hull)}
 const [,eye]=lookout(k,hull)
 for(let i=0;i<=6;i++){
  const t=.683+(.985-.683)*i/6
  const cap=k.sheer(t)+k.wall(t)+fightingRail({hull},k,1)+.35
  assert.ok(eye-cap>.3)
 }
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

test('Wick gives one bell and no bearing for the whole warning, then shows her rake',()=>{
 const {w,act,e,run}=encounter('night'),bells=[]
 w.msg=(text,sound)=>{if(text.includes('shutters.')&&sound==='bell')bells.push(w.w.time)}
 act('pursue')
 for(let i=0;i<2;i++){
  while(!e.aimAt&&w.w.time<1530)run(1)
  assert.equal(bells.length,i+1)
  assert.ok(Math.abs(e.aimAt-bells[i]-3.5)<.101)
  while(e.aimAt){assert.ok(warningArc(e,w.w.time)<-.05);run(1)}
  assert.equal(warningArc(e,w.w.time),0)
  run(10);assert.ok(warningArc(e,w.w.time)<-.05)
 }
})

test('an escort takes ordinary damage during a challenge and the lead takes over a lost station',()=>{
 for(const id of ['warden','assize','tongs']){
  const {w,s,f,e,act,run}=encounter(id,{hull:'frigate',time:id==='warden'?720:id==='assize'?1790:86})
  act('pursue')
  const guard=f.enemies.find(o=>o.hunt===id&&o.post===1)
  const shot=(o,dmg)=>{
   f.shots.push({id:s.id,n:++f.seq,bank:'deck',kind:'round',i:0,x:o.x,z:o.z,y:1,yaw:o.yaw,age:0,v:60,life:.3,arc:0,dmg})
   run(1)
  }
  const hp=guard.hp
  shot(guard,18)
  assert.ok(guard.hp<hp,id)
  assert.equal(e.ruse.left,8)
  run(52)
  const {at,open}=targetOf(f,e,w.w.time)
  assert.ok(open&&at.post,id)
  shot(at,5000)
  assert.ok(at.dead,id)
  assert.equal(e.ruse.left,6)
  assert.equal(targetOf(f,e,w.w.time).at,e)
  assert.ok(!e.dead&&!e.ruse.broken)
 }
})
