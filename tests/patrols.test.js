import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hunts,patrolAt} from '../shared/patrols.js'
import {offset,range} from '../shared/navy.js'
import {reserveAt} from '../shared/reserves.js'
import {World} from '../server/world.js'
import {tickNavy,defeat} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {iceClock} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'

test('Every patrol completes her circuit in open, unrestricted water including both wings and both turns',()=>{
 const g=new World()
 for(const r of hunts)for(let i=0;i<(r.id==='gold'?3:1);i++){
  let old=patrolAt(r,0,i)
  for(let t=.5;t<7200;t+=.5){
   const q=patrolAt(r,t,i)
   assert.ok(!reserveAt(q.x,q.z)&&g.atlas.height(q.x,q.z)<-3,r.name)
   assert.ok(range(old,q)<6,r.name+' jumped at '+t)
   old=q
  }
 }
 assert.equal(patrolAt(hunts[0],600).speed,0)
 assert.ok(patrolAt(hunts[0],1700).speed>0)
})
function watch(r,time=500){
 const g=new World(),p=g.add('hunt','Hunt'),s=p.ship,f=g.w.fleet
 p.travel=null;p.first={s:9};p.atYard=false;g.w.time=time
 const move=d=>Object.assign(s,offset(patrolAt(r,g.w.time),d,0),{active:true,anchor:true,ambush:1e8,grace:1e8})
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 g.helms.get(p.id).calm=0
 const fleet=()=>f.enemies.filter(e=>e.hunt===r.id)
 move(2000);run(1)
 return {g,p,s,f,run,fleet,move}
}
test('The timetable runs without witnesses. Ships only enter beyond sight and keep their own station',()=>{
 for(const r of hunts){
  const {g,s,run,fleet,move}=watch(r)
  assert.equal(fleet().length,r.id==='gold'?3:1)
  const [e]=fleet()
  assert.ok(range(e,s)>1700)
  run(5);assert.ok(range(e,patrolAt(r,g.w.time))<.01)
  move(3100);run(12);assert.equal(fleet().length,0)
  g.w.time+=100
  move(150);run(12);assert.equal(fleet().length,0)
  move(2000);run(12);assert.equal(fleet()[0].id,e.id)
 }
})
test('Pike fires on a real merchant and stopping him earns the trader’s thanks',()=>{
 const {g,p,s,move,fleet,run}=watch(hunts[1],120)
 const e=fleet()[0]
 move(550);run(20)
 assert.ok(e.victim&&g.w.province.damageAtSea?.[e.victim]?.damage>0)
 const gold=p.gold
 defeat(g,e,s)
 assert.ok(p.gold>=gold+hunts[1].bounty+30)
 assert.equal(p.justice?.level||0,0)
})
test('The cutter gives warning, the convoy defends its pay and Crow opens with chain',()=>{
 for(const r of hunts.slice(2)){
  const {g,s,move,fleet,run}=watch(r)
  move(115);run(10)
  if(r.id==='toll')assert.ok(fleet()[0].warned>g.w.time)
  if(r.id==='gold')assert.ok(fleet().length===3&&fleet()[1].free)
  let shot=false
  for(let t=0;t<140;t++){
   run(1)
   if(g.w.fleet.shots.some(b=>b.id<0&&(r.id!=='queen'||b.kind==='chain')))shot=true
  }
  assert.ok(shot,r.name)
  move(620);run(6);assert.ok(fleet().every(o=>!o.aimAt))
 }
})
test('A ship caught in ice stays where she froze',()=>{
 const {g,s,fleet}=watch(hunts[4])
 const e=fleet()[0],before={x:e.x,z:e.z}
 g.w.yearStart=yearStartFor(g.w.time,2,5)
 iceClock(g.atlas,g.w)
 g.w.time+=.1;tickPatrols(g,[s])
 assert.ok(e.iced&&e.speed===0&&range(e,before)===0)
})
test('A crew can pay the cutter once and sail by',async()=>{
 const {navyAction}=await import('../server/navy.js')
 const {g,p,s,move,fleet,run}=watch(hunts[3])
 p.gold=30
 move(160);run(3)
 navyAction(g,p,{op:'toll'});navyAction(g,p,{op:'toll'})
 run(100)
 assert.ok(s.tollUntil>g.w.time&&p.gold===18&&!fleet()[0].aimAt&&s.hp===s.rating)
})
