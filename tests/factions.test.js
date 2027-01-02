import {walkable} from '../shared/lakeside.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {camps,byRoad} from '../shared/marches.js'
import {companies,commission,terms,companyVoice} from '../shared/factions.js'
import {DAY} from '../shared/holds.js'
import {campPoint} from '../shared/combat.js'
import {rope} from '../shared/bell.js'
import {prisonerPoint} from '../shared/campLife.js'
import {occupy,cutRope,freePrisoner} from '../server/outlaws.js'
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
  const deputy=w.province.encounters[home.id]
  assert.equal(deputy.round,1)
  deputy.cleared=true
  reoccupy(world.marches,home,deputy)
  assert.equal(w.province.encounters[home.id],deputy)
  assert.ok(!s.gone)
  for(const c of list)clear(c)
  assert.ok(s.gone)
  assert.equal(s.held,0)
  if(f.id==='pines'||f.id==='cinder'){
   const hero={...campPoint(home,0,18),id:p.id}
   occupy(world.marches,home,[hero],outlawOps)
   if(f.id==='cinder')assert.ok(deputy.nest&&deputy.gunSpiked)
   else{
    const first=w.time
    w.time+=5
    occupy(world.marches,home,[hero],outlawOps)
    assert.equal(deputy.shift,first)
   }
  }
  assert.ok(w.province.encounters[first.id].cleared)
 }
 const ends=events.filter(m=>m.ev==='fallen')
 assert.equal(ends.length,5)
 assert.deepEqual(ends.map(m=>m.last),[false,false,false,false,true])
 for(const m of ends){
  const s=w.factions[m.faction]
  assert.equal(m.camp,s.last)
  assert.equal(s.by,p.id)
  assert.ok(w.rumours.some(o=>o.text.includes(byRoad.get(s.last).name)))
 }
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

