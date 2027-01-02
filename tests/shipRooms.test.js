import {hurry} from '../server/townLife.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {hulls,vessel} from '../shared/navy.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {shipRoom,allowance} from '../shared/shipRooms.js'
import {placementError,snap,furnitureCollision} from '../shared/workshop.js'
import {paceCabin,cabinOf,cabinPiece} from '../shared/cabins.js'
import {deckhand,pace} from '../server/stations.js'
import {kinfolk} from '../server/clans.js'
import {returnFittings} from '../server/shipRooms.js'
import {nearby,shipLoad} from '../shared/goods.js'
import {shipDeckPeople} from '../shared/deckPeople.js'
import {berths} from '../server/flotilla.js'
import {orders} from '../shared/shipLife.js'

function voyage(){
 const w=new World(),p=w.add('a','Anne'),s=p.ship
 p.travel=null;p.shipless=false;p.atYard=false;w.w.time=660
 Object.assign(s,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},'packet'),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 w.action(p,{type:'cabin',op:'walk'})
 const at=o=>Object.assign(deckhand(w,o),{x:0,y:hulls.packet.H+.05,z:0})
 const q=at(p)
 const act=(a,o=p)=>w.action(o,{type:'workshop',base:shipRoom(s,deckhand(w,o)).id,...a})
 const place=(kind,x=1.55,z=0,o=p,more={})=>{
  o.stores[kind]=1
  act({op:'place',source:'stores',kind,x,z,r:0,...more},o)
 }
 const goods=(o,a)=>w.action(o,{type:'goods',op:'move',n:1,from:'pack',to:'chest',...a})
 return {w,s,p,q,at,act,place,goods}
}
test('All hulls have room for a stool. Deck and quarterdeck each protect their posts.',()=>{
 for(const [hull,h] of Object.entries(hulls))if(!h.enemy){
  const d=hullPlan(hull),s={hull}
  const free=d.spots.find(q=>{
   const b=shipRoom(s,q)
   return b?.weather&&!placementError(b,{kind:'stool',r:0,x:snap(q.x),z:snap(q.z)})
  })
  assert.ok(free,hull)
  if(h.plant){
   const forge=d.spots.some(q=>{
    const b=shipRoom(s,q)
    return b?.weather&&!placementError(b,{kind:'kiln',r:0,x:snap(q.x),z:snap(q.z)})
   })
   assert.equal(forge,!h.airship,hull)
  }
  const b=shipRoom(s,free)
  assert.ok(placementError(b,{kind:'stool',r:0,x:11,z:100}))
  if(hull==='raft'){
   s[b.key]=[{id:1,kind:'stool'}]
   assert.equal(allowance(s).limit,1)
   assert.match(placementError(shipRoom(s,free),{kind:'lamp',x:1,z:-1,r:1}),/No room/)
  }
 }
})
test('The airship has four distinct floors and no furnace. A raised seat moves with the hull.',()=>{
 const {p,s,q,place,act,w}=voyage()
 const a=lowerDeck(s.hull),c=cabinOf(s.hull),d=hullPlan(s.hull)
 const floors=[q,{x:0,y:a.y,z:a.aft-1},{x:0,y:c.floor,z:c.centre},{x:-1,y:d.floorY+.03,z:13}]
 assert.equal(new Set(floors.map(o=>shipRoom(s,o).id)).size,4)
 const b=shipRoom(s,q)
 assert.match(placementError(b,{kind:'kiln',x:1.5,z:0,r:0}),/iron deck/)
 assert.match(placementError(b,{kind:'seat',x:0,z:a.top,r:0}),/hatch/)
 w.w.workshop.known.join=true
 place('seat',1.55,0,p,{rise:.1})
 const f=s.deckFurniture[0]
 assert.equal(f.rise,.1)
 Object.assign(q,{x:.8,z:0})
 paceCabin(s.hull,q,.9,0,true,s)
 assert.ok(q.x<1.1)
 act({op:'sit',id:f.id})
 assert.equal(q.seated.x,f.x)
 s.yaw=2;s.x+=200;s.lift=50
 act({op:'store',id:f.id,rev:0})
 assert.equal(s.deckFurniture.length,1)
 pace(w,p,{seq:1,dx:0,dz:.12,yaw:0})
 assert.equal(deckhand(w,p).seated,undefined)
 act({op:'store',id:f.id,rev:0})
 assert.equal(s.deckFurniture.length,0)
})
test('The locker travels separately from the hold. Packing and refitting keep its contents once.',()=>{
 const {s,p,q,w,place,goods,act}=voyage()
 const load=shipLoad(s)
 place('chest')
 const f=s.deckFurniture[0]
 p.goods.wood=60
 goods(p,{id:f.id,key:'wood',n:41})
 assert.equal(p.goods.wood,60)
 goods(p,{id:f.id,key:'wood',n:40})
 assert.equal(f.goods.wood,40)
 assert.equal(shipLoad(s),load)
 assert.equal(nearby(w.w,p,q).find(o=>o.fitting).room('wood'),0)
 act({op:'store',id:f.id,rev:0})
 act({op:'store',id:f.id,rev:0})
 assert.equal(p.stores.chest,1)
 act({op:'place',kind:'chest',source:'stores',x:1.55,z:0,r:0})
 assert.equal(s.deckFurniture[0].goods.wood,40)
 returnFittings(w,p,s,true)
 assert.equal(p.packedFittings.length,1)
 assert.equal(p.packedFittings[0].goods.wood,40)
 assert.equal(p.goods.wood,20)
})
test('Clan placement, real arms and separation. A former mate cannot draw or pack a locker.',()=>{
 const {s,p,w,at,place,goods,act}=voyage()
 const friend=w.add('b','Bea')
 Object.assign(friend,{ship:s,own:friend.ship,mate:p.id,travel:null,atYard:false})
 at(friend)
 w.w.workshop.known.arms=true
 place('rack',1.5,0,friend)
 assert.equal(s.deckFurniture?.length||0,0)
 w.w.clans=[{lead:p.id,with:[p.id,friend.id],asked:[]}]
 kinfolk(w)
 place('rack',1.5,0,friend)
 const {id}=s.deckFurniture[0]
 friend.gear.longsword=5;friend.condition={longsword:37}
 goods(friend,{id,key:'longsword'})
 assert.ok(s.deckFurniture[0].rack.longsword)
 goods(friend,{id,key:'longsword',from:'chest',to:'pack'})
 assert.equal(friend.gear.longsword,5)
 assert.equal(friend.condition.longsword,37)
 place('chest',-1.6,0)
 const box=s.deckFurniture[1]
 p.goods.food=10
 goods(p,{id:box.id,key:'food'})
 w.w.clans=[]
 kinfolk(w)
 assert.equal(friend.stores.rack,1)
 assert.equal(s.deckFurniture.length,1)
 goods(friend,{id:box.id,key:'food',from:'chest',to:'pack'})
 act({op:'store',id:box.id,rev:0},friend)
 assert.equal(box.goods.food,1)
 assert.equal(s.deckFurniture.length,1)
})


