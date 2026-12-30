import './cityPreview.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {tickRails,settleCities} from '../server/cities.js'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {railCompanion,railPosition} from '../shared/cities/station.js'
import {roadAt} from '../shared/roads.js'
import {markAt,siteBlocked,siteFloor,sites} from '../shared/sites.js'
import {vehicle} from '../shared/transport.js'
import {from} from '../shared/plan.js'
import {reserveAt} from '../shared/reserves.js'
import {walkable} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'

const s=cities.find(s=>s.rails),{tram,train}=s.rails
function board(world,key,line=tram,end=0){
 const p=world.add(key,key)
 const m=s.marks.find(m=>m.line===line.id&&m.end===end)
 p.travel={...markAt(s.site,m),yaw:0,pitch:0,steps:0}
 world.action(p,{type:'site',site:s.id,mark:m.id})
 assert.equal(p.travel.rail?.id,line.id)
 return p
}
const run=(w,t)=>{w.w.time=t;tickRails(w);return railPosition(tram,t,w.w.province.rail)}
const clear=q=>!siteBlocked(q.x,q.y,q.z)
test('two streetcar passengers stay in their own seats and step off together on Kite Hill',()=>{
 const w=new World()
 w.w.time=1
 const a=board(w,'first'),b=board(w,'second')
 assert.notEqual(a.travel.rail.seat,b.travel.rail.seat)
 for(let t=2;t<62;t+=.1){
  const pos=run(w,t)
  for(const p of [a,b]){
   const q=p.travel,x=q.x-pos.x,z=q.z-pos.z
   assert.ok(Math.abs(x*Math.cos(pos.yaw)+z*Math.sin(pos.yaw)-(p===a?.78:-.78))<.001)
   assert.ok(Math.abs(q.y-pos.seats[0].y-.06)<.001)
   const remote=railCompanion({...q,x:q.x-1,z:q.z+1},tram,w.w)
   assert.deepEqual([remote.x,remote.y,remote.z],[q.x,q.y,q.z])
  }
 }
 run(w,62.1)
 assert.ok(Math.hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)>.7)
 for(const p of [a,b]){
  assert.ok(!p.travel.rail&&clear(p.travel))
  assert.ok(p.travel.y>23)
 }
})
test('jumping off and reconnecting both leave the rider on the verge, outside the moving car',()=>{
 const w=new World()
 w.w.time=1
 const a=board(w,'jump'),b=board(w,'stay')
 const pos=run(w,37)
 w.action(a,{type:'site',site:s.id,mark:'step-off'})
 w.remove(b)
 run(w,54)
 const c=w.add('stay','stay')
 for(const q of [a.travel,c.travel]){
  assert.ok(!q.rail&&clear(q))
  const d=Math.hypot(q.x-pos.x,q.z-pos.z)
  assert.ok(d>2&&d<4)
  assert.ok(Math.abs(q.y-pos.y)<.4)
 }
})
test('a walker, a horse or the team of a carriage holds the car until the track clears',()=>{
 for(const kind of ['walker','horse','cart','carriage']){
  const w=new World(),v=w.w.province
  const spot=railPosition(tram,35)
  if(kind==='walker')w.add('one','one').travel=spot
  else v.vehicles[100]=kind==='cart'?{kind,...spot}:vehicle(100,kind,1,spot)
  for(let t=20;t<36;t+=.1)run(w,t)
  const held=v.rail.tram.held
  assert.ok(held<35)
  const q=run(w,40)
  assert.equal(held,v.rail.tram.held)
  assert.ok(Math.hypot(q.x-spot.x,q.z-spot.z)>tram.half)
  if(kind==='walker')w.remove(w.active.values().next().value)
  else delete v.vehicles[100]
  run(w,41)
  assert.ok(run(w,42).s>q.s)
 }
})
test('the railway carries passengers between Glasshouse and East Yard',()=>{
 const w=new World()
 w.w.time=1
 const p=board(w,'rail',train)
 run(w,48)
 assert.ok(!p.travel.rail&&clear(p.travel))
 assert.ok(Math.hypot(p.travel.x-s.x,p.travel.z-s.z)>150)
})
test('the footbridge reaches the streetcar platform and both lines stay outside reserves',()=>{
 const w=new World()
 const p=from(s,29,15,s.y)
 for(const [x,z] of [[43.5,15],[43.5,-15],[29,-15]]){
  const q=from(s,x,z)
  const n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.15),start={...p}
  for(let i=1;i<=n;i++)assert.ok(walkable(w.atlas,p,start.x+(q.x-start.x)*i/n,start.z+(q.z-start.z)*i/n,w.w.province))
 }
 assert.ok(Math.abs(s.y-p.y)<.2)
 for(const b of s.lots)assert.ok(!reserveAt(b.x,b.z))
 for(const m of s.marks)if(m.line){
  const q=markAt(s.site,m)
  assert.ok(clear(q))
  assert.ok(Math.abs(siteFloor(q.x,q.z,q.y)-q.y)<.22)
 }
})
test('a saved dig withdraws the whole streetcar without losing the station',()=>{
 const q=railPosition(tram,35)
 const v={cityPlan:2,vehicles:{},builds:[],wayGone:[]}
 const w={earth:[{x:q.x,z:q.z,r:4}],w:{province:v},people:{}}
 try{
  settleCities(w,true)
  assert.ok(s.track.every(b=>b.plot.gone)&&!s.ledge.plot.gone)
  assert.ok(!s.marks.find(m=>m.line==='tram').when())
  assert.deepEqual(v.wayGone,['crown.streetcar'])
 }finally{leavePlots([])}
})
test('a build on the East Yard approach keeps all trains and the station off the plot',()=>{
 const q=from(s,198,7)
 const builds=[{...q,w:5,d:4,kind:'wall'}],before=structuredClone(builds)
 const v={cityPlan:2,vehicles:{},builds,wayGone:[]}
 const w={earth:[],w:{province:v},people:{}}
 try{
  settleCities(w,true)
  assert.ok(s.lots.every(b=>b.plot.gone))
  assert.ok(s.marks.every(m=>!m.when()))
  assert.deepEqual(builds,before)
  assert.deepEqual(v.wayGone,['crown.station'])
 }finally{leavePlots([])}
})
test('from the hotel a passenger reaches both boarding marks on foot',()=>{
 const w=new World(),hotel=s.street.find(b=>b.roof===3),p=from(hotel,0,hotel.d/2-1,hotel.y)
 const walk=q=>{
  const start={...p},n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.16)
  for(let i=1;i<=n;i++)assert.ok(walkable(w.atlas,p,start.x+(q.x-start.x)*i/n,start.z+(q.z-start.z)*i/n,w.w.province))
 }
 const mark=id=>markAt(s.site,s.marks.find(m=>m.id===id))
 walk(from(s,0,62))
 walk(from(s,0,48))
 walk(mark('train0'))
 for(const [x,z] of [[0,15],[43.5,15],[43.5,-15],[-18,-15],[-18,-30]])walk(from(s,x,z))
 walk(mark('tram0'))
 assert.ok(Math.abs(p.y-mark('tram0').y)<.18)
})
test('station terraces clear the road, motor works and tram on the first climb',()=>{
 const garage=sites.find(o=>o.id==='motor.crown')
 for(const b of s.street.filter(b=>b.n)){
  for(const x of [-b.w/2,0,b.w/2])for(const z of [-b.d/2,0,b.d/2]){
   const p=from(b,x,z)
   assert.ok(!reserveAt(p.x,p.z))
   assert.ok(!roadAt(p.x,p.z,2))
   assert.ok(Math.hypot(garage.x-p.x,garage.z-p.z)>garage.r+4)
  }
 }
 for(let time=14;time<62;time+=.1){
  const t=railPosition(tram,time)
  for(const side of [-1,1]){
   const p=from({...t,a:-t.yaw},side*tram.width,0,t.y)
   assert.ok(clear(p))
  }
 }
})
test('a previous station save yields street plots without resettling the station',()=>{
 const hotel=s.street.find(b=>b.roof===3)
 const earth=[{x:hotel.x,z:hotel.z,r:1}],before=structuredClone(earth)
 const v={cityPlan:3,vehicles:{},builds:[],wayGone:[]}
 const passenger=from(s,0,0,s.y),w={earth,w:{province:v},people:{1:{travel:{...passenger}}}}
 try{
  settleCities(w,true)
  assert.ok(hotel.plot.gone&&!s.ledge.plot.gone)
  assert.ok(!hotel.counter.when())
  const errands=s.marks.find(m=>m.id==='parcels').talk.nodes.first.choices
  assert.ok(!errands.find(c=>c.to==='hotel').when())
  assert.ok(errands.find(c=>c.to==='cafe').when())
  assert.ok(s.street.some(b=>b.n&&!b.plot.gone))
  assert.deepEqual(w.people[1].travel,passenger)
  assert.deepEqual(w.earth,before)
  const saved=structuredClone(w)
  settleCities(w,true)
  assert.deepEqual(w,saved)
 }finally{leavePlots([])}
})
test('the station street bends into the old stair and leads through the waterfront gate',()=>{
 const w=new World(),a=w.atlas,d=district(a.source,a.ports.find(p=>p.id==='crown'))
 const p=from(s,0,33,s.y)
 const walk=q=>{
  const start={...p},n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.16)
  for(let j=1;j<=n;j++)assert.ok(walkable(a,p,start.x+(q.x-start.x)*j/n,start.z+(q.z-start.z)*j/n,w.w.province))
 }
 for(const [x,z] of [[0,70.5],[-76,61],[-114,56],[-148,52],[-178,50],[-187,51],[-193.7,64]])walk(from(s,x,z))
 for(const [x,z] of [[39.06,-160],[39.06,-138],[40.6,-135],[40.6,-94],[0,-94],[0,-51],[0,-4],[0,2]])walk(d.world(x,z))
 assert.ok(Math.abs(p.y-d.quay)<.1)
})
test('new street buildings leave old town plots free and preserve existing yards on load',()=>{
 const w=new World(),a=w.atlas,d=district(a.source,a.ports.find(p=>p.id==='crown'))
 const yard=s.street.find(b=>b.kind==='coal')
 const v={cityPlan:4,vehicles:{},builds:[],wayGone:[]}
 const earth=[{x:yard.x,z:yard.z,r:1}],old={earth,w:{province:v},people:{}}
 for(const b of s.street)if(b.n||b.work&&!['square','paving'].includes(b.kind)){
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const p=from(b,i*b.w/4,j*b.d/4)
   assert.ok(!d.reserved(p.x,p.z),b.id)
  }
 }
 try{
  settleCities(old,true)
  assert.ok(yard.plot.gone&&!s.ledge.plot.gone)
  assert.ok(s.street.every(b=>b.revision===5||!b.plot.gone))
  const saved=structuredClone(old)
  settleCities(old,true)
  assert.deepEqual(old,saved)
 }finally{leavePlots([])}
})
test('all street batches build on the survey with finite vertices',async()=>{
 const {stationBlocks}=await import('../src/portsCitiesStreet.js')
 const {streetGround}=await import('../src/portsCitiesYard.js')
 const {Mason}=await import('../src/portsMason.js')
 const a=new World().atlas
 for(const row of [{front:true},{stock:true},{ground:true},{near:true,lots:s.street.filter(b=>b.bay)}]){
  const m=new Mason()
  const parts=row.ground?streetGround(m,s,a):stationBlocks(m,s,row,()=>{})
  assert.ok(Array.from(parts).length>1)
  assert.ok(m.batches.plain)
  if(row.ground)assert.ok(m.batches.pave)
  for(const batch of Object.values(m.batches)){
   const g=batch.geometry()
   assert.ok(g.index.count>0&&g.attributes.position.array.every(Number.isFinite))
   g.dispose()
  }
 }
})
test('lost property goes through three open doors and pays each bearer once',()=>{
 const w=new World(),a=w.add('bearer','bearer'),b=w.add('friend','friend')
 const act=(p,id,choice)=>{
  w.w.time++
  w.action(p,{type:'site',site:s.id,mark:id,node:'first',choice})
 }
 const mark=id=>markAt(s.site,s.marks.find(m=>m.id===id))
 for(const [i,id] of ['hotel','cafe','shop'].entries()){
  const lot=s.street.find(b=>b.trade===id)
  const p=from(lot,0,lot.d/2-1,lot.y),end=mark(id)
  const gold=a.gold
  for(let t=lot.d/2-1;t>1.22-lot.walk/2;t-=.12){
   const q=from(lot,0,t)
   assert.ok(walkable(w.atlas,p,q.x,q.z,w.w.province),id)
  }
  assert.ok(Math.hypot(p.x-end.x,p.z-end.z)<1)
  a.travel=p
  act(a,id,1)
  assert.equal(a.gold,gold)
  for(const q of [a,b]){
   const before=q.gold
   q.travel=mark('parcels')
   act(q,'parcels',2+i)
   q.travel={...p}
   act(q,id,1)
   act(q,id,1)
   assert.equal(q.gold,before+3)
  }
 }
})
test('the beacon seller charges for fog and leaves a pickled egg',()=>{
 const w=new World(),p=w.add('buyer','buyer')
 p.travel=markAt(s.site,s.marks.find(m=>m.id==='fog'))
 p.gold=3
 const food=p.goods.food||0
 w.action(p,{type:'site',site:s.id,mark:'fog',node:'first',choice:1})
 assert.equal(p.gold,2)
 assert.equal(p.goods.food,food+1)
})
test('the express brings a crowd without sending people through a luggage trolley',async()=>{
 const {platformShift}=await import('../src/portsCitiesStation.js')
 const w=new World(),at=(t,night=false)=>{
  let crowd=0
  platformShift(s,night,t,(id,p,a,as,clip)=>{
   if(id>=100&&id<150)crowd++
   if(id<100||id>=600||clip!=='walk')return
   const foot=Math.max(w.atlas.height(p.x,p.z),siteFloor(p.x,p.z,p.y+.22))
   assert.ok(Math.abs(foot-p.y)<.32)
   assert.ok(!siteBlocked(p.x,p.y,p.z,w.w.province.sites))
  })
  return crowd
 }
 assert.ok(at(1)>at(train.run+train.pause))
 assert.ok(at(1)>at(1,true))
 for(let i=0;i<400;i+=2)at(i)
})
test('from the middle of the street a crowd meets the newsboys and the last customer waits for dark',async()=>{
 const {platformShift}=await import('../src/portsCitiesStation.js')
 const p=from(s,-89,59.25),target=from(s,-147,51)
 const a=Math.atan2(target.x-p.x,target.z-p.z)
 function seen(t,night){
  const group=[]
  platformShift(s,night,t,(id,q,angle,as,clip,prop)=>{
   if(Math.hypot(q.x-p.x,q.z-p.z)>66||id<700||id>=2000)return
   const local=from({x:0,z:0,a:-a},q.x-p.x,q.z-p.z)
   if(Math.abs(local.x)<local.z*.96)group.push({as,clip,prop})
  })
  return group
 }
 for(const t of [700,737,753,818,900]){
  const day=seen(t,false)
  assert.ok(day.length>=30)
  assert.ok(day.some(p=>p.as==='lad'&&p.prop==='books'))
 }
 assert.ok(seen(1830,true).some(p=>p.clip==='fiddle'))
 const {hearPlaces}=await import('../src/audioPlaces.js')
 const band=s.site.band,door={x:s.x+band.x,z:s.z+band.z}
 const hear=night=>hearPlaces(door,{w:{}},{put(){},night,storm:0,open:1})
 assert.deepEqual(hear(1).tracks,band.night)
 assert.equal(hear(0),null)
 const chairs=[]
 platformShift(s,false,753,(id,p,a,as,clip)=>{if(id>=1996&&id<=2004)chairs.push(clip)})
 assert.deepEqual(chairs.sort(),['dine','dine','sit','sit'])
 assert.ok(!s.argument.when({},false)&&s.argument.when({},true))
})
test('each return desk sells its own second special after a question',()=>{
 const w=new World(),p=w.add('buyer','buyer')
 p.gold=21
 for(const id of ['cafe','shop','hotel']){
  const m=s.marks.find(k=>k.id===id)
  const c=m.talk.nodes.more.choices[0],item=Object.keys(c.give)[0],n=p.goods[item],gold=p.gold
  p.travel=markAt(s.site,m)
  w.w.time++
  w.action(p,{type:'site',site:s.id,mark:id,node:'more',choice:0})
  assert.equal(p.gold,gold-c.cost.gold)
  assert.equal(p.goods[item],n+1)
 }
})
test('a majority of shops have transparent cases stocked from the inside',async()=>{
 const {stationBlocks}=await import('../src/portsCitiesStreet.js')
 const {Mason}=await import('../src/portsMason.js')
 const shops=s.street.filter(b=>b.bay)
 let clear=0
 for(const b of shops){
  const m=new Mason()
  Array.from(stationBlocks(m,s,{near:true,lots:[b]},()=>{}))
  if(m.batches.glass){
   clear++
   assert.ok(m.goods.length)
   assert.ok(m.goods.every(q=>q.name&&q.name!=='loaf'))
  }
 }
 assert.ok(clear>=shops.length/2)
})
test('a scored loaf fits the shelf and the crowd dresses for work',async()=>{
 const {loaf}=await import('../src/portsCitiesWindows.js')
 const {sundayBest}=await import('../src/portsCitiesRush.js')
 const {Mason}=await import('../src/portsMason.js')
 const {styleOf}=await import('../src/kinds.js')
 const m=new Mason()
 loaf(m,0,0,0,0)
 const g=m.batches.plain.geometry()
 g.computeBoundingBox()
 assert.ok(g.boundingBox.max.x<.2&&g.boundingBox.max.y<.13&&g.boundingBox.min.y>=0)
 g.dispose()
 for(const [kind,item] of [['clerk','waistcoat'],['goodwife','apron'],['maid','bodice']]){
  const look=sundayBest(kind,{},0)
  assert.ok(styleOf(kind,look).includes(item))
  assert.notEqual(look.top,look.bottom)
 }
})
