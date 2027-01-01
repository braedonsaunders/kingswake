import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {seatAt,approach,acrossFace} from '../src/parleySeat.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {touches} from '../shared/greatFolk.js'

const head=new Vector3(0,1.7,0),eye=new Vector3(0,1.6,1.4)
const clear=()=>true
const atlas=loadAtlas(),town=district(atlas,atlas.ports.find(p=>p.id==='bell'))

test('Both shoulders keep Nell in view as she passes the open shutters at Still Water.',()=>{
 const west=district(atlas,atlas.ports.find(p=>p.id==='west'))
 const nell=west.world(-7.195,3.591),eye=west.world(-10.314,3.372)
 const shutter=west.world(-8.9,2.85)
 assert.ok(!west.blocked(shutter.x,shutter.z))
 assert.ok(west.lensBlocked(shutter.x,shutter.z))
 for(const side of [-1,1]){
  const {a,far}=seatAt(nell,eye,null,side,west.lensBlocked,clear)
  assert.equal(far,1.86)
  for(const drift of [-.012,0,.012]){
   const p=west.local(nell.x+Math.sin(a+drift)*far,nell.z+Math.cos(a+drift)*far)
   assert.ok(p.z>3.04)
  }
 }
})

test('The lens can pass the mantel beside Joy without walking through the hearth.',()=>{
 const inn=town.lots.find(l=>l.room),[x,z]=inn.room.fireSeats[1]
 const joy={...town.world(inn.x+x,inn.z+z),y:inn.y+1.55},eye={...town.world(-18.892,-2.857),y:inn.y+1.67}
 const point=new Vector3()
 for(const side of [-1,1]){
  const {a,far}=seatAt(joy,eye,null,side,town.lensBlocked,clear)
  assert.equal(far,1.86)
  const goal={x:joy.x+Math.sin(a)*far,y:joy.y-.02,z:joy.z+Math.cos(a)*far}
  for(let i=0;i<=60;i++){
   approach(point,joy,eye,goal,i/60)
   assert.ok(!town.lensBlocked(point.x,point.z))
   const t=i/60
   assert.ok(!town.blocked(joy.x+(goal.x-joy.x)*t,joy.z+(goal.z-joy.z)*t))
  }
 }
})

test('Neither shoulder shot of Fara puts a bell pull across her eyes.',()=>{
 const hall=town.lots.find(l=>l.great),fara=town.world(2.65,-73.9),eye=town.world(2.65,-72.77)
 const ropes=touches.bell.map(({at:[x,,z]})=>town.world(hall.x+x+.12,hall.z+z))
 const visible=(a,r)=>!ropes.some(p=>acrossFace(fara,a,r,p))
 const old=seatAt(fara,eye,null,1,town.lensBlocked,clear)
 assert.ok(!visible(old.a,old.far))
 for(const side of [-1,1]){
  const {a,far}=seatAt(fara,eye,null,side,town.lensBlocked,visible)
  assert.equal(far,1.86)
  for(const drift of [-.012,0,.012])assert.ok(visible(a+drift,far))
 }
})

test('The conversation lens keeps clear of a hat even when coming round from behind.',()=>{
 const point=new Vector3(),goal=new Vector3(0,1.68,-1.86)
 for(let i=0;i<=60;i++){
  approach(point,head,eye,goal,i/60)
  assert.ok(point.distanceTo(head)>=1.39)
 }
 assert.ok(point.distanceTo(goal)<1e-6)
})

test('In a tight cabin, take a closer seat with a clear line of sight.',()=>{
 const solid=(x,z)=>Math.abs(x)>.72||z>1.5
 const {far,a}=seatAt(head,eye,null,1,solid,(a,r)=>r<1.2)
 assert.equal(far,1.12)
 assert.ok(!solid(Math.sin(a)*far,Math.cos(a)*far))
})

test('A post on the way to the usual seat sends the lens the other way.',()=>{
 const post=(x,z)=>x>.15&&x<.41&&z>1.3
 const seat=seatAt(head,eye,null,1,post,clear)
 assert.equal(seat.a,-.34)
 assert.equal(seat.far,1.86)
})

test('Without a clear seat, stay at the player’s eye.',()=>{
 const {far,a}=seatAt(head,eye,null,-1,null,()=>false)
 assert.equal(far,1.4)
 assert.equal(a,0)
})

test('A clear endpoint on the other side of a wall is still out of reach.',()=>{
 const solid=(x,z)=>z>.92&&z<1.24
 const near=new Vector3(0,1.6,.81)
 const {far,a}=seatAt(head,near,null,1,solid,clear)
 assert.ok(far*Math.cos(a)<.92)
})

test('Starting under a brim still puts the lens outside it.',()=>{
 const point=new Vector3()
 approach(point,head,head,eye,.01)
 assert.ok(point.distanceTo(head)>=.56)
})