import {tickHolds,hearths,prepareHolds} from '../server/holds.js'
import {tickMarches} from '../server/marches.js'
import {assaults} from '../shared/raids.js'
import {struckRaid,boatAt} from '../server/raids.js'
function town(){
 const world=new World(),p=world.add('a','One'),{w}=world,v=w.province
 p.travel={x:-18350,z:2237,y:world.atlas.height(-18350,2237),yaw:0,pitch:0,steps:0}
 p.goods.wood=2
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x:-18350,z:2231,r:0})
 const h=v.holds[0],d=v.hearths[h.id]
 const step=(n,until)=>{
  for(let i=0;i<n*10;i++){
   w.time=Math.round((w.time+.1)*10)/10;tickHolds(world);tickMarches(world)
   if(until?.())return true
  }
  return false
 }
 step(300,()=>d.folk.length>=2)
 while(d.folk.length<5)d.folk.push({...d.folk[0],id:1000+d.folk.length,n:'Guard',j:0,h:0})
 d.boat=null;d.next=d.callAt=1e9;w.time=DAY+300;d.raidAt=w.time
 Object.assign(d.stock,{gold:100,wood:80,food:80,stone:60})
 h.grade=1
 const call=()=>hearths(world)[h.id].call
 return {world,w,v,h,p,d,step,call}
}
test('a new fire stays quiet, a reprisal waits for an answer and a visitor cannot give one',()=>{
 const {world,w,h,p,d,step,call}=town()
 h.grade=0;world.factionEvent(p,'chain','payroll');step(10)
 assert.ok(!h.warning&&!call())
 h.grade=1;step(6)
 assert.equal(h.warning.id,'chain')
 assert.equal(h.warning.cause,'payroll')
 world.factionEvent(p,'chain','strike')
 assert.equal(h.warning.cause,'payroll')
 const q=world.add('q','Visitor'),reply={type:'hold',hold:h.id,op:'parley',company:'chain',say:'talk'}
 world.action(q,reply)
 assert.ok(h.warning)
 const before=d.stock.gold
 world.action(p,reply)
 assert.ok(!h.warning&&d.raidAt>w.time+DAY&&!call())
 assert.equal(d.stock.gold,before)
})
test('each wave has a warning and a boat that can be intercepted',()=>{
 const {world,w,h,p,d,step,call}=town()
 world.factionEvent(p,'chain','strike')
 const r=w.factions.chain.ties['p'+p.id]
 for(let i=0;i<assaults.length;i++){
  w.time=(Math.floor(w.time/DAY)+1)*DAY+300;d.raidAt=w.time
  assert.ok(step(8,()=>h.warning),i)
  assert.equal(h.warning.stage,i)
  const {side,tactic,landing}=h.warning,previous=d.raid?.last
  if(i===5)assert.ok(h.warning.camp)
  w.time=d.raidAt
  assert.ok(step(60,()=>call()?.k==='raid'),i)
  assert.equal(call().stage,i)
  if(i){
   assert.deepEqual(d.raid.last,{side,tactic})
   assert.notDeepEqual(d.raid.last,previous)
   assert.deepEqual(d.boat.p.slice(-2),[landing.x,landing.z].map(n=>Math.round(n*10)/10))
  }
  const at=boatAt(d.boat,w.time)
  assert.ok(struckRaid(world,null,{x:at.x,z:at.z}))
  assert.equal(r.step,Math.min(6,i+1))
  step(55,()=>!call()&&!d.boat)
 }
})
test('disconnect with a stranger in town and reload with goods in transit both return the sacks',()=>{
 const {world,h,p,d,w,step,call}=town()
 const other=world.add('q','Visitor')
 other.travel={...p.travel}
 assert.ok(step(8,()=>h.warning))
 w.time=h.warning.at-35
 assert.ok(step(60,()=>call()?.k==='raid'))
 assert.equal(call().faction,'grubb')
 assert.ok(step(200,()=>call()?.st==='talk'))
 const boss=w.province.enemies.find(e=>e.id===call().boss)
 assert.equal(boss.name,'Captain Grubb')
 Object.assign(p.travel,{x:boss.x,z:boss.z+1})
 world.action(p,{type:'hold',hold:h.id,op:'raid',say:'fight'})
 p.travel.x=h.x+70;other.travel.x=h.x+75
 assert.ok(step(160,()=>d.sacks&&Object.values(d.sacks).some(n=>n>0)))
 const [k,n]=Object.entries(d.sacks).find(([,n])=>n>0),back=d.stock[k]+n
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 prepareHolds(copy)
 assert.equal(copy.w.province.hearths[h.id].stock[k],back)
 world.remove(p)
 step(.1)
 assert.equal(d.stock[k],back)
 assert.ok(!call()&&!h.warning&&!d.boat)
})

test('a swimmer can board the Red Sluice jetty and reach the yard through a gap',()=>{
 const world=new World(),c=byRoad.get('den-mouth'),v=world.w.province
 const p={...campPoint(c,36.4,0),y:-.59,swim:true,depth:0}
 for(let i=0;i<100;i++){
  const u=36.2-i*.23,{x,z}=campPoint(c,u,0)
  assert.ok(walkable(world.atlas,p,x,z,v,false),'jetty '+u)
  if(u>25)assert.equal(p.y,.44)
 }
 assert.ok(!p.swim&&p.y>0)
})

test('both portals and the two underground rooms of the Second Shaft connect on foot',()=>{
 const world=new World(),c=byRoad.get('den-mine'),v=world.w.province
 const p={...campPoint(c,0,-9),y:4.25}
 const to=(s,u=0)=>{
  const {x,z}=campPoint(c,u,-s)
  assert.ok(walkable(world.atlas,p,x,z,v,false),'shaft '+[s,u,p.y])
 }
 for(let i=90;i<=470;i++){
  to(i/10)
  if(i===250||i===310){
   const side=i===250?1:-1
   for(let j=1;j<=90;j++)to(i/10,side*j/10)
   assert.equal(p.cave,'secondShaft')
   assert.ok(p.y>.2&&p.y<.7)
   for(let j=89;j>=0;j--)to(i/10,side*j/10)
  }
 }
 assert.ok(!p.cave&&p.y>3)
 for(let i=469;i>=90;i--)to(i/10)
 assert.ok(!p.cave&&p.y>4)
})

