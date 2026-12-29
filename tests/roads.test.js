import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {spans,isRoad,roadLines,roadAt,roadFloor,roadBlocked} from '../shared/roads.js'
import {vehicle,travelSeat,wrap,ahead} from '../shared/transport.js'
import {country} from '../shared/driving.js'
import {stock} from '../shared/dealers.js'
import {siteById,toWorld} from '../shared/sites.js'
import {driver} from './driver.mjs'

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

test('the bends near Veilwater, Elm and West Reach have at least 35 metres of radius',async()=>{
 const {radius}=await import('../tools/lib/roadPlan.mjs')
 for(const [from,to,x,z] of [['veil','thorn',-28644,390],['thorn','elm',-15109,1529],['west','cairn',-21927,-1315]]){
  const [,,,line]=roadLines.find(([a,b])=>a===from&&b===to)
  let tight=Infinity
  for(let i=2;i<line.length-2;i+=2)if(Math.hypot(line[i]-x,line[i+1]-z)<65){
   tight=Math.min(tight,radius(line.slice(i-2,i),line.slice(i,i+2),line.slice(i+2,i+4)))
  }
  assert(Number.isFinite(tight)&&tight>=35,from+' to '+to+' radius '+tight)
 }
})

test('all 19 routes share a single road until the fork and one deck at a crossing',()=>{
 const routes=roadLines.filter(isRoad)
 assert.equal(routes.length,19)
 for(const r of routes){
  const [from,to,,line,,decks]=r
  for(let i=1;i<r.S.length;i++){
   const length=r.S[i]-r.S[i-1],steps=Math.ceil(length/2),over=decks.some(([a,b])=>i>a&&i<=b)
   for(let j=0;j<steps;j++){
    const t=j/steps,x=line[2*i-2]*(1-t)+line[2*i]*t,z=line[2*i-1]*(1-t)+line[2*i+1]*t,at=r.S[i-1]+length*t
    for(const s of spans(x,z,25)){
     if(!s.on)continue
     const a=x-s.u,b=z-s.v,k=Math.min(1,Math.max(0,(a*s.dx+b*s.dz)/s.rr)),d=Math.hypot(a-k*s.dx,b-k*s.dz)
     if(d>25)continue
     if(roadLines[s.road]===r){
      if(over&&s.bridge&&Math.abs(s.at+k*s.long-at)>30)assert.ok(d>r[2]+.5,'folded deck')
      continue
     }
     const where=from+'–'+to+' near '+x+','+z
     assert.ok(!over||!s.bridge,where+' has two bridges')
     // Give two arms room to part, but never follow one another down the road.
     assert.ok(Math.min(at,s.at+k*s.long)<40,where+' runs beside '+roadLines[s.road][1])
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
  const i=r.S.findIndex(d=>d>=stop.along)
  assert.ok(i>0,stop.id)
  const t=(stop.along-r.S[i-1])/(r.S[i]-r.S[i-1])
  const point=j=>r[3][j-2]*(1-t)+r[3][j]*t
  const d=Math.hypot(point(2*i)-stop.x,point(2*i+1)-stop.z)
  assert.ok(Math.abs(d-stop.distance)<.3,stop.id+' lies '+d+' m away')
 }
})
