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
 saved.people.one.justice={port:'west',level:4,fine:63,charge:'sinking',pursuit:true,
  ...ledger&&{towns:{west:{fine:63,level:4},oak:{fine:12,level:1}}}}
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
