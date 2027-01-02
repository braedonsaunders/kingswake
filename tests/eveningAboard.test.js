import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {callsAt} from '../shared/galleys.js'
import {Y0,Y1,Y2} from '../shared/galleyDeck.js'
import {gangway,atWheel} from '../shared/gangway.js'
import {helmsman} from '../server/mates.js'
import {cabinOf,shipLocal,paceCabin} from '../shared/cabins.js'
import {lowerDeck} from '../shared/hullDeck.js'
import {offset,range,specs} from '../shared/navy.js'
import {settle,tickNavy} from '../server/navy.js'
import {deckhand} from '../server/stations.js'
import {harm,tickCitizens} from '../server/citizens.js'
import {shipDeckPeople,deckTargets,deckCast} from '../shared/deckPeople.js'
import {crewDeck} from '../shared/crewDeck.js'
import {crewKey} from '../shared/shipLife.js'
import {fighterKit} from '../shared/kitOut.js'
import {helm} from './helm.js'
import {Group} from 'three'
import {deckPlace} from '../src/deckPeople.js'
import {quaysNear} from '../shared/traffic.js'
import {shape,touching} from '../shared/fending.js'
import {jollyId,loweringSeconds} from '../shared/shipTrades.js'
import {landing,launch,pull} from '../shared/skiffs.js'
import {tickSkiffs} from '../server/skiffs.js'

function evening(id){
 const people=['Rowan','Iris'].map((name,i)=>({key:String(i+1).repeat(64),name}))
 const save=buildStart(starts.get(id),people).save(),world=new World(JSON.parse(JSON.stringify(save)))
 const [a,b]=people.map(({name,key})=>world.add(key,name))
 return {world,a,b}
}
test('Two fares at Cross Wake, through the office, saloon and wheelhouse and back to separate ships',()=>{
 const {world,a,b}=evening('plank'),{ship}=callsAt('powder',world.w.time)[0]
 for(const p of [a,b]){
  world.action(p,{type:'galley',op:'board',id:ship.id})
  assert.equal(p.travel.deck?.id,ship.id)
 }
 assert.ok(range(a.travel.deck,b.travel.deck)>.7)
 const visit=(x,z,y)=>{
  for(let i=0;i<80;i++){
   for(const p of [a,b]){
    const d=p.travel.deck,n=Math.hypot(x-d.x,z-d.z),k=Math.min(1,.39/n)
    if(n>.01)world.action(p,{type:'expedition',op:'move',tool:p.tool,pitch:0,deck:{id:d.id,x:d.x+(x-d.x)*k,z:d.z+(z-d.z)*k,yaw:0}})
   }
   world.tick()
   if([a,b].every(p=>range(p.travel.deck,{x,z})<.02))break
  }
  for(const p of [a,b]){
   const d=p.travel.deck
   assert.ok(!p.travel.swim&&range(d,{x,z})<.02&&(!y||Math.abs(d.y-y)<.1),p.name+' to '+[x,z,y]+' reached '+[d.x,d.z,d.y])
  }
 }
 const office=[[4,-8.35],[1,-8.35,Y0],[3.8,-8.35],[3.8,-11.2],[.83,-11.2],[.83,-16.25],[0,-16.25]]
 const saloon=[[0,-10.5,Y1],[0,-5,Y1],[1,-2],[1,2],[0,3],[0,13.6,Y1]]
 const roof=[[-2,13.6],[-2,15.8],[-3.45,15.8],[-3.45,11.8,Y2],[0,11.8],[0,8,Y2]]
 const stern=[[0,13.6,Y1],[0,19.8],[1.1,19.8],[1.1,16.6],[3.8,16.6],[3.8,-7.2,Y0],[5.75,-7.2,Y0]]
 for(const p of [...office,...saloon,...roof,...roof.slice(0,-1).reverse(),...stern])visit(...p)
 for(const p of [a,b]){
  world.action(p,{type:'galley',op:'leave',how:'plank'})
  assert.equal(p.district,'powder')
  assert.equal(p.ship.port,'powder')
 }
 assert.ok(range(a.travel,b.travel)>.7)
 assert.ok(range(a.ship,b.ship)>15,'both sloops lie on top of one another')
})


