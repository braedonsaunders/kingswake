import {reactionAt,streetClock} from '../shared/citizens.js'
import {harm} from '../server/citizens.js'
import {deckTick} from '../server/decks.js'
import {half,sheer} from '../shared/galleyDeck.js'
import {caught,shotFactor} from '../server/duel.js'
import {interrupt} from '../server/reactions.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {trees,setRank,choose,perk,maxStamina} from '../shared/growth.js'
import {masterWindow,strokeCost,duelRules as r} from '../shared/duel.js'
import {finishers} from '../shared/fighting.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {stance,outlawOps} from '../server/combat.js'
import {guardPose,meet} from '../server/sword.js'

function learn(p,id){
 for(const tree of trees)for(const row of tree.perks)if(row.options.some(o=>o.id===id)){
  setRank(p,tree.id,100)
  if(row.options.length>1)choose(p,id)
  assert.ok(perk(p,id),id)
  return
 }
 assert.fail(id)
}
const camp=byRoad.get('road-ash')
function yard(tool='sword'){
 const events=[],world=new World(null,m=>{if(m.type==='combat')events.push(m)})
 const p=world.add('test','Red'),{w,marches:g}=world,{province:v}=w
 const x=camp.x+9,z=camp.z+9,y=world.atlas.height(x,z)
 w.time=10
 for(const n of nearbyGrove(world.atlas.source,x,z,40))v.felled[n.id]=-1
 Object.assign(v.encounters[camp.id],{spawned:true,looted:true,cleared:true})
 p.travel={x,y,z,yaw:0,pitch:0,steps:0};p.district='';p.tool=tool
 if(tool!=='hands')p.gear[tool]=1
 const e={id:++w.serial,x,y,z:z-1.15,hp:999,angle:Math.PI,wind:0,next:999,zone:'top'}
 v.enemies.push(e)
 const tick=(n=1)=>{for(let i=0;i<n;i++)world.tick()}
 const move=(move,zone)=>world.action(p,{type:'combat',move,zone})
 tick()
 const s=stance(g,p.travel)
 return {world,w,g,p,s,e,tick,move,events}
}
const weapons={oneHanded:'sword',twoHanded:'greatsword',blade:'sword',dualWield:'sword',hammer:'maul',axe:'boardingaxe'}
for(const f of finishers)test(f.id+' takes learned, landed cuts in order',()=>{
 for(const learned of [false,true]){
  const {p,g,w,e,move,tick}=yard(weapons[f.tree])
  if(learned)learn(p,f.id)
  if(f.tree==='dualWield'){p.gear.knife=1;p.belt[5]='knife'}
  for(const [i,zone] of f.zones.entries()){
   const hp=e.hp
   p.guard=f.tree==='dualWield'&&i===1
   move(p.guard?'pair':'attack',zone)
   assert.equal(p.finishWind,learned&&i===f.zones.length-1?f.effect:null)
   do tick();while(g.cool.get(p.id)>w.time+.000001||g.combat.cuts.length)
   assert.ok(e.hp<hp,zone);assert.ok(Number.isFinite(p.stamina)&&p.stamina>=0)
  }
  assert.equal(p.finisher,learned?f.effect:undefined)
  if(!learned)continue
  assert.equal(e.finishedBy,f.effect)
  assert.equal(e.finishedAt,p.finishAt)
  assert.equal(p.lastCuts,null)
  if(f.effect==='disarm')assert.ok(e.disarmed>w.time)
  if(f.effect==='down')assert.ok(e.knockedUntil>w.time)
 }
})
test('the timing of one rising edge survives latency and jitter but cannot cover a second blow',()=>{
 for(const delay of [.03,.08,.15])for(const jitter of [-.024,.024]){
  const {w,g,p,e,s,tick}=yard(),q=p.travel,t=w.time+.3
  const press=t-.065,arrive=press+delay+jitter
  guardPose(p,{guard:false,zone:'top',pressSeen:w.time},w.time)
  const receive=()=>guardPose(p,{guard:true,zone:'top',pressSeen:press},arrive)
  if(arrive<=t)receive()
  w.time=t
  const hit=()=>outlawOps.defend(g,q,e,20,'cut')
  hit()
  if(arrive>t){assert.equal(g.combat.contacts.length,1);w.time=arrive;receive();tick()}
  assert.equal(p.hp,100);assert.equal(e.hp,999-r.answer)
  assert.ok(s.master)
  assert.equal(hit(),'block')
  assert.ok(p.stamina<100)
 }
})
test('a late press cannot undo contact and an early one opens a reply, without cost',()=>{
 const {p,e,w,g,s,tick}=yard(),q=p.travel
 guardPose(p,{guard:false,pressSeen:w.time},w.time)
 outlawOps.defend(g,q,e,20,'cut')
 guardPose(p,{guard:true,zone:'top',pressSeen:w.time+.06},w.time+.07)
 tick()
 assert.ok(p.hp<100)
 s.guardAt=w.time-.25;s.guardZone='top'
 const before=p.stamina
 assert.equal(meet(q,s,w.time,'cut',1,e),'parry')
 assert.equal(p.stamina,before);assert.ok(!s.master&&s.riposte>w.time)
})
test('a committed feint changes only once, before release',()=>{
 const {p,g,move,tick}=yard()
 move('heavy','top')
 const [c]=g.combat.cuts
 move('feint','right')
 assert.equal(c.zone,'top')
 tick(4);move('feint','left');move('feint','low')
 assert.equal(c.zone,'left');assert.equal(p.fromZone,'top')
 tick(2);move('feint','right')
 assert.equal(p.zone,'left')
})
test('wider guard and free reply come from the trained branches',()=>{
 const {p,e,s,w,move}=yard()
 const start=masterWindow(p)
 learn(p,'shieldQuiet');const quiet=masterWindow(p)
 learn(p,'bladePoint')
 assert.ok(quiet>start&&masterWindow(p)>quiet&&masterWindow(p)<=r.masterCap)
 learn(p,'freeReply')
 s.guard=p.guard=true;s.guardAt=w.time-.24;s.guardZone=e.zone
 assert.equal(meet(p,s,w.time,'cut',1,e),'parry')
 p.stamina=1;move('attack','low')
 assert.equal(p.stamina,1);assert.equal(p.replyAt,w.time)
})
test('a free stroke is spent once, on the right weight',()=>{
 for(const heavy of [true,false]){
  const {p,s,w,move,tick}=yard()
  const key=heavy?'freeHeavy':'freeLight'
  s[key]=w.time+5;tick()
  assert.equal(strokeCost(p,heavy,false,false,w.time),0)
  move(heavy?'heavy':'attack','top')
  assert.equal(p.stamina,100);assert.ok(!s[key])
  tick(10);assert.ok(strokeCost(p,heavy,false,false,w.time)>0)
  move(heavy?'heavy':'attack','right')
  assert.ok(p.stamina<100)
 }
})
test('shield lessons apply to real hooks, shoves, overheads and arrows',()=>{
 for(const [id,move,result] of [['shieldCatch','hook','parry'],['shieldShove','shove','block'],['shieldStone','crush','block'],['shaftGuard','arrow','block']]){
  const {p,s,w,e}=yard()
  learn(p,'roundGuard');learn(p,id)
  s.guard=p.guard=true;s.guardZone=e.zone
  p.stamina=maxStamina(p)
  if(id==='shieldCatch'){s.guardAt=w.time-.2;p.stamina=25}
  assert.equal(meet(p,s,w.time,move,1,e),result,id)
  if(move==='arrow'||move==='hook')assert.equal(p.stamina,maxStamina(p))
 }
})
test('same-line flailing spends breath much faster than a varied chain',()=>{
 const remaining=alternate=>{
  const {p,move,tick}=yard()
  for(let i=0;i<4;i++){move('attack',alternate&&i%2?'left':'right');tick(6)}
  return p.stamina
 }
 assert.ok(remaining(true)-remaining(false)>25)
})
test('a knife cannot turn the Quarry-Warden, even on a perfect read',()=>{
 const {p,s,w,e}=yard('knife')
 e.kind='quarrywarden';e.move='heave';e.beast=true
 s.guard=p.guard=true;s.guardZone=e.zone;s.guardAt=w.time-.04
 assert.equal(meet(p,s,w.time,'crush',1,e),'crack')
 assert.ok(p.stamina<=100-r.giant)
})
test('an empty hand can clinch and grapple, a staff can shove',()=>{
 for(const k of ['hands','staff']){
  const {p,move,e,w,tick}=yard(k)
  // A man of full strength never loses his hold.
  p.growth.spent.strength=19
  p.guard=true;move('shove');tick(5)
  assert.ok(e.hp<999)
  if(k==='staff'){assert.equal(p.clinchAt,undefined);continue}
  assert.ok(p.clinchAt>0)
  p.guard=false;move('heavy','top');tick(5)
  assert.ok(e.knockedUntil>w.time&&p.grappleAt>p.clinchAt)
 }
})
test('a wand between sword strokes needs an equipped offhand and a guard',()=>{
 const {p,g,move,tick,e}=yard()
 p.pair={from:12};p.gear.wand=1;move('pair','left')
 p.belt[5]='wand';move('pair','left')
 assert.equal(g.combat.cuts.length,0)
 p.guard=true;move('pair','left')
 assert.equal(g.combat.cuts[0].hand,'wand')

 assert.equal(p.pairAt,p.cutAt);assert.deepEqual(p.pair,{from:12})
 tick(2);assert.ok(e.hp<999)
})
test('a town tutor remains harmless and the last reply ends the lesson without an alarm',()=>{
 const world=new World(),p=world.add('practice','Red')
 p.tool='sword'
 const move=move=>world.action(p,{type:'combat',move,zone:'top'})
 move('practice')
 assert.ok(p.practice)
 const e=world.w.province.enemies.find(e=>e.id===p.practice)
 const q=p.travel
 q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
 for(let i=0;i<45;i++){
  if(e.wind&&e.wind-world.w.time<.38){p.guard=true;p.zone=e.zone}
  world.tick()
  if(e.open>world.w.time)break
 }
 assert.ok(e.open>world.w.time)
 p.guard=false;move('attack')
 for(let i=0;i<3;i++)world.tick()
 assert.ok(!p.practice&&!p.justice)
 assert.equal(p.hp,100)
})
test('a short blade clears the rail, a long arc catches and a shove carries a hand over',()=>{
 const {world,g,p,e}=yard(),z=-19
 const deck={x:half(z)-.32,z,y:sheer(z),yaw:0}
 p.travel.deck=deck
 const swing=weapon=>caught(g,p.travel,{zone:'right',weapon})
 assert.equal(swing('knife'),false)
 assert.equal(swing('greatsword'),true)
 Object.assign(e,{deck,shoved:true,pushX:.84,pushZ:0})
 deckTick(world,e,{yaw:0,x:-17000,z:1500},{})
 assert.equal(e.hp,0)
})
test('a light hit interrupts both hands and exposes a caster',()=>{
 const {g,p,w,s}=yard()
 p.reload={};p.aim=true;p.cast={release:w.time+.2};s.aimAt=w.time-4
 interrupt(g,p.travel,{hard:false})
 assert.ok(!p.aim&&!p.reload&&!s.aimAt)
 assert.ok(p.brokenUntil>w.time&&s.interrupted>w.time)
})
test('the joint above the breastplate is a better shot than the plate',()=>{
 const e={kind:'vanguard',y:0}
 assert.ok(shotFactor(e,{y:1.4})>2*shotFactor(e,{y:1.1}))
 assert.equal(shotFactor(e,{y:1.1},true),1)
})
test('one player can earn a delayed master strike against another without harming either',()=>{
 const {world,g,w,p,e,tick,move}=yard()
 e.hp=0
 const q=world.add('friend','Blue')
 q.travel={...p.travel,z:p.travel.z-1.8,yaw:Math.PI};q.district='';q.tool='sword'
 tick()
 const invite=(a,b)=>world.action(a,{type:'combat',move:'spar',id:b.id})
 invite(p,q);invite(q,p)
 assert.equal(p.spar,q.id)
 guardPose(q,{guard:false,zone:'top',pressSeen:w.time},w.time)
 move('attack','top');tick(2)
 assert.equal(g.combat.contacts.length,1)
 guardPose(q,{guard:true,zone:'top',pressSeen:w.time-.07},w.time+.08)
 tick()
 assert.equal(q.masterAt,w.time)
 assert.equal(p.hp,100);assert.equal(q.hp,100)
 assert.ok(stance(g,p.travel).score<stance(g,q.travel).score)
})
test('future and stale timestamps cannot create an automatic answer',()=>{
 for(const offset of [-.35,.2]){
  const {p,s,g,e,w}=yard()
  guardPose(p,{guard:true,zone:e.zone,pressSeen:w.time+offset},w.time)
  stance(g,p.travel)
  assert.equal(meet(p,s,w.time,'cut',1,e),'block')
  assert.ok(!s.master)
 }
})
test('bare fists leave a town resident hurt and down, never dead or lootable',()=>{
 const {world,p,w}=yard('hands'),q=p.travel
 const t={key:'test.brawler',name:'Green',x:q.x,y:q.y,z:q.z-1.1,friend:true,role:'worker'}
 const msg=()=>({kind:'heavy',n:60,at:{x:t.x,y:t.y+1.44,z:t.z,brawl:true}})
 const punch=()=>harm(world,p,t,60,null,[t],()=>true,msg())
 punch()
 const c=punch()
 assert.equal(c.hp,1)
 assert.ok(c.knockedUntil>w.time&&c.wound.grave&&!c.back)
 c.dx=5;c.hit=w.time-1
 const at=reactionAt(w,t.key),now=w.time
 w.time+=3
 assert.equal(streetClock(w,t.key,w.time),now)
 assert.deepEqual(reactionAt(w,t.key),at)
 w.time+=2
 assert.ok(streetClock(w,t.key,w.time)>now)
 assert.ok(reactionAt(w,t.key).x>at.x)
})
test('a displayed press up to one tick ahead of the simulation clamps to receipt',()=>{
 const {p,g,e,s,w}=yard()
 guardPose(p,{guard:true,zone:e.zone,pressSeen:w.time+.1},w.time)
 stance(g,p.travel)
 assert.equal(s.guardAt,w.time)
 assert.equal(meet(p,s,w.time+.09,'cut',1,e),'parry')
 assert.ok(s.master)
})
