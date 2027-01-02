import test from 'node:test'
import assert from 'node:assert/strict'
import {trees,choose,setRank,newGrowth,maxStamina} from '../shared/growth.js'
import {finishers,cutCount,forceOf} from '../shared/fighting.js'
import {damageShare,soak,shieldOut,wearing,armour} from '../shared/armour.js'
import {masterWindow} from '../shared/duel.js'
import {opponent,landed,defended,shotHit} from '../server/fighting.js'

function yard(){
 const p={id:1,growth:newGrowth(),tool:'sword',stamina:3,will:2,gear:{coat:1,jerkin:1},worn:{},pitch:0,
  wade:.4,chill:30,ills:{bleeding:4},sprintUntil:14}
 const e={id:2,wild:true,hp:70,y:1,guard:true,wind:11}
 const s={rest:11,dodgeReady:11},w={time:10}
 const g={world:{w,active:new Map([[p.id,p]])},w,combat:{stances:new Map([[p.id,s]])},cool:new Map([[p.id,11]])}
 return {p,e,s,g}
}
const lessons=new Map()
for(const tree of trees)for(const row of tree.perks)for(const o of row.options)
 lessons.set(o.id,{tree:tree.id,at:row.rank,branch:row.options.length>1})
// Compare the actual result on either side of the lesson. No direct setting
// of perk flags, and a branch must work without buying its alternative.
function check(id,exercise){
 test(id,()=>{
  const {tree,at,branch}=lessons.get(id)
  for(const learned of [false,true]){
   const y=yard()
   setRank(y.p,tree,learned?at:at-1)
   if(branch)assert.equal(choose(y.p,id),learned)
   assert.equal(!!exercise(y),learned)
  }
 })
}
const stun=(e,t,n)=>e.stun=t+n
function strike(id,k,step,see,flags={},prepare=()=>{}){
 check(id,y=>{
  const {p,e,s,g}=y
  p.tool=k;prepare(y)
  landed(g,p,e,s,{weapon:k,step,...flags},stun)
  return see(y)
 })
}
const ready=y=>y.s.dodgeReady===10,wind=y=>y.p.stamina>3,filled=y=>y.p.stamina===maxStamina(y.p)
const blood=y=>y.e.bleed,slow=y=>y.e.slow,open=y=>!y.e.guard,limp=y=>y.e.limp,brace=y=>y.s.brace
const rest=y=>y.s.rest===10,reply=y=>y.s.riposte,free=y=>y.s.freeLight,stop=y=>y.e.stun
const counter={counter:true},incoming={attacking:true},pair={pair:true}
const high={zone:'top'},low={zone:'low'},dead=y=>y.e.hp=0,cut=y=>y.e.bleed={until:11}
strike('shortRest','sword',2,rest)
strike('drawBreath','sword',1,wind,counter)
strike('backBeat','sword',3,ready)
strike('steadyWrist','sword',1,brace,counter)
strike('longBreath','greatsword',3,rest)
strike('plantFeet','greatsword',3,brace,incoming)
strike('fullTurn','greatsword',3,wind,{second:true})
strike('haulBack','greatsword',1,ready,{},dead)
strike('secondWindCut','greatsword',1,filled,{},dead)
strike('crossEdge','knife',1,blood,pair)
strike('twinTurn','knife',1,limp,{...pair,...incoming})
strike('twinSlip','knife',1,ready,pair)
strike('twinBreath','knife',1,wind,pair)
strike('twinHeel','knife',1,slow,pair,cut)
strike('twinAnswer','knife',1,reply,pair)
strike('twinDance','knife',1,free,pair)
strike('bladeBlood','sword',1,blood,counter)
strike('bladeLeg','sword',1,slow,low)
strike('bladeHand','sword',1,limp,high)
strike('bladeTurn','sword',3,limp)
strike('bladeSalt','sword',3,y=>y.e.bleed.until>11,{},cut)
strike('axeSplinter','waraxe',1,blood,{broken:true})
strike('axeHook','waraxe',1,slow,{back:true})
strike('axeBow','waraxe',1,limp)
strike('axeToe','waraxe',1,open,low)
strike('axeSplit','waraxe',1,blood,high)
strike('axeBite','waraxe',3,blood)
strike('axeHalt','waraxe',1,stop,incoming)
strike('maulDent','maul',3,open)
strike('maulShock','maul',1,limp)
strike('maulAnkle','maul',1,slow,low)
strike('maulSet','maul',3,limp,{broken:true})
strike('maulRattle','maul',1,open,counter)
strike('maulPin','maul',1,slow,counter)
strike('fistWind','hands',2,slow)
strike('fistJaw','hands',1,limp,high)
strike('fistWeave','hands',1,ready,incoming)
strike('fistRest','hands',1,filled,counter)
strike('fistKnuckle','hands',3,blood)
strike('shieldEdge','sword',1,blood,{bash:true})
strike('shieldKnee','sword',1,slow,{bash:true})
for(const [id,k] of Object.entries({fistElbow:'hands',bladeLine:'sword',axeWake:'waraxe',wideArc:'greatsword',maulSweep:'maul'}))
 check(id,({p})=>cutCount(p,k,true)===2)