// Find a series of short steps around fittings, then walk those very steps
// through the server. No placing a foot directly on a stair or behind a door.
function path(s,q,x,z){
 const seen=new Set(),steps=[q]
 for(let i=0;i<steps.length;i++){
  const a=steps[i]
  if(range(a,{x,z})<.145){
   const list=[{x,z}]
   for(let t=a;t.from;t=t.from)list.push(t)
   return list.reverse()
  }
  const k=[Math.round(a.x*6),Math.round(a.z*6),Math.round(a.y*3)].join('/')
  if(seen.has(k))continue
  seen.add(k)
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const b={x:a.x,y:a.y,z:a.z,from:a}
   paceCabin(s.hull,b,u/6,v/6,s.cabinOpen,s)
   if(range(b,a)>.05)steps.push(b)
  }
 }
 assert.fail('No walk to '+[x,z]+' from '+JSON.stringify(q))
}
for(const id of ['powder','brig'])test(id+' · board together, take the stairs, share the wheel, cast off, shoot and mend',()=>{
 const {world,a,b}=evening(id),{w,atlas}=world,s=a.ship,c=cabinOf(s.hull),h=specs(s)
 const other=b.ship,g=gangway(atlas,w.province,s),port=s.port,d=lowerDeck(s.hull)
 assert.ok(g.foot&&other.waiting)
 if(id==='brig')assert.ok(a.travel.gang)
 if(id==='powder'){
  world.action(a,{type:'clan',op:'invite',id:b.id})
  world.action(b,{type:'clan',op:'join',clan:w.clans[0].id})
 }
 const move=(p,q,yaw=s.yaw)=>{
  w.time+=.08
  world.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,yaw,pitch:0,tool:p.tool})
  assert.ok(p.travel&&!p.travel.swim&&range(p.travel,q)<.08,p.name+' missed '+[q.x,q.z]+' by '+range(p.travel,q))
 }
 const go=(p,x,z,yaw=Math.PI)=>{
  const q=offset(s,x,z),l=range(q,p.travel),from={...p.travel},n=Math.max(1,Math.ceil(l/.18))
  for(let i=1;i<=n;i++)move(p,{x:from.x+(q.x-from.x)*i/n,z:from.z+(q.z-from.z)*i/n},s.yaw+yaw)
  assert.ok(p.travel.aboard)
 }
 const walk=(p,x,z)=>{
  for(const t of path(s,shipLocal(s,p.travel),x,z))go(p,t.x,t.z)
 }
 for(const p of [a,b]){
  const from={...p.travel},n=Math.ceil(range(from,g.foot)/.2)
  for(let i=1;i<=n;i++)move(p,{x:from.x+(g.foot.x-from.x)*i/n,z:from.z+(g.foot.z-from.z)*i/n})
  if(p===b)world.action(b,{type:'mate',op:'aboard',id:a.id})
  else for(let u=g.outer-.12;u>g.inside.x*g.side-.18;u-=.12)move(a,offset(s,g.side*u,g.along))
  assert.ok(p.travel.aboard&&p.ship===s)
  walk(p,d.x,d.top-d.dir*.55)
  go(p,d.x,d.foot+d.dir*.43)
  assert.ok(Math.abs(p.travel.y-d.y)<.05)
  go(p,d.x,d.top-d.dir*.55)
  walk(p,c.x,c.z-.8)
  if(p===a){
   world.action(p,{type:'cabin',op:'open'})
   assert.ok(s.cabinOpen)
   s.cabinMotion.at-=700
  }
  if(p===b){
   go(b,c.x,c.z)
   world.action(a,{type:'cabin',op:'close'})
   assert.ok(s.cabinOpen,'a door closed on a shipmate')
  }
  go(p,c.x,c.z+c.run+.12)
  assert.ok(Math.abs(p.travel.y-c.floor)<.08)
  go(p,c.x,c.z-.8)
 }
 world.action(a,{type:'cabin',op:'close'})
 assert.ok(!s.cabinOpen)
 for(const p of [a,b]){
  walk(p,c.f.stairs[0].x,c.z-c.f.run-.5)
  go(p,c.f.stairs[0].x,c.z+.35)
  go(p,g.wheel.at.x,g.wheel.at.z)
  assert.ok(atWheel(g,p.travel))
 }
 const nav=(p,op,rest)=>world.action(p,{type:'navy',op,rev:s.rev,...rest})
 nav(a,'depart',{port})
 assert.ok(s.active&&s.pilotage&&!a.travel&&!b.travel)
 const walls=quaysNear(atlas,s.x,s.z,250).map(({quay:q})=>({...q,r:q.L/2+1,keel:shape(q)}))
 assert.equal(walls.length,5)
 const run=()=>{w.time+=.1;tickNavy(world)}
 for(let i=0;i<600&&s.pilotage;i++){
  run()
  assert.ok(!touching(walls,s,h,s.yaw,.4))
 }
 assert.ok(!s.pilotage&&range(s,g.foot)>40)
 assert.equal(helmsman(world,s),a.id)
 nav(b,'wheel')
 assert.ok(helmsman(world,s)===b.id&&!s.asked)
 nav(b,'fire',{bank:'deck',target:offset(s,0,-100)})
 assert.ok(w.fleet.shots.some(o=>o.id===s.id))
 const damaged=s.hp-=20,kits=s.kits
 nav(b,'repair')
 for(let n=0;n<75;n++)run()
 assert.ok(s.hp>damaged&&s.kits===kits-1)
 nav(a,'wheel')
 assert.ok(helmsman(world,s)===a.id&&!s.asked)
 assert.ok(b.own===other&&other.waiting&&other.port===port)
})

