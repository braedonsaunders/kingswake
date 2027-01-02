import {makeKeeper} from '../src/keeper.js'
import {makePeople} from '../src/peopleRegistry.js'
import {barOf} from '../server/keepers.js'
import {gangway,canBoard} from '../shared/gangway.js'
import {helm} from './helm.js'
import {shopPoint,remaining,cost,buyingPrice} from '../shared/shops.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {survey} from '../server/citizens.js'
import {district} from '../shared/streets.js'
import {hulls,specs} from '../shared/navy.js'
import {rowCourse} from '../shared/tender.js'
import {shores} from '../shared/harbors.js'
import {dogOf} from '../shared/dogs.js'
import {boardAt,notices} from '../shared/notices.js'
import {rounds,way} from '../shared/rounds.js'
import {Group} from 'three'
import {World} from './sailors.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'
import {streetPose} from '../shared/streetPose.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {walkable} from '../shared/lakeside.js'
import {roadStops,postedRoads,winterWild,winterRefuge} from '../shared/winter.js'
import {moor} from '../src/portsFleet.js'
import {Mason,pigments} from '../src/portsMason.js'
import {crew} from '../src/peoples/index.js'
import {powderMill,bootGate} from '../src/portsPowder.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
const world=buildStart(starts.get('powder'),people),d=district(world.atlas,shores.powder)
const gate=d.lots.find(p=>p.type==='gate')

test('the lane between the foundry and market stairs has no drop into the foundations',()=>{
 for(const x of [-38.1,-37.2,-36.05,-35,-34.1,-33.9]){
  let last=d.level(x,-4.9)
  for(let z=-5;z>=-23.1;z-=.1){
   const y=d.level(x,z)
   assert.ok(Math.abs(y-last)<.12,'step at '+x+', '+z)
   last=y
  }
 }
 for(const z of [-5.3,-6.5,-14,-22.8]){
  const heights=Array.from({length:25},(_,i)=>d.level(-38.5+i*.2,z))
  assert.ok(Math.max(...heights)-Math.min(...heights)<.25)
 }
})

test('two captains land on separate planks here, both eligible to learn a tier four hull',()=>{
 const [a,b]=people.map(p=>world.people[p.key])
 for(const p of [a,b]){
  assert.equal(p.district,'powder')
  assert.equal(p.ship.port,'powder')
  assert.ok(p.ship.known.includes('powder'))
  assert.ok(hulls[p.ship.hull].tier<4)
  assert.ok(!d.blocked(p.travel.x,p.travel.z))
  assert.equal(p.travel.y,d.ground(p.travel.x,p.travel.z))
 }
 assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.8)
 assert.ok(Math.hypot(a.ship.x-b.ship.x,a.ship.z-b.ship.z)>18)
 const {x,z}=boardAt(gate)
 assert.ok(notices(world.w,'powder',d.world(x,z),a).jobs.length)
 assert.equal(dogOf('powder').name,'Hobnail')
})

test('the oak market, homes and mills have clear paths from the pier',()=>{
 const r=rounds(d)
 const reach=(x,z)=>{
  const w=d.world(x,z)
  assert.ok(d.paved(x,z)&&!d.blocked(w.x,w.z),x+','+z)
  assert.ok(way(r.map,{x:0,z:d.tip-4},{x,z}),x+','+z)
 }
 const homes=d.lots.filter(p=>p.dwelling)
 assert.equal(homes.length,4)
 for(const p of homes){
  reach(p.x,p.z+p.d/2+.8)
  for(let i=0;i<=25;i++)assert.ok(!d.blocked(...Object.values(d.world(p.x,p.z+p.d/2+1-i*.12))))
 }
 for(const p of d.shops){
  const q=r.ok.find(q=>q.shop===p.shop.id)
  reach(q.x,q.z)
 }
 const goods=d.shops.find(l=>l.shop.kind==='general').shop.list
 for(const k of ['wood9','wood10'])assert.ok(goods.some(o=>o.k===k))
 for(const [x,z] of [[5,-25],[-57,8],[-84,8],[42,32],[42,58],[57,58]])reach(x,z)
})

test('a barrow can get from the yard to the mills and through the gate to the oak seller',()=>{
 const {list,bodies}=survey(d,true).plan
 const fixed=list.filter(q=>q.kind==='scene'||q.kind==='rest')
 const direct=way(rounds(d).map,{x:0,z:4},{x:-46,z:7})
 assert.ok(direct&&direct.length<50,'dockers should reach the yard without going up to the market')
 const clear=(x,z)=>{
  const p=d.world(x,z),where=x.toFixed(2)+', '+z.toFixed(2)
  assert.ok(d.paved(x,z)&&!d.blocked(p.x,p.z),where)
  for(const q of d.npc)if(Math.hypot(q.x-p.x,q.z-p.z)<.85)assert.fail(q.role+' at '+where)
  for(const q of fixed)if(Math.hypot(q.x-x,q.z-z)<.65)assert.fail(q.scene+' at '+where)
  for(const q of bodies)if(Math.hypot(q.x-x,q.z-z)<q.r+.4)assert.fail('Goods at '+where)
 }
 assert.equal(d.square.aisles.length,2)
 for(const points of d.square.aisles)for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,n=Math.ceil(Math.hypot(dx,dz)/.2)
  for(let k=0;k<=n;k++)clear(x+dx*k/n,z+dz*k/n)
 }
})

