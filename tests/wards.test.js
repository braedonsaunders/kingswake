import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district,roomDoor} from '../shared/streets.js'
import {vehicle,travelSeat,fitsOnLand} from '../shared/transport.js'
import {World} from './sailors.js'
import {revision,stairTurn} from '../shared/wards.js'
import {quarter} from '../shared/peoples.js'

const atlas=loadAtlas(),towns=atlas.ports.map(port=>district(atlas,port))
const {sin,cos,hypot}=Math

test('the new waterfront quarters keep the old fittings in every shop, inn and trade hall',()=>{
 for(const {port,lots} of towns){
  if(port.people.length!==7)continue
  const original={...port,people:port.people.slice(0,4)}
  for(const p of lots)if(p.type==='house'&&p.inside&&!p.shop?.people){
   assert.equal(quarter(port,p.x,p.z),quarter(original,p.x,p.z),port.id+' '+(p.shop?.kind||p.use))
  }
 }
})

test('the roots on the Lothalen steps keep the eye out of the bark',()=>{
 const bell=towns.find(d=>d.port.id==='bell')
 const stair=bell.lots.find(p=>p.type==='tower'&&p.z===-15)
 assert.ok(bell.blocked(-30810.86,2709.71))
 const outside=bell.world(stair.x,stair.z+stair.rad*1.27+.4)
 assert.ok(!bell.blocked(outside.x,outside.z))
})

// A visitor can walk on the actual stone and timber, with the same shoulder clearance.
function streets(d){
 const back=Math.min(d.high-4,...d.shops.map(l=>l.z-l.d))
 const queue=[[0,4]],seen=new Set(),points=[]
 for(let i=0;i<queue.length;i++){
  const [x,z,y]=queue[i],key=x*4096+z
  if(seen.has(key)||!d.paved(x,z)||z<back||z>12)continue
  const level=d.level(x,z)
  if(Math.abs(level-y)>.55)continue
  seen.add(key)
  const p=d.world(x,z)
  if(d.blocked(p.x,p.z))continue
  points.push([x,z])
  for(const s of [-.5,.5])queue.push([x+s,z,level],[x,z+s,level])
 }
 return (x,z,range=1)=>points.some(([a,b])=>hypot(a-x,b-z)<range)
}
test('the same houses keep their deed numbers, and Still Water keeps its street',()=>{
 // Sum of the house seeds in each survey on the cart road map.
 const deeds={west:70228752112,oak:68108306616,veil:59079992543,thorn:120580832924,cairn:88097968797,elm:139772504130,lamp:69726308671,saint:56935390578,salt:63037614063,kiln:63690850970,rook:102282641023,white:53143896395,crown:315305569370,bell:44656700937,pine:72527061718,tarn:77134790812,drift:134534123485,ash:56735804390}
 for(const d of towns){
  assert.equal(d.lots.filter(l=>l.type==='house').reduce((n,l)=>n+l.seed,0),deeds[d.port.id],d.port.id)
  assert.equal(d.lots.filter(l=>l.room).length,1)
 }
 assert.equal(new Set(towns.map(d=>d.square?.kind||'avenue')).size,5)
 assert.equal(towns.find(d=>d.port.id==='west').square,null)
})
for(const d of towns.filter(d=>d.square))test(d.port.name+' has a clear market, watch route and path to the great stair',()=>{
 const reach=streets(d),miss=[]
 const check=(what,x,z,r)=>{if(!reach(x,z,r))miss.push(what+' '+x.toFixed(1)+' '+z.toFixed(1))}
 check('stairs',0,d.high-2)
 check('board',d.boards.u,d.boards.v+1)
 check('hub',...d.square.hub)
 for(const p of d.npc.filter(p=>p.role==='local')){
  const q=d.local(p.x,p.z);check('resident',q.x,q.z)
 }
 for(const l of d.lots){
  if(l.type==='stall'||l.type==='house'&&l.use!=='outskirts'){
   const n=l.d/2+.84
   check(l.type,l.x+sin(l.a)*n,l.z+cos(l.a)*n)
  }
  if(l.type==='gate')check('gate',l.x,l.z)
 }
 for(const {points} of [...d.paths,{points:d.square.through}])for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],steps=Math.ceil(hypot(x-u,z-v)*6)
  for(let j=0;j<=steps;j++){
   const p=d.world(x+(u-x)*j/steps,z+(v-z)*j/steps)
   assert.ok(!d.blocked(p.x,p.z),JSON.stringify(points))
  }
 }
 assert.deepEqual(miss,[])
})
test('an old lake clears new walls once, including carried riders and loot',()=>{
 const w=new World(),d=towns.find(d=>d.port.id==='cairn'),l=d.lots.find(l=>l.type==='tower'&&l.z===-15)
 const at={...d.world(l.x,l.z),y:l.y,yaw:0,steps:0},p=w.add('reed','Reed'),m=w.add('pine','Pine')
 const v=w.w.province
 p.travel={...at};p.waypoint={...at}
 v.piles.push({...at,id:99,goods:{wood:8}})
 v.vehicles[51]=vehicle(51,'wagon',m.id,at);m.travel=travelSeat(v.vehicles[51])
 const lake=JSON.parse(JSON.stringify(w.save()))
 lake.towns.cairn.length=2
 const after=new World(lake),land=after.w.province,wagon=land.vehicles[51]
 for(const q of [after.people.reed.travel,after.people.reed.waypoint,land.piles[0],wagon,after.people.pine.travel]){
  assert.ok(!d.blocked(q.x,q.z));assert.ok(hypot(q.x-at.x,q.z-at.z)<12)
 }
 assert.ok(fitsOnLand(after.atlas,land,wagon,{...wagon},true))
 assert.equal(land.piles[0].goods.wood,8)
 assert.equal(after.save().towns.cairn[2],revision('cairn'))
 assert.deepEqual(new World(after.save()).people.reed.travel,after.people.reed.travel)
})

test('the compass takes the bend on the way to the court and back to the pier',()=>{
 for(const town of towns.filter(d=>d.square?.bend)){
  const road=town.square.through.map(([x,z])=>town.world(x,z))
  const quay=town.world(0,5),court=town.world(0,-33)
  assert.deepEqual(stairTurn(town,quay,court),road[1])
  assert.deepEqual(stairTurn(town,road[1],court),road[2])
  assert.deepEqual(stairTurn(town,road[2],quay),road[1])
  assert.equal(stairTurn(town,road[3],court),undefined)
  assert.equal(stairTurn(town,quay,town.world(0,-800)),undefined)
 }
})

test('a speaker on the far side of the inn wall leads the caller round to the door',()=>{
 const d=towns.find(d=>d.port.id==='bell'),inn=d.lots.find(l=>l.room)
 const joy=d.world(inn.x-5.5,inn.z-1.28),wall=d.world(inn.x-5.5,inn.z-inn.d/2-.31)
 const back=roomDoor(d,wall,joy),front=roomDoor(d,back,joy),door=roomDoor(d,front,joy)
 assert.ok(d.local(back.x,back.z).x>inn.x+inn.w/2)
 assert.ok(d.local(front.x,front.z).z>inn.z+inn.d/2)
 assert.ok(Math.abs(d.local(door.x,door.z).x-inn.x)<.01)
 assert.equal(roomDoor(d,door,joy),undefined)
 assert.equal(roomDoor(d,joy,joy),undefined)
 assert.deepEqual(roomDoor(d,joy,wall),door)
})