test('Two lines to shore · walk up the bank, row back and climb the same brig',()=>{
 const {world,a,b}=evening('jolly'),{w,atlas:chart}=world,land=w.province,s=a.ship,id=jollyId(s),start={...s}
 const act=(p,op,o)=>world.action(p,{type:'skiff',op,id,...o})
 world.action(b,{type:'mate',op:'join',id:a.id})
 assert.equal(b.ship,s)
 act(a,'lower');act(b,'lower')
 w.time+=loweringSeconds+.1;tickSkiffs(world)
 assert.equal(a.travel?.row,id);assert.equal(b.travel?.seat,1)
 const boat=land.skiffs[id],home={...boat}
 const row=(fwd,until)=>{
  const q=launch(boat.x,boat.z,boat.yaw)
  for(let i=0;i<1100;i++){
   w.time+=.05;pull(q,{fwd},.05,{chart,land})
   act(a,'move',{x:q.x,z:q.z,yaw:q.yaw,look:0,pitch:0,l:q.l,r:q.r,v:-q.vz})
   tickSkiffs(world)
   assert.ok(range(boat,q)<.01)
   if(until())return
  }
  assert.fail('Boat stopped at '+[boat.x,boat.z])
 }
 row(1,()=>chart.height(boat.x,boat.z)>-1.5&&landing(chart,land,boat,0)?.y>.1)
 for(const p of [a,b]){
  act(p,'leave',{yaw:0})
  assert.ok(!p.travel.row&&!p.travel.swim&&p.travel.y>0)
  const {x,z}=p.travel
  for(const way of [-1,1])for(let i=0;i<14;i++){
   w.time+=.08
   world.action(p,{type:'expedition',op:'move',tool:p.tool,x,z:p.travel.z+.19*way,yaw:way>0?Math.PI:0,pitch:0})
   assert.ok(!p.travel.swim)
   if(i===13)assert.ok(Math.abs(p.travel.z-z-(way<0?-2.66:0))<.1)
  }
 }
 for(const p of [a,b]){act(p,'take');assert.equal(p.travel.row,id)}
 row(-1,()=>range(boat,home)<.65)
 for(const p of [a,b]){
  world.action(p,{type:'cabin',op:'climb'})
  assert.ok(!p.travel&&p.ship===s)
 }
 act(a,'recover')
 assert.ok(!land.skiffs[id]&&s.anchor&&range(start,s)<.01)
})

function brigWatch(){
 const {world,a,b}=evening('brig'),s=a.ship,{w}=world
 world.action(b,{type:'mate',op:'aboard',id:a.id})
 assert.equal(b.ship,s)
 helm(a)
 const nav=(op,extra)=>world.action(a,{type:'navy',op,rev:s.rev,...extra})
 nav('depart',{port:s.port});settle(world,s)
 assert.ok(s.active&&!a.travel&&!b.travel)
 assert.equal(quaysNear(world.atlas,s.x,s.z,250).length,5)
 const players=()=>[a,{...b,deckhand:deckhand(world,b)}]
 const roster=()=>shipDeckPeople(w,s,players())
 return {world,w,a,b,s,nav,players,roster}
}

