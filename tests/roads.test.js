import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {spans,isRoad,roadLines,roadAt,roadFloor,roadBlocked,track,toRoad,wagonDistance,posts,bridges} from '../shared/roads.js'
import {vehicle,travelSeat,wrap,ahead} from '../shared/transport.js'
import {country,driveStep,park} from '../shared/driving.js'
import {stock,dealers} from '../shared/dealers.js'
import {siteById,toWorld,sites,roadStops} from '../shared/sites.js'
import {driver} from './driver.mjs'
import {loadAtlas} from '../server/atlas.js'
import {ends} from '../shared/haulage.js'
import {byRoad,progress} from '../shared/wayfarers.js'
import {reserveAt} from '../shared/reserves.js'
import {placeWorld} from '../shared/jobs.js'
import {radius,follow,station} from '../tools/lib/roadPlan.mjs'

test('a roadster crosses the long bridge out of West Reach at speed both ways',()=>{
 const r=roadLines.find(([a,b])=>a==='west'&&b==='lamp'),l=r[3],[start,finish]=r[5][0]
 for(const dir of [1,-1]){
  const across=at=>dir===1?at>r.S[finish]+20:at<r.S[start]-30
  const w=new World(),p=w.add('me','Me'),land=w.w.province,i=dir===1?start-13:finish+12
  p.first={s:3}
  const v=land.vehicles[100]=vehicle(100,'car',p.id,{x:l[2*i],z:l[2*i+1],yaw:Math.atan2(l[2*i+2*dir]-l[2*i],l[2*i+1]-l[2*i+1+2*dir]),y:r[4][i]})
  p.travel=travelSeat(v)
  const me=driver(w,p)
  let deck=0
  for(let j=0;j<320;j++){
   const a=roadAt(v.x,v.z),at=a.at+dir*10
   assert.equal(me.back,null);assert(a.gap<.6)
   if(a.bridge){
    assert(v.v>15);assert(Math.abs(v.y-roadFloor(v.x,v.z,v.y))<.24)
    deck++
   }
   if(across(a.at))break
   // Steer towards a point ten metres along the road.
   const k=r.S.findIndex(d=>d>at),t=(at-r.S[k-1])/(r.S[k]-r.S[k-1])
   const x=l[2*k-2]*(1-t)+l[2*k]*t,z=l[2*k-1]*(1-t)+l[2*k+1]*t
   me.go({go:v.v<16?1:0,turn:wrap(Math.atan2(x-v.x,v.z-z)-v.yaw)*5})
  }
  assert(deck>60)
  const end=roadAt(v.x,v.z)
  assert(across(end.at))
 }
})

test('a vehicle clears its own team and stops at other bodies, walls and rails',()=>{
 const world=new World(),land=world.w.province,ground=country(world.atlas,land)
 const r=roadLines.find(([a,b])=>a==='west'&&b==='lamp'),l=r[3],j=r[5][0][0]+1
 const x=(l[2*j]+l[2*j+2])/2,z=(l[2*j+1]+l[2*j+3])/2,y=r[4][j],yaw=Math.atan2(l[2*j+2]-l[2*j],l[2*j+1]-l[2*j+3])
 const v=land.vehicles[1]=vehicle(1,'carriage',1,{x,y,z,yaw})
 const free=(q,from=v)=>ground.free(q.x,q.z,from)
 assert(ground.road(x,z));assert.equal(ground.bite(x,z,y),1.02);assert.equal(ground.height(x,z,y),y)
 assert(free(ahead(v,3.2)))
 const rail=ahead(v,0,r[2]/2+.2)
 assert(roadBlocked(rail.x,rail.z,y));assert(!free(rail))
 const car=land.vehicles[2]=vehicle(2,'car',1,{...ahead(v,6.6),y,yaw})
 assert(!free(car));assert(!free(ahead(v,3.2),car))
 const stable=siteById.get('livery.west'),from={...toWorld(stable,4.2,2),y:stable.y,id:1}
 assert(!free(stock.find(o=>o.id==='west-buggy'),from))
 assert(!free(toWorld(stable,1,2),from))
})

