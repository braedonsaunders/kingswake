import {settle} from '../server/navy.js'
import {helm} from './helm.js'
// A ship in port lies where people can see her: along the pier, with a plank down.
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from './sailors.js'
import {realmLand,townAt,walkable} from '../shared/lakeside.js'
import {pierside,mooring} from '../shared/harbours.js'
import {shrouds} from '../shared/hullDeck.js'
import {hulls,specs,vessel} from '../shared/navy.js'
import {hull as galley,routeOf,ships,galleyAt} from '../shared/galleys.js'
import {laneBoats,craft,whereAt} from '../shared/traffic.js'
import {slipOf,hull as skiff} from '../shared/skiffs.js'
const {sin,cos,abs,hypot,max}=Math
const chart=realmLand(loadAtlas()),kinds=Object.keys(hulls)
const lies=kinds.flatMap(k=>chart.ports.map(p=>({k,p,at:pierside(chart,p,vessel('a',p,k))}))).filter(o=>o.at)
// Two hulls as oblongs. How far apart they are, or less than nothing.
function gap(a,b){
 let far=-1e9
 for(const o of [a,b])for(const [x,z] of [[sin(o.yaw),-cos(o.yaw)],[cos(o.yaw),sin(o.yaw)]]){
  const reach=s=>abs(sin(s.yaw)*x-cos(s.yaw)*z)*s.L/2+abs(cos(s.yaw)*x+sin(s.yaw)*z)*s.B/2
  far=max(far,abs((a.x-b.x)*x+(a.z-b.z)*z)-reach(a)-reach(b))
 }
 return far
}
const roads=chart.ports.flatMap(p=>(p.id==='west'?[false,true]:[false]).map(second=>{
 const s={...vessel(1,p,'crown'),second}
 return {k:s.hull,p,second,at:{...mooring(p,s,chart),h:specs(s)}}
}))
test('every ship there is can lie at every pier or buoy, but for the four long ships at Saint Jude',()=>{
 const none=[];for(const p of chart.ports)for(const k in hulls)if(mooring(p,{hull:k,fit:{}},chart)===p)none.push(k+' at '+p.id)
 assert.deepEqual(none.sort(),['frigate at saint','liner at saint','longbarge at saint','sovereign at saint'])
})
test('the flagship floats clear at every buoy and the boat takes her captain both ways',()=>{
 const world=new World(),p=world.add('k','Rowan')
 for(const {at,p:port,second} of roads){
  assert.ok(at.buoy,port.id)
  const s=p.ship=Object.assign(vessel(p.id,port,'crown'),{second,x:at.x,z:at.z,yaw:at.yaw})
  for(let u=-25;u<=25;u+=.5)for(const v of [-5.7,0,5.7]){
   const q=offset(s,v,u)
   assert.ok(chart.height(q.x,q.z)<-2.46,port.id)
  }
  const g=gangway(world.atlas,world.w.province,s)
  assert.ok(g.distant&&!g.foot,port.id)
  p.travel=pierPoint(g)
  world.action(p,{type:'expedition',op:'board',rev:s.rev})
  assert.deepEqual(p.travel,boardPoint(g))
  world.action(p,{type:'expedition',op:'returnPier',rev:s.rev})
  assert.deepEqual(p.travel,pierPoint(g))
 }
})
test('a first ship has a berth at every town, and most others at most of them',()=>{
 for(const k of ['swift','heron'])assert.equal(lies.filter(o=>o.k===k).length,chart.ports.length,k)
 for(const k of ['trader','brig'])assert.ok(lies.filter(o=>o.k===k).length>=11,k)
})
test('Alternate town landings clear the shrouds as well as the pier crates',()=>{
 for(const {k,p,at} of lies){
  const z=at.foot-at.lz
  for(const mast of hulls[k].masts){
   const lines=shrouds(k,mast)
   const a=lines[0][0][2],b=lines[lines.length/2-1][0][2]
   assert.ok(z<=a-.61||z>=b+(hulls[k].steam?.61:.84),k+' at '+p.id)
  }
 }
})
test('she floats, touches nothing and her plank comes down on bare boards',()=>{
 for(const {k,p,at} of lies){
  const what=k+' at '+p.id,h=specs({...vessel('a',p,k)}),me={...at,L:h.L,B:h.B}
  assert.ok(at.clear,what+': something stands where the plank comes down')
  for(let u=-h.L/2;u<=h.L/2;u+=1)for(const v of [-h.B/2,0,h.B/2]){const x=at.x+sin(at.yaw)*u+cos(at.yaw)*v,z=at.z-cos(at.yaw)*u+sin(at.yaw)*v;assert.ok(chart.height(x,z)<-.7,what+' is aground')}
  const s=slipOf(chart,p.id);assert.ok(!s||gap(me,{...s,L:skiff.L,B:skiff.B})>1.5,what+' lies on the skiff')
  for(const b of at.D.boats){const w=at.D.world(b.x,b.z);assert.ok(gap(me,{...w,yaw:at.D.yaw,L:b.rig?7.6:4.8,B:1.9})>.2,what+' lies on a small boat')}
  const q={...at.gate,yaw:0,swim:false,depth:0};assert.ok(walkable(chart,q,at.gate.x,at.gate.z,{builds:[]}),what+': nobody can stand at the plank')
 }
})
// Keep the packet survey independent of the galley timetable. A foul
// turn in one fleet should still leave a reading for the other.
for(const fleet of ['packets','galleys'])test('the '+fleet+' clear every ship at the pier',()=>{
 let seen=0
 const berthed=lies.concat(roads),out={},check=(o,L,B,name)=>{
  for(const {k,p,at} of berthed){
   if(hypot(o.x-at.x,o.z-at.z)>L/2+30)continue
   seen++
   const g=gap({...at,L:at.h.L,B:at.h.B},{...o,L,B})
   assert.ok(g>.3,k+' at '+p.id+' is '+g.toFixed(2)+' m from '+name+' at '+o.x.toFixed(1)+','+o.z.toFixed(1))
  }
 }
 if(fleet==='galleys'){
  for(const s of new Map(ships.map(s=>[s.round.id,s])).values()){
   const {P}=routeOf(s.round)
   for(let t=0;t<P;t+=1.5)check(galleyAt(chart,s,t,null,out),galley.L,galley.W,s.name)
  }
 }else for(const o of laneBoats(chart))if(o.k==='packet')for(let t=0;t<o.P;t++){
  const q=whereAt(o,t,out)
  if(q&&q.x!=null)check(q,craft.packet.L,craft.packet.B,o.id)
 }
 assert.ok(seen>500,'nobody came to a pier at all: '+seen)
})
test('the server puts her there, and casts off from the open water beyond',()=>{
 const world=new World(undefined,()=>{}),p=world.add('k','Newcomer'),s=p.ship,at=pierside(world.atlas,world.atlas.ports[0],s)
 assert.ok(hypot(s.x-at.x,s.z-at.z)<.01,'a new ship lies '+hypot(s.x-at.x,s.z-at.z).toFixed(0)+' m from her berth')
 world.action(p,{type:'expedition',op:'land',port:'west'});assert.equal(townAt(world.atlas,p.travel.x,p.travel.z)?.port.id,'west')
 assert.ok(hypot(p.travel.x-s.x,p.travel.z-s.z)<16,'she cannot be seen from where one comes ashore')
 helm(p);world.action(p,{type:'navy',op:'depart',rev:s.rev,port:'west'})
 assert.ok(s.active&&s.pilotage);assert.ok(hypot(s.x-at.x,s.z-at.z)<.01,'she starts from where she lay');settle(world,s);assert.ok(hypot(s.x-at.x,s.z-at.z)>40);assert.ok(world.atlas.height(s.x,s.z)<-3)
})

