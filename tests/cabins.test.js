import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {deckhand} from '../server/stations.js'
import {hulls,vessel} from '../shared/navy.js'
import {hullPlan} from '../shared/hullDeck.js'
import {cabinOf,cabinBase,paceCabin,inRoom,cabinUse} from '../shared/cabins.js'
import {firstSpace,placementError} from '../shared/workshop.js'
import {nearby} from '../shared/goods.js'

function sailing(hull='frigate'){
 const g=new World(),p=g.add('a','Katherine'),s=p.ship
 p.travel=null;p.first={s:9};p.atYard=false;g.w.time=660
 Object.assign(s,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},hull),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 const use=op=>g.action(p,{type:'cabin',op})
 use('walk')
 return {g,s,p,use,q:deckhand(g,p),c:cabinOf(hull)}
}
test('Every hull has a working companionway in both directions, including when locked shut from the other side',()=>{
 for(const hull in hulls){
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
 assert.ok(z-s.z>4&&s.speed>8&&s.speed<=12&&!s.anchor&&s.sail===3)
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
 assert.equal(nearby(g.w,p).find(o=>o.at==='hold').goods,s.goods)
 const loaded=new World(JSON.parse(JSON.stringify(g.save()))).add('a','Katherine')
 assert.deepEqual(loaded.ship.furniture,s.furniture)
 Object.assign(q,{x:c.bed.x+1,z:c.bed.z,yaw:-Math.PI/2})
 use('bunk');assert.equal(p.resting,'ship:'+s.id)
})
test('Jumping from a rail secures an unmanned ship and a swimmer can climb back onto her deck',()=>{
 const {g,p,s,q,use}=sailing()
 const plan=hullPlan(s.hull)
 Object.assign(q,plan.spots.find(o=>o.l===0&&plan.width(o.z/plan.half)-o.x<.97))
 use('jump')
 assert.ok(p.travel?.swim&&s.anchor)
 use('climb')
 assert.ok(!p.travel&&deckhand(g,p))
})