test('the yard has a winter shift, the boats freeze in and the slip leads to Pickerel Shoal',()=>{
 const lake=new World(),{atlas:t,w}=lake,v=w.province,town=district(t,shores.powder)
 w.time=680
 const pair=survey(town,true).plan.list.filter(q=>q.winter)
 assert.equal(pair.length,2)
 const root=new Group(),{palette}=pigments(),fleet=moor({d:town,root},palette,{trim:0x915235,dye:0xdfbc76})
 const boats=()=>root.children[0].children.filter(o=>o.isInstancedMesh&&o.material!==palette.flag).map(o=>o.instanceMatrix.array.slice())
 const pose=time=>{fleet.update(time,{x:0,z:40},w,null,()=>Math.cos(time)*.15,t);return boats()}
 try{
  for(const month of [7,1]){
   w.yearStart=yearStartFor(w.time,month,9)
   checkIce(lake)
   for(const [i,q] of pair.entries()){
    const p=streetPose(town,w,'knees'+i,q,i)
    if(month===7)assert.equal(p,null)
    else{
     assert.ok(Math.abs(p.x+72)<3&&p.z>2.8&&p.z<6.2)
     const u=town.world(p.x,p.z)
     assert.ok(!town.blocked(u.x,u.z))
    }
   }
   const a=pose(680),b=pose(682)
   assert.ok(a.length>1)
   if(month===7)assert.notDeepEqual(a,b)
   else assert.deepEqual(a,b)
  }
 }finally{fleet.dispose()}

 const line=postedRoads.find(l=>Math.hypot(l[0][0]-town.port.x,l[0][1]-town.port.z)<150)
 const path=[...line,...postedRoads.find(l=>l[0][0]===line.at(-1)[0]&&l[0][1]===line.at(-1)[1]).slice(1)]
 assert.ok(Math.hypot(path.at(-1)[0]+26315,path.at(-1)[1]-1886)<50)
 const stops=[...roadStops({x:-24000,z:0},4000)]
 for(const {x,z,landing,dx,dz,hut} of stops){
  assert.ok(winterWild(t,v,x,z,12,landing))
  for(const side of [-3,0,3])assert.ok(iceMargin(t,x+dx*side,z+dz*side)>.1)
  if(hut)assert.ok(winterRefuge(t,w,{x:x+dx*8,z:z+dz*8,y:iceHeight}))
 }
 assert.equal(stops.filter(o=>o.hut).length,3)
 const start=town.world(-66.4,39),steps=[[start.x,start.z],...path]
 for(const outward of [true,false]){
  const q={x:steps[0][0],z:steps[0][1],y:outward?town.level(-66.4,39):iceHeight,yaw:0,pitch:0,steps:0}
  for(let j=1;j<steps.length;j++){
   const [x,z]=steps[j-1],[a,b]=steps[j],n=Math.ceil(Math.hypot(a-x,b-z)/(Math.abs(x-start.x)<20?.15:2))
   for(let i=1;i<=n;i++){
    assert.ok(walkable(t,q,x+(a-x)*i/n,z+(b-z)*i/n,v),x+','+z)
    assert.ok(!q.swim)
   }
  }
  steps.reverse()
 }
})

test('the wet walk has no fire, and night watch covers both ends of the harbour',()=>{
 const who=crew(d),mills=d.lots.filter(p=>p.use==='mill')
 assert.equal(mills.length,2)
 for(const k of [0,1,2]){
  bootGate(new Mason(),gate,k)
  for(const p of mills){
   const b=new Mason(),[own,l]=who(p)
   b.style=l.style
   own.house(b,p,l,k)
   powderMill(b,p,k)
   assert.ok(!b.fx.smoke)
  }
 }
 const lamps=d.lots.filter(l=>l.type==='lamp')
 assert.ok(lamps.length>20&&lamps.every(l=>l.waterGlass))
 assert.ok(!d.lots.some(p=>p.type==='fire'))
 const late=survey(d,true).plan.list.filter(q=>q.scene==='relief'&&q.off>2100)
 assert.ok(late.some(q=>q.x< -40&&q.thing==='lantern'))
 assert.ok(late.some(q=>q.z>52&&q.thing==='pail'))
})

