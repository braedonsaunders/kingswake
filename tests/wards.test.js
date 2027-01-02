import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {walkable} from '../shared/lakeside.js'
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
  for(const p of lots)if(p.type==='house'&&p.inside&&!p.shop?.people&&!p.shop?.bank){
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
 const front=Math.max(12,...d.lots.filter(l=>l.type==='house').map(l=>l.z+l.d))
 const back=Math.min(d.high-4,...d.shops.map(l=>l.z-l.d))
 const queue=[[0,4]],seen=new Set(),points=[]
 for(let i=0;i<queue.length;i++){
  const [x,z,y]=queue[i],key=x*4096+z
  if(seen.has(key)||!d.paved(x,z)||z<back||z>front)continue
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
 const deeds={west:70228752112,oak:68108306616,veil:59079992543,thorn:120580832924,cairn:88097968797,elm:139772504130,lamp:69726308671,saint:56935390578,salt:63037614063,kiln:63690850970,rook:102282641023,white:53143896395,crown:315305569370,bell:44656700937,pine:72527061718,tarn:77134790812,drift:134534123485,ash:56735804390,powder:64306203176}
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

test('the High-Anchor back ways reach the open rooms, work places and guard muster',()=>{
 const d=towns.find(d=>d.port.id==='crown'),reach=streets(d)
 const houses=d.lots.filter(p=>p.dwelling)
 assert.equal(houses.length,4)
 for(const p of houses){
  assert.ok(reach(p.x,p.z,.45))
  for(const side of [-1,1])assert.ok(reach(p.x+side*3.4,p.z+2.8,.5))
  for(let z=p.z;z<p.z+p.d/2+1.2;z+=.12){
   const q=d.world(p.x,z)
   assert.equal(d.runner(q.x,q.z),false)
  }
 }
 for(const x of [-30.33,30.33])for(let z=-24;z>-62;z-=.25)assert.ok(reach(x,z,.51),x+' '+z)
 for(const [x,z] of [[-10.1,-48.4],[-10.4,-39],[10.5,-41],[-9,-43.6],[8.8,-45],[-11.6,-18.3],[12,-10],[-30,-91],[22,-91],[6.5,-90]]){
  assert.ok(reach(x,z,.55),x+' '+z)
 }
 // Follow the guard round the end of the rack, past the market survey.
 for(let i=0;i<=22;i++){
  const x=6.5+Math.max(0,i-8)/4,z=-90-Math.min(8,i)/4,q=d.world(x,z)
  assert.ok(d.paved(x,z)&&!d.runner(q.x,q.z))
 }
 for(const p of d.lots)if(p.type==='stall'||p.type==='house'&&p.use!=='outskirts'){
  const n=p.d/2+.84
  assert.ok(reach(p.x+sin(p.a)*n,p.z+cos(p.a)*n),p.type+' '+p.x+' '+p.z)
 }
})

test('two old High-Anchor saves keep people, goods and bearings after the yard opens',()=>{
 const d=towns.find(d=>d.port.id==='crown')
 for(const [work,old] of [['weigh',0],['arms',3]]){
  const l=d.lots.find(p=>p.work===work),[u,v]=l.solids[0]
  const w=new World(),p=w.add('reed','Reed'),at={...d.world(l.x+u,l.z+v),y:l.y,yaw:1.25,steps:0}
  assert.ok(d.blocked(at.x,at.z))
  p.travel={...at};p.district='crown'
  p.waypoint=d.world(0,-31)
  w.w.province.piles.push({...at,id:99,goods:{wood:8}})
  const lake=JSON.parse(JSON.stringify(w.save()))
  if(old)lake.towns.crown[2]=old
  else lake.towns.crown.length=2
  const next=new World(lake)
  next.add('reed','Reed')
  const start=next.w.time
  for(const o of [next.people.reed.travel,next.w.province.piles[0]]){
   assert.ok(!d.blocked(o.x,o.z))
   assert.ok(hypot(o.x-at.x,o.z-at.z)<4)
  }
  assert.deepEqual(next.people.reed.waypoint,p.waypoint)
  assert.equal(next.people.reed.travel.yaw,1.25)
  assert.equal(next.w.province.piles[0].goods.wood,8)
  for(let i=0;i<1200;i++)next.tick()
  const saved=next.save()
  assert.notEqual(next.w.time,start)
  assert.equal(saved.towns.crown[2],revision('crown'))
  assert.deepEqual(new World(saved).people.reed.travel,next.people.reed.travel)
 }
})

test('the night route to the Still Water inn clears the lip of the quay before turning towards the stairs',()=>{
 const d=towns.find(t=>t.port.id==='west'),inn=d.lots.find(l=>l.room)
 const guest=d.world(inn.x,inn.z),world=new World()
 let q=d.world(-16.41,-7.39)
 for(let i=0;i<6;i++){
  const to=roomDoor(d,q,guest)
  if(!to){
   assert.ok(hypot(q.x-guest.x,q.z-guest.z)<inn.d/2+1)
   return
  }
  assert.equal(to.name,i<3?'Corner':'Door')
  const n=Math.ceil(hypot(q.x-to.x,q.z-to.z)*10)
  for(let j=n;j;j--){
   const x=q.x+(to.x-q.x)/j,z=q.z+(to.z-q.z)/j
   assert.ok(walkable(world.atlas,{...q,y:d.ground(q.x,q.z)},x,z,world.w.province),'blocked on leg '+i+' at '+JSON.stringify(d.local(x,z)))
   q={x,z}
  }
 }
 assert.fail('did not reach the door')
})
