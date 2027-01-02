import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hunts,patrolAt,formation} from '../shared/patrols.js'
import {offset,range,supply} from '../shared/navy.js'
import {reserveAt} from '../shared/reserves.js'
import {World} from './sailors.js'
import {tickNavy,defeat} from '../server/navy.js'
import {tickPatrols} from '../server/patrols.js'
import {iceClock} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'

test('Every patrol completes her circuit in open, unrestricted water including both wings and both turns',()=>{
 const g=new World()
 for(const r of hunts)for(let i=0;i<(formation(r));i++){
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
function watch(r,time=500,victories=2){
 const g=new World(),p=g.add('hunt','Hunt'),s=p.ship,f=g.w.fleet
 p.travel=null;p.shipless=false;p.atYard=false;g.w.time=time;s.victories=victories
 if(victories){s.hull='brig';supply(s)}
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
  assert.equal(fleet().length,formation(r))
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
 const {g,p,s,move,fleet,run}=watch(hunts[1],900)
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
test('The Keel-Ripper fights on without sails, loses her guns and leaves Urvek to defend the colours',async()=>{
 const {alongside}=await import('../server/boarders.js')
 const {boardable,specs}=await import('../shared/navy.js')
 const r=hunts.find(h=>h.id==='warden'),{g,p,s,run,fleet,move}=watch(r)
 const [e,a,b]=fleet()
 assert.equal(a.hull,'brig');assert.equal(b.hull,'brig')
 assert.equal(e.hull,'twodeck')
 assert.equal(e.hp,1485);assert.equal(specs(e).hands,76)
 move(125);run(3)
 assert.equal(e.phase,'rig')
 e.rig=0;run(3)
 assert.equal(boardable(e),false);assert.equal(e.phase,'guns')
 e.crew=9;run(2)
 assert.ok(boardable(e)&&e.struck)
 for(const o of [a,b])defeat(g,o,s)
 assert.ok(!s.owned.includes('warden'))
 Object.assign(s,offset(e,38,0),{speed:0,anchor:true})
 g.action(p,{type:'navy',op:'board'})
 assert.equal(s.board?.enemy,e.id)
 for(let i=0;i<200&&!alongside(s,e);i++)g.tick()
 assert.ok(alongside(s,e))
 g.action(p,{type:'boarders',op:'storm'})
 const crew=g.w.province.enemies.filter(o=>o.group==='ship:'+e.id)
 assert.equal(crew.length,6)
 assert.equal(crew.filter(o=>o.wave===2&&o.waits>g.w.time).length,2)
 const master=crew.find(o=>o.danger==='blade')
 assert.equal(crew.filter(o=>o.people==='gral').length,5)
 assert.ok(crew.some(o=>o.people==='human'&&o.name==='Abel Flint'))
 assert.ok(master?.flagCaptain&&master.plate>16&&master.helm&&master.people==='gral'&&master.name==='Captain Urvek')
 for(const o of crew)if(o!==master)o.hp=0
 g.tick()
 assert.ok(!s.board.clear)
 master.hp=0;g.tick();g.tick()
 assert.ok(s.board.clear)
 const {hullPlan}=await import('../shared/hullDeck.js')
 Object.assign(p.travel.deck,hullPlan(e.hull).colours)
 const gold=p.gold
 g.action(p,{type:'boarders',op:'colours'})
 assert.ok(!s.board&&s.owned.includes('warden')&&p.gold>=gold+r.bounty)
 assert.ok(g.w.fleet.hunts.warden.lost[0])
})
test('grape is screened by the upper deck until round shot breaks the battery',async()=>{
 const {supply,boardable,design,estimate,hulls}=await import('../shared/navy.js')
 const r=hunts.find(h=>h.id==='warden'),{g,p,s,run,fleet}=watch(r)
 const [e,a,b]=fleet()
 for(const o of [a,b])defeat(g,o,s)
 assert.equal(estimate(s,design(e)),null)
 assert.ok(!Object.keys(hulls).includes('twodeck'))
 s.hull='frigate';s.fit.frame='iron'
 supply(s)
 Object.assign(s,offset(e,-65,0),{yaw:e.yaw,speed:0,anchor:true})
 const fire=ammo=>{
  s.ammo=ammo
  g.action(p,{type:'navy',op:'fire',bank:'right',target:e})
  run(16)
 }
 fire('grape')
 assert.equal(e.crew,76)
 assert.ok(e.hp<e.rating&&e.hp>e.rating-12)
 e.hp=Math.floor(e.rating*.5)
 while(g.w.time<s.ready.right)run(1)
 const crew=e.crew
 fire('grape')
 assert.equal(e.phase,'hot')
 assert.ok(e.crew<crew&&!boardable(e))
 assert.ok(g.w.fleet.shots.some(b=>b.id===e.id&&b.i>=11&&b.kind==='hot')||s.fire>0)
 run(18)
 assert.equal(s.embers,e.id)
 run(95)
 assert.ok(s.fire>0)
 s.order='pump'
 run(32)
 assert.equal(s.fire,0)
})
test('the marines can take the waist, but Urvek still guards the quarterdeck',async()=>{
 const {alongside}=await import('../server/boarders.js')
 const r=hunts.find(h=>h.id==='warden'),{g,p,s,fleet}=watch(r)
 const [e,a,b]=fleet()
 for(const o of [a,b])defeat(g,o,s)
 e.crew=3
 Object.assign(s,offset(e,40,0),{speed:0,anchor:true})
 const order=(op,choice)=>g.action(p,{type:'navy',op,choice})
 order('board')
 for(let i=0;i<200&&!alongside(s,e);i++)g.tick()
 order('marines')
 for(let i=0;i<400&&s.board?.how==='marines';i++){
  g.tick()
  if(s.board)order('fight',s.board.stance)
 }
 assert.ok(s.board?.duel&&!e.dead)
 g.action(p,{type:'boarders',op:'storm'})
 const alive=g.w.province.enemies.filter(o=>o.group==='ship:'+e.id)
 assert.equal(alive.length,5)
 assert.ok(alive.some(o=>o.flagCaptain))
})
test('the lower guns hold their aim, take time to reload and leave both ends exposed',async()=>{
 const {lowerBattery,lineHit,screen}=await import('../server/warden.js')
 const {g,s,fleet}=watch(hunts.find(h=>h.id==='warden'))
 const [e,a]=fleet(),side=offset(e,80,0),stern=offset(e,0,80)
 Object.assign(s,side,{speed:0,anchor:true})
 const salvo=[],aim=()=>lowerBattery(g,e,s,(world,h,bank,q)=>salvo.push(q))
 aim()
 assert.ok(e.lowerAt>g.w.time+2)
 g.w.time+=2
 Object.assign(s,offset(e,80,14))
 aim()
 assert.equal(salvo.length,0)
 g.w.time++
 aim()
 assert.equal(salvo.length,1)
 assert.ok(range(salvo[0],side)<.01)
 g.w.time+=16
 aim()
 assert.equal(e.lowerAt,0)
 const damage=q=>lineHit(e,'round',q.x,q.z,100)
 assert.ok(damage(stern)>damage(side)*3&&damage(offset(e,0,-80))>damage(side)*3)
 Object.assign(a,offset(s,20,0))
 screen(g,a,s,0)
 g.w.time+=4
 screen(g,a,s,0)
 assert.ok(a.hookAt>g.w.time)
 Object.assign(s,{anchor:false,speed:8})
 g.w.time+=4
 assert.ok(!screen(g,a,s,0).raid)
 assert.equal(a.hookAt,0)
})

test('A first Tern at anchor gets a hail and a clear passage past each patrol',()=>{
 for(const r of hunts){
  const {g,s,move,fleet,run}=watch(r,500,0)
  const calls=[]
  g.msg=t=>{if(t.includes('worth the powder'))calls.push(t)}
  move(124);run(160)
  assert.equal(s.hp,s.rating,r.name)
  assert.equal(calls.length,1,r.name)
  assert.ok(fleet().every(o=>!o.aimAt&&!o.chasing),r.name)
 }
})

test('hunt and capture notices match each purse, including change, shipmates and the capture bonus',()=>{
 for(const size of [1,2,3]){
  const {g,p,s,fleet}=watch(hunts[0]),e=fleet()[0]
  const hands=[p],notes=[]
  for(let i=1;i<size;i++){
   const q=g.add('mate'+i,'Mate '+i)
   q.own=q.ship;q.ship=s;q.mate=p.id;q.travel=null
   hands.push(q)
  }
  for(const hand of hands)hand.gold=.001
  g.msg=(text,sound,only)=>notes.push({text,sound,only})
  defeat(g,e,s,true)
  for(const hand of hands){
   const paid=notes.filter(m=>m.only===hand.id&&/defeated\.|Prize taken/.test(m.text))
   assert.equal(paid.length,2,JSON.stringify(paid))
   const total=paid.reduce((sum,m)=>sum+Number(m.text.match(/(\d+) silver/)[1]),0)
   assert.equal(Math.round(hand.gold*1000),total*100+1)
  }
  const copy=new World(JSON.parse(JSON.stringify(g.save())))
  for(const hand of hands)assert.equal(copy.people[hand===p?'hunt':'mate'+hands.indexOf(hand)].gold,hand.gold)
 }
})
