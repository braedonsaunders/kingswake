import {few} from './few.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {isRoad,roadLines,roadAt,roadFloor,toRoad,roadBlocked,track,wagonDistance,posts,bridges} from '../shared/roads.js'
import {vehicle,travelSeat,wrap,ahead} from '../shared/transport.js'
import {country,driveStep,park} from '../shared/driving.js'
import {stock,dealers} from '../shared/dealers.js'
import {siteById,toWorld,sites,roadStops} from '../shared/sites.js'
import {loadAtlas} from '../server/atlas.js'
import {byRoad,progress} from '../shared/wayfarers.js'
import {reserveAt} from '../shared/reserves.js'
import {placeWorld} from '../shared/jobs.js'
import {radius,planner} from '../tools/lib/roadPlan.mjs'

import {crossings,crossesGate,rideBridge} from '../shared/roads.js'
import {warning,bridgePoint,opening,bridgeClock,bridgeStates,relative} from '../shared/bridgePlan.js'
import {tickBridges,advance} from '../server/wayfarers.js'
import {hulls,plot,supply} from '../shared/navy.js'
import {airDraft,barriers,touching} from '../shared/fending.js'
import {station as onRoad} from '../shared/wayfarers.js'

test('a vehicle clears its own team and stops at other bodies, walls and rails',()=>{
 const world=new World(),land=world.w.province,ground=country(world.atlas,land)
 const b=bridges.find(b=>b.long>45&&b.piers.length&&!b.draw),{x,y,z,a}=bridgePoint(b,b.long/2),yaw=Math.PI-a
 const v=land.vehicles[1]=vehicle(1,'carriage',1,{x,y,z,yaw})
 const free=(q,from=v)=>ground.free(q.x,q.z,from)
 assert(ground.road(x,z));assert.equal(ground.bite(x,z,y),1.02);assert.ok(Math.abs(ground.height(x,z,y)-y)<.001)
 assert(free(ahead(v,3.2)))
 const rail=bridgePoint(b,b.long/2,roadLines[b.road][2]/2+.2)
 assert(roadBlocked(rail.x,rail.z,y));assert(!free(rail))
 const cart=land.vehicles[2]=vehicle(2,'buggy',1,{...ahead(v,6.6),y,yaw})
 assert(!free(cart));assert(!free(ahead(v,3.2),cart))
 const stable=siteById.get('livery.west'),from={...toWorld(stable,4.2,2),y:stable.y,id:1}
 assert(!free(stock.find(o=>o.id==='west-buggy'),from))
 assert(!free(toWorld(stable,1,2),from))
})

test('the gates share five wagon networks and the other towns still rely on boats',()=>{
 const regions=['west elm','bell cairn','oak drift lamp','saint salt','pine tarn rook'].map(r=>r.split(' '))
 const gates=roadLines.filter(r=>r[1]==='gate').map(([id,,,l])=>({id,x:l.at(-2),z:l.at(-1)}))
 assert.equal(gates.length,loadAtlas().ports.length)
 for(const a of gates)for(const b of gates){
  const d=wagonDistance(a,b)
  if(!regions.some(r=>r.includes(a.id)&&r.includes(b.id))){
   assert.equal(d,Infinity,a.id+' to '+b.id)
   continue
  }
  assert.ok(Number.isFinite(d)&&d+.1>=Math.hypot(a.x-b.x,a.z-b.z),a.id+' to '+b.id)
  assert.ok(Math.abs(wagonDistance(b,a)-d)<.01)
 }
 for(const [i,r] of roadLines.entries())if(isRoad(r)&&r[2]>3){
  const j=byRoad.get(i).find(j=>j.role==='carrier')
  assert.equal(j.length,r.length_-42)
  assert.ok(Math.abs(progress(j,Math.round(j.length/j.leg)*j.period)-j.length)<.01)
 }
})

test('all six livery yards meet a wagon road on firm ground',()=>{
 const yards=sites.filter(s=>s.id.startsWith('livery.'))
 assert.equal(yards.length,6)
 for(const {id,x,z} of yards){
  const verge=toRoad(x,z),road=roadAt(verge.x,verge.z)
  assert.ok(road?.wagon&&!road.bridge&&verge.d>19.5&&verge.d<30,id)
 }
})

test('no stop, village house or dealer is in the road and no new sign is on the reserve',()=>{
 assert.ok(roadStops.length>=6)

 for(const s of [...sites.filter(s=>s.way),...dealers])assert.ok(!track(s.x,s.z,5),s.id)
 for(const s of sites)for(const b of s.settle?.buildings||[]){
  const q=placeWorld(s.settle,b.x,b.z),r=Math.hypot(b._w??b.w??6,b._d??b.d??6)/2
  assert.ok(!track(q.x,q.z,r+1),s.id)
 }
 for(const [x,z] of [...posts,...roadStops.map(s=>[s.x,s.z])]){
  assert.ok(!reserveAt(x,z))
  assert.ok(!track(x,z,.4))
 }
})