test('two allies striking the same guard each lose their own pact and bring a reprisal forward',()=>{
 const {world,w,p,d,step,h}=town(),visitor=world.add('b','Two'),s=w.factions.pines
 const e={faction:'pines',id:872,hp:100}
 d.raidAt=w.time+DAY
 for(const q of [visitor,p]){
  s.ties['p'+q.id]={ally:true,mood:30,step:0}
  world.marches.strike(e,q,1)
  assert.ok(!world.factionStanding(q,'pines').ally)
  assert.equal(d.raidAt,w.time+(q===visitor?DAY:180))
 }
 step(45,()=>h.warning)
 assert.equal(h.warning.id,'pines')
})

test('a rival can occupy one empty hideout after three days, without taking the roads or reviving its old owners',()=>{
 const world=new World(),p=world.add('a','One'),{w}=world
 w.time=500
 for(const c of camps.filter(c=>c.faction==='gull')){
  const e=w.province.encounters[c.id]
  e.cleared=e.looted=true
  taken(world.marches,c,p)
 }
 const s=w.factions.gull
 assert.ok(s.gone)
 w.time+=2*DAY;muster(world);assert.ok(!s.inroad)
 w.time+=DAY;muster(world)
 const c=byRoad.get(s.inroad),state=w.province.encounters[c.id]
 assert.equal(state.garrison,'grubb')
 assert.ok(c.radius&&c.id!=='den-wreck')
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(copy.w.factions.gull.held,0)
 assert.equal(copy.w.factions.grubb.held,w.factions.grubb.held)
 const q=p.travel={...campPoint(c,0,32),id:p.id,yaw:-c.facing,hp:100}
 q.y=world.atlas.height(q.x,q.z)
 occupy(world.marches,c,[q],outlawOps)
 assert.ok(w.province.enemies.some(e=>e.group===c.id&&e.faction==='grubb'))
})

test('taking down the handler lets the yard dog escape',()=>{
 const world=new World(),p=world.add('a','One'),c=byRoad.get('den-mill')
 const q=p.travel={...campPoint(c,0,17),id:p.id,yaw:-c.facing,hp:100}
 q.y=world.atlas.height(q.x,q.z)
 world.w.time=700
 const step=()=>occupy(world.marches,c,[q],outlawOps)
 step()
 const crew=world.w.province.enemies.filter(e=>e.group===c.id)
 const dog=crew.find(e=>e.beast),handler=crew.find(e=>e.special==='handler')
 world.marches.strike(handler,q,handler.hp)
 world.w.time+=.1;step()
 assert.ok(dog.fled&&dog.hp>0&&!dog.wind)
})

test('a district cleared on an older lake does not need a second last battle',()=>{
 const old=new World().save()
 delete old.w.factions
 for(const c of camps)if(c.faction==='chain'){
  old.w.province.encounters[c.id]={cleared:true,looted:false,back:500}
 }
 const restored=new World(old),v=restored.w.province
 assert.ok(restored.w.factions.chain.gone)
 const seat=v.encounters['den-mouth']
 assert.equal(seat.looted,false)
 assert.equal(seat.back,undefined)
 assert.ok(seat.spawned)
})

test('cutting the quarry bell frees its captive once and costs the Gulls a hand',()=>{
 const world=new World(),p=world.add('a','One'),g=world.marches,c=byRoad.get('den-quarry')
 const s=g.w.encounters[c.id],q={id:p.id,...rope(c)},company=world.w.factions[c.faction]
 q.y=g.t.height(q.x,q.z)
 s.spawned=true
 const men=company.men
 assert.ok(cutRope(g,q,2,()=>true,[c]))
 assert.ok(s.freed&&s.cut)
 assert.ok(!cutRope(g,q,2,()=>true,[c]))
 assert.equal(company.men,men-1)
})

