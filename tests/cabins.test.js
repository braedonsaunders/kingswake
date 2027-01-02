import {falling} from '../server/decks.js'
import {tickBoarders} from '../server/boarders.js'
import {toShip} from '../shared/galleyDeck.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickNavy} from '../server/navy.js'
import {tickCards} from '../server/cards.js'
import {strideDeck} from '../shared/deckJump.js'
import {crewDeck,facingPost} from '../shared/crewDeck.js'
import {deckhand,pace} from '../server/stations.js'
import {hulls,vessel} from '../shared/navy.js'
import {hullPlan,lowerDeck} from '../shared/hullDeck.js'
import {cabinOffer} from '../src/cabinUse.js'
import {belowActivities,keepsake,safeAboard,stateStep,cabinOf,cabinBase,paceCabin,inRoom,cabinUse} from '../shared/cabins.js'
import {firstSpace,placementError} from '../shared/workshop.js'
import {nearby} from '../shared/goods.js'

function sailing(hull='frigate'){
 const g=new World(),p=g.add('a','Katherine'),s=p.ship
 p.travel=null;p.shipless=false;p.atYard=false;g.w.time=660
 Object.assign(s,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},hull),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 const use=op=>g.action(p,{type:'cabin',op})
 use('walk')
 return {g,s,p,use,q:deckhand(g,p),c:cabinOf(hull)}
}
test('Every hull has a working companionway in both directions, including when locked shut from the other side',()=>{
 for(const hull in hulls){
  if(hulls[hull].oared)continue
  const c=cabinOf(hull),s={hull},q={x:c.x,z:c.z-1.1,y:c.sill,yaw:Math.PI},plan=hullPlan(hull)
  assert.ok(plan.free(q.x,q.z,q.y),hull)
  assert.equal(cabinUse(s,q),'open',hull)
  paceCabin(hull,q,0,2,false,s)
  assert.ok(q.z<c.z,hull)
  paceCabin(hull,q,0,c.run+.49,true,s)
  assert.ok(inRoom(s,q)&&q.y<c.sill-.32,hull)
  paceCabin(hull,q,0,-c.run-1.5,false,s)
  assert.ok(q.z>c.z,hull)
  paceCabin(hull,q,0,-c.run-1.5,true,s)
  assert.ok(q.z<c.z-.6&&plan.free(q.x,q.z,q.y),hull)
  const b=cabinBase(s)
  for(const piece of b.furniture)assert.equal(placementError(b,piece),'',hull)
 }
})
test('The vessel keeps her way with the helm unattended and can only be taken back at the wheel',()=>{
 const {g,p,s,q,c}=sailing()
 assert.equal(s.wheel,-1);assert.ok(hullPlan(s.hull).free(q.x,q.z,q.y))
 const z=s.z
 for(let i=0;i<15;i++)g.tick()
 assert.ok(z-s.z>4&&s.speed>8&&!s.anchor&&s.sail===3)
 const take=()=>g.action(p,{type:'navy',op:'wheel'})
 take();assert.equal(s.wheel,0)
 g.action(p,{type:'cabin',op:'walk'})
 Object.assign(deckhand(g,p),{x:0,y:c.floor,z:c.centre})
 take();assert.equal(s.wheel,-1)
})
test('Cabins keep the actual workshop, store and cooking rules at sea, survive reload and reserve an exit',()=>{
 const {g,p,s,c,q,use}=sailing()
 const act=a=>g.action(p,{type:'workshop',base:cabinBase(s).id,...a})
 const b=cabinBase(s)
 p.stores.table=1
 const f=firstSpace(b,'table',[]),place=()=>act({...f,op:'place',source:'stores'})
 assert.equal(placementError(b,f),'')
 place();assert.equal(p.stores.table,1)
 Object.assign(q,{x:c.x,z:c.z-1,y:c.sill,yaw:Math.PI})
 use('open');assert.equal(s.cabinOpen,true)
 paceCabin(s.hull,q,0,1.1,true,s)
 assert.ok(q.z<c.z)
 s.cabinMotion.at-=1000
 Object.assign(q,{x:c.x,z:c.z-1,y:c.sill})
 paceCabin(s.hull,q,0,1.1,true,s)
 use('close');assert.equal(s.cabinOpen,true)
 paceCabin(s.hull,q,0,2,true,s)
 assert.ok(inRoom(s,q))
 Object.assign(q,{x:0,z:c.centre,y:c.floor})
 act({...f,x:0,op:'place',source:'stores'});assert.equal(p.stores.table,1)
 place();assert.equal(p.stores.table,0)
 assert.equal(s.furniture.length,3)
 assert.equal(cabinBase({hull:s.hull}).furniture.length,2)
 const pot=s.furniture.find(o=>o.kind==='pot')
 Object.assign(q,{x:pot.x+1.12,z:pot.z,yaw:-Math.PI/2})
 assert.equal(cabinUse(s,q),'piece')
 g.w.workshop.known.salt=true;p.goods.food=4;p.food=24
 act({op:'craft',id:pot.id,kind:'serve'})
 assert.equal(p.food,100);assert.equal(p.goods.food,3)
 assert.equal(p.growth.xp.provisioning,36)
 act({op:'craft',id:pot.id,kind:'serve'})
 assert.equal(p.growth.xp.provisioning,36,'no practice for an unserved meal')
 assert.equal(nearby(g.w,p).find(o=>o.at==='hold').goods,s.goods)
 const loaded=new World(JSON.parse(JSON.stringify(g.save()))).add('a','Katherine')
 assert.deepEqual(loaded.ship.furniture,s.furniture)
 Object.assign(q,{x:c.bed.x+1,z:c.bed.z,yaw:-Math.PI/2})
 use('bunk');assert.equal(p.resting,'ship:'+s.id)
})
test('Jumping from a rail secures an unmanned ship and a swimmer can climb back onto her deck',()=>{
 const {g,p,s,q,use}=sailing()
 Object.assign(q,hullPlan(s.hull).way(1))
 for(let i=1;i<=7&&!p.travel;i++){
  g.w.time+=.1
  pace(g,p,{dx:.35,dz:0,steps:[[.35,0,.1,i===1]],yaw:0,seq:i})
 }
 assert.ok(p.travel?.fall&&s.anchor)
 for(let i=0;i<15;i++)g.tick()
 assert.ok(p.travel?.swim&&s.anchor)
 Object.assign(p.travel,{x:s.x+Math.cos(s.yaw)*5.8,z:s.z+Math.sin(s.yaw)*5.8})
 use('climb')
 assert.ok(!p.travel&&deckhand(g,p))
})
test('Standing and running along the rail land on deck. Only a high outward stride clears it',()=>{
 const {s,c}=sailing('packet'),plan=hullPlan(s.hull)
 for(const [vx,vz,press,out] of [[0,0,true,false],[0,-3,true,false],[4,0,false,false],[4,0,true,true]]){
  const q={...plan.way(1),hull:s.hull}
  let peak=0,flight
  for(let i=0;i<60&&!flight;i++){
   flight=strideDeck(s,q,[vx/60,vz/60,1/60,press&&!i])
   peak=Math.max(peak,q.lift)
  }
  assert.equal(!!flight,out)
  if(press&&!out){assert.ok(peak>1.2);assert.equal(q.lift,0)}
 }
 const q={x:0,z:c.centre,y:c.floor,hull:s.hull}
 let peak=0
 for(let i=0;i<60;i++){
  strideDeck(s,q,[0,0,1/60,!i]);peak=Math.max(peak,q.lift)
 }
 assert.ok(peak>0&&peak<.5);assert.equal(q.lift,0)
})
test('Full steam for five minutes without a hand at the wheel, then stop before a shoal',()=>{
 const {g,s}=sailing('packet'),z=s.z
 Object.assign(s,{yaw:0,speed:24})
 let shoal=-Infinity
 g.atlas=Object.create(g.atlas,{height:{value:(x,Z)=>Z<shoal?-.6:-20},source:{value:null}})
 const run=n=>{for(let i=0;i<n;i++){g.w.time+=.1;tickNavy(g)}}
 run(3000)
 assert.ok(z-s.z>6500&&s.speed>22&&s.sail===3&&!s.anchor)
 shoal=s.z-120
 run(150)
 assert.ok(s.anchor&&s.speed===0&&s.z>shoal+hulls.packet.L/2&&s.z<shoal+25)
})
test('A jump onto a passing packet follows her deck through the next turn',()=>{
 const {g,p,s}=sailing('packet'),guest=g.add('guest','Guest'),at=hullPlan(s.hull).way(1)
 Object.assign(s,{yaw:0,speed:28})
 guest.travel={x:s.x+at.x,z:s.z+at.z+.56,y:at.y+.06,yaw:0,steps:0,fall:{from:'pier',vx:0,vy:-4,vz:-28}}
 falling(g,guest)
 assert.equal(guest.travel.deck.visitor,s.id)
 s.yaw=.8;s.x+=12;s.z-=14
 tickBoarders(g)
 const q=toShip(s,guest.travel.x,guest.travel.z)
 assert.ok(Math.hypot(q.x-at.x,q.z-at.z)<1e-8)
})

