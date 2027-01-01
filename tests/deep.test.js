import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {launch} from '../shared/skiffs.js'
import {dens,awake} from '../shared/greatBeasts.js'
import {openLake,shoalShot} from '../server/deep.js'

function water(n=1,ship=false){
 const world=new World(),{w}=world,people=[]
 w.time=600
 const {x,z}=dens.ironjaw
 for(let i=0;i<n;i++){
  const p=world.add('deep'+i,'deep'+i),at={x,z:z-10,yaw:0}
  people.push(p)
  if(ship){
   p.travel=null;Object.assign(p.ship,at,{active:true,anchor:true,yard:false,port:''})
  }else{
   const row='canoe'+i
   p.travel={...at,y:-.5,steps:0,row,seat:0,pitch:0}
   w.province.skiffs[row]=launch(x,z-10,0)
  }
 }
 const tick=(n=1)=>{while(n-->0)world.tick()}
 const e=()=>w.province.tracks['den:ironjaw/0']
 tick()
 return {world,w,tick,e,people,b:ship?people[0].ship:w.province.skiffs.canoe0}
}

test('a crew can beat Iron-Jaw with one tick of delay on every cast, and a later crew gets a whole fish',()=>{
 const {world,w,tick,people,e}=water(2)
 assert.ok(e().maxHp>dens.ironjaw.quarry.hp)
 for(let i=0;i<560&&e()?.hp;i++){
  const cast=e().open>w.time
  tick()
  if(cast)for(const p of people)world.action(p,{type:'blood',harpoon:true})
 }
 for(const p of people){
  assert.ok(p.gifts.bloodcurrent)
  assert.equal(p.gear.scalebuckler,3)
  world.action(p,{type:'blood',hold:true})
  assert.ok(awake(p,'bloodcurrent',w.time))
 }
 tick(128);assert.ok(!e())
 const p=world.add('third','third')
 p.travel={...people[0].travel,row:'third'}
 w.province.skiffs.third={...w.province.skiffs.canoe0}
 tick(7);assert.equal(e().hp,e().maxHp)
})

test('a marked keel can clear the blow and lead her onto a charted shoal',()=>{
 const {world,tick,people:[p],e,b}=water()
 tick(36)
 assert.ok(e().wind)
 const move=(x,z)=>{Object.assign(p.travel,{x,z});Object.assign(b,{x,z})}
 move(b.x+9,b.z)
 tick(28)
 assert.equal(p.hp,100)
 assert.ok(!b.heaveAt)
 assert.ok(world.atlas.height(15375,-1325)>-2.65)
 move(15375,-1325)
 tick(223)
 assert.ok(e().caught)
})

test('a hole fills the bilge, a bolt catches the exposed flank, and even the last plank stays afloat',()=>{
 const {world,tick,people:[p],e,b}=water(1,true)
 const shot=()=>shoalShot(world,{x:e().x,z:e().z,id:p.id,alt:.3,dmg:40})
 assert.ok(!shot())
 tick(62)
 assert.ok(b.flood>0&&b.breaches.length)
 assert.ok(shot())
 assert.ok(e().hp<e().maxHp)
 b.hp=3
 tick(99)
 assert.ok(b.hp>0&&b.active)
})

test('a sleeping boat and a new claim cancel a strike before it lands',()=>{
 const {world,w,tick,people:[p],e,b}=water()
 world.add('elsewhere','elsewhere');tick(40);world.still.add(p.id);tick(30)
 assert.ok(!b.heaveAt&&!e())
 world.still.delete(p.id);tick(9);assert.ok(e())
 w.province.holds=[{x:b.x+399,z:b.z}]
 assert.equal(openLake(world,b),false)
 world.marches.hunt.next=0;tick();assert.ok(!e())
})

import {bell,ringStones,ringFloor} from '../shared/greatBeasts.js'
import {walkable} from '../shared/lakeside.js'
import {fogAt} from '../shared/fog.js'

test('the submerged bell answers only in night fog, and the tide carries two hunters off the stone',()=>{
 const world=new World(),{w}=world,home=dens.drowned
 const people=['one','two'].map(k=>{
  const p=world.add(k,k)
  p.travel={x:bell.x,z:bell.z,y:-2.46,depth:1.87,swim:true,steps:0,pitch:0,yaw:0}
  return p
 })
 const [p]=people,ring=()=>world.action(p,{type:'blood',bell:true}),guardian=()=>w.province.tracks['den:drowned/0']
 w.time=450;world.tick();ring();assert.ok(!guardian())
 w.time=1700;ring();assert.ok(!guardian())
 w.time=2211
 assert.ok(fogAt(w.time,home.x,home.z).inside>.42)
 assert.ok(world.atlas.height(home.x,home.z)<-13)
 ring()
 const e=guardian()
 assert.ok(e)
 const seen=new Set()
 for(let i=0;i<960&&e.hp;i++){
  const cast=e.open>w.time
  world.tick()
  for(const [k,o] of people.entries()){
   const q=o.travel,stone=ringStones[k+(e.wind&&e.wind-w.time<1?3:0)]
   const x=home.x+stone.x,z=home.z+stone.z
   if(i===0){q.depth=0;q.y=-.59}
   if(!e.flooded||e.tide<1||!q.swim)walkable(world.atlas,q,x,z,w.province)
   if(e.tide>1.85&&q.swim)q.depth=1
   if(cast){
    seen.add(q.swim?'swim':'stone')
    world.action(o,{type:'blood',harpoon:true})
   }
  }
 }
 assert.ok(Number.isFinite(ringFloor(p.travel.x,p.travel.z)))
 assert.equal(e.hp,0)
 assert.equal(seen.size,2)
 for(const o of people){
  assert.ok(o.gifts.deepcurrent)
  assert.ok(o.goods.nsteel+o.held.nsteel>=4)
 }
})