test('a first boat waits a full lake day and cannot launch on the strength of a visitor',()=>{
 const {world,w,p,h,d,step,call}=town(),home={...p.travel}
 const guest=world.add('z','Visitor')
 guest.travel={...home}
 p.travel.x+=180
 step(10);assert.ok(!h.warning&&!call())
 Object.assign(p.travel,home)
 assert.ok(step(8,()=>h.warning))
 assert.equal(h.warning.at-w.time,DAY)
 w.time=h.warning.at-10
 step(9);assert.ok(!call())
 p.travel.x+=180
 step(16);assert.ok(!call()&&!d.boat)
 Object.assign(p.travel,home)
 assert.ok(step(8,()=>call()))
 assert.equal(call().size,2)
 assert.ok(step(200,()=>call()?.st==='talk'))
 assert.ok(w.province.enemies.find(e=>e.id===call().boss).hp<=87)
})

test('a first reprisal saved under the old rules gets a day of notice and no siege camp',()=>{
 const {w,h,d,step,call}=town()
 h.warning={id:'pines',stage:5,price:80,at:w.time,camp:{x:h.x+49,z:h.z}}
 d.soon=1
 assert.ok(step(8,()=>h.warning?.first))
 assert.equal(h.warning.id,'pines')
 assert.equal(h.warning.stage,0)
 assert.ok(!h.warning.camp)
 assert.equal(d.raidAt,h.warning.at)
 assert.ok(d.raidAt>=w.time+DAY)
 const due=d.raidAt
 step(10)
 assert.equal(d.raidAt,due)
 assert.ok(!call()&&!d.boat)
})

test('a quarrel at sea belongs to both companies, survives a save and buys two days of peace',()=>{
 const world=new World(),pair=['chain','grubb']
 assert.equal(world.companyStanding(...pair).grudge,2)
 world.companyEvent(...pair,'fight')
 assert.equal(world.companyStanding('grubb','chain').grudge,3)
 world.companyEvent('grubb','chain','peace')
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(copy.companyStanding(...pair),{grudge:1,truce:world.w.time+2*DAY})
 copy.companyEvent(...pair,'fight')
 assert.equal(copy.companyStanding('grubb','chain').truce,0)
 copy.companyEvent(...pair,'trade')
 assert.equal(copy.companyStanding(...pair).grudge,1)
})
test('one day makes one story with no catch-up, no village losses and separate memories at the inn',()=>{
 const {world,w,h,d,p}=town(),q=world.add('second','Second')
 const saved=JSON.stringify([h,d])
 w.time=DAY*6+100
 muster(world)
 const one=JSON.stringify(w.factions)
 muster(world)
 assert.equal(JSON.stringify(w.factions),one)
 assert.equal(JSON.stringify([h,d]),saved)
 assert.equal(w.rumours.length,1)
 assert.equal(w.quarrel.kind,'trade')
 const first=w.quarrel.text
 world.rumour('A sail.');world.rumour('A sail.')
 assert.equal(world.readRumour(p),'A sail.')
 assert.equal(world.readRumour(q),'A sail.')
 assert.equal(world.readRumour(p),first)
 assert.equal(world.readRumour(p),'')
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 assert.equal(copy.readRumour(copy.add('a','One')),'')
 assert.equal(copy.readRumour(copy.add('second','Second')),first)
 const idle=new World()
 idle.w.time=DAY*20;muster(idle)
 idle.add('guest','Guest');muster(idle)
 assert.equal(idle.w.rumours.length,0)
 idle.w.time+=DAY;muster(idle)
 assert.equal(idle.w.rumours.length,1)
})
test('an unpaid watch leaves with its cook and a fight leaves smoke over a real camp',()=>{
 const world=new World(),{w}=world
 world.add('a','One')
 w.time=DAY+100;muster(world)
 assert.equal(w.quarrel.kind,'fight')
 assert.ok(byRoad.get(w.quarrel.camp))
 const s=w.factions.grubb
 s.stores=0;s.men=60
 w.time=DAY*2+100;muster(world)
 assert.equal(w.quarrel.kind,'split')
 assert.equal(w.quarrel.a,'grubb')
 assert.equal(s.men,55)
 assert.ok(s.split>2)
})
test('a claim passes over an occupied site and keeps the defeated home district broken',()=>{
 const world=new World(),{w}=world,p=world.add('a','One'),c=byRoad.get('den-timber')
 const e=w.province.encounters[c.id]
 e.cleared=e.looted=e.broken=true
 w.factions.cinder.held--
 p.travel={...campPoint(c,0,9),y:2}
 w.time=DAY+100;muster(world)
 assert.equal(e.garrison,undefined)
 p.travel=null
 w.time=6*DAY+100;muster(world)
 const claimed=w.province.encounters[c.id]
 assert.equal(claimed.garrison,'pines')
 assert.ok(claimed.broken&&!claimed.cleared)
 assert.equal(w.quarrel.kind,'claim')
})