import {gangway,dockStep,boardPoint,atWheel,pierPoint} from '../shared/gangway.js'
import {offset} from '../shared/navy.js'
test('walk every visible plank in both directions, over the rail and back onto dry boards',()=>{
 for(const {k,p,at} of lies){
  const s=Object.assign(vessel(1,p,k),{x:at.x,z:at.z,yaw:at.yaw})
  const d=gangway(chart,null,s),q={...d.foot},what=k+' at '+p.id
  const step=u=>{
   const to=offset(s,d.side*u,d.along)
   if(!dockStep(d,q,to.x,to.z,false))assert.ok(walkable(chart,q,to.x,to.z,{builds:[]}),what)
   assert.ok(!q.swim&&q.y>Math.min(.7,hulls[k].H),what)
  }
  for(let u=d.outer-.1;u>d.inside.x*d.side-.18;u-=.1)step(u)
  assert.ok(q.aboard,what+' did not reach the deck')
  for(let u=d.inside.x*d.side+.08;u<d.outer+.21;u+=.1)step(u)
  assert.ok(!q.aboard&&!q.gang,what+' did not reach the pier')
 }
})
test('the last plank step agrees on the client and server even when one message covers several frames',()=>{
 const w=new World(),p=w.add('a','Rowan'),s=p.ship,d=gangway(w.atlas,w.w.province,s)
 for(const frames of [3,4,5,6,7,8,9]){
  p.travel={...d.foot,yaw:0,pitch:0,steps:0};p.walkCredit=3
  const q={...p.travel}
  for(let i=1;i<=54;i++){
   const to=offset(s,d.side*(d.outer-i*.08),d.along)
   dockStep(d,q,to.x,to.z,false)
   if(i%frames)continue
   w.w.time+=frames/60
   w.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,yaw:0,pitch:0})
   assert.ok(hypot(p.travel.x-q.x,p.travel.z-q.z)<.08)
   assert.equal(!!p.travel.aboard,!!q.aboard)
  }
  assert.ok(p.travel.aboard)
 }
})
test('boarding on foot keeps the ship moored until somebody actually reaches the wheel',()=>{
 const events=[],w=new World(undefined,m=>events.push(m)),p=w.add('a','Rowan'),s=p.ship
 const d=gangway(w.atlas,w.w.province,s)
 const go=(op,type='expedition')=>w.action(p,{type,op,rev:s.rev,port:s.port})
 p.travel={...d.foot,x:d.foot.x+60};go('board');assert.ok(!p.travel.aboard)
 p.travel={...d.foot,swim:true};go('board')
 assert.deepEqual(p.travel,boardPoint(d));assert.ok(!atWheel(d,p.travel))
 go('depart','navy');assert.ok(!s.active&&p.travel)
 helm(p);assert.ok(atWheel(d,p.travel));go('depart','navy')
 assert.ok(s.active&&!p.travel);assert.equal(s.sail,0)
 assert.equal(s.pilotage.kind,'off')
})
test('a saved flagship brings her captain and stores to the new berth before login, only once',()=>{
 const w=new World(),p=w.add('a','Rowan'),port=w.atlas.ports.find(o=>o.id==='oak')
 const s=p.ship=vessel(p.id,port,'crown'),D=pierside(w.atlas,port,vessel(2,port,'swift')).D
 Object.assign(s,D.world(10.2,D.tip-7),{yaw:D.yaw,name:'Nine Bells',goods:{fish:17}})
 p.travel={...offset(s,1,3),y:4.2,yaw:s.yaw+.7,aboard:true}
 const spare=vessel(22,w.atlas.ports.find(o=>o.id==='drift'),'crown')
 p.ships=[spare]
 let lake=w
 for(let i=0;i<2;i++){
  lake=new World(JSON.parse(JSON.stringify(lake.save())))
  const captain=lake.people.a,ship=captain.ship,other=captain.ships[0]
  for(const boat of [ship,other]){
   const town=lake.atlas.ports.find(o=>o.id===boat.port),at=mooring(town,boat,lake.atlas)
   assert.ok(at.buoy&&hypot(at.x-boat.x,at.z-boat.z)<.001)
  }
  const q=offset(ship,1,3)
  assert.ok(hypot(q.x-captain.travel.x,q.z-captain.travel.z)<.001)
  assert.ok(abs(captain.travel.yaw-ship.yaw-.7)<.001)
  assert.equal(ship.name,'Nine Bells')
  assert.equal(ship.goods.fish,17)
 }
})
test('a vessel already lying at the new mooring keeps her water on reload',()=>{
 const w=new World(),p=w.add('a','Rowan'),port=w.atlas.ports.find(o=>o.id==='oak')
 const s=p.ship=vessel(p.id,port,'crown'),at=mooring(port,s,w.atlas)
 p.ships=[Object.assign(vessel(22,port,'swift'),{x:at.x,z:at.z,yaw:at.yaw,waiting:true})]
 const next=new World(JSON.parse(JSON.stringify(w.save()))),{ship,ships:[other]}=next.people.a
 assert.equal(other.x,at.x)
 assert.equal(other.z,at.z)
 assert.ok(gap({...specs(ship),...ship},{...specs(other),...other})>.3)
})
