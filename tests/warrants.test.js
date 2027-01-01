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