test('scouts choose from the defences they saw and cannot change their minds on the water',()=>{
 const {world,w,h,p,d,v,step,call}=town()
 d.raid={n:1,won:0}
 world.factionEvent(p,'cinder','strike')
 const wall={kind:'wall',id:72,x:h.x+9,z:h.z+5,done:true,r:0,y:2,owner:p.id}
 v.builds.push(wall)
 for(const [stage,kind,tactic] of [[1,'arch','gate'],[2,'wall','climb'],[3,'wall','powder'],[5,'wall','ram'],[4,'wall','torch']]){
  wall.kind=kind
  w.factions.cinder.ties['p'+p.id].step=stage
  d.raidAt=w.time+110
  assert.ok(step(8,()=>h.warning))
  assert.equal(h.warning.tactic,tactic)
  assert.equal(h.warning.target,wall.id)
  if(stage!==4)delete h.warning
 }
 v.builds.splice(v.builds.indexOf(wall),1)
 w.time=h.warning.at
 assert.ok(step(8,()=>call()))
 assert.equal(d.raid.last.tactic,'torch')
 assert.ok(step(200,()=>call()?.st==='talk'))
 assert.ok(v.enemies.some(e=>e.special==='torch'))
})

const message=(world,p,h,company,say,target)=>world.action(p,{type:'hold',op:'company',hold:h.id,company,say,target})
test('a season belongs to the founding clan and even a second shot breaks one signature',()=>{
 const {world,p,h,d,w,step}=town(),q=world.add('b','Two')
 w.clans=[{id:9,with:[p.id,q.id],lead:p.id,asked:[]}]
 world.factionEvent(p,'gull','strike')
 assert.ok(step(8,()=>h.warning))
 d.stock.gold=terms.season*2
 message(world,p,h,'grubb','season')
 assert.equal(d.stock.gold,terms.season)
 assert.ok(!h.warning)
 message(world,p,h,'gull','season')
 assert.equal(d.stock.gold,terms.season)
 for(const f of companies)assert.equal(world.factionStanding(q,f.id).truce,w.time+36*DAY)
 world.factionEvent(q,'gull','strike')
 assert.equal(world.factionStanding(p,'gull').truce,0)
 assert.equal(world.factionStanding(p,'gull').grudge,1)
 assert.ok(world.factionStanding(p,'chain').truce>w.time)
})
test('tips reach only the named cart and cannot send a crew against itself or a treaty',()=>{
 const {world,p,h,w}=town(),s=w.factions.gull,before=s.men
 for(const id of ['gull','nothing','constructor'])message(world,p,h,'gull','tip',id)
 world.companyEvent('gull','chain','peace')
 message(world,p,h,'gull','tip','chain')
 assert.equal(s.men,before)
 message(world,p,h,'gull','tip','pines')
 assert.equal(s.men,before-3)
 assert.ok(world.factionStanding(p,'pines').grudge)
 assert.equal(world.factionStanding(p,'chain').grudge,0)
 assert.equal(world.companyStanding('gull','pines').grudge,1)
})
test('a clan has one commission and gets paid once, at the named post',()=>{
 const {world,p,h,w}=town(),q=world.add('b','Two')
 w.clans=[{id:9,with:[p.id,q.id],lead:p.id,asked:[]}]
 const f=companies[0],j=commission(w,f,camps)
 assert.equal(j.op,'payroll')
 const deal=()=>world.factionStanding(p,f.id).job
 message(world,p,h,f.id,'job','fake')
 assert.ok(!deal())
 message(world,p,h,f.id,'job',j.camp)
 message(world,p,h,'pines','job',commission(w,companies[1],camps).camp)
 assert.ok(deal()&&!world.factionStanding(q,'pines').job)
 world.factionEvent(p,j.against,j.op)
 assert.ok(deal())
 const gold=q.gold
 world.marches.spoils(byRoad.get(j.camp),q,{marks:2,goods:{}})
 assert.equal(q.gold,gold+2+terms.fee)
 assert.ok(!deal()&&world.factionStanding(q,f.id).mood>0&&world.factionStanding(p,j.against).grudge>0)
 world.factionEvent(q,j.against,j.op,j.camp)
 assert.equal(q.gold,gold+2+terms.fee)
})
test('a doubtful ally misses one signal and then sends a bow to the fire',()=>{
 const {world,p,h,w,d,v,step,call}=town()
 w.factions.pines.ties['p'+p.id]={ally:true,mood:28,step:0}
 for(const first of [true,false]){
  assert.ok(step(10,()=>h.warning))
  assert.equal(h.warning.friend,'pines')
  assert.equal(h.warning.doubt,first)
  w.time=h.warning.at
  assert.ok(step(10,()=>call()))
  if(first){
   assert.ok(!call().aid)
   assert.ok(struckRaid(world,null,boatAt(d.boat,w.time)))
   step(60,()=>!call()&&!d.boat)
   w.time=(Math.floor(w.time/DAY)+1)*DAY+300;d.raidAt=w.time
  }
 }
 assert.equal(call().aid.faction,'pines')
 assert.ok(step(180,()=>call()?.st==='talk'))
 const boss=v.enemies.find(e=>e.id===call().boss)
 Object.assign(p.travel,{x:boss.x,z:boss.z+1})
 world.action(p,{type:'hold',hold:h.id,op:'raid',say:'fight'})
 assert.ok(step(20,()=>call()?.aid?.shot>w.time+3))
})

