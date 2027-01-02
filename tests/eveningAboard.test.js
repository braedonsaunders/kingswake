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
import {tickNavy} from '../server/navy.js'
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
test('Two fares at Powder Quay, through the office, saloon and wheelhouse and back to separate ships',()=>{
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
