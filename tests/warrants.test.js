import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {district} from '../shared/streets.js'
import {strokes} from '../shared/rules.js'
import {trafficNear,damageBoat} from '../server/marine.js'
import {tickField} from '../server/field.js'

function town(){
 const game=new World(),p=game.add('one','Tern'),d=district(game.atlas,game.atlas.ports[0])
 p.jobs.done['elm.chain']=1
 game.tick()
 return {game,p,d,w:game.w}
}
function clear(p){
 assert.ok(!p.justice?.level&&!p.justice?.fine&&!p.justice?.pursuit)
 assert.ok(!Object.values(p.justice?.towns||{}).some(t=>t.fine))
 assert.ok(!Object.values(p.standing).some(n=>n<0))
}

test('a guard walking into a building, digging or blasting stroke takes no hit',()=>{
 for(const tool of ['hammer','pick','shovel','drill','axe']){
  const {game,p,w}=town(),g=w.province.justice.guards[0]
  const hp=g.hp
  Object.assign(p.travel,{x:g.x,z:g.z+1,y:g.y,yaw:0,pitch:-.83})
  p.tool=tool;p.gear[tool]=true
  game.action(p,{type:'expedition',op:'attack',stroke:tool==='drill'?strokes.findIndex(s=>s.blast):1})
  assert.equal(g.hp,hp,tool)
  clear(p)
 }
})

test('a blast beside the ferry can damage timber without buying a warrant',()=>{
 const {game,p,w}=town(),s=trafficNear(game,p.travel).find(t=>t.key==='pwest.0')
 game.marches.w.fields=[{id:1,k:'grenade',x:s.x,z:s.z,y:.4,by:p.id,land:0,until:0}]
 tickField(game.marches)
 assert.ok(w.province.damageAtSea[s.key].damage>0)
 clear(p)
})

test('a second crew at the same pier cannot turn friendly fire into piracy',()=>{
 const {game,p,w}=town(),mate=game.add('two','Gull')
 const s=trafficNear(game,p.travel).find(t=>t.type==='moored'&&t.of===mate.id)
 assert.ok(s)
 damageBoat(game,p,{s,x:s.x,z:s.z},12)
 assert.ok(w.province.damageAtSea[s.key].damage)
 clear(p);clear(mate)
})

test('two pistol balls above a guard raise the alarm but both miss',()=>{
 const {game,p,w}=town(),g=w.province.justice.guards[0]
 p.gear.pistol=true;p.loaded={pistol:6};p.tool='pistol'
 Object.assign(p.travel,{x:g.x,z:g.z+6,y:g.y,yaw:0,pitch:1.2})
 for(let i=0;i<2;i++){
  game.action(p,{type:'combat',move:'attack',shot:i+1,seed:10})
  for(let j=0;j<10;j++)game.tick()
 }
 assert.equal(p.loaded.pistol,4)
 clear(p)
})

import {reportCrime,tickReputation} from '../server/reputation.js'
import {shores} from '../shared/harbors.js'

test('the sixth copy alone crosses a line and neither a mate nor an absent hand inherits it',()=>{
 const {game,p,w}=town(),mate=game.add('mate','Gull')
 for(let level=3;level<=6;level++){
  w.time+=31
  reportCrime(game,p,shores.west,'sinking',22,3)
  assert.equal(p.justice.level,level)
  p.travel={...shores.elm};tickReputation(game)
  assert.equal(p.justice.level,level===6?6:0)
  p.travel={...shores.west};tickReputation(game)
  assert.equal(p.justice.level,level)
  clear(mate)
 }
 w.time+=5000;tickReputation(game)
 assert.equal(p.justice.level,6)
 game.remove(p);const before=JSON.stringify(p.justice)
 reportCrime(game,p,shores.west,'sinking',22,3)
 assert.equal(JSON.stringify(p.justice),before)
})
for(const ledger of [true,false])test('old '+(ledger?'town ledger':'single fine')+' keeps every crown through two loads and 1200 ticks',()=>{
 const {game,p}=town()
 const saved=JSON.parse(JSON.stringify(game.save()))
 saved.w.pardoned=1
 saved.people.one.justice={port:'west',level:4,fine:63000,charge:'sinking',pursuit:true,
  ...ledger&&{towns:{west:{fine:63000,level:4},oak:{fine:12000,level:1}}}}
 const next=new World(saved),q=next.add('one','Tern')
 assert.match(q.fleetNotice,/Old fines/)
 for(let i=0;i<1200;i++)next.tick()
 const again=new World(JSON.parse(JSON.stringify(next.save()))),r=again.add('one','Tern')
 again.tick()
 assert.doesNotMatch(r.fleetNotice,/Old fines/)
 assert.equal(r.justice.level,0);assert.equal(r.justice.fine,63)
 if(ledger)assert.equal(r.justice.towns.oak.fine,12)
 assert.ok(!r.justice.pursuit)
 assert.equal(r.gold,p.gold)
})

