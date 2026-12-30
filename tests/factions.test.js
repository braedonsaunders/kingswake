import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {camps,byRoad} from '../shared/marches.js'
import {companies} from '../shared/factions.js'
import {DAY} from '../shared/holds.js'
import {campPoint} from '../shared/combat.js'
import {occupy} from '../server/outlaws.js'
import {outlawOps} from '../server/combat.js'
import {taken,reoccupy,support,muster} from '../server/factions.js'

test('the sea and the land have the same friends, even after loading an old lake',()=>{
 const old=new World().save()
 delete old.w.factions
 const world=new World(old),p=world.add('a','One'),q=world.add('b','Two'),r=world.add('c','Three')
 world.w.clans=[{id:17,with:[p.id,q.id],lead:p.id,asked:[]}]
 world.factionEvent(p,'chain','payroll')
 assert.equal(world.factionStanding(q,'chain').mood,-18)
 assert.equal(world.factionStanding(r,'chain').mood,0)
 assert.ok(world.factionStanding(q,'gull').mood>0)
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(copy.factionStanding(q,'chain').mood,-18)
})
test('the watch returns at a price until its headquarters falls, then the last flag goes for good',()=>{
 const events=[],world=new World(undefined,m=>events.push(m)),p=world.add('a','One'),w=world.w
 for(const f of companies){
  const home=byRoad.get(f.seat),list=camps.filter(c=>c.faction===f.id&&c!==home),s=w.factions[f.id]
  assert.equal(home.faction,f.id)
  assert.equal(list.length+1,s.held)
  const clear=c=>{
   const e=w.province.encounters[c.id]
   e.cleared=true;taken(world.marches,c,p)
   return e
  }
  const first=list.shift(),stores=s.stores
  reoccupy(world.marches,first,clear(first))
  assert.ok(s.stores<stores&&w.province.encounters[first.id].broken)
  const base=clear(home)
  reoccupy(world.marches,home,base)
  assert.equal(base.cleared,true)
  assert.ok(!s.gone)
  for(const c of list)clear(c)
  assert.ok(s.gone)
  assert.equal(s.held,0)
  assert.ok(w.province.encounters[first.id].cleared)
 }
 assert.equal(events.filter(m=>m.ev==='fallen').length,5)
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 copy.add('a','One');copy.w.time+=10*DAY;muster(copy)
 for(const s of Object.values(copy.w.factions))assert.ok(s.gone&&!s.men&&!s.held)
})
test('every camp has a viable watch and the two specialists can be interrupted',()=>{
 const world=new World(),p=world.add('a','One'),a=world.marches
 world.w.time=550
 for(const c of camps.filter(c=>c.size)){
  const q=p.travel={...campPoint(c,0,32),id:p.id,yaw:-c.facing,hp:100}
  q.y=a.t.height(q.x,q.z)
  occupy(a,c,[q],outlawOps)
  const crew=a.w.enemies.filter(e=>e.group===c.id)
  assert.ok(crew.length,c.id)
  const horn=crew.find(e=>e.special==='bugler'),medic=crew.find(e=>e.special==='medic')
  assert.ok(medic&&horn,c.id)
  assert.ok(support(a,horn,q,crew,outlawOps))
  a.strike(horn,q,1)
  assert.ok(horn.spent&&!horn.working)
  Object.assign(horn,{x:medic.x,z:medic.z,hp:10})
  assert.ok(support(a,medic,q,crew,outlawOps))
  assert.equal(horn.hp,10)
  world.w.time+=2.1
  support(a,medic,q,crew,outlawOps)
  assert.equal(horn.hp,45)
 }
})