test('Two aboard off High-Anchor · nine hands on both clients and the same targets at every station',()=>{
 const {world,w,a,b,s,nav,players,roster}=brigWatch()
 const c=cabinOf(s.hull),h=specs(s),feet=deckhand(world,b)
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)
 const jobs=new Set(),watch=()=>{
  const people=roster()
  for(const p of people){
   jobs.add(p.role)
   const q=p.deck
   assert.ok(distance(feet,q)>.54,p.key+' stood on Iris at '+w.time)
   assert.ok(people.every(o=>o===p||distance(o.deck,q)>.56),p.key+' shared a place at '+w.time)
   assert.ok(Math.abs(q.x-c.x)>.5||Math.abs(q.z-c.z)>.6||Math.abs(q.y-c.sill)>.7,p.key+' blocked the door')
   assert.ok(Math.abs(q.z)<h.L/2&&Math.abs(q.x)<h.B/2+.25,p.key+' outside the rail')
  }
  return people
 }
 w.time=680;watch()
 w.time=750;Object.assign(s,{anchor:true,sail:0,speed:0})
 nav('order',{order:'gun'})
 nav('fire',{bank:'left',target:offset(s,-70,0)})
 assert.equal(w.fleet.shots.filter(o=>o.id===s.id).length,h.guns)
 const run=()=>{w.time+=.1;tickNavy(world);watch()}
 for(let n=0;n<40;n++)run()
 assert.deepEqual([a.hp,b.hp,s.hp,s.crew],[100,100,h.hp,h.hands])
 for(const post of crewDeck('brig').posts){
  Object.assign(feet,post.at)
  const g={players:players(),p:b,drawnHull:id=>id===s.id&&{visible:true}}
  const low=deckCast.roster(w,world.atlas,s,80,[],'low',g).filter(o=>o.ship===s)
  const targets=deckTargets(world,[[a,s]],s).filter(o=>o.ship===s)
  const seen=watch()
  assert.equal(seen.length,9)
  for(const list of [low,targets])assert.deepEqual(list.map(o=>[o.key,o.deck]),seen.map(o=>[o.key,o.deck]),post.job)
 }
 nav('order',{order:'pump'})
 s.hp-=10;s.flood=10;s.fire=4
 for(let n=0;n<65;n++)run()
 assert.ok(s.hp>h.hp-10&&s.flood<10&&!s.fire,[s.hp,s.flood,s.fire,s.order])
 s.hp=h.hp;s.flood=0
 nav('order',{order:'sheet'})
 for(let n=12190;n<13700;n++){w.time=n/10;watch()}
 w.time=1650
 const bed=watch().find(q=>q.at.clip==='hammock')
 assert.ok(bed&&bed.deck.y<1)
 for(const job of ['haul','aim','powder','sponge','load','run','pump','douse','eat','cook','meal','nap'])assert.ok(jobs.has(job),job)
})

test('Supper and night relief never cross Iris or one another on the rendered companionway',()=>{
 const {w,b,s,world,roster}=brigWatch(),d=lowerDeck(s.hull),root=new Group()
 const g={drawnHull:()=>root,w},feet=deckhand(world,b),z=d.top+d.dir*.19
 Object.assign(feet,{x:d.x,y:d.height(z),z})
 s.cabinOpen=true
 for(const bell of [1220,1510]){
  let live=new Map()
  for(let i=0;i<=300;i++){
   g.clock=w.time=bell+i/10
   const seen=[feet],next=new Map()
   for(const p of roster()){
    const q=live.get(p.key)||{hand:{}}
    Object.assign(q,p.at);deckPlace(g,p,q)
    assert.ok(seen.every(o=>Math.hypot(o.x-q.x,o.y-q.y,o.z-q.z)>.55),p.key+' at '+w.time)
    seen.push(q);next.set(p.key,q)
   }
   live=next
  }
 }
})

test('A hand in their own coat is hurt, bandaged once for both players and leaves the coat aboard if lost',()=>{
 const {world,w,a,b,s,roster}=brigWatch()
 w.time=750;s.order='gun'
 const key=crewKey(s,1),hand=()=>deckTargets(world,[[a,s]],s).find(t=>t.key===key)
 const q=hand()
 assert.ok(q.friend&&!q.foe)
 const kit={body:{key:'coat',tier:5},hand:{key:'pistol',tier:2,loaded:3}}
 s.outfits={1:{kit,kitRev:1}}
 const {shot}=fighterKit(s.outfits[1])
 assert.ok(shot>0)
 const justice=JSON.stringify(b.justice)
 b.travel={x:q.x+1,y:q.y,z:q.z,deck:{...q.deck,x:q.deck.x+1}}
 const hit=n=>harm(world,b,hand(),n,null,[],null,{gun:'repeater'})
 const c=hit(35)
 assert.equal(c.hp,57-Math.round(35*(1-shot)))
 assert.equal(w.province.casualties[key],c)
 const hp=c.hp
 const second=()=>{w.time++;tickCitizens(world)}
 s.fire=1
 for(let i=0;i<6;i++)second()
 assert.equal(c.hp,hp)
 s.fire=0;second()
 assert.equal(c.hp,hp+4)
 assert.equal(roster().find(o=>o.key===key).at.clip,'bandage')
 while(w.time<770)second()
 assert.equal(c.hp,57)
 assert.equal(c.wound,undefined)
 b.travel.deck.x=0;b.travel.deck.z=-4
 assert.equal(hand().role,'aim')
 hit(400)
 assert.ok(!hand()&&!roster().some(o=>o.key===key))
 assert.equal(s.rack.coat[0],5)
 assert.equal(s.rack.pistol[3],3)
 assert.equal(s.outfits[1].kit,undefined)
 assert.equal(JSON.stringify(b.justice),justice)
})