test('the bends near Veilwater, Elm and West Reach have at least 35 metres of radius',()=>{
 for(const [from,to,x,z] of [['veil','thorn',-28644,390],['thorn','elm',-15109,1529],['west','cairn',-21927,-1315]]){
  const [,,,line]=roadLines.find(([a,b])=>a===from&&b===to)
  let tight=Infinity
  for(let i=2;i<line.length-2;i+=2)if(Math.hypot(line[i]-x,line[i+1]-z)<65){
   tight=Math.min(tight,radius(line.slice(i-2,i),line.slice(i,i+2),line.slice(i+2,i+4)))
  }
  assert(Number.isFinite(tight)&&tight>=35,from+' to '+to+' radius '+tight)
 }
})

test('the old routes and new links share a single road until the fork and one deck at a crossing',()=>{
 const routes=roadLines.filter(isRoad)
 assert.equal(routes.length,39)
 for(const r of routes){
  const [from,to,,line,,decks]=r
  for(let i=1;i<r.S.length;i++){
   const length=r.S[i]-r.S[i-1],steps=Math.ceil(length/2),over=decks.some(([a,b])=>i>a&&i<=b)
   for(let j=0;j<steps;j++){
    const t=j/steps,x=line[2*i-2]*(1-t)+line[2*i]*t,z=line[2*i-1]*(1-t)+line[2*i+1]*t,at=r.S[i-1]+length*t
    const highway=roadLines.indexOf(r)>=52
    for(const s of spans(x,z,highway?60:25)){
     if(!s.on)continue
     const a=x-s.u,b=z-s.v,k=Math.min(1,Math.max(0,(a*s.dx+b*s.dz)/s.rr)),d=Math.hypot(a-k*s.dx,b-k*s.dz)
     if(d>(highway?60:25))continue
     if(roadLines[s.road]===r){
      if(over&&s.bridge&&Math.abs(s.at+k*s.long-at)>30)assert.ok(d>r[2]+.5,'folded deck')
      continue
     }
     const where=from+'–'+to+' near '+x+','+z
     assert.ok(!over||!s.bridge,where+' has two bridges')
     // Give two arms room to part, but never follow one another down the road.
     const along=s.at+k*s.long
     if(highway||s.road>=52){
      // A new link can meet an old road at either end. Within the fork
      // give it room to part at an angle, proportional to the separation.
      const fork=Math.min(at,r.length_-at,along,roadLines[s.road].length_-along)
      assert.ok(fork<2*d+2,where+' runs beside '+s.road)
     }else assert.ok(Math.min(at,along)<40,where+' runs beside '+roadLines[s.road][1])
    }
   }
  }
 }
})

test('the yards on the shared approaches still meet the verge',()=>{
 for(const name of ['livery.west','livery.salt','livery.pine']){
  const {x,z}=siteById.get(name),road=roadAt(x,z,24)
  assert.ok(road?.wagon&&!road.bridge&&road.gap>14&&road.gap<25,name)
 }
})

test('stops on shared approaches keep their place beside the road',async()=>{
 const {landPlaces}=await import('../shared/landPlaces.js')
 for(const stop of landPlaces){
  if(stop.distance>=60)continue
  const r=roadLines.find(([a,b])=>a+'-'+b===stop.road)
  if(r.wide){
   // The stop's old mile reading belongs to the original survey. Measure
   // its actual driveway now that the length to the fork has changed.
   const q=toRoad(stop.x,stop.z,65)
   assert.equal(roadLines[q.road],r,stop.id)
   assert.ok(Math.abs(q.d-stop.distance)<1.6,stop.id)
   continue
  }
  const i=r.S.findIndex(d=>d>=stop.along)
  assert.ok(i>0,stop.id)
  const t=(stop.along-r.S[i-1])/(r.S[i]-r.S[i-1])
  const point=j=>r[3][j-2]*(1-t)+r[3][j]*t
  const d=Math.hypot(point(2*i)-stop.x,point(2*i+1)-stop.z)
  assert.ok(Math.abs(d-stop.distance)<.3,stop.id+' lies '+d+' m away')
 }
})

