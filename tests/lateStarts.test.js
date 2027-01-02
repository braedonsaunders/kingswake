import {giveCanoe} from '../server/shanty.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {starts,buildStart,placePlayer} from '../server/starts.js'
import {district} from '../shared/streets.js'
import {firstFire,fireSite} from '../shared/firstFire.js'
import {walkable} from '../shared/lakeside.js'
import {gangway} from '../shared/gangway.js'
import {wayUp,friendly} from '../shared/crewmates.js'
import {ahead} from '../shared/transport.js'
import {ownId} from '../shared/skiffs.js'
import {bearing,range} from '../shared/navy.js'

function start(id){
 const point=starts.get(id),world=buildStart(point,[{key:'rowan',name:'Rowan'}])
 const join=()=>{
  const guest=world.add('iris','Iris')
  placePlayer(world,guest,1,point)
  return guest
 }
 return {world,p:world.people.rowan,join}
}

for(const id of ['brig','stalls']){
 test(id+' admits an invited player up the plank',()=>{
  const {world,p,join}=start(id),guest=join()
  assert.ok(friendly(p,guest))
  assert.equal(wayUp(world.atlas,world.w.province,p.ship,guest.travel),'plank')
  world.action(guest,{type:'mate',op:'aboard',id:p.id})
  assert.ok(guest.travel.aboard)
  assert.equal(guest.ship,p.ship)
 })
 test(id+' admits an invited player after cast off',()=>{
  const {world,p,join}=start(id),s=p.ship
  const g=gangway(world.atlas,world.w.province,s)
  world.action(p,{type:'expedition',op:'board',rev:s.rev})
  Object.assign(p.travel,g.helm,{y:g.wheel.at.y})
  world.action(p,{type:'expedition',op:'cast',rev:s.rev})
  assert.ok(s.active)
  const guest=join()
  assert.equal(guest.mate,p.id)
  assert.equal(guest.ship,s)
  assert.ok(guest.own&&guest.own!==s)
  assert.equal(guest.travel,null)
  assert.match(guest.jobs.outing.text,/aboard/)
 })
}

test('the fishing invitation works after the hut is hitched again',()=>{
 const {world,p,join}=start('ice')
 const rig=Object.values(world.w.province.vehicles).find(o=>o.hut?.bolted)
 Object.assign(p.travel,ahead(rig,0,2))
 world.action(p,{type:'transport',op:'hitch',id:rig.id})
 assert.ok(!rig.hut.bolted)
 const guest=join()
 assert.ok(range(guest.travel,p.travel)<3)
 assert.equal(guest.worn.body,'furCoat')
 assert.match(guest.jobs.outing.text,/hut has moved/)
})

for(const id of ['six-stars','ship-warden']){
 test(id+' a minute later puts the guest alongside the moving captain',()=>{
  const {world,p,join}=start(id),s=p.ship
  world.w.time+=60
  Object.assign(s,{z:s.z-240,anchor:false,sail:2,speed:5})
  const guest=join()
  assert.ok(range(s,guest.ship)>=40&&range(s,guest.ship)<110)
  assert.equal(guest.ship.sail,s.sail)
  assert.equal(guest.ship.yaw,s.yaw)
  assert.ok(!guest.justice?.level)
 })
}

test('the guest can free a captured skipper immediately',()=>{
 const {world,p,join}=start('six-stars')
 const port=world.atlas.ports.find(o=>o.id==='ash')
 const {boards}=district(world.atlas,port)
 world.w.time+=60
 Object.assign(p,{travel:{x:boards.x,z:boards.z,y:boards.y,yaw:boards.yaw},district:port.id})
 Object.assign(p.justice,{boards:true,until:world.w.time+35})
 const guest=join()
 assert.match(guest.jobs.outing.text,/stocks/)
 world.action(guest,{type:'justice',op:'free',id:p.id,until:p.justice.until})
 assert.ok(!p.justice.boards)
})

test('the Warden invitation follows a rescued captain to the same port',()=>{
 const {world,p,join}=start('ship-warden')
 const s=p.ship
 s.hp=0
 for(let n=0;n<600&&!p.atYard;n++)world.tick()
 assert.ok(p.atYard)
 world.w.time+=60
 const guest=join()
 assert.ok(guest.atYard)
 assert.equal(guest.ship.port,s.port)
 assert.ok(range(guest.ship,s)>30&&range(guest.ship,s)<500)
 assert.match(guest.jobs.outing.text,/Cast off/)
})

test('the second airship finishes climbing with the first, under its own helm',()=>{
 const {world,p,join}=start('airship')
 world.action(p,{type:'navy',op:'ballast'})
 world.w.time+=60
 world.tick()
 const guest=join()
 assert.ok(p.ship.lift>0)
 assert.equal(guest.ship.lift,p.ship.lift)
 assert.notEqual(guest.ship,p.ship)
 assert.deepEqual(guest.ship.ballast,p.ship.ballast)
 assert.notEqual(guest.ship.ballast,p.ship.ballast)
 assert.ok(range(p.ship,guest.ship)<80)
 assert.match(guest.jobs.outing.text,/Fly beside/)
 world.w.time+=60
 world.tick()
 assert.ok(!guest.ship.ballast)
 assert.equal(guest.ship.lift,p.ship.lift)
 world.action(guest,{type:'navy',op:'ballast'})
 assert.ok(guest.ship.ballast&&!p.ship.ballast)
})

