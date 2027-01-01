import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {deckhand} from '../server/stations.js'
import {hulls,vessel,offset} from '../shared/navy.js'
import {lowerDeck} from '../shared/hullDeck.js'
import {holdCargo} from '../src/shipCabin.js'
import {penFits,lowerBase,cabinOf,cabinBase,cabinUse,inRoom,paceCabin,safeAboard} from '../shared/cabins.js'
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
 p.travel=null;p.atYard=false;p.shipless=false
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
 p.gold=20;p.goods.ore=1
 act({op:'craft',id:item.id,kind:'ammo'})
 assert.equal(p.goods.ammo,10)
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

test('Aiming at the cabin wall leaves the loom on the last grid line inside it',()=>{
 for(const hull of ['trader','frigate','liner']){
  const ship={hull,id:1,x:3,z:4,yaw:.43,active:true,furniture:[]},b=cabinBase(ship)
  const q={x:0,y:b.y,z:b.z+.5,yaw:0},spot=firstSpace(b,'loom',[q])
  const p={id:1,ship,deckhand:q,stores:{loom:1}}
  const g={mode:'nav',p,w:{workshop:{known:{fibre:true}}},fit:{on:true},survey:{room:{kind:'loom',r:spot.r}}}
  const camera=new PerspectiveCamera(),at=offset(ship,q.x,q.z),aim=offset(ship,spot.x,b.z-b.span)
  camera.position.set(at.x,b.y+1.64,at.z);camera.lookAt(aim.x,b.y,aim.z);camera.updateMatrixWorld()
  const o=roomBuilder(g,{}).aim(camera)
  assert.equal(o.error,'',hull)
  assert.ok(placementError(b,{...o,z:o.z-.05}),hull)
  assert.equal(placementError(b,{...spot,z:Math.round(spot.z*20)/20}),'',hull)
  ship.furniture.push({kind:'loom',x:o.x,z:o.z,r:o.r,id:52})
  const rooms=roomBuilder(g,{})
  assert.equal(rooms.aim(camera).error,'Already fitted')
  assert.equal(rooms.place(),false)
  ship.furniture[0].x+=.05
  assert.equal(rooms.aim(camera).error,'Another piece is in the way')
 }
})

test('In Plover’s cuddy aiming at the bunk wins over the nearby hold',()=>{
 const s={hull:'mackinaw'},c=cabinOf(s.hull),q={x:.59,z:4.903,y:c.floor}
 for(const [at,use] of [[c.bed,'bunk'],[c.box,'hold']]){
  q.yaw=Math.atan2(at.x-q.x,q.z-at.z)
  assert.equal(cabinUse(s,q),use)
 }
})

test('Unloading the hold or taking a charter replaces the displayed cargo',()=>{
 const ship={goods:{oil:199,fish:31,furs:94,wood:0,tools:1}}
 assert.deepEqual(holdCargo(ship),['oil','fish','furs','tools','oil'])
 ship.goods.oil=100
 delete ship.goods.furs
 assert.deepEqual(holdCargo(ship),['oil','fish','tools'])
 ship.goods={}
 assert.deepEqual(holdCargo(ship),[])
 ship.bill={cargo:3}
 assert.deepEqual(holdCargo(ship),['freight','freight','freight'])
 assert.deepEqual(holdCargo({}),[])
})

test('Stowed goods leave the way between the screens and every crew place clear',()=>{
 for(const hull of Object.keys(hulls)){
  const a=lowerDeck(hull)
  if(!a)continue
  for(const p of a.pens){
   assert.ok(p.depth>0&&p.length>0&&Math.abs(p.x)-p.depth/2>=Math.min(.61,a.lane),hull)
   assert.ok(a.screens.every(v=>Math.abs(v-p.z)>p.length/2+.22),hull)
   for(const q of a.places)assert.ok(Math.abs(q.x-p.x)>p.depth/2+.25||Math.abs(q.z-p.z)>p.length/2+.41,hull+' '+q.place)
  }
  const q={x:0,y:a.y,z:a.fore+.21}
  paceCabin(hull,q,0,a.aft-a.fore-.42,false,{hull})
  assert.ok(Math.abs(q.z-a.aft+.21)<.01,hull)
 }
})

test('The cargo boards lift out when the captain claims a pen for a bench',()=>{
 const hull='packet',s={hull},a=lowerDeck(hull),p=a.pens[0]
 const q={x:0,y:a.y,z:p.z}
 paceCabin(hull,q,p.x,0,false,s)
 assert.ok(q.x<p.x-p.depth/2)
 const f={kind:'gunsmith',id:4,x:p.x,z:p.z,r:1}
 assert.equal(placementError(lowerBase(s),f),'')
 s.lowerFurniture=[f]
 assert.equal(penFits(p,s.lowerFurniture),false)
 assert.equal(penFits(a.pens.at(-1),s.lowerFurniture),true)
 // The captain packs up the bench while a mate is standing at one end.
 Object.assign(q,{x:1.2,z:p.z+p.length/2-.08})
 assert.equal(safeAboard(s,q),q)
 s.lowerFurniture=[]
 assert.notEqual(safeAboard(s,q),q)
 paceCabin(hull,q,-1.2,0,false,s)
 assert.ok(Math.abs(q.x)<.01)
})