test('the old road numbers still lead to the same towns and every load has a route',()=>{
 const names=roadLines.slice(33,52).map(([a,b])=>a+'-'+b)
 assert.equal(names.join(' '),'west-cairn west-veil veil-thorn thorn-elm elm-drift drift-kiln west-lamp lamp-salt salt-rook rook-crown crown-bell bell-pine pine-tarn tarn-brigade -ferrymen -music -fleche -lavase -duchesnay')
 const gates=roadLines.filter(([id,to])=>to==='gate'&&names.some(pair=>pair.split('-').includes(id))).map(([,,,line])=>({x:line.at(-2),z:line.at(-1)}))
 assert.equal(gates.length,14)
 assert.equal(ends.length,35)
 for(const a of [...gates,...ends])for(const b of gates){
  const d=wagonDistance(a,b)
  assert.ok(Number.isFinite(d)&&d+.01>=Math.hypot(a.x-b.x,a.z-b.z))
  assert.ok(Math.abs(wagonDistance(b,a)-d)<.01)
 }
 for(const road of roadLines.keys())if(road>=52||roadLines[road].wide){
  const r=roadLines[road],j=byRoad.get(road)[0]
  assert.equal(j.length,r.length_-42)
  if(j.role==='mail'){
   const trips=Math.round(j.length/j.leg)
   assert.ok(Math.abs(progress(j,trips*j.period)-j.length)<.01)
  }
 }
})