for(const id of ['spring','july','january','bonfire','millwright','powder','proof','further']){
 test(id+' joins on foot after the first player walks ahead',()=>{
  const {world,p,join}=start(id),q=p.travel
  world.w.time+=60
  for(let n=0;n<48;n++){
   const next=ahead(q,.26)
   if(!walkable(world.atlas,q,next.x,next.z,world.w.province)||q.swim)break
  }
  const guest=join()
  const gap=range(guest.travel,q)
  assert.ok(gap>.6&&gap<6,id+' · '+gap)
  if(starts.get(id).opening){
   assert.equal(guest.travel.yaw,q.yaw)
   assert.ok(Math.cos(bearing(guest.travel,q)-q.yaw)<.7)
  }
  assert.equal(guest.jobs.track,p.jobs.track)
  assert.ok(!guest.travel.swim)
  if(id==='january')assert.equal(guest.worn.body,p.worn.body)
 })
}

test('the fire already lit by a friend still has a visitor for the newcomer',()=>{
 const {world,p,join}=start('bonfire')
 world.action(p,{type:'expedition',op:'plan',kind:'camp',...fireSite,r:0})
 world.w.time+=60
 const guest=join()
 assert.ok(firstFire(p)?.id)
 assert.equal(firstFire(guest)?.id,firstFire(p).id)
 assert.ok(firstFire(guest).guest)
 assert.ok(!guest.jobs.firstNight)
})

test('a guest at Shanty Bay can join the canoe without taking the oars',()=>{
 const {world,p,join}=start('july'),id=ownId(p)
 giveCanoe(world,p)
 world.w.shanty.phase='after'
 world.action(p,{type:'skiff',op:'take',id})
 const guest=join()
 assert.equal(p.travel.row,id)
 assert.equal(p.travel.seat,0)
 assert.equal(guest.travel.row,id)
 assert.equal(guest.travel.seat,1)
 assert.ok(world.w.province.skiffs[ownId(guest)])
})

test('a moving Runner Skiff has a passenger seat for a late guest',()=>{
 const {world,p,join}=start('ice')
 const rig=Object.values(world.w.province.vehicles).find(o=>o.hut?.bolted)
 Object.assign(p.travel,ahead(rig,0,2))
 for(const op of ['hitch','take'])world.action(p,{type:'transport',op,id:rig.id})
 assert.equal(p.travel.ride,rig.id)
 rig.v=4
 const guest=join()
 assert.equal(guest.travel.ride,rig.id)
 assert.equal(guest.travel.passenger,1)
 assert.ok(!p.travel.passenger)
 assert.match(guest.jobs.outing.text,/riding/)
})

test('a visitor to the yard joins the sailing crew if it has already departed',()=>{
 const {p,join}=start('powder')
 p.travel=null
 Object.assign(p.ship,{active:true,anchor:false,sail:2})
 const guest=join()
 assert.equal(guest.mate,p.id)
 assert.equal(guest.ship,p.ship)
 assert.equal(guest.jobs.track,'powder.keel')
})

test('leaving a flight stops the engine without dropping the ship or losing the climb',()=>{
 const {world}=start('airship')
 const p=world.add('rowan','Rowan')
 world.action(p,{type:'navy',op:'ballast'})
 world.w.time+=35
 world.tick()
 const y=p.ship.lift
 assert.ok(y>0&&y<190)
 world.remove(p)
 const resumed=new world.constructor(JSON.parse(JSON.stringify(world.save())))
 const captain=resumed.add('rowan','Rowan')
 assert.equal(captain.ship.lift,y)
 assert.ok(captain.ship.ballast)
 resumed.w.time+=75
 resumed.tick()
 assert.equal(captain.ship.lift,190)
 resumed.remove(captain)
 const again=resumed.add('rowan','Rowan')
 assert.equal(again.ship.lift,190)
 assert.equal(again.ship.speed,0)
 assert.equal(again.ship.anchor,true)
})

test('two captains from Tusk Water get a usable invitation when Cross Wake is occupied',async()=>{
 const {pullUp}=await import('../server/navy.js')
 const world=buildStart(starts.get('chapter3'),[{key:'a',name:'Iris'},{key:'b',name:'Rowan'}])
 const a=world.add('a','Iris'),b=world.add('b','Rowan'),port=world.atlas.ports.find(o=>o.id==='powder')
 const notices=[]
 world.msg=text=>notices.push(text)
 pullUp(world,b.ship,port)
 b.travel={x:-21764,z:-347}
 a.travel=null
 Object.assign(a.ship,{x:-21896.02,z:-389.96,yaw:1.39,active:true,anchor:true})
 const dock=()=>world.action(a,{type:'navy',op:'dock',port:port.id,rev:a.ship.rev})
 dock()
 assert.match(notices.at(-1),/Join Rowan ashore/)
 b.travel.swim=true
 dock()
 assert.match(notices.at(-1),/Wait offshore/)
 assert.ok(!a.ship.pilotage)
})
