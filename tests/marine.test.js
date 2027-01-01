import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {trafficNear,seaShot,damageBoat,boatTrace,tickWrecks} from '../server/marine.js'
import {reportCrime,paidOff,tickReputation} from '../server/reputation.js'
import {craft,day} from '../shared/traffic.js'
import {hullHit,founder,escapeTime} from '../shared/marine.js'
import {gangway} from '../shared/gangway.js'
import {whereIs} from '../shared/skiffs.js'
import {galleyAt,shipOf} from '../shared/galleys.js'
import {struckGalley} from '../server/galleys.js'
import {district} from '../shared/streets.js'

const lake=()=>{const g=new World(),p=g.add('a','Alice');g.w.time=660;return {g,p,w:g.w,v:g.w.province}}
test('every class has a finite hull and a shot over the rail misses',()=>{
 for(const c of Object.values(craft)){
  const s={...c,x:0,z:0,H:1.5,yaw:Math.PI/2},a={x:0,z:20,y:1},b={...a,z:-20}
  assert.ok(Math.abs(hullHit(a,b,s)-(20-c.B/2)/40)<.001,c.name)
  assert.equal(hullHit({...a,y:4},{...b,y:4},s),null)
 }
})
test('a shot, fire, panic, shared salvage once, and eventually a replacement with no permanent fleet record',()=>{
 const {g,p,w,v}=lake(),s=trafficNear(g,p.travel).find(s=>s.type==='packet')
 assert.ok(s);assert.equal(v.damageAtSea,undefined)
 const ball={id:p.id,gunner:p.id,x:s.x,z:s.z,alt:.6,dmg:31,kind:'hot'}
 assert.equal(seaShot(g,ball),true)
 const d=v.damageAtSea[s.key];assert.equal(d.damage,31);assert.ok(escapeTime(d,w.time+1)>w.time+1)
 w.time++;tickWrecks(g);assert.equal(d.damage,35)
 const b=trafficNear(g,s).find(b=>b.key===s.key)
 assert.ok(damageBoat(g,p,{s:b,x:b.x,z:b.z},900))
 assert.equal(p.justice.level,3);assert.equal(trafficNear(g,s).some(o=>o.key===s.key&&boatTrace(g,p,b,b)?.s===o),false)
 assert.equal(damageBoat(g,p,{s:b,x:b.x,z:b.z},900),false)
 assert.equal(v.loot.length,1);assert.ok(v.loot[0].wet&&v.loot[0].goods.grain)
 assert.ok(founder(d,w.time+8).drop>founder(d,w.time+1).drop)
 const save=JSON.parse(JSON.stringify(g.save())),again=new World(save);assert.equal(again.w.province.damageAtSea[s.key].sunk,w.time)
 w.time+=day*2+1;tickWrecks(g);assert.equal(v.damageAtSea[s.key],undefined)
})
test('a pistol fired from the Still Water pier can sink the ferry',()=>{
 const {g,p,v}=lake(),q=p.travel,s=trafficNear(g,q).find(o=>o.key==='pwest.0')
 const town=district(g.atlas,g.atlas.ports.find(o=>o.id==='west'))
 Object.assign(q,town.world(-3.38,town.boats[0].z))
 q.y=town.ground(q.x,q.z)
 q.yaw=Math.atan2(s.x-q.x,q.z-s.z)
 q.pitch=Math.atan2(.68-q.y-1.61,Math.hypot(s.x-q.x,s.z-q.z))
 damageBoat(g,p,{s,x:s.x,z:s.z},38)
 delete p.justice
 p.shipless=false;p.tool='pistol';p.gear.pistol=true;p.loaded={pistol:6};p.aim=true
 assert.equal(q.deck,undefined)
 assert.equal(s.id,undefined)
 assert.ok(!v.damageAtSea[s.key].sunk)
 g.action(p,{type:'combat',move:'attack',shot:1,seed:10})
 g.tick()
 assert.equal(p.loaded.pistol,5)
 assert.ok(v.damageAtSea[s.key].sunk)
 assert.equal(p.justice.level,3)
})
test('the skiff and moored ship cannot be boarded while sunk, cargo and people are safe',()=>{
 const {g,p,v,w}=lake(),q=p.travel,all=trafficNear(g,q)
 for(const type of ['rowboat','moored','harbour']){
  const s=all.find(s=>s.type===type)
  assert.ok(s)
  if(type==='rowboat')q.row=s.id
  if(type==='moored')q.aboard=true
  const hit={s,x:s.x,z:s.z}
  g.alone=true;assert.equal(damageBoat(g,p,hit,999),false);g.alone=false
  assert.ok(damageBoat(g,p,hit,999))
  if(type!=='harbour')assert.ok(q.swim&&!q.aboard&&!q.row&&p.hp===100)
 }
 assert.equal(whereIs(g.atlas,v,'west'),null)
 assert.equal(gangway(g.atlas,v,p.ship),null)
 assert.equal(v.loot.length,1)
 w.time+=121;tickWrecks(g);assert.ok(whereIs(g.atlas,v,'west'));assert.ok(gangway(g.atlas,v,p.ship))
})
test('a galley can surrender first, then founder and put her passenger in the water',()=>{
 const {g,p,v,w}=lake(),b=g.add('b','Ben'),id='augusta',ship=shipOf.get(id)
 let s
 for(let i=0;i<200;i++,w.time+=5){s=galleyAt(g.atlas,ship,w.time);if(!s.port&&s.speed>5)break}
 assert.ok(!s.port&&s.speed>5)
 Object.assign(p.ship,{x:s.x+42,z:s.z,active:true});p.travel=null
 b.travel.deck={id}
 const shot=n=>struckGalley(g,p.ship,{x:s.x,z:s.z,dmg:n,kind:'round',gunner:p.id,alt:2})
 assert.ok(shot(340));assert.ok(v.galley[id].white);assert.ok(shot(180));assert.ok(v.damageAtSea.saugusta.sunk)
 assert.equal(shot(2),false);assert.ok(!b.travel.deck&&b.travel.swim)
 assert.equal(v.loot.length,1)
})
test('a galley answers to its own people far from home',()=>{
 const {g,p}=lake(),ship=shipOf.get('henrietta')
 const {x,z}=g.atlas.ports.find(t=>t.id==='west')
 const s={x,z,yaw:0,L:46,B:12,type:'galley',key:'s'+ship.id,id:ship.id,name:ship.name,crew:12}
 assert.ok(damageBoat(g,p,{s,x,z},10))
 assert.ok(p.standing[ship.round.people]<0)
 assert.equal(p.standing.human,0)
 assert.equal(p.justice.port,'west')
})
test('offences stay local, paying clears one town, time clears the law but leaves the grudge',()=>{
 const {g,p,w}=lake(),port=id=>g.atlas.ports.find(q=>q.id===id)
 reportCrime(g,p,port('west'),'sinking',42,3)
 w.time++;reportCrime(g,p,port('oak'),'piracy',7,2)
 const t=p.justice.towns;assert.equal(t.west.fine,42);assert.equal(t.oak.fine,7)
 p.justice={...paidOff(p.justice),level:0,fine:0}
 tickReputation(g);assert.equal(p.justice.port,'west');assert.equal(t.oak.fine,0)
 const bad={...p.standing};assert.ok(bad.human<0&&bad.elf<0)
 w.time+=10*day;tickReputation(g);assert.equal(p.justice.level,0);assert.deepEqual(p.standing,bad)
})