check('roundGuard',({p})=>shieldOut(p))
for(const [id,see,h,far,head] of [
 ['shaftLeg',slow,.3],['shaftArm',limp,1],['shaftBleed',blood,1],['shaftOpen',open,1.7,true,true],
 ['shaftCatch',wind,1,true],['shaftShock',stop,1],['shaftDraw',ready,1]
])check(id,y=>{
 if(id==='shaftDraw')dead(y)
 shotHit(y.g,y.p,y.e,{y:y.e.y+h},head,far,stun)
 return see(y)
})
const spark=y=>y.p.will>2,heavy=y=>y.s.freeHeavy,bound=y=>y.answer.bound
for(const [id,move,see,result] of [
 ['lightFall','cut',ready,''],['lightStep','cut',wind],['lightDuck','arrow',ready],['lightSpin','cut',reply],
 ['lightCold','cut',y=>!y.p.chill],['lightWake','cut',y=>y.e.splashedUntil],['lightBind','cut',y=>!y.p.ills.bleeding],
 ['lightSpark','shot',spark],['lightSlip','thrust',free],['lightDust','crush',limp],
 ['plateStand','shove',y=>y.answer.steady],['plateBite','fang',bound],['plateArrow','arrow',wind],['plateShock','shot',spark],
 ['plateClaw','fang',slow],['plateRing','crush',open,'crack'],['plateStep','shot',ready],['plateThrust','thrust',reply],
 ['plateBind','cut',bound],['plateAnswer','cut',heavy,'crack'],['shieldSlip','shove',ready,'crack'],
 ['lowGuard','cut',y=>y.g.cool.get(y.p.id)===10,'block'],['highGuard','thrust',heavy,'parry']
])check(id,y=>{
 const {g,p,e,s}=y,light=id.startsWith('light')
 p.worn.body=light?'jerkin':'coat';p.tool='greatsword'
 e.beast=move==='fang'
 y.answer=defended(g,p,e,s,move,result??(light?'evade':undefined))
 return see(y)
})
test('two moves never ask for the same pattern',()=>{
 assert.equal(new Set(finishers.map(f=>f.zones.join())).size,finishers.length)
})
test('hand, weapon and second blade learn together only when used',()=>{
 const {g,p,e,s}=yard()
 landed(g,p,e,s,{weapon:'knife',step:1,pair:true},stun)
 const xp=p.growth.xp
 assert.ok(xp.oneHanded&&xp.oneHanded===xp.blade&&xp.blade===xp.dualWield)
 const paid=xp.blade
 landed(g,p,e,s,{weapon:'waraxe',step:1},stun)
 assert.equal(xp.twoHanded,xp.axe);assert.equal(xp.blade,paid)
 for(let i=0;i<16;i++)landed(g,p,e,s,{weapon:'sword',step:1},stun)
 assert.ok(xp.blade<paid*5)
 assert.equal(xp.dualWield,paid)
})
test('no combat practice from people under protection, friends, pets, dead or surrendered opponents',()=>{
 const {p,e,g}=yard()
 assert.ok(opponent(g,p,e))
 for(const key of ['contact','roadParty','placeAnimal','tame','team','friend','ally','surrendered','fled','testing','spar'])
  assert.ok(!opponent(g,p,{...e,[key]:true}),key)
 assert.ok(!opponent(g,p,{...e,hp:0}))
 assert.ok(!opponent(g,p,p))
})
test('dodge trains the coat, active defence also trains Block and a bare hit teaches neither without armour',()=>{
 const {g,p,s,e}=yard()
 defended(g,p,e,s,'cut')
 assert.deepEqual(p.growth.xp,{})
 p.worn.body='jerkin';defended(g,p,e,s,'cut','evade')
 assert.ok(p.growth.xp.lightArmor&&!p.growth.xp.block)
 p.worn.body='coat';defended(g,p,e,s,'cut','block')
 assert.ok(p.growth.xp.heavyArmor&&p.growth.xp.block)
})
test('weapon force, precision, master timing and armour are bounded',()=>{
 const {p}=yard(),start=masterWindow(p)
 const base=forceOf(p,'blade')
 p.growth.spent.dexterity=19
 assert.equal(forceOf(p,'blade'),base);assert.ok(forceOf(p,'marksman',true)>base)
 p.growth.spent.strength=19
 assert.ok(forceOf(p,'blade')>base)
 setRank(p,'blade',100);setRank(p,'block',100)
 assert.ok(masterWindow(p)>start)
 p.worn.body='coat'
 const before=soak(p,'cut')
 setRank(p,'heavyArmor',100)
 assert.ok(soak(p,'cut')<before)
 assert.equal(damageShare(soak(p,'cut')*.16*.4*.85),.35)
})
test('the pack shows training and the same ceiling as a wound under the best plate',()=>{
 const {p}=yard()
 p.worn.body='coat'
 const start=wearing(p).guard
 setRank(p,'heavyArmor',100)
 assert.ok(wearing(p).guard>start)
 for(const [k,item] of Object.entries(armour))if(item.make==='parade'){
  p.gear[k]=15;p.worn[item.at]=k
 }
 assert.equal(wearing(p).guard,65)
 assert.equal(wearing(p).shot,65)
 assert.equal(soak(p),.35)
 assert.equal(soak(p,'shot'),.35)
})
test('offhand wand blows train the second hand without teaching a sword stroke',()=>{
 const {g,p,e,s}=yard()
 landed(g,p,e,s,{weapon:'sword',hand:'wand',step:1,pair:true},stun)
 assert.ok(p.growth.xp.dualWield&&!p.growth.xp.blade)
})