test('a year on the lake without taking sides still produces splits, truces and new fights',()=>{
 const world=new World(),{w}=world
 world.add('a','One')
 const events=new Set()
 for(let day=1;day<=144;day++){
  w.time=DAY*day+10;muster(world)
  events.add(w.quarrel?.kind)
  assert.ok(w.rumours.length<=8)
  for(const s of Object.values(w.factions))assert.ok(!s.gone&&s.men>=0&&s.stores>=0)
  if(day===108)events.delete('fight')
 }
 for(const k of ['split','trade','fight','peace'])assert.ok(events.has(k),k)
})

test('a captive brought out alive settles the right debt and a late rescue earns only the ordinary reward',()=>{
 for(const late of [false,true]){
  const {world,w,v,p,h}=town(),f=companies.find(o=>o.id==='pines')
  const j=commission(w,f,camps),c=byRoad.get(j.camp)
  assert.equal(j.op,'rescue')
  message(world,p,h,f.id,'job',j.camp)
  const copy=new World(JSON.parse(JSON.stringify(world.save()))),who=copy.add('a','One')
  const job=copy.factionStanding(who,f.id).job
  assert.equal(job.camp,c.id)
  if(late)copy.w.time=job.until+1
  const before=who.gold
  copy.w.province.encounters[c.id].spawned=true
  assert.ok(freePrisoner(copy.marches,{id:who.id,...prisonerPoint(c)},c.id))
  assert.equal(who.gold-before,12+(c.rank||1)*6+(late?0:terms.fee))
  assert.ok(copy.factionStanding(who,j.against).grudge)
  assert.ok(!v.encounters[c.id].freed)
 }
})

import {Director} from '../src/audioDirector.js'
test('two listeners hear the same hand boast, spot them and attack in a single voice',()=>{
 const voices=new Set()
 for(const f of companies)for(let id=1;id<=3;id++){
  const hear=()=>{
   const said=[],d=new Director({warm(){},bark(who,event){said.push({who,event})}})
   const p={id:33,x:0,z:0},e={id,group:f.seat,faction:f.id,hp:100,x:4,z:0,act:'warm'}
   const g={p,w:{time:0}},tick=()=>d.land(g,p,{enemies:[e]},g.w.time,true)
   tick();g.w.time+=27;tick();g.w.time+=27;tick()
   e.target=p.id;tick();e.wind=55;tick()
   return said
  }
  const log=hear()
  assert.deepEqual(log,hear())
  assert.deepEqual(log,['boast','idle','seen','attack'].map(key=>companyVoice(f.id,key,id)))
  voices.add(log[0].who)
 }
 assert.equal(voices.size,15)
})