test('The cabin watch sits on a chair and yields it to a player. A deck watch avoids the coffer.',()=>{
 const {s,w,place}=voyage()
 s.cabinOpen=true
 s.furniture=[{kind:'seat',x:-1.1,z:12,r:2,id:151,rev:0}]
 const cast=players=>shipDeckPeople(w.w,s,players,[]).find(o=>o.seat===4)
 const host=cast([])
 assert.equal(host.at.clip,'sit')
 assert.equal(host.at.lx,-1.1)
 const me={ship:s,deckhand:{x:-1.1,z:12,y:cabinOf(s.hull).floor,seated:{id:151}}}
 assert.notEqual(cast([me])?.at.lx,-1.1)
 place('chest')
 const tracks=orders(s,700,{all:[],fleet:[]}).tracks
 assert.ok(tracks.length)
 for(const track of tracks)for(const q of track.path)if(q.l===0)assert.ok(!furnitureCollision({y:q.y,furniture:s.deckFurniture},q.x,q.y,q.z,.19))
})
test('A cot at sea offers sleep. The sleeper wakes on the same deck.',()=>{
 const {p,w,s,q,place,act}=voyage()
 place('cot',1.55,-.55)
 assert.ok(s.deckFurniture?.length)
 q.yaw=Math.PI/2
 const f=cabinPiece(s,q,shipRoom(s,q))
 assert.equal(f.kind,'cot')
 w.w.time=2300
 act({op:'sleep',id:f.id})
 assert.ok(w.rest&&p.resting)
 for(let i=0;i<1400&&w.rest;i++){hurry(w);w.tick()}
 assert.ok(!w.rest&&!p.resting&&w.w.time>=2434)
 assert.equal(deckhand(w,p).ship,s.id)
})
test('Two older lakes keep their cabin and hold, then save new fittings through another 1200 ticks',()=>{
 for(const key of ['chest','rack']){
  const {p,w,s}=voyage()
  const locker={kind:key,id:17,rev:0,x:1.25,z:13,r:0}
  if(key==='chest')locker.goods={wood:4}
  s.furniture=[locker]
  s.lowerFurniture=[{kind:'lamp',x:-1.1,z:1.5,id:21,rev:0,r:0}]
  const reload=world=>new World(JSON.parse(JSON.stringify(world.save())))
  const lake=reload(w),owner=lake.add('a',p.name)
  assert.equal(owner.ship.deckFurniture,undefined)
  assert.deepEqual(owner.ship.furniture[0].goods,key==='rack'?{}:{wood:4})
  for(let i=0;i<1200;i++)lake.tick()
  owner.ship.deckFurniture=[{kind:'stool',id:22,rev:0,x:1.55,z:0,r:0}]
  const next=reload(lake),captain=next.people.a
  const stored=berths(next).find(o=>o.id===p.id)
  assert.equal(stored.deckFurniture[0].kind,'stool')
  assert.equal(stored.lowerFurniture[0].kind,'lamp')
  next.add('a',p.name)
  for(let i=0;i<1200;i++)next.tick()
  assert.deepEqual(captain.ship.furniture[0].goods,key==='rack'?{}:{wood:4})
  assert.equal(captain.ship.furniture[0].id,17)
  assert.equal(captain.ship.deckFurniture[0].id,22)
 }
})