import {tickNavy,defeat} from '../server/navy.js'
import {vessel,hulls,liveries} from '../shared/navy.js'
import {iceClock,bearingIce,iceHeight} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {plot} from '../shared/navy.js'

function water(stars,late=true){
 const {p,game,w}=town()
 if(!late)delete p.jobs.done['elm.chain']
 p.travel=null;p.atYard=false;p.district='';w.time=660
 const s=p.ship
 Object.assign(s,vessel(p.id,{x:5000,z:0,yaw:0},'brig'),{active:true,anchor:true,ambush:1e8})
 game.helms.get(p.id).calm=0
 if(stars)reportCrime(game,p,s,'piracy',12,stars)
 w.time+=85
 const run=n=>{for(let i=0;i<n;i++){w.time+=.1;tickReputation(game);tickNavy(game)}}
 return {game,w,p,s,run,ships:()=>w.fleet.enemies.filter(e=>e.warrant)}
}
test('the watch signals before firing, keeps clear of the first chapter and leaves other crews alone',()=>{
 const first=water(6,false);first.run(20);assert.equal(first.ships().length,0)
 for(let n=1;n<=6;n++){
  const {game,p,w,s,run,ships}=water(n)
  run(2)
  const wing=ships()
  assert.equal(wing.length,Math.min(n,5),'star '+n)
  assert.equal(new Set(wing.map(e=>e.skipper)).size,wing.length)
  assert.ok(wing.every(e=>liveries[e.fit.paint]))
  assert.ok(wing.every(e=>e.warrant===p.id&&!e.hunt&&!e.battle&&e.quiet&&!e.aimAt))
  if(n>=5)assert.equal(hulls[wing[0].hull].tier,7)
  const q=game.add('two','Gull');q.travel=null
  Object.assign(q.ship,{active:true,anchor:true,x:s.x+90,z:s.z,ambush:1e8})
  run(90)
  assert.ok(wing.every(e=>!e.chasing||e.chasing===p.id))
  assert.ok(wing.some(e=>e.chasing===p.id),'no chase '+n)
  clear(q)
  game.remove(p);run(10)
  assert.ok(w.fleet.enemies.every(e=>!e.warrant||!e.aimAt&&!e.chasing))
 }
})
test('the watch turns back when the book closes, the region ends or the boat freezes in',()=>{
 for(const why of ['boundary','freeze','paper']){
  const {p,s,run,ships}=water(4)
  run(90)
  const wing=ships();assert.ok(wing.some(e=>e.chasing))
  if(why==='boundary')p.justice.towns[p.justice.port].region='west'
  if(why==='freeze')s.winterCamp={x:s.x,z:s.z,yaw:s.yaw}
  if(why==='paper')p.justice.towns[p.justice.port].fine=0
  run(2)
  assert.ok(wing.every(e=>e.withdraw&&e.quiet&&!e.aimAt&&!e.chasing),why)
 }
})
test('quarter for a watch captain earns a witness for the defence',()=>{
 const {p,s,game,run,ships}=water(6);run(2)
 const e=ships()[0];defeat(game,e,s,true)
 assert.equal(p.justice.towns[p.justice.port].word,true)
 assert.ok(ships().every(e=>e.withdraw))
})
test('a patrol walks on bearing ice with no marksman',()=>{
 const {p,s,game,w}=water(5)
 w.yearStart=yearStartFor(w.time,1,20);iceClock(game.atlas,w,plot)
 assert.ok(bearingIce(game.atlas,s.x,s.z))
 p.travel={x:s.x,z:s.z,y:iceHeight,yaw:0,pitch:0,steps:0}
 p.justice.patrol={x:s.x,z:s.z,due:w.time}
 s.active=false
 game.tick()
 const post=game.watch.posts.get('patrol.'+p.id)
 assert.ok(post?.ice)
 assert.ok(post.guards.every(g=>!g.gun&&g.y===iceHeight))
})

