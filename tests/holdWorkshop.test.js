import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {deckhand} from '../server/stations.js'
import {hulls,vessel,offset} from '../shared/navy.js'
import {lowerDeck} from '../shared/hullDeck.js'
import {lowerBase,cabinOf,cabinBase,cabinUse,inRoom,paceCabin,safeAboard} from '../shared/cabins.js'
import {firstSpace,placementError,extents} from '../shared/workshop.js'
import {roomBuilder} from '../src/roomBuild.js'
import {PerspectiveCamera} from 'three'

test('Below-deck furniture leaves the landings, berths and the way to the stove open',()=>{
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const ship={hull,id:7},a=lowerDeck(hull),b=lowerBase(ship)
  if(!a){assert.equal(b,undefined);continue}
  const kind=['swift','heron'].includes(hull)?'lamp':'gunsmith'
  const f={...firstSpace(b,kind,[]),id:9,rev:0},[u,v]=extents(f)
  assert.equal(placementError(b,f),'',hull)
  assert.ok(placementError(b,{...f,x:a.x,z:a.foot}),hull)
  assert.ok(placementError(b,{...f,x:0}),hull)
  assert.ok(placementError(b,f,[{x:f.x,y:b.y,z:f.z}]),hull)
  assert.notEqual(b.id,cabinBase(ship).id,hull)
  ship.lowerFurniture=[f]
  for(const p of a.places)assert.ok(Math.abs(p.x-f.x)>u+.16||Math.abs(p.z-f.z)>v+.16,hull+' '+p.place)
  const q={x:a.x,y:a.lip,z:a.top-a.dir*.55}
  paceCabin(hull,q,0,a.dir*(a.run+1.13),false,ship)
  assert.ok(inRoom(ship,q)&&cabinBase(ship,q).id===b.id,hull)
  paceCabin(hull,q,0,-a.dir*(a.run+1.13),false,ship)
  assert.equal(q.level,0,hull)
  const here={x:f.x,y:b.y,z:f.z}
  assert.notEqual(safeAboard(ship,here),here,hull)
 }
})

test('A captain builds and uses a gunsmith’s bench below deck without moving anything upstairs',()=>{
 const world=new World(),p=world.add('a','A'),s=p.ship
 Object.assign(s,vessel(p.id,{id:'west',x:0,z:0,yaw:0},'barge'),{wheel:-1,active:true})
 p.travel=null;p.atYard=false;p.first={s:9}
 world.w.workshop.known.locks=true
 const q=deckhand(world,p),b=lowerBase(s),f=firstSpace(b,'gunsmith',[])
 const c=cabinOf(s.hull)
 const stern=s.furniture=[{...firstSpace(cabinBase(s),'table',[]),id:95,rev:6}]
 const act=o=>world.action(p,{type:'workshop',base:b.id,...o})
 const place=()=>act({...f,op:'place',source:'stores'})
 p.stores.gunsmith=1
 Object.assign(q,{x:0,z:c.centre,y:c.floor})
 place();assert.equal(p.stores.gunsmith,1)
 Object.assign(q,{x:0,z:f.z,y:b.y,yaw:-Math.PI/2})
 place();assert.equal(p.stores.gunsmith,0)
 assert.equal(s.furniture,stern)
 assert.equal(s.lowerFurniture.length,1)
 const item=s.lowerFurniture[0]
 assert.equal(cabinUse(s,q),'piece')
 paceCabin(s.hull,q,-1.3,0,false,s)
 assert.ok(q.x>item.x+.4)
 p.gold=20
 act({op:'craft',id:item.id,kind:'powder'})
 assert.equal(p.gold,18)
 const saved=new World(JSON.parse(JSON.stringify(world.save()))).add('a','A')
 assert.deepEqual(saved.ship.lowerFurniture,s.lowerFurniture)
 assert.deepEqual(saved.ship.furniture,s.furniture)
 s.active=false
 p.travel={...offset(s,0,f.z),aboard:true,y:b.y,yaw:-Math.PI/2,pitch:-.4}
 act({op:'store',id:item.id,rev:item.rev})
 assert.equal(p.stores.gunsmith,1)
 assert.deepEqual(s.lowerFurniture,[])
 assert.equal(s.furniture,stern)
})

test('The builder aims into the narrow frame in ship coordinates underway and moored',()=>{
 const ship=vessel(1,{id:'west',x:0,z:0,yaw:0},'scow'),b=lowerBase(ship)
 const spot=firstSpace(b,'gunsmith',[]),q={x:0,y:b.y,z:spot.z,yaw:Math.PI/2}
 const p={id:1,ship,deckhand:q,stores:{gunsmith:1}}
 const g={p,w:{workshop:{known:{locks:true}}},fit:{on:true},survey:{room:{kind:'gunsmith',r:0}}}
 const rooms=roomBuilder(g,{}),camera=new PerspectiveCamera()
 for(const mode of ['nav','survey']){
  g.mode=mode
  Object.assign(ship,{x:5,z:7,yaw:.43,active:mode==='nav'})
  if(!ship.active)g.walker=p.travel={...offset(ship,q.x,q.z),aboard:true,y:q.y}
  const at=offset(ship,q.x,q.z),aim=offset(ship,spot.x,spot.z)
  camera.position.set(at.x,b.y+1.64,at.z);camera.lookAt(aim.x,b.y,aim.z);camera.updateMatrixWorld()
  const o=rooms.aim(camera)
  assert.equal(o.error,'',mode)
  assert.equal(o.base.id,b.id)
  assert.equal(o.x,spot.x)
  assert.equal(o.r,3)
 }
})

test('In Plover’s cuddy aiming at the bunk wins over the nearby hold',()=>{
 const s={hull:'mackinaw'},c=cabinOf(s.hull),q={x:.545,z:4.903,y:c.floor}
 for(const [at,use] of [[c.bed,'bunk'],[c.box,'hold']]){
  q.yaw=Math.atan2(at.x-q.x,q.z-at.z)
  assert.equal(cabinUse(s,q),use)
 }
})
