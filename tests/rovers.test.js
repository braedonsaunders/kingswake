import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickNavy,defeat} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {exposed} from '../server/rovers.js'
import {rovers,seaPosts,roverById} from '../shared/rovers.js'
import {offset,range,bearing,supply} from '../shared/navy.js'
import {reserveAt} from '../shared/reserves.js'

function meet(id,hull='brig'){
 const g=new World(),p=g.add('test','Test'),s=p.ship,r=roverById.get(id),f=g.w.fleet
 g.w.time=640;p.first={s:9};p.travel=null;p.atYard=false
 Object.assign(s,{hull,active:true,anchor:true,x:r.x+240,z:r.z,grace:1e9,ambush:1e9})
 supply(s);g.helms.get(p.id).calm=0
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 tickPatrols(g,[s])
 const fleet=f.enemies.filter(e=>e.hunt===id)
 return {g,p,s,r,f,run,fleet,e:fleet[0]}
}
test('Both wings have room to turn on every leg, clear of shore and protected land',()=>{
 const {atlas}=new World()
 for(const p of seaPosts)assert.ok(atlas.height(p.x,p.z)<-3&&!reserveAt(p.x,p.z))
 for(const r of rovers){
  assert.ok(seaPosts.some(p=>p.id===r.home&&range(r,p)<500))
  for(const a of r.stops)for(const b of r.stops)if(a!==b){
   const from={...a,yaw:bearing(a,b)}
   for(let j=-150;j<=150;j+=50)for(let i=0;i<=range(a,b);i+=24){
    const q=offset(from,j,-i)
    assert.ok(atlas.height(q.x,q.z)<-4&&!reserveAt(q.x,q.z),r.name)
   }
  }
 }
})
test('A passing crew gets time to turn back. A green crew beside it is safe from the same guns',()=>{
 const {g,s,e,f,run,fleet}=meet('tongs')
 assert.equal(fleet.length,3)
 const p=g.add('green','Green'),o=p.ship
 p.travel=null;p.first={s:1}
 Object.assign(o,{...offset(s,0,-40),active:true,anchor:true,ambush:1e9})
 g.helms.get(p.id).calm=0
 run(76)
 assert.ok(!exposed(g,e.hunt,s)&&!e.free)
 run(20)
 assert.ok(exposed(g,e.hunt,s)&&e.free)
 assert.ok(!exposed(g,e.hunt,o))
 f.shots.push({x:o.x,z:o.z+2,y:1,age:0,yaw:0,id:e.id,raid:e.hunt,kind:'round',v:100,life:.4,arc:0,dmg:90})
 run(1)
 assert.equal(o.hp,o.rating)
})
test('Smoke breaks the cutter’s hooks and sends her home',()=>{
 const {g,p,s,e,run}=meet('needle')
 p.gold=100
 run(94)
 const beside=()=>Object.assign(s,offset(e,0,-19),{yaw:e.yaw})
 beside();run(1)
 assert.ok(e.hookAt>g.w.time)
 s.shroud=10;run(3)
 assert.ok(!e.hookAt)
 run(110)
 assert.ok(e.run&&e.quiet&&!e.hookAt)
 assert.equal(p.gold,100)
})
test('The cutter cannot rob a swimmer and an armed crew can get its purse back',()=>{
 const {g,p,s,e,run}=meet('needle')
 const beside=()=>Object.assign(s,offset(e,0,-19),{yaw:e.yaw})
 p.gold=100;run(94)
 p.travel={x:s.x,z:s.z,swim:true}
 run(38)
 assert.equal(p.gold,100)
 p.travel=null
 for(let i=0;i<40&&!e.haul;i++){beside();run(1)}
 assert.equal(p.gold,92)
 defeat(g,e,s,true)
 assert.ok(p.gold>=100+roverById.get('needle').bounty)
 assert.equal(g.w.fleet.hunts.needle.lost[0],true)
})

test('A captain in harbour or ashore is never fair game, even with a veteran crew',()=>{
 const {g,p,s,e,run}=meet('needle')
 const port={...g.atlas.ports[0],x:s.x,z:s.z}
 g.atlas.ports.push(port)
 try{
  run(120)
  assert.ok(!exposed(g,e.hunt,s)&&!e.free)
 }finally{g.atlas.ports.pop()}
 p.travel={x:s.x,z:s.z}
 run(120)
 assert.ok(!exposed(g,e.hunt,s)&&!e.free)
})
test('The keeper feeds an anchored crew once and cannot be paid from open water',()=>{
 const {g,p,s}=meet('needle'),tap=seaPosts.find(q=>q.id==='tap')
 p.gold=12;p.hp=45
 const dine=()=>g.action(p,{type:'navy',op:'post',id:'tap'})
 dine()
 assert.equal(p.gold,12)
 Object.assign(s,{x:tap.x+16,z:tap.z,anchor:false})
 dine()
 assert.equal(p.gold,12)
 s.anchor=true;dine();dine()
 assert.equal(p.gold,9)
 assert.equal(p.hp,80)
 assert.ok(s.roundAt>g.w.time&&Object.keys(p.hunts).length>1)
})

import {skiffAction,skiffs} from '../server/skiffs.js'
import {byRoad} from '../shared/marches.js'
import {campPoint} from '../shared/combat.js'
import {stoppedByChain} from '../shared/sluice.js'
test('A long stroke cannot skip the chain. Boats inside can leave, and the cut chain lets both ways through',()=>{
 const g=new World(),p=g.add('row','Rower'),camp=byRoad.get('den-mouth')
 const at=v=>campPoint(camp,30,v),out=at(15),inside=at(3)
 const b=skiffs(g).boat={...out,yaw:camp.facing}
 p.travel={...out,row:'boat',seat:0}
 const row=q=>{
  p.walkAt=g.w.time-10
  skiffAction(g,p,{op:'move',...q,yaw:b.yaw,look:0,pitch:0})
 }
 row(inside)
 assert.equal(range(b,out),0)
 assert.equal(p.travel.row,'boat')
 assert.equal(p.hp,100)
 Object.assign(b,inside);row(out)
 assert.ok(range(b,out)<.001)
 assert.ok(stoppedByChain(g.w.province,b,inside,{L:14,B:4}))
 g.w.province.encounters[camp.id]={cut:true}
 row(inside)
 assert.ok(range(b,inside)<.001)
 row(out)
 assert.ok(range(b,out)<.001)
})