test('no stop, village house or dealer is in the road and no new sign is on the reserve',()=>{
 // 178 once stood along the one road; 28 of them moved out into the country and
 // three new places opened beside it, then the weather stone.
 assert.equal(roadStops.length,154)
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

test('the surveyed approaches fit the banks and keep a gentle grade',()=>{
 const a=loadAtlas()
 for(const [n,r] of roadLines.entries())if(n>=52||r.wide){
  const [,,,l,y,decks]=r,p=i=>l.slice(i*2,i*2+2)
  const [start,end]=r.wide||[0,y.length-1]
  for(let i=start+1;i<=end;i++){
   const d=r.S[i]-r.S[i-1]
   assert.ok(Math.abs(y[i]-y[i-1])<=.098*d,n+' grade at '+i)
   if(i<end)assert.ok(radius(p(i-1),p(i),p(i+1))>=35,n+' bend at '+i)
   if(decks.some(([s,e])=>i>s&&i<=e))continue
   for(let j=0;j<d;j+=2){
    const t=j/d,x=l[i*2-2]*(1-t)+l[i*2]*t,z=l[i*2-1]*(1-t)+l[i*2+1]*t,h=a.height(x,z)
    assert.ok(h>(a.still(x,z)??0)&&Math.abs(h-a.raw(x,z))<9.4,n+' bank at '+i)
   }
  }
 }
})

test('the surveyed river bridges keep open water, headroom and their surveyed lengths',()=>{
 const a=loadAtlas()
 for(const [x,z,long] of [[-1997,-13280,57],[12418,-13842,71.8],[15162,-13993,14.7],[39610,-3011,80.8],
  [-16595,-17742,66],[-20207,-8069,63.2],[-31029,2604,42.2],[-30703,3919,44.6],[-36106,11374,47.1],
  [-19749,-12521,9.3],[-40242,-901,32.7],[-40231,-332,128.2],[-40131,9881,21.1],
  [42024,4826,16.9],[32069,11059,25.7],[30797,16008,55.8],[39934,18390,46.7],[30884,17151,13.6]]){
  const b=bridges.find(b=>Math.hypot(x-b.x,z-b.z)<2)
  assert.ok(b&&Math.abs(b.long-long)<.2)
  const [u,,v]=b.p[0],[X,,Z]=b.p.at(-1)
  let open=0
  for(let d=0;d<b.long;d+=.5){
   const x=u+(X-u)*d/b.long,z=v+(Z-v)*d/b.long,h=roadFloor(x,z,Infinity)
   assert.ok(h-b.level>=4.5)
   if(a.height(x,z)<b.level-.3&&!roadBlocked(x,z,b.level+1))open+=.5
  }
  assert.ok(open>=(long<15?2:3),b.id+' channel '+open)
 }
})

test('a car and a carriage drive across the surveyed bridges',()=>{
 const world=new World(),g=country(world.atlas,world.w.province)
 for(const r of roadLines.slice(52))for(const [start,end] of r[5]){
  if(r.S[end]-r.S[start]<14)continue
  const point=d=>{
   const i=r.S.findIndex(s=>s>=d),t=(d-r.S[i-1])/(r.S[i]-r.S[i-1]),l=r[3]
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  for(const dir of [1,-1]){
   const at=r.S[dir>0?start:end]-dir*25,[x,z]=point(at),[u,v]=point(at+dir*5)
   const s=park(g,vehicle(100,dir>0?'car':'carriage',1,{x,z,y:g.chart.height(x,z),yaw:Math.atan2(u-x,z-v)}))
   let crossed=false
   for(let i=0;i<360;i++){
    const q=roadAt(s.x,s.z)
    assert.ok(q&&q.gap<1)
    if(dir>0?q.at>r.S[end]+8:q.at<r.S[start]-8){crossed=true;break}
    const [X,Z]=point(q.at+dir*8)
    driveStep(g,s,{go:s.u<10?1:0,turn:wrap(Math.atan2(X-s.x,s.z-Z)-s.yaw)*5},.1)
   }
   assert.ok(crossed,s.kind+' at '+x+','+z)
  }
 }
})

test('a protected claim on the centre line diverts the survey without moving either junction',()=>{
 const a={height:()=>12,still:()=>null},ends=[[-1200,0,12],[1200,0,12]]
 const {p}=follow(a,ends,[],[{x:0,z:0,r:190}])
 assert.deepEqual([p[0],p.at(-1)],ends)
 assert.ok(station(p,[0,0]).d>190)
})

test('a new load follows the wagon road but a saved load keeps its quoted price',async()=>{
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

test('the highways join each other and the old roads to the landings',()=>{
 const at=(i,j=0)=>({x:roadLines[i][3].at(j),z:roadLines[i][3].at(j+1)})
 for(const [a,b] of [[59,40],[60,52],[61,39],[62,39],[63,64],[65,67],[66,69],[67,44],[68,71]]){
  const q=at(a,-2)
  const links=[...spans(q.x,q.z,1)].filter(s=>s.road===b)
  assert.ok(links.some(s=>station([[s.u,s.v],[s.u+s.dx,s.v+s.dz]],[q.x,q.z]).d<1))
 }
 for(const town of [at(33,-2),at(39,-2),at(35)])assert.ok(Number.isFinite(wagonDistance(at(63,-2),town)))
 for(const n of [61,64,65,68,70,71])for(const i of [0,-2])assert.ok(Number.isFinite(wagonDistance(at(39),at(n,i))))
 assert.equal(wagonDistance(at(61),at(59)),0)
 assert.equal(wagonDistance(at(68,-2),at(69)),0)
 assert.equal(wagonDistance(at(66,-2),at(70)),0)
})

test('Oakmere, Saint Orra, White Stair and Ashen Spit still rely on boats',()=>{
 const a=loadAtlas(),[x,z]=roadLines[39][3]
 for(const id of ['oak','saint','white','ash']){
  const p=a.ports.find(q=>q.id===id)
  assert.equal(wagonDistance({x:p.landX,z:p.landZ},{x,z}),Infinity,p.name)
 }
})

test('the Sturgeon banks slope down to a clear channel',()=>{
 const a=loadAtlas(),b=bridges.find(b=>b.road===52&&b.long>50)
 for(const [x,,z] of [b.p[0],b.p.at(-1)]){
  for(const dir of [1,-1])for(let d=4;d<20;d+=.5){
   const h=off=>a.height(x,z+dir*off)
   assert.ok(Math.abs(h(d)-h(d+.5))<.42)
  }
 }
 for(let x=b.x-13;x<=b.x+13;x++)assert.ok(a.height(x,b.z)<-.3)
})

test('the West Arm gates close before the leaves rise and release both lanes afterwards',async()=>{
 const {drawbridge:b,crossesGate}=await import('../shared/roads.js')
 const {bridgePoint,opening}=await import('../shared/bridgePlan.js')
 const {advance}=await import('../server/wayfarers.js')
 assert.equal(opening(115).lift,0)
 assert.equal(opening(115).gate,1)
 assert.equal(opening(190).lift,1)
 assert.deepEqual(opening(190),opening(190+2400))
 assert.equal(roadFloor(b.x,b.z,9,.62,190),-Infinity)
 assert.ok(roadFloor(b.x,b.z,9,.62,260)>7)
 const j=byRoad.get(b.road)[0],w=new World().w
 for(const dir of [1,-1]){
  const d=b.long/2-dir*22,q=bridgePoint(b,d)
  assert.ok(roadBlocked(q.x,q.z,q.y,.12,190))
  assert.ok(!roadBlocked(q.x,q.z,q.y,.12,260))
  assert.ok(crossesGate(bridgePoint(b,d-4),bridgePoint(b,d+4),190))
  const inside=bridgePoint(b,d+dir*2,dir),outside=bridgePoint(b,d-dir*2,dir),exit=bridgePoint(b,d,dir)
  assert.ok(!crossesGate(inside,outside,125))
  assert.ok(crossesGate(outside,inside,125))
  assert.ok(crossesGate(inside,outside,169))
  assert.ok(!roadBlocked(exit.x,exit.z,exit.y,.12,125,inside))
  assert.ok(roadBlocked(exit.x,exit.z,exit.y,.12,125,outside))
  assert.ok(roadBlocked(exit.x,exit.z,exit.y,.12,169,inside))
  const along=b.at+d-dir*8-21,phase=dir>0?along:2*j.length-along
  const {station}=await import('../shared/wayfarers.js')
  const a={j:{...j,period:0},phase,delay:0,lane:1,v:{...station(j,phase),kind:'car',v:5}}
  w.time=190
  for(let k=0;k<100;k++)advance(a,[],[],w,.1)
  assert.ok(a.v.v<1e-7)
  assert.ok((a.v.at-b.at-d)*dir<0)
  w.time=260
  for(let k=0;k<100;k++)advance(a,[],[],w,.1)
  assert.ok((a.v.at-b.at-d)*dir>0)
 }
})

test('a low launch clears the truss while a cutter waits for the bascule',async()=>{
 const {drawbridge:b}=await import('../shared/roads.js')
 const {bridgePoint}=await import('../shared/bridgePlan.js')
 const {barriers,touching}=await import('../shared/fending.js')
 const {hulls}=await import('../shared/navy.js')
 const world=new World(),w=world.w
 const hit=(o,d,time,h)=>{
  w.time=time
  const q=bridgePoint(o,d)
  return touching(barriers(world.atlas,q,h.L,w.province.builds),q,h,Math.PI/2-q.a)
 }
 for(const o of [bridges.find(b=>b.road===52&&b.long>50),b]){
  assert.equal(hit(o,o.long/2,0,hulls.launch),0)
  assert.ok(hit(o,o.long/2,0,hulls.swift)>0)
  assert.ok(hit(o,o.piers[0],190,hulls.launch)>0)
 }
 assert.equal(hit(b,b.long/2,190,hulls.swift),0)
})

test('bridge bearings leave the roadway clear and no post stands beside a reserve',async()=>{
 const {bridgePoint}=await import('../shared/bridgePlan.js')
 const {junctions,verge,vergeBlocked}=await import('../shared/roadVerge.js')
 const a=loadAtlas()
 assert.equal(bridges.filter(b=>b.kind==='covered').length,1)
 assert.equal(bridges.filter(b=>b.kind==='pony').length,1)
 for(const b of bridges)for(const d of b.piers){
  const p=bridgePoint(b,d)
  assert.ok(!roadBlocked(p.x,p.z,p.y),b.id)
  assert.ok(roadBlocked(p.x,p.z,b.level),b.id)
 }
 assert.deepEqual([...new Set(junctions.map(q=>q.number))].sort((a,b)=>a-b),[11,17,64,534,535,654])
 const tiles=new Set()
 for(const r of roadLines.filter(isRoad))for(let i=0;i<r[3].length;i+=2)tiles.add([Math.floor(r[3][i]/256),Math.floor(r[3][i+1]/256)].join(','))
 for(const tile of tiles)for(const q of verge(a,...tile.split(',').map(Number))){
  assert.ok(!track(q.x,q.z,.38))
  assert.ok(!reserveAt(q.x,q.z))
  assert.ok(vergeBlocked(a,q.x,q.z,q.y))
 }
})
