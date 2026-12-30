import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {coves} from '../shared/anchorages.js'
import {offset,range,specs,supply} from '../shared/navy.js'
import {reserveAt} from '../shared/reserves.js'
import {echoes} from '../shared/echoes.js'
import {defeat,navyAction,tickNavy} from '../server/navy.js'
import {provoke} from '../server/rovers.js'
import {day} from '../shared/traffic.js'

function visit(c,time=700){
 const g=new World(),p=g.add('sail','Sail'),s=p.ship,f=g.w.fleet
 g.w.time=time;p.first={s:9};p.travel=null;p.atYard=false
 Object.assign(s,offset(c,0,-140),{active:true,anchor:true,grace:1e8,ambush:1e8})
 g.helms.get(p.id).calm=0
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 return {g,p,s,f,run}
}
test('The watches have clear approaches outside reserve and historic sites',()=>{
 const g=new World(),bear={x:-19638,z:-774}
 assert.ok(coves.some(c=>range(c,bear)<6000))
 for(const c of coves){
  assert.ok(g.atlas.height(c.x,c.z)>.45&&range(c,bear)>800&&!reserveAt(c.x,c.z))
  for(const e of echoes)if(e.at)assert.ok(Math.hypot(c.x-e.at[0],c.z-e.at[1])>(e.kept?1900:450))
  for(const b of c.berths)for(let i=-12;i<=235;i+=3){
   const q=offset(b,0,-i)
   assert.ok(!reserveAt(q.x,q.z)&&g.atlas.height(q.x,q.z)<-1.6,c.name)
  }
 }
})
test('By day an alarm gets the other ships moving. They break off and leave a distant player alone',()=>{
 for(const c of coves){
  const {g,p,s,f,run}=visit(c)
  s.victories=2;s.hull='brig';supply(s)
  run(1)
  const enemies=f.enemies.filter(e=>e.haven===c.id)
  assert.equal(enemies.length,c.berths.length)
  assert.equal(new Set(enemies.map(e=>e.hull)).size,enemies.length)
  assert.ok(g.w.province.enemies.some(e=>e.group===c.id&&e.name==='Lookout'))
  assert.ok(f.havens[c.id].alarm>g.w.time)
  // Call out the whole watch. A passing ship only draws one pursuer.
  provoke(g,enemies[0],s)
  run(100)
  assert.ok(enemies.every(e=>!e.anchor&&range(e,c.berths[e.post])>.5),c.name)
  assert.ok(enemies.some(e=>e.aimAt||e.ready.deck>g.w.time||s.hp<s.rating||f.shots.length),c.name)
  Object.assign(s,offset(c,0,-610));run(25)
  assert.ok(enemies.every(e=>!e.aimAt))
  p.travel={x:c.x,y:1,z:c.z}
  const hp=s.hp;run(35);assert.equal(s.hp,hp)
 }
})
test('A night watch can be taken intact. The old ship remains, and relief only comes out of sight',()=>{
 const c=coves[0],{g,p,s,f,run}=visit(c,1800)
 run(1)
 const e=f.enemies.find(o=>o.haven===c.id&&!o.post),old=s.uid
 assert.equal(e.crew,1)
 Object.assign(s,offset(e,20,0))
 navyAction(g,p,{op:'board'})
 assert.ok(s.active&&s.hull===e.hull&&p.ships.some(o=>o.uid===old&&!o.active))
 assert.ok(f.havens[c.id].lost[0])
 run(80);assert.ok(f.enemies.some(o=>o.haven===c.id&&!o.anchor))
 const restored=new World(JSON.parse(JSON.stringify(g.save())))
 assert.ok(restored.w.fleet.havens[c.id].lost[0])
 g.w.time+=6*day;run(1)
 assert.equal(f.havens[c.id].round,0)
 const here={x:s.x,z:s.z}
 Object.assign(s,g.atlas.ports[0]);run(8)
 Object.assign(s,here);run(8)
 const next=f.enemies.find(o=>o.haven===c.id&&!o.post)
 assert.notEqual(next.name,e.name);assert.notEqual(next.hull,e.hull)
 defeat(g,next,s)
 assert.ok(f.wrecks.some(q=>q.id===next.id))
})
test('The last guard falls and the chest can be paid only once',()=>{
 const c=coves[1],{g,p,run}=visit(c,1800)
 p.travel={x:c.x,y:1,z:c.z}
 run(1)
 g.w.province.enemies=g.w.province.enemies.filter(o=>o.group!==c.id)
 const gold=p.gold
 run(10)
 assert.ok(g.w.province.encounters[c.id].looted)
 assert.equal(p.gold,gold+c.bounty)
})
