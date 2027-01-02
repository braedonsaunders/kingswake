import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {summon,tickMonsters,monsterShot,monsterAction} from '../server/monsters.js'
import {likely,krakenHealth,toWorld} from '../shared/monsters.js'
import {armPath,headCentre} from '../shared/kraken.js'
import {places} from '../shared/gazetteer.js'
import {shores} from '../shared/harbors.js'

const world=new World(null,()=>{}),{w}=world,p=world.add('one','Test'),s=p.ship
const iron=places.find(q=>q.name==='Iron Island'),deep=(()=>{
 for(let k=.5;k<1;k+=.01){
  const x=shores.elm.x+(iron.x-shores.elm.x)*k,z=shores.elm.z+(iron.z-shores.elm.z)*k
  if(likely(world.atlas,0,x,z)&&world.atlas.height(x,z)<-14)return {x,z}
 }
})()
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
 run(2)
 assert.equal(w.monster?.kind,'kraken')
 assert.equal(w.monster.phase,'signs')
 s.yaw=2.6
 run(4)
 assert.ok(!w.monster,'a hard turn away gets her clear')
 s.yaw=0
 run(3)
 assert.ok(!w.monster,'nothing comes while she is still resting from it')
})

test('arms come aboard, a blade takes one off, and shot at the head finishes it',()=>{
 sail()
 const m=fight()
 assert.equal(m.max,krakenHealth(s))
 assert.equal(m.arms.length,8)
 const arm=m.arms[3]
 arm.hp=1
 const o=armPath(m,s,arm,w.time)[14]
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
