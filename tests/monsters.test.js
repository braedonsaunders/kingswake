import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {summon,tickMonsters,monsterShot,monsterAction} from '../server/monsters.js'
import {likely,krakenHealth,toWorld} from '../shared/monsters.js'
import {armPath,headCentre,fray,dragTime} from '../shared/kraken.js'
import {shipLife} from '../shared/shipLife.js'

const world=new World(null,()=>{}),{w}=world,p=world.add('one','Test'),s=p.ship
// One of the real deeps by Iron Island.
const deep={x:2800,z:-1100}
// A trader under way over the deep water, with nobody else about.
function sail(){
 delete w.monster;delete p.monsters;delete p.gifts;delete p.blood;delete s.doom
 w.fleet.enemies.length=0
 Object.assign(s,deep,{active:true,anchor:false,hull:'trader',hp:265,speed:3,yaw:0,heel:0,crew:8,total:1e6,steady:0,brace:0,gripped:0})
 delete s.lost;delete s.wreck;delete s.seized
 p.travel=null
}
function run(seconds,each){
 for(let i=0;i<seconds*10;i++){w.time=Math.round((w.time+.1)*10)/10;each?.();tickMonsters(world)}
}
const fight=()=>{assert.match(summon(world,p,'kraken'),/Kraken/);run(18);assert.equal(w.monster.phase,'fight');return w.monster}
const strike=(x,z,alt)=>monsterShot(world,{...toWorld(s,x,z),alt,kind:'round',dmg:22,id:p.id})

test('a meeting comes by chance over deep water, and not again straight after',t=>{
 sail()
 t.mock.method(Math,'random',()=>0)
 assert.equal(likely(world.atlas,0,s.x,s.z)?.kind,'kraken')
 run(2,()=>{s.z-=.3})
 assert.equal(w.monster?.kind,'kraken')
 assert.equal(w.monster.phase,'signs')
 s.yaw=2.6
 run(4)
 assert.ok(!w.monster,'a hard turn away gets her clear')
 s.yaw=0
 run(3,()=>{s.z-=.3})
 assert.ok(!w.monster,'nothing comes while she is still resting from it')
})

test('arms come aboard, a blade takes one off, and shot at the head finishes it',()=>{
 sail()
 const m=fight()
 assert.equal(m.max,krakenHealth(s))
 assert.equal(m.arms.length,8)
 const arm=m.arms[3]
 arm.hp=1
 const o=armPath(m,s,arm,w.time)[28]
 world.helms.set(p.id,{...world.helms.get(p.id),deck:{ship:s.id,x:o.x,y:o.y-1,z:o.z,yaw:0}})
 p.tool='sword'
 monsterAction(world,p,{op:'cut',yaw:0,tool:'sword'})
 assert.equal(arm.act,'cut')
 const h=headCentre(m,s,w.time),before=m.hp
 assert.ok(strike(h.x,h.z,h.y))
 assert.ok(m.hp<before)
 assert.equal(strike(h.x+40,h.z,h.y),false,'a miss flies on')
 m.hp=1
 strike(h.x,h.z,h.y)
 assert.equal(m.phase,'dying')
 assert.ok(p.gifts.tidegrip)
 assert.ok(p.own?.owned.includes('krakenplate')||s.owned.includes('krakenplate'))
 assert.ok(p.goods.krakenink||s.cargo?.krakenink)
 run(8)
 assert.ok(!w.monster)
})

test('left to itself it takes her strength and dooms a ship with none',()=>{
 sail()
 fight()
 s.hp=30
 run(120,()=>{s.speed=0})
 assert.equal(s.hp,0)
 assert.equal(s.doom.by,'kraken')
})

test('the hands fight the arms, and one taken is saved by cutting or else lost',()=>{
 for(const save of [true,false]){
  sail()
  const m=fight()
  Object.assign(s,{hp:265,crew:8})
  for(let i=0;i<400&&!m.drag;i++)run(.1,()=>{s.hp=265;for(const a of m.arms)if(a.act==='hold')a.hp=a.max})
  assert.ok(m.drag,'an arm with a hold takes somebody')
  const watch=Array.from({length:6},(_,i)=>shipLife(s,w.time,i))
  fray(m,s,w.time,watch)
  assert.equal(watch[m.drag.seat].job,'dragged')
  assert.ok(watch.some(q=>q&&q.job==='hack'),'the rest go for the arms')
  const arm=m.arms[m.drag.arm],crew=s.crew
  if(save)arm.hp=1
  run(dragTime+1,()=>{s.hp=265;if(save&&m.drag){arm.hp=0;arm.act='cut';arm.t0=w.time}})
  assert.ok(!m.drag)
  assert.equal(s.crew,save?crew:crew-1)
  delete w.monster
 }
})