test('every road has a dry full width and follows the banks at cart or walking grade',()=>{
 const a=loadAtlas(),roads=roadLines.filter(isRoad)
 assert.equal(roads.length,8)
 for(const r of roads){
  const [from,to,w,l,y,decks]=r,p=i=>l.slice(i*2,i*2+2)
  assert.ok(from?w>=3.6&&w<=4.4:w>=2.4&&w<3)
  for(let i=1;i<y.length;i++){
   const d=r.S[i]-r.S[i-1],where=from+' to '+to+' at '+i
   // The survey rounds each end to a decimetre across and a centimetre up.
   assert.ok(Math.abs(y[i]-y[i-1])<=(from?.098:.13)*(d+.15)+.01,where+' grade')
   if(i<y.length-1)assert.ok(radius(p(i-1),p(i),p(i+1))>5,where+' bend')
   const [X,Z]=p(i-1),dx=(l[2*i]-X)/d,dz=(l[2*i+1]-Z)/d
   const over=decks.some(([s,e])=>i>s&&i<=e)
   for(let j=0;j<d;j+=2)for(const off of [-w/2,0,w/2]){
    const x=X+dx*j-dz*off,z=Z+dz*j+dx*off
    assert.ok(!reserveAt(x,z),where+' reserve')
    if(over)assert.ok(roadFloor(x,z,Infinity)>(a.still(x,z)??0),where+' deck')
    else{
     const h=a.height(x,z)
     assert.ok(h>(a.still(x,z)??0)&&Math.abs(h-a.raw(x,z))<9.4,where+' bank')
    }
   }
  }
 }
})

test('every bridge leaves open water under its boards or arches',()=>{
 const a=loadAtlas()
 assert.ok(bridges.length)
 for(const b of bridges){
  let open=0
  for(let d=0;d<b.long;d+=.25){
   const {x,z,y}=bridgePoint(b,d)
   assert.ok(y-b.level-b.depth>=1,b.id)
   if(a.height(x,z)<b.level&&!roadBlocked(x,z,b.level+1))open+=.25
  }
  assert.ok(open>=3,b.id+' channel '+open)
 }
})

