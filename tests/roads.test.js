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
import {byRoad,progress,companyAt} from '../shared/wayfarers.js'
import {reserveAt} from '../shared/reserves.js'
import {placeWorld} from '../shared/jobs.js'
import {radius,follow,station} from '../tools/lib/roadPlan.mjs'

import {crossings,crossesGate,rideBridge} from '../shared/roads.js'
import {bridgePoint,opening,bridgeClock,bridgeStates,relative} from '../shared/bridgePlan.js'
import {tickBridges,advance} from '../server/wayfarers.js'
import {hulls,plot,supply} from '../shared/navy.js'
import {airDraft,barriers,touching} from '../shared/fending.js'
import {station as onRoad} from '../shared/wayfarers.js'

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
 assert.equal(routes.filter(r=>!r.street).length,39)
 for(const r of routes){
  const [from,to,,line,,decks]=r
  for(let i=1;i<r.S.length;i++){
   const length=r.S[i]-r.S[i-1],steps=Math.ceil(length/2),over=decks.some(([a,b])=>i>a&&i<=b)
   for(let j=0;j<steps;j++){
    const t=j/steps,x=line[2*i-2]*(1-t)+line[2*i]*t,z=line[2*i-1]*(1-t)+line[2*i+1]*t,at=r.S[i-1]+length*t
    const highway=roadLines.indexOf(r)>=52&&!r.street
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
     if(r.street||roadLines[s.road].street)continue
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
 assert.ok(ends.length>=37)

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
 // three new places opened beside it, then the weather stone and the fallen pine. The eel weir went down to the lake.
 assert.ok(roadStops.length>=156)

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
  const minR=r.street?6:35
  for(let i=start+1;i<=end;i++){
   const d=r.S[i]-r.S[i-1]
   assert.ok(Math.abs(y[i]-y[i-1])<=.098*d,n+' grade at '+i)
   if(i<end)assert.ok(radius(p(i-1),p(i),p(i+1))>=minR,n+' bend at '+i)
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

const lift=crossings.find(b=>b.road===36)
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
 assert.deepEqual(crossings.map(b=>b.id),[
  'bridge35.61','bridge35.217','bridge36.20','bridge45.290','bridge52.48',
  'bridge62.38','bridge63.451','bridge63.500','bridge64.648','bridge64.679'
 ])
 for(const b of crossings){
  assert.equal(b.kind,'bascule')
  if([45,52,64].includes(b.road)&&b.long<60){
   // The shallow rivers take a cutter. Opening the road does not make
   // them deep enough for a frigate.
   assert.ok(plot(a,reach(b,24),reach(b,-24),hulls.swift).length,b.id)
   continue
  }
  assert.ok(b.clearance>airDraft(hulls.launch))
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
test('the raised leaves leave a 26 by 90 metre channel through both harbour approaches',()=>{
 for(const id of ['bridge63.500']){
  const o=crossings.find(q=>q.id===id)
  const {w,tick}=keeper(reach(o,100))
  tick(0);tick(13)
  assert.ok(opening(w,o).green,id)
  for(const b of barriers({source:{}},o.channel,55,w.province.builds)){
   assert.ok(!overlap({...o.channel,w:90,d:26},{...b,w:2*b.w,d:2*b.d,a:-b.a}),id)
  }
 }
})

test('a rowing skiff can call the low bridge and row through its open leaves',async()=>{
 const {floats}=await import('../shared/skiffs.js')
 const b=crossings.find(b=>b.road===45),{w,tick}=keeper(),a=new World().atlas
 const s=reach(b,0)
 w.province.skiffs={one:{...reach(b,20),v:1}}
 assert.ok(!floats(a,w.province,s))
 tick(0);tick(13)
 assert.ok(opening(w,b).green)
 assert.ok(floats(a,w.province,s))
})

test('all seventeen hulls and both enemy flagships keep full speed through each fairway',()=>{
 assert.equal(Object.keys(hulls).length,17)
 for(const b of crossings)for(const hull of [...Object.keys(hulls),'twodeck','dreadnought']){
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
 for(const b of crossings)if(byRoad.has(b.road))for(const dir of [1,-1]){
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

test('a house on rollers, the racing mule and the moose all wait clear of a raised leaf',()=>{
 for(const [id,number,time] of [['house','63.451'],['race','52.48',4520],['race','45.290',18913],['moose','64.679',24287]]){
  const b=crossings.find(o=>o.id==='bridge'+number)
  const {w,tick}=keeper(reach(b,95))
  const start=time??(b.at+b.mid-21-2170)/.089
  for(let i=0;i<=180;i++){
   tick(start+i/10)
   if(!opening(w,b).lift)continue
   const q=companyAt(id,w)
   for(const at of [q,q.mule,q.part?.(20.55)].filter(Boolean)){
    assert.ok(Math.abs(roadAt(at.x,at.z).at-b.at-b.mid)>b.radius+1,number+' '+id)
   }
  }
  assert.ok(opening(w,b).green,b.id)
 }
})

test('wagons wait on either bank until the lane opens again',()=>{
 for(const b of crossings)if(byRoad.has(b.road))for(const dir of [1,-1]){
  const {w,tick,p}=keeper(reach(b,110))
  tick(0);tick(14)
  const d=b.mid-dir*(b.radius+5),q=bridgePoint(b,d)
  assert.ok(roadBlocked(q.x,q.z,q.y,.12,w))
  const inside=bridgePoint(b,d+dir*2,dir),outside=bridgePoint(b,d-dir*2,dir)
  assert.ok(!crossesGate(inside,outside,w))
  assert.ok(crossesGate(outside,inside,w))
  const j=byRoad.get(b.road)[0],along=b.at+d-dir*8-21-(j.base||0),phase=dir>0?along:2*j.length-along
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


test('from Thornweir every ship under full canvas clears the lift without a knock',()=>{
 for(const [hull,h] of Object.entries(hulls)){
  const world=new World(),p=world.add('pilot','Pilot'),s=p.ship
  p.first={s:9};p.travel=null;world.w.time=330
  Object.assign(s,reach(lift,116,hull,h.speed),{anchor:false,active:true,port:'',grace:1e6,ambush:1e9,sail:3,canvas:1})
  supply(s)
  for(let i=0;i<250&&relative(lift,s).across>=-30;i++){
   world.tick()
   assert.ok(!s.aground&&s.hp===h.hp,hull)
   assert.ok(s.speed>0,hull)
  }
  assert.ok(relative(lift,s).across< -30,hull)
 }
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