test('an ambushed pay cart brings its owners to the town ahead of an old siege',()=>{
 const {world,p,h,w,d,step}=town()
 d.raid={n:2,won:1}
 w.factions.cinder.ties['p'+p.id]={mood:-45,step:6,grudge:0}
 message(world,p,h,'grubb','tip','gull')
 assert.ok(step(8,()=>h.warning))
 assert.equal(h.warning.id,'gull')
 assert.equal(h.warning.cause,'payroll')
 assert.equal(h.warning.stage,1)
})

test('the guard takes a frontal hit, a stun opens a gap and breaking parley costs the purse',()=>{
 const {world,w,h,p,v,d,step,call}=town()
 d.raid={n:2,won:1}
 w.factions.cinder.ties['p'+p.id]={mood:-45,step:3,grudge:3}
 assert.ok(step(8,()=>h.warning))
 w.time=h.warning.at
 assert.ok(step(220,()=>call()?.st==='talk'))
 const boss=v.enemies.find(e=>e.id===call().boss),guard=v.enemies.find(e=>e.id===call().escort)
 assert.equal(guard.kind,'vanguard')
 assert.ok(Math.hypot(guard.x-boss.x,guard.z-boss.z)<2.6)
 const hp=boss.hp,health=guard.hp,gold=d.stock.gold
 Object.assign(p.travel,{x:guard.x-Math.sin(guard.angle),z:guard.z-Math.cos(guard.angle)})
 const hit=()=>world.marches.hit(boss,{...p,...p.travel},18,'cut',{x:boss.x,y:boss.y+1,z:boss.z})
 hit()
 assert.equal(boss.hp,hp)
 assert.ok(guard.hp<health)
 world.action(p,{type:'hold',hold:h.id,op:'raid',say:'peace'})
 assert.equal(call().st,'war')
 guard.stun=w.time+1
 hit()
 assert.ok(boss.hp<hp)
 world.marches.strike(boss,p,400)
 assert.ok(step(120,()=>d.flags))
 assert.equal(d.stock.gold,gold)
})

test('rushing a guarded envoy leaves the shield in command until staggered',()=>{
 const {world,w,h,p,v,d,step,call}=town()
 d.raid={n:2,won:1}
 w.factions.cinder.ties['p'+p.id]={mood:-45,step:3,grudge:3}
 assert.ok(step(8,()=>h.warning))
 w.time=h.warning.at
 assert.ok(step(220,()=>call()?.st==='talk'))
 const boss=v.enemies.find(e=>e.id===call().boss),guard=v.enemies.find(e=>e.id===call().escort)
 Object.assign(p.travel,{x:boss.x,z:boss.z+1})
 world.action(p,{type:'hold',hold:h.id,op:'raid',say:'fight'})
 const gold=d.stock.gold
 world.marches.strike(boss,p,400)
 assert.ok(step(1,()=>call()?.rally))
 assert.equal(call().st,'war')
 assert.ok(boss.calm&&!boss.wind)
 guard.stun=w.time+1
 assert.ok(step(1,()=>call()?.st==='go'))
 assert.ok(step(120,()=>d.flags))
 assert.ok(d.stock.gold>gold)
})

test('the last flag cancels both an appointment and a raid already afloat',()=>{
 for(const afloat of [false,true]){
  const {world,w,h,p,v,d,step,call}=town()
  assert.ok(step(8,()=>h.warning))
  const id=h.warning.id
  if(afloat){
   w.time=h.warning.at
   assert.ok(step(12,()=>call()?.st==='sail'))
  }
  const gold=d.stock.gold
  for(const c of camps)if(c.faction===id){
   v.encounters[c.id].cleared=true
   taken(world.marches,c,p)
  }
  step(1)
  assert.ok(w.factions[id].gone)
  assert.ok(!h.warning&&!d.soon&&!call()&&!d.boat)
  assert.ok(d.raidAt>w.time)
  assert.equal(d.stock.gold,gold)
 }
})
