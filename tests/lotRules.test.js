import test from 'node:test'
import assert from 'node:assert/strict'
import {gameScope} from '../server/gameScope.js'
import {sheetKey,sheetSide} from '../shared/lidar.js'
import {addLotSheet,dropLotSheet,lotAt,lotById} from '../shared/lots.js'
import {lotBase,lotLocal,lotPlan,lotWorld,lotCounter,stairGap,surveySill} from '../shared/lotPlan.js'
import {lotFloor,lotBlocked,lotScreened,lotRooms} from '../shared/lotRules.js'
import {lotClaims,lotReserved} from '../shared/lotClaims.js'
import {walkable,airRoom} from '../shared/lakeside.js'
import {placesIn} from '../shared/settle/interiors.js'
import {obstacle} from '../shared/cover.js'

const x=39900,z=15300,key=sheetKey(Math.floor(x/sheetSide),Math.floor(z/sheetSide))
const chart={height:()=>14,floor:()=>14,map:new Map(),nearest:()=>({landX:0,landZ:0}),solid:()=>false,water:()=>false,camps:[],ray:()=>null}
chart.source=chart
const door=(kind,seed=4)=>[1,x,z,.71,9,9,3,kind,'human',seed,2,x,z+10,4]
function sheet(t,kind,seed){
 addLotSheet(key,new TextEncoder().encode(JSON.stringify([door(kind,seed)])))
 t.after(()=>dropLotSheet(key))
 return lotAt(x,z)
}
for(const depth of [7,9,16])test(depth+' m deep, a rotated doorway, three storeys and a clear return to the road',t=>{
 const spec=door('house')
 spec[5]=depth
 addLotSheet(key,new TextEncoder().encode(JSON.stringify([spec])))
 t.after(()=>dropLotSheet(key))
 const l=lotAt(x,z),{stairs,h}=lotPlan(l),y=lotBase(chart,l),{z:gap}=stairGap(l)
 const at=(x,z)=>lotWorld(l,x,z)
 const q={...at(0,depth/2+1.5),y:14}
 let u=0,v=depth/2+1.5
 function walk(i,j){
  const n=Math.ceil(Math.hypot(i-u,j-v)/.18)
  for(let k=1;k<=n;k++){
   const a=at(u+(i-u)*k/n,v+(j-v)*k/n)
   assert.ok(walkable(chart,q,a.x,a.z,null,false),JSON.stringify(lotLocal(l,a.x,a.z))+' from '+q.y)
  }
  u=i;v=j
 }
 walk(0,gap)
 const partition=at(l.w/2-1.5,0)
 assert.ok(lotBlocked(chart,partition.x,y,partition.z))
 assert.equal(q.y,y)
 assert.ok(lotRooms(chart,q).length)
 for(let floor=1;floor<=2;floor++){
  walk(stairs.x,gap);walk(stairs.x,-gap);walk(0,-gap)
  assert.equal(q.y,y+floor*h)
  walk(0,gap)
  const p=at(0,depth/2-.15)
  assert.ok(!walkable(chart,q,p.x,p.z,null,false))
  assert.ok(airRoom(chart,q,null,3)<2)
 }
 for(let i=1;i>=0;i--){
  walk(0,-gap);walk(stairs.x,-gap);walk(stairs.x,gap);walk(0,gap)
  assert.equal(q.y,y+i*h)
 }
 walk(0,depth/2+1.5)
 assert.equal(q.y,14)
})
test('closed fronts block feet and sight, an open door passes a shot below its lintel',t=>{
 const l=sheet(t,'house'),y=lotBase(chart,l)
 const at=(z,h=0)=>({...lotWorld(l,0,z),y:y+h})
 const game={t:chart,w:{builds:[],felled:{}},nodes:[]}
 assert.equal(lotScreened(chart,at(0),at(7)),false)
 assert.equal(obstacle(game,at(7,1),at(0,1)),null)
 for(const [a,b] of [[at(7,2.7),at(0,2.7)],[at(-7,1),at(0,1)],[at(0,1),at(0,4)],[at(0,12),at(0,8)]]){
  assert.equal(obstacle(game,a,b)?.what,'w',JSON.stringify([a,b]))
 }
 sheet(t,'house',3)
 assert.ok(lotScreened(chart,at(0),at(7)))
 assert.ok(lotBlocked(chart,x,y,z))
 assert.equal(lotFloor(chart,x,z,y),-Infinity)
})
test('work surfaces match the seat survey and can be spoken across',t=>{
 for(const kind of ['shop','inn','market','smithy','workshop']){
  const l=sheet(t,kind),p=lotPlan(l),c=lotCounter(l),y=lotBase(chart,l)
  const k=placesIn(p,p.room).stands.find(o=>o.keeper)
  assert.ok(Math.hypot(k.x+p.offset-c.x,k.z-c.z+c.reach)<.31)
  const at=z=>({...lotWorld(l,c.x,z),y})
  const surface=at(c.z)
  assert.ok(lotBlocked(chart,surface.x,y,surface.z))
  assert.ok(!lotScreened(chart,at(c.z+1.7),at(c.z-c.reach)))
 }
})
test('construction and earth edits exclude homes in their own lake alone',t=>{
 const l=sheet(t,'house'),one=gameScope(),two=gameScope()
 const empty={builds:[]},built={builds:[{kind:'cottage',x:x+60,z,id:1}]}
 assert.ok(lotReserved(x+60,z,3,true))
 // A 63 m exclusion misses the back wall here but clips the yard.
 const rear=lotWorld(l,0,-l.d/2-64)
 assert.ok(!lotAt(rear.x,rear.z,63))
 assert.ok(lotReserved(rear.x,rear.z,3,true))
 const corner=lotWorld(l,55,-55)
 assert.ok(!lotReserved(corner.x,corner.z,3,true))
 one(()=>lotClaims(built,[]))
 two(()=>lotClaims(empty,[]))
 assert.equal(one(()=>lotById(l.id)),null)
 assert.equal(two(()=>lotById(l.id)),l)
 two(()=>{
  const edits=Array(20)
  lotClaims(empty,edits)
  edits[4]={x,z,r:1.5}
  lotClaims(empty,edits,true)
  assert.equal(lotAt(x,z),null)
  lotClaims({builds:[],holds:[{id:3,x:x+166,z}]},[])
  assert.equal(lotAt(x,z),null)
  lotClaims(empty,[])
  assert.equal(lotAt(x,z),l)
 })
})

test('a buried ridge on either survey grid sets the floor once, with no change to terrain',()=>{
 for(const shift of [0,.5]){
  const t={height:(x,z)=>10+Math.max(0,1-Math.hypot(x-1-shift,z+2-shift))}
  const lot={x:0,z:0,w:8,d:10,yaw:.21}
  const sill=surveySill(t,lot)
  assert.ok(sill>=11.15&&sill<11.2)
  assert.equal(lotBase({height:()=>assert.fail('read the ground again')},{...lot,sill}),sill)
 }
})