import {watchDesk,territory} from '../shared/justice.js'
import {jurisdiction,justiceEvent} from '../server/justice.js'

function atBook(game,p,id){
 const d=district(game.atlas,shores[id]),at=watchDesk(d)
 assert.ok(at,id+' has a watch post')
 for(let r=1;r<=4.8;r+=.4)for(let i=0;i<20;i++){
  const x=at.x+r*Math.sin(i*.314),z=at.z+r*Math.cos(i*.314)
  if(d.blocked(x,z))continue
  const y=d.ground(x,z),q={x,z,y,yaw:0,pitch:0,steps:0}
  if(Math.abs(y-at.y)>2||jurisdiction(game,q)?.port.id!==id||territory(q).id!==id)continue
  p.travel=q;return
 }
 assert.fail('No reach to '+id)
}
function answer(game,p,op){
 const {port,level,fine}=p.justice
 game.action(p,{type:'justice',op,port,level,fine})
}
test('the book can be reached on foot at all eighteen landings',()=>{
 const {game,p}=town()
 for(const id in shores)atBook(game,p,id)
})
test('one copy burns only at the watch after dark, a sixth takes a second journey',()=>{
 const {game,p,w}=town()
 w.time=670;p.gold=900;p.tool='hands'
 reportCrime(game,p,shores.west,'piracy',10,6)
 const j=p.justice,t=j.towns.west
 answer(game,p,'pay');assert.equal(p.gold,900)
 atBook(game,p,'west')
 answer(game,p,'copy');assert.ok(!t.copy)
 w.time=1600
 answer(game,p,'copy');answer(game,p,'burn');assert.ok(!t.copy&&t.fine)
 atBook(game,p,'elm')
 answer(game,p,'copy');assert.ok(t.copy)
 answer(game,p,'burn');assert.equal(p.justice.level,6)
 atBook(game,p,'west')
 answer(game,p,'burn');assert.equal(p.justice.level,0)
 assert.equal(t.fine,0);assert.equal(p.gold,900)
})
test('a false name requires an Order, a bribe needs a guard and a pardon needs a deed',()=>{
 for(const op of ['alias','bribe','deed','burn']){
  const {game,p,w}=town()
  w.time=1600;p.gold=50;p.tool='hands'
  reportCrime(game,p,shores.west,'piracy',10,2)
  const t=p.justice.towns.west
  if(op==='alias'){
   answer(game,p,op);assert.ok(t.fine)
   p.jobs.orders={shoalwalkers:{state:'joined',standing:40}}
  }
  if(op==='bribe'){
   const g=w.province.justice.guards[0]
   Object.assign(p.travel,{x:g.x,z:g.z,y:g.y})
   game.action(p,{type:'justice',op,port:'west',level:2,fine:1})
   assert.equal(p.gold,50)
  }
  if(op==='deed'){
   answer(game,p,op);assert.ok(t.fine);t.word=true
  }
  if(op==='burn')atBook(game,p,'west')
  answer(game,p,op)
  assert.equal(p.justice.level,0,op);assert.equal(t.fine,0)
  assert.equal(p.gold,op==='bribe'?43:50)
 }
})

test('only the hands who fire earn a line in the book, even in the same volley',()=>{
 const {game,p}=town(),mate=game.add('two','Wren'),other=game.add('three','Pike')
 const s={key:'traffic',type:'trader',crew:3,name:'The Lark',...shores.west,L:12,B:4,yaw:0}
 mate.ship=other.ship=p.ship
 const hit=(hand,ram=false)=>damageBoat(game,hand,{s,x:s.x,z:s.z,ram},4)
 hit(p,true);hit(mate);clear(p);clear(other)
 assert.equal(mate.justice.level,2)
 hit(p);hit(mate);clear(other)
 assert.equal(p.justice.level,2);assert.equal(mate.justice.fine,6)
})