test('two travellers trade at all seven shops and take home the right receipts',()=>{
 const notes=[],lake=buildStart(starts.get('powder'),people,m=>notes.push(m))
 const town=district(lake.atlas,shores.powder)
 const items={gun:'ammo',general:'food',cloth:'cloth',hardware:'peg',chandler:'oil',healer:'dressing',baker:'bannock'}
 assert.deepEqual(town.shops.map(l=>l.shop.kind).sort(),Object.keys(items).sort())
 for(const l of town.shops){
  const s=l.shop,c=s.counters[0],k=items[s.kind],o=s.list.find(o=>o.k===k)
  const stock=()=>remaining(lake.w,s,o),full=stock()
  const trade=(p,op,key=k)=>lake.action(p,{type:'shop',op,id:s.id,k:key})
  const buyers=people.map(({key},i)=>{
   const p=lake.people[key],q=shopPoint(l,c.x+(i-.5)*1.04,c.z+1.5)
   Object.assign(p.travel,town.world(q.x,q.z),{y:l.y,yaw:town.yaw-l.a})
   assert.ok(!town.blocked(p.travel.x,p.travel.z),s.id)
   const {gold}=p,had=p.goods[k]||0
   trade(p,'hello')
   const reply=notes.at(-1)
   assert.equal(reply.only,p.id)
   assert.equal(reply.by,c.keeper.name)
   assert.ok(reply.line)
   trade(p,'buy')
   assert.equal(p.goods[k],had+(o.qty||1),s.id)
   assert.equal(p.gold,gold-cost(s,o),s.id)
   return {p,gold,had}
  })
  assert.equal(stock(),full-2)
  for(const {p,gold,had} of buyers){
   trade(p,'sell')
   assert.equal(p.goods[k],had)
   assert.equal(p.gold,gold-cost(s,o)+buyingPrice(s,o))
  }
  assert.equal(stock(),full)
  if(s.kind==='cloth'){
   const [a,b]=buyers,coat=s.list.find(o=>o.k==='lined.powder')
   trade(a.p,'buy',coat.k)
   assert.ok(a.p.lining&&a.p.closet[coat.k])
   assert.equal(a.p.look.second,coat.tint)
   assert.ok(!b.p.lining)
  }
 }
})

test('both captains can board from the pier and sail, even with one lying outside',()=>{
 const lake=buildStart(starts.get('powder'),people)
 const [first,second]=people.map(({key})=>lake.people[key])
 const dock=s=>gangway(lake.atlas,lake.w.province,s)
 assert.ok(dock(first.ship).foot)
 const s=second.ship
 assert.ok(s.waiting&&s.rented&&dock(s).distant)
 const launch=rowCourse(lake.atlas,s,dock(s).distant,specs(s))
 assert.ok(s.anchor&&launch)
 for(let i=0;i<launch.run;i+=.5){
  const q=launch.at(i)
  assert.ok(lake.atlas.water(q.x,q.z)&&d.ground(q.x,q.z)<=0)
 }
 // Same ship and position, different arrangements. A plain ladder does
 // not let a player board from the shore, even after a previous launch.
 const free={...s,rented:false}
 assert.ok(!canBoard(dock(free),second.travel,free))
 assert.ok(canBoard(dock(s),second.travel,s))
 assert.ok(!canBoard(dock(s),d.world(0,5),s))
 for(const p of [second,first]){
  const {ship}=p,at=dock(ship)
  const go=op=>lake.action(p,{type:'expedition',op,rev:ship.rev})
  if(at.foot)Object.assign(p.travel,at.foot)
  go('board')
  assert.ok(p.travel.aboard)
  go('returnPier')
  assert.ok(!p.travel.aboard&&canBoard(dock(ship),p.travel,ship))
  go('board')
  assert.ok(p.travel.aboard)
  helm(p)
  go('cast')
  assert.ok(ship.active&&!p.travel&&!ship.waiting&&!ship.rented)
 }
})

test('two guests can ask Ivy for a bed side by side across the Soft Shoe bar',()=>{
 const lake=buildStart(starts.get('powder'),people)
 const l=d.lots.find(l=>l.room),at=barOf(d)
 for(const [i,{key}] of people.entries()){
  const p=lake.people[key],q=p.travel
  Object.assign(q,d.world(l.x+l.room.host.x+(i-.5)*1.2,l.z+l.room.host.z+2.8),{y:l.y})
  q.yaw=Math.atan2(at.x-q.x,q.z-at.z)
  assert.ok(!d.blocked(q.x,q.z))
  const g={p,w:lake.w,walker:q,townAt:()=>d}
  g.keeper=makeKeeper(g,{names:{powder:'The Soft Shoe'}})
  const api=makePeople(g)
  assert.equal(api.offer(q)?.person.role,'innkeeper')
  assert.equal(api.offer({...q,yaw:q.yaw+Math.PI}),undefined)
  lake.action(p,{type:'inn',op:'bed',till:'dusk'})
  assert.equal(p.resting,'inn:powder')
  if(!i)assert.ok(!lake.rest)
 }
 assert.equal(lake.rest.till,1300)
})