test('leaving the helm faces the wheel even when there is a repair chest beside it',()=>{
 for(const hull in hulls){
  const {q}=sailing(hull)
  assert.equal(facingPost(crewDeck(hull),q,q.yaw)?.job,'wheel',hull)
 }
})

test('Every captain has a different working keepsake with room to stand and use it',()=>{
 const labels=new Set()
 const {g,p,s,use}=sailing()
 for(const hull of Object.getOwnPropertyNames(hulls)){
  if(hulls[hull].oared)continue
  s.hull=hull
  delete s.keepsakeAt
  const q=deckhand(g,p),c=cabinOf(hull),a=keepsake(s)
  assert.ok(!labels.has(a.text),hull)
  labels.add(a.text)
  use('keepsake')
  assert.equal(s.keepsakeAt,undefined)
  let found
  for(let i=0;i<32&&!found;i++){
   const angle=i*Math.PI/16
   for(const r of [1,.8,1.3,1.7,2]){
    const x=a.x-Math.sin(angle)*r,z=a.z+Math.cos(angle)*r
    if(z<c.z+c.run||z>c.end-.5||Math.abs(x)>c.wide)continue
    const y=c.floor+stateStep(c,c.fitted,z)
    const at={x,y,z,yaw:angle,pitch:Math.atan2(a.y+a.h/2-y-1.67,r)}
    if(safeAboard(s,at)!==at)continue
    const offer=cabinOffer({p,report:(type,data)=>g.action(p,{type,...data})},at)
    if(offer?.text!==a.text)continue
    Object.assign(q,at)
    found=offer;break
   }
  }
  assert.ok(found,hull)
  found.go()
  const at=s.keepsakeAt
  assert.ok(at>0,hull)
  assert.equal(g.snap().players.find(v=>v.id===p.id).ship.keepsakeAt,at,hull)
  found.go()
  assert.equal(s.keepsakeAt,at,hull)
 }
})
test('The crew can play, cook and sleep below while a friend keeps steering',()=>{
 const {g,p,s,q}=sailing('frigate'),friend=g.add('b','B')
 Object.assign(friend,{ship:s,mate:p.id,travel:null,atYard:false})
 s.wheel=friend.id
 const a=lowerDeck(s.hull)
 const go=(place,op)=>{
  const t=a.places.find(h=>h.place===place)
  Object.assign(q,{x:0,y:a.y,z:t.z,yaw:Math.sign(t.x)*Math.PI/2,level:3})
  if(place==='mess')q.x=a.mess.x-.92
  if(place==='galley')q.x=-a.w+1.38
  if(place==='hammock')q.x=t.x+1.12
  g.action(p,{type:'cabin',place,op})
 }
 const gold=p.gold
 go('mess','deal')
 assert.equal(q.place,'mess')
 const t=g.tables.get(p.id)
 assert.equal(t.stake,0)
 assert.equal(t.m.seats[1].name,'Deckhand')
 const beat=[...p.beat]
 for(let i=0;i<80&&!t.m.over;i++){
  if(t.m.turn===0)g.action(p,{type:'cards',op:'enough'})
  g.w.time+=8
  tickCards(g)
 }
 assert.ok(t.m.over&&!t.m.over.left)
 assert.equal(g.tables.size,0)
 assert.equal(q.place,undefined)
 assert.deepEqual(p.beat,beat)
 assert.equal(p.gold,gold)
 p.goods.food=6
 const before=p.goods.stew||0
 go('galley','stew')
 assert.equal(q.place,'galley')
 assert.equal(p.goods.food,3)
 assert.equal(p.goods.stew,before+2)
 go('galley','stew')
 assert.equal(p.goods.food,3)
 g.w.time+=4
 assert.equal(deckhand(g,p).place,undefined)
 go('hammock','sleep')
 assert.equal(p.resting,'ship:'+s.id)
 assert.equal(q.place,'hammock')
 assert.equal(s.wheel,friend.id)
 assert.ok(!s.anchor&&s.speed>0&&!g.rest)
 delete p.resting
 assert.equal(deckhand(g,p).place,undefined)
})

