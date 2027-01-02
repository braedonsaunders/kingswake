import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {magicAction,launchSpell,spellHit,tickMagic} from '../server/magic.js'
import {castBlock,casting} from '../shared/spells.js'
import {setRank,choose,maxStamina} from '../shared/growth.js'
import {byRoad} from '../shared/marches.js'

function lesson(){
 const world=new World(),game=world.marches,p=world.add('a','A'),friend=world.add('b','B')
 const camp=byRoad.get('road-ash'),x=camp.x+9,z=camp.z+9
 for(const o of [p,friend]){
  o.travel={x,z:z-(o===p?0:2),y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  o.awakened=true;o.spell='mend';o.focus='hand'
 }
 world.tick()
 const s={dodgeReady:99999}
 game.combat.stances.set(p.id,s)
 const enemy=(i=0)=>({id:900+i,x:x+i,z:z-2,y:p.travel.y,wild:true,hp:90,kind:'bandit'})
 const e=enemy(),other=enemy(1)
 // Keep a fixed victim between casts. Use the same impact and arc selection
 // as a flying spell. Damage itself is covered by the combat trials.
 game.hit=(target,from,n)=>{target.hp-=n}
 const hit=(key,target=e,targets=[])=>{
  const pos={x,y:e.y+1,z},at={...pos,z:z-2}
  const spell=launchSpell(game,p.travel,key,pos,{x:0,y:0,z:-20},.1,18)
  spellHit(game,game.combat.shots.pop(),at,target,targets)
  return spell
 }
 const cast=()=>{
  magicAction(world,p,{})
  assert.ok(p.cast)
  world.w.time=p.cast.release
  tickMagic(world)
  world.w.time+=1
 }
 return {world,p,s,e,friend,other,hit,cast}
}

test('a wall, a friend, a corpse and an unwounded patient give no practice',()=>{
 const {p,hit,e,cast}=lesson()
 hit('bolt',null)
 for(const patch of [{friend:true},{tame:true},{roadParty:true},{hp:0}])hit('bolt',{...e,...patch})
 cast()
 assert.equal(p.growth.xp.restoration,undefined)
 assert.equal(p.growth.xp.combatMagic,undefined)
 hit('bolt')
 assert.ok(p.growth.xp.combatMagic>0)
})
test('a blow before release gives no practice',()=>{
 const {p,world}=lesson()
 magicAction(world,p,{})
 assert.ok(p.cast)
 p.hp-=10;tickMagic(world)
 assert.ok(!p.cast&&!p.growth.xp.restoration)
})
test('a staff can be guarded at the fourth lesson, with force separate from destructive spells',()=>{
 const {p}=lesson()
 p.guard=true;p.focus='staff';p.gear.staff=1
 const raw=key=>casting(p,key).force,fire=raw('fire'),mend=raw('mend')
 setRank(p,'restoration',44)
 assert.match(castBlock(p,0),/shield/)
 setRank(p,'restoration',45)
 assert.ok(!castBlock(p,0))
 assert.equal(raw('fire'),fire);assert.ok(raw('mend')>mend)
 setRank(p,'combatMagic',100)
 assert.ok(raw('fire')>fire)
})
for(const quick of [false,true])test('two players · Mend with '+(quick?'first aid and ward':'clean blood and echo'),()=>{
 const {p,friend:o,cast}=lesson()
 setRank(p,'restoration',100)
 assert.ok(choose(p,quick?'mendQuick':'mendClean'))
 assert.ok(choose(p,quick?'mendWard':'mendEcho'))
 o.growth.spent.stamina=4
 Object.assign(o,{hp:40,stamina:5,stagger:9000,ills:{bleeding:5,poison:5},chill:20})
 p.hp=55
 cast()
 assert.equal(o.hp,quick?50:40)
 assert.equal(o.heal.left+o.hp,40+casting(p,'mend').force)
 assert.equal(p.hp,quick?55:64)
 assert.equal(!!o.guards?.bleeding,quick)
 assert.equal(o.chill,0);assert.ok(!o.ills.bleeding)
 assert.equal(!!o.ills.poison,quick)
 assert.equal(o.stagger,0);assert.equal(o.stamina,maxStamina(o))
 assert.ok(o.wisp&&!p.wisp)
})
test('Mend teaches the healer only once for the same injury',()=>{
 const {p,friend,cast}=lesson()
 friend.hp-=5
 cast()
 const gain=p.growth.xp.restoration
 assert.ok(gain>0&&!friend.growth.xp.restoration)
 cast()
 assert.equal(p.growth.xp.restoration,gain)
})
test('afterlight, thaw and shatter require the right elements in order',()=>{
 const {p,e,hit}=lesson()
 setRank(p,'combatMagic',10)
 hit('frost');assert.ok(e.limp)
 assert.ok(!hit('fire').steam&&e.bleed.burn&&e.slow)
 e.wet=1
 hit('bolt');assert.ok(e.open)
 delete e.open;delete e.bleed
 setRank(p,'combatMagic',100)
 hit('frost');assert.ok(hit('fire').steam&&e.open&&!e.slow&&e.bleed.n===6)
})
test('fire · brand spoils aim, quench interrupts and coals return Will on a kill',()=>{
 const {p,hit,e}=lesson()
 setRank(p,'combatMagic',100)
 choose(p,'spellEmber');choose(p,'spellCoal')
 p.will=0
 hit('fire')
 assert.ok(e.limp&&e.bleed.burn&&!p.will)
 hit('frost');assert.ok(!e.bleed&&e.stun)
 e.hp=1;hit('fire');assert.ok(p.will>0)
})
test('frost · thin ice, drift, brittle and clear air',()=>{
 const {p,hit,e,s}=lesson()
 setRank(p,'combatMagic',100)
 choose(p,'spellRime');choose(p,'spellSnow')
 p.stamina=0;e.wet=1
 hit('frost');assert.ok(s.freeLight&&e.open&&!p.stamina)
 hit('bolt');assert.ok(e.stun&&p.stamina>0)
})
test('lightning · copper jumps across dry plate, misses a nearer ally and readies a dodge',()=>{
 const {p,hit,e,s,other,world}=lesson()
 e.plate=other.plate=true
 const ally={...other,id:800,x:e.x+.4,friend:true},targets=[ally,other]
 assert.ok(!hit('bolt',e,targets).arcs)
 setRank(p,'combatMagic',75)
 choose(p,'spellArc');choose(p,'spellFlash')
 assert.equal(hit('bolt',e,targets).arcs.length,1)
 assert.equal(ally.hp,90);assert.ok(other.hp<90)
 assert.equal(s.dodgeReady,world.w.time)
})