test('Rebuilding through the shipyard packs the locker and weapon only once, with its condition',()=>{
 const w=new World(),p=w.add('a','Anne'),s=p.ship
 p.travel=null;p.atYard=true;p.gold=500
 s.port='powder';delete w.w.workshop.needsKeel
 s.deckFurniture=[{kind:'rack',id:55,x:-1,z:-2,r:0,rev:1,goods:{},rack:{longsword:{tier:5,condition:37}}}]
 s.quarterFurniture=[{kind:'stool',id:56,x:1,z:4.5,r:0,rev:0}]
 const order={type:'navy',op:'refit',design:{hull:'trader',fit:s.fit,name:s.name},rev:s.rev,rebuild:true}
 w.action(p,order);w.action(p,order)
 assert.equal(s.hull,'trader')
 assert.equal(s.deckFurniture,undefined)
 assert.equal(s.quarterFurniture,undefined)
 assert.equal(p.packedFittings.length,1)
 assert.equal(p.packedFittings[0].rack.longsword.condition,37)
 assert.equal(p.stores.rack,1)
 assert.equal(p.stores.stool,1)
})
test('A seated passenger travels in the rising gondola while a clan mate steers',()=>{
 const {p,w,s,place,act,q}=voyage(),mate=w.add('b','Bea')
 Object.assign(mate,{ship:s,own:mate.ship,mate:p.id,travel:null,atYard:false})
 w.w.clans=[{lead:p.id,with:[p.id,mate.id],asked:[]}]
 kinfolk(w);s.wheel=mate.id
 w.w.workshop.known.join=true
 place('seat',1.55,0)
 const f=s.deckFurniture[0]
 act({op:'sit',id:f.id})
 const z=s.z
 s.speed=0;s.anchor=true
 w.action(mate,{type:'navy',op:'ballast',rev:s.rev})
 assert.ok(s.ballast)
 for(let i=0;i<1400&&s.ballast;i++)w.tick()
 assert.equal(s.lift,190)
 s.anchor=false;s.speed=12;s.sail=3;s.canvas=1
 for(let i=0;i<60;i++)w.tick()
 assert.equal(s.wheel,mate.id)
 assert.ok(Math.abs(s.z-z)>10&&s.lift>0)
 assert.equal(q.seated.x,f.x)
 assert.equal(deckhand(w,p).seated.id,f.id)
})