test('Each berth, stove and card table has a prompt from the passage and every stern can be fished',()=>{
 for(const hull of Object.getOwnPropertyNames(hulls)){
  if(hulls[hull].oared)continue
  const ship=vessel(1,{id:'west',x:0,z:0,yaw:0},hull)
  Object.assign(ship,{active:true,wheel:2,speed:2,anchor:false})
  const g={p:{id:1,ship}},a=lowerDeck(hull),c=cabinOf(hull)
  let stern=false
  for(let x=-c.wide+.26;x<c.wide&&!stern;x+=.21){
   const z=c.end-.91,q={x,z,y:c.floor+stateStep(c,c.fitted,z),yaw:Math.PI,pitch:-.105}
   if(cabinOffer(g,q)?.text==='Fish from the stern'&&safeAboard(ship,q)===q)stern=true
  }
  assert.ok(stern,hull)
  if(!a)continue
  const missing=new Set(a.places.filter(t=>t.kind!=='stand').map(t=>t.place))
  for(let z=a.fore;z<a.aft&&missing.size;z+=.23)for(let x=-a.lane+.015;x<a.lane;x+=.29){
   if(!a.clear(x,z))continue
   for(const yaw of [-Math.PI/2,Math.PI/2,0,Math.PI]){
    const q={x,z,y:a.y,yaw}
    for(const o of belowActivities(ship,q)){
     if(!missing.has(o.place))continue
     q.yaw=Math.atan2(o.x-x,z-o.z)
     q.pitch=Math.atan2(o.y+o.h/2-a.y-1.67,o.d)
     let place
     cabinOffer({...g,report:(_,a)=>{place=a.place}},q)?.go()
     if(place===o.place)missing.delete(place)
    }
   }
  }
  assert.equal(missing.size,0,hull+' '+[...missing])
 }
})