test('the same lookout accepts a matching flag, but can see the cloth change',()=>{
 for(const change of [false,true]){
  const {s,run,ships}=water(1)
  run(1)
  const e=ships()[0]
  s.ensign=e.fit.paint
  run(8)
  if(change)s.ensign=s.ensign==='human'?'orc':'human'
  run(120)
  assert.equal(!!e.withdraw,!change)
 }
})

test('only a surviving watchman or a bystander can report the blow',()=>{
 for(const seen of [false,true]){
  const {game,p,d}=town(),post=game.watch.posts.get(d.port.id)||[...game.watch.posts.values()][0]
  const [guard,other]=post.guards
  Object.assign(p.travel,{x:guard.x,y:guard.y,z:guard.z+1})
  Object.assign(other,{x:guard.x,y:guard.y,z:guard.z+.5})
  game.watch.contacts.set(guard.id,{d,t:guard,list:seen?[guard,other]:[guard]})
  justiceEvent(game,{type:'combat',id:p.id,enemy:guard.id,kind:'heavy',n:5000,at:{x:guard.x,y:guard.y+1,z:guard.z}})
  assert.equal(guard.hp,0)
  if(seen)assert.equal(p.justice.level,3)
  else clear(p)
 }
})

test('the watch stays on a visible ship past both old clocks',()=>{
 for(const level of [1,3,6]){
  const {w,s,ships,run}=water(level)
  run(3)
  const wing=ships()
  w.time+=310
  run(1)
  assert.ok(wing.some(e=>e.chasing===s.id))
  assert.ok(wing.every(e=>!e.withdraw))
 }
})
test('an unarmed boat is hailed then towed intact, with time to recover after the stocks',()=>{
 for(const hull of ['raft','canoe']){
  const {game,p,w,s,ships,run}=water(6)
  Object.assign(s,vessel(p.id,s,hull),{active:true,anchor:true,ambush:1e8})
  const t=p.justice.towns[p.justice.port],hp=s.hp
  let warned=false
  for(let n=0;n<650&&s.active;n++){
   run(1)
   if(ships().some(e=>e.hooks>w.time))warned=true
   assert.equal(w.fleet.shots.filter(b=>ships().some(e=>e.id===b.id)).length,0)
   assert.equal(s.hp,hp)
  }
  assert.ok(warned)
  assert.equal(s.active,false)
  assert.ok(p.travel&&p.justice.boards)
  assert.equal(t.level,6)
  assert.ok(t.nextSail>w.time+120)
  for(let i=0;i<245;i++)game.tick()
  assert.equal(p.justice.level,6)
  assert.equal(p.ship,s)
 }
})
test('shutters work under way at night without a cargo or a guild',()=>{
 const {game,w,p,s,ships,run}=water(5)
 w.time=1600;run(5)
 const wing=ships()
 s.speed=4
 const toggle=()=>game.action(p,{type:'navy',op:'runCargo',action:'dark',rev:s.rev})
 assert.ok(wing.length)
 toggle();assert.equal(s.unlit,true)
 run(90);assert.ok(wing.every(e=>e.withdraw))
 toggle();assert.ok(!s.unlit)
})

test('the cutter takes the guilty gunner off a clean deck and leaves both ships alone',()=>{
 const {game,w,p,s,run}=water(0),mate=game.add('second','Gull')
 mate.travel=null;mate.atYard=false;mate.own=mate.ship;mate.ship=s;mate.mate=p.id
 mate.jobs.done['elm.chain']=1
 const berth=mate.own.port,hp=s.hp
 reportCrime(game,mate,s,'piracy',12,5);w.time+=85
 for(let k=0;k<580&&!mate.travel;k++)run(1)
 assert.equal(mate.justice.how,'caught')
 assert.ok(mate.travel&&mate.justice.boards)
 assert.equal(mate.ship.port,berth)
 assert.ok(s.active);assert.equal(s.hp,hp)
 assert.ok(w.fleet.shots.every(shot=>shot.id>=0))
 clear(p)
})