test('a buggy and a carriage drive across every bridge',()=>{
 const world=new World(),g=country(world.atlas,world.w.province)
 for(const r of roadLines.filter(isRoad))for(const [start,end] of r[5]){
  const point=d=>{
   d=Math.max(1,Math.min(r.length_-1,d))
   const i=r.S.findIndex(s=>s>=d),t=(d-r.S[i-1])/(r.S[i]-r.S[i-1]),l=r[3]
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  for(const dir of [1,-1]){
   const at=r.S[dir>0?start:end]-dir*13,[x,z]=point(at),[u,v]=point(at+dir*5)
   const s=park(g,vehicle(100,dir>0?'buggy':'carriage',1,{x,z,y:g.chart.height(x,z),yaw:Math.atan2(u-x,z-v)}))
   let crossed=false
   for(let i=0;i<1300;i++){
    const q=roadAt(s.x,s.z)
    assert.ok(q&&q.gap<q.width/2,[r[0],start,dir,i,s.x,s.z,q?.gap].join())
    if(dir>0?q.at>r.S[end]+8:q.at<r.S[start]-8){crossed=true;break}
    const [X,Z]=point(q.at+dir*4)
    driveStep(g,s,{go:s.u<4.8?1:0,turn:wrap(Math.atan2(X-s.x,s.z-Z)-s.yaw)*5},.1)
   }
   assert.ok(crossed,r[0]+start+dir+s.kind+' at '+x+','+z)
  }
 }
})

test('a protected claim on the centre line diverts the survey without moving either junction',()=>{
 const a=loadAtlas(),ends=[[-1200,0],[1200,0]]
 const plan=planner({...a,fast:()=>12,height:()=>12,still:()=>null},{holds:[{x:0,z:0,r:190}]})
 const {path}=plan.find(...ends)
 assert.deepEqual([path[0],path.at(-1)],ends)
 for(const [x,z] of path)assert.ok(Math.hypot(x,z)>190)
})

test('a new load follows the wagon road but a saved load keeps its quoted price',{skip:few(6)},async()=>{
 const {offerAt,endById,haulHere,freight}=await import('../shared/haulage.js')
 const chart=loadAtlas(),from=endById.get('verret-mill'),p={id:1}
 const o=offerAt(chart,700,p,from.id,'buggy'),to=endById.get(o.to),d=wagonDistance(from,to)
 assert.equal(o.km,Math.round(d/100)/10)
 assert.equal(o.seconds,Math.round(d/7.14))
 assert.equal(o.pay,Math.round(4+.0052*o.n*freight[o.k].weight*d/1000))
 p.haul={from:o.from,to:o.to,k:o.k,n:o.n,ride:1,pay:31}
 const w={province:{vehicles:{1:{...to,v:0}}}}
 assert.equal(haulHere(chart,w,p,to).haul.pay,31)
})

const [lift]=crossings
function reach(b,d,hull='swift',speed=8){
 const {x,z,a}=b.channel
 return {hull,hp:1,x:x+Math.cos(a)*d,z:z-Math.sin(a)*d,yaw:-Math.PI/2-a,speed}
}
function keeper(ship){
 const w={time:0,province:{builds:[],vehicles:{}},fleet:{enemies:[]}}
 bridgeClock(w)
 const p={id:1,ship}
 const world={w,active:new Map([[1,p]]),msg(){this.bells++},bells:0}
 const tick=t=>{w.time=t;tickBridges(world)}
 return {w,world,p,tick}
}
test('every opening bridge has a wet fairway, even with the road bed raised',()=>{
 const a=loadAtlas()
 assert.ok(crossings.some(b=>roadLines[b.road][0]==='pine'))
 for(const b of crossings){
  assert.equal(b.kind,'bascule')
  for(let i=-13;i<=13;i++){
   const q=bridgePoint(b,b.mid+i)
   assert.ok(!roadBlocked(q.x,q.z,b.level),b.id)
   assert.ok(a.height(q.x,q.z)<-2.74,b.id)
  }
  assert.ok(plot(a,reach(b,40),reach(b,-40),hulls.frigate).length,b.id)
 }
})

const axes=a=>[[Math.cos(a.a),-Math.sin(a.a)],[Math.sin(a.a),Math.cos(a.a)]]
const half=(a,x,z)=>{const [u,v]=axes(a);return Math.abs(u[0]*x+u[1]*z)*a.w/2+Math.abs(v[0]*x+v[1]*z)*a.d/2}
const overlap=(a,b)=>[...axes(a),...axes(b)].every(([x,z])=>Math.abs((a.x-b.x)*x+(a.z-b.z)*z)<half(a,x,z)+half(b,x,z))
test('the raised leaves leave a 26 by 90 metre channel through the fairway',()=>{
 for(const o of crossings){
  const {id}=o
  const {w,tick}=keeper(reach(o,100))
  tick(0);tick(warning)
  assert.equal(opening(w,o).lift,0)
  assert.equal(opening(w,o).gate,1)
  tick(13)
  assert.ok(opening(w,o).green,id)
  for(const b of barriers({source:{}},o.channel,55,w.province.builds)){
   assert.ok(!overlap({...o.channel,w:90,d:26},{...b,w:2*b.w,d:2*b.d,a:-b.a}),id)
  }
 }
})

test('a rowing skiff fits beneath the closed leaves and between the open ones',async()=>{
 const {floats}=await import('../shared/skiffs.js')
 const b=lift,{w,tick}=keeper(reach(lift,100)),a=new World().atlas
 const s=reach(b,0)
 w.province.skiffs={one:{...reach(b,20),v:1}}
 assert.ok(floats(a,w.province,s))
 tick(0);tick(13)
 assert.ok(opening(w,b).green)
 assert.ok(floats(a,w.province,s))
})

test('all seventeen hulls and both enemy flagships keep full speed through each fairway',()=>{
 assert.equal(Object.keys(hulls).length,17)
 for(const b of crossings)for(const hull in hulls){
  const h=hulls[hull],s=reach(b,0,hull,h.speed)
  const {tick,w,world}=keeper(s)
  const opens=airDraft(h)>b.clearance
  const near=()=>barriers({source:{}},s,h.L+5,w.province.builds)
  if(h.enemy){world.active.set(1,{id:1,travel:bridgePoint(b,0)});w.fleet.enemies.push(s)}
  assert.equal(touching(near(),s,h)>0,opens)
  for(let i=0;i<=225;i++){
   const d=(18-i/10)*h.speed
   Object.assign(s,reach(b,d,hull,h.speed))
   tick(i/10)
   if(Math.abs(d)>h.L/2+6)continue
   assert.equal(opening(w,b).green,opens,b.id+' '+hull)
   assert.equal(touching(near(),s,h),0,b.id+' '+hull)
  }
  assert.equal(world.bells>0,opens,b.id+' '+hull)
  tick(30);tick(50)
  assert.equal(opening(w,b).blocked,false)
 }
})

test('two captains, one turning away and one stopped beneath the deck',()=>{
 const s=reach(lift,95),{w,tick,world}=keeper(s)
 s.anchor=true
 tick(5)
 assert.ok(!opening(w,lift).blocked)
 s.anchor=false
 tick(6);tick(8)
 assert.equal(opening(w,lift).gate,1)
 assert.equal(opening(w,lift).lift,0)
 const next=reach(lift,-85,'frigate',-6)
 w.fleet.enemies.push(next)
 s.speed=-8
 tick(9);tick(19)
 assert.ok(opening(w,lift).green)
 Object.assign(next,reach(lift,0,'frigate',0),{anchor:true})
 tick(24);tick(62)
 assert.ok(opening(w,lift).green)
 Object.assign(next,reach(lift,75,'frigate',0))
 tick(70);tick(90)
 assert.ok(!opening(w,lift).blocked)
})

test('the bell rings and both peers ease an idle walker and horse clear before either leaf rises',()=>{
 for(const b of crossings){
  const {w,tick,p,world}=keeper(reach(b,174,'frigate',11))
  const q=p.travel=bridgePoint(b,b.mid-.25),v=w.province.vehicles[1]={...bridgePoint(b,b.mid+.25),kind:'horse'}
  const other={...q},horse={...v}
  let lifted=false
  for(let i=0;i<165;i++){
   const x=q.x,z=q.z
   Object.assign(p.ship,reach(b,174-1.1*i,'frigate',11))
   tick(i/10)
   const copy={time:w.time,lifts:structuredClone(bridgeStates(w))}
   rideBridge(other,copy);rideBridge(horse,copy)
   assert.ok(Math.hypot(q.x-other.x,q.z-other.z,v.x-horse.x,v.z-horse.z)<.01,b.id)
   assert.ok(Math.hypot(q.x-x,q.z-z)<.72,b.id)
   const state=opening(w,b)
   if(i===0)assert.equal(world.bells,1)
   if(state.lift){
    lifted=true
    assert.equal(state.exit,1)
    assert.equal(state.gate,1)
    assert.ok(roadAt(q.x,q.z).at<b.at+b.left-.6,b.id)
    assert.ok(roadAt(v.x,v.z).at>b.at+b.right+1,b.id)
    assert.equal(roadFloor(b.channel.x,b.channel.z,9,.62,w),-Infinity)
   }
   for(const at of [q,v])assert.ok(Math.abs(at.y-roadFloor(at.x,at.z,9,.62,w))<.05,b.id)
  }
  assert.ok(lifted&&opening(w,b).green,b.id)
 }
})

test('the keeper clears the full horse team and its rider even at a bend',()=>{
 for(const b of crossings)for(const dir of [1,-1]){
  const j={...byRoad.get(b.road)[0],period:0,kind:'carriage'}
  const along=b.at+b.mid-dir*2-21,phase=dir>0?along:2*j.length-along
  const a={j,phase,delay:0,lane:1,v:{...onRoad(j,phase),kind:j.kind,v:5}}
  const {w,tick,p,world}=keeper(reach(b,212,'frigate',11))
  world.traffic=new Map([[j.id,a]])
  const horse=w.province.vehicles[1]=vehicle(1,'horse',p.id,{...bridgePoint(b,b.mid+dir*3,1),yaw:0})
  p.travel=travelSeat(horse)
  for(let i=0;i<190;i++){
   Object.assign(p.ship,reach(b,212-1.1*i,'frigate',11))
   tick(i/10)
   assert.deepEqual(p.travel,travelSeat(horse))
   if(!opening(w,b).lift)continue
   assert.ok((b.at+b.mid-a.v.at)*dir>b.radius+4.55,b.id)
   assert.ok((roadAt(horse.x,horse.z).at-b.at-b.mid)*dir>b.radius+1,b.id)
   assert.equal(onRoad(j,a.phase).x,a.v.x)
   advance(a,[],[],w,.1)
  }
  assert.ok(opening(w,b).green,b.id)
 }
})

test('wagons wait on either bank until the lane opens again',()=>{
 for(const b of crossings)for(const dir of [1,-1]){
  const {w,tick,p}=keeper(reach(b,110))
  tick(0);tick(14)
  const d=b.mid-dir*(b.radius+5),q=bridgePoint(b,d)
  assert.ok(roadBlocked(q.x,q.z,q.y,.12,w))
  const inside=bridgePoint(b,d+dir*2,dir),outside=bridgePoint(b,d-dir*2,dir)
  assert.ok(!crossesGate(inside,outside,w))
  assert.ok(crossesGate(outside,inside,w))
  const j=byRoad.get(b.road)[0],along=b.at+d-dir*4-21-(j.base||0),phase=dir>0?along:2*j.length-along
  const a={j:{...j,period:0},phase,delay:0,lane:1,v:{...onRoad(j,phase),kind:'carriage',v:5}}
  for(let i=0;i<100;i++)advance(a,[],[],w,.1)
  assert.ok(a.v.v<1e-7)
  assert.ok((a.v.at-b.at-d)*dir<0)
  p.ship.speed=-8
  tick(20);tick(34)
  for(let i=0;i<100;i++)advance(a,[],[],w,.1)
  assert.ok((a.v.at-b.at-d)*dir>0)
 }
})

test('a delayed walking report cannot put somebody beyond the gate',async()=>{
 const {walkTo}=await import('../server/footsteps.js')
 const events=[],world=new World(null,e=>events.push(e)),p=world.add('foot','Walker')
 Object.assign(p.ship,reach(lift,99),{active:true,anchor:false})
 p.travel=bridgePoint(lift,lift.left-6)
 tickBridges(world)
 const here={...p.travel}
 walkTo(world,p,{...bridgePoint(lift,lift.left-4),yaw:0,pitch:0})
 assert.deepEqual(p.travel,here)
 assert.equal(events.at(-1).correction,'bridge')
})

test('the keeper sends the same command to new arrivals and leaves it out of the save',()=>{
 const world=new World(),p=world.add('pilot','Pilot')
 Object.assign(p.ship,reach(lift,104),{anchor:false,active:true})
 tickBridges(world)
 world.w.time+=6
 tickBridges(world)
 const at=opening(world.w,lift)
 assert.ok(at.lift>0&&at.lift<1)
 assert.deepEqual(opening(world.snap().w,lift),at)
 assert.deepEqual(opening(structuredClone(world.snap().w),lift),at)
 assert.equal(world.save().w.lifts,undefined)
})

test('the chart brings an off-centre course between the fenders before passing through',()=>{
 const a=loadAtlas(),from=bridgePoint(lift,lift.mid+18,85),to=bridgePoint(lift,lift.mid+18,-85)
 const path=plot(a,from,to,hulls.frigate)
 assert.ok(path.length>=2,`${path.length} legs`)
 let p=from
 for(const q of path){
  const yaw=Math.atan2(q.x-p.x,p.z-q.z)
  for(let i=0;i<=100;i++){
   const at={x:p.x+(q.x-p.x)*i/100,z:p.z+(q.z-p.z)*i/100,yaw}
   assert.equal(touching(barriers({source:{}},at,45,null,null,at),at,hulls.frigate),0)
  }
  p=q
 }
})

test('at Valnairia every ship under full canvas clears the lift without a knock',()=>{
 for(const [hull,h] of Object.entries(hulls)){
  const world=new World(),p=world.add('pilot','Pilot'),s=p.ship
  p.shipless=false;p.travel=null;world.w.time=330
  Object.assign(s,reach(lift,-116,hull,h.speed),{yaw:Math.PI/2-lift.channel.a,anchor:false,active:true,port:'',grace:1e6,ambush:1e9,sail:3,canvas:1})
  supply(s)
  for(let i=0;i<250&&relative(lift,s).across<=30;i++){
   world.tick()
   assert.ok(!s.aground&&s.hp===h.hp,hull)
   assert.ok(s.speed>0,hull)
  }
  assert.ok(relative(lift,s).across>30,hull)
 }
})

test('bridge bearings leave the roadway clear and no post stands beside a reserve',async()=>{
 const {verge,vergeBlocked}=await import('../shared/roadVerge.js')
 const a=loadAtlas()
 for(const b of bridges)for(const d of b.piers){
  const p=bridgePoint(b,d)
  assert.ok(!roadBlocked(p.x,p.z,p.y),b.id)
  assert.ok(roadBlocked(p.x,p.z,b.level),b.id)
 }
 const tiles=new Set()
 for(const r of roadLines.filter(isRoad))for(let i=0;i<r[3].length;i+=2)tiles.add([Math.floor(r[3][i]/256),Math.floor(r[3][i+1]/256)].join(','))
 for(const tile of tiles)for(const q of verge(a,...tile.split(',').map(Number))){
  assert.ok(!track(q.x,q.z,.38))
  assert.ok(!reserveAt(q.x,q.z))
  assert.ok(vergeBlocked(a,q.x,q.z,q.y))
 }
})
