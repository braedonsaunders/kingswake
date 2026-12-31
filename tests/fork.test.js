import './cityPreview.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {settleCities} from '../server/cities.js'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {from} from '../shared/plan.js'
import {markAt,siteBlocked,siteFloor} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {walkable} from '../shared/lakeside.js'
import {opening} from '../shared/talk.js'

const s=cities.find(s=>s.fork),{market,works}=s
const mark=id=>s.marks.find(m=>m.id===id)
function visit(w,p,id,choice=0){
 const m=mark(id)
 const q=markAt(s.site,m)
 p.travel=from({...q,a:id==='cafe'?s.a+Math.PI:s.a},0,1.74,q.y)
 assert.ok(!siteBlocked(p.travel.x,p.travel.y,p.travel.z),id)
 w.w.time++
 w.action(p,{type:'site',site:s.id,mark:id,node:'first',choice})
}

test('a packing list opens crate 28 and only its bearer collects the fare once',()=>{
 const w=new World(),a=w.add('one','one'),b=w.add('two','two')
 const gold=a.gold
 visit(w,a,'works',1)
 assert.equal(a.gold,gold)
 visit(w,a,'works')
 visit(w,b,'crate')
 assert.ok(!b.tales.includes('fork-free'))
 visit(w,a,'crate')
 assert.equal(opening(market.crate.talk,a,w.w,s.site,false),'empty')
 visit(w,a,'works',1)
 assert.equal(a.gold,gold+6)
 assert.equal(opening(works.desk.talk,a,w.w,s.site,false),'done')
 visit(w,a,'works',1)
 assert.equal(a.gold,gold+6)
 assert.equal(opening(works.desk.talk,b,w.w,s.site,false),'first')
})
test('the five stalls and the Short Stop serve a customer standing clear of the counter',()=>{
 const w=new World(),p=w.add('one','one')
 p.gold=50
 for(const m of [...market.stalls.map(t=>t.mark),mark('cafe')]){
  const c=m.talk.nodes.first.choices[0],item=Object.keys(c.give)[0],n=p.goods[item],gold=p.gold
  visit(w,p,m.id)
  assert.equal(p.gold,gold-c.cost.gold)
  assert.equal(p.goods[item],n+c.give[item],item)
 }
})
test('the through road stays open across the grade and the market has a level floor',()=>{
 const w=new World(),a=w.atlas,p=from(s,-76,-3)
 p.y=a.height(p.x,p.z)
 for(let x=-76;x<=84;x+=.25){
  const q=from(s,x,x<-40?.095*(x+40):0)
  assert.ok(walkable(a,p,q.x,q.z,w.w.province))
  for(const side of [-3.6,3.6]){
   const {x,z}=from({...q,a:s.a},0,side)
   assert.ok(!siteBlocked(x,a.height(x,z),z))
  }
 }
 for(const b of s.lots)assert.ok(!reserveAt(b.x,b.z))
 for(let x=-30;x<=30;x+=2)for(let z=-24;z<=24;z+=2){
  const p=from(market,x,z)
  assert.equal(siteFloor(p.x,p.z,market.y),market.y)
  assert.ok(a.height(p.x,p.z)<market.y)
 }
})
test('an old excavation keeps the plaza clear and stops dispatch from assigning the job',()=>{
 const land={cityPlan:5,vehicles:{},builds:[],wayGone:['earlier']}
 const w={w:{province:land},earth:[{x:market.x,z:market.z,r:1}],people:{}}
 try{
  settleCities(w,true)
  assert.ok(market.plot.gone&&!works.plot.gone)
  assert.ok(!works.desk.talk.nodes.first.choices[0].when())
  assert.ok(market.stalls.every(t=>!t.mark.when()))
  assert.ok(land.wayGone.includes('earlier'))
  const copy=structuredClone(w)
  settleCities(w,true)
  assert.deepEqual(w,copy)
 }finally{leavePlots([])}
})
test('each street batch bakes in steps with finite vertices and every shop has a stocked case',async()=>{
 const {Mason}=await import('../src/portsMason.js')
 const {forkStreet,atMarket}=await import('../src/portsCitiesFork.js')
 const {sundayBest}=await import('../src/portsCitiesRush.js')
 const {styleOf}=await import('../src/kinds.js')
 const a=new World().atlas
 for(const row of [{sky:true},{front:true},{ground:true},{stock:true},...s.street.map(b=>({near:true,lots:[b]}))]){
  const m=new Mason()
  assert.ok(Array.from(forkStreet(m,s,row,a)).length>1)
  assert.ok(Object.values(m.batches).every(b=>b.vertices.every(Number.isFinite)))
  if(row.near)assert.ok(m.batches.glass&&m.goods.length)
  if(row.ground){
   // A slab under the hall alone does not cover the through road.
   const {vertices:v,count}=m.batches.pave
   for(const x of [-61,-10,22,54]){
    const p=from(s,x,-1)
    let found=false
    for(let i=0;i<count*11;i+=11){
     const u=v[i]+s.x,z=v[i+2]+s.z
     if(Math.hypot(u-p.x,z-p.z)<.61&&v[i+4]>.95&&v[i+1]>a.height(u,z))found=true
    }
    assert.ok(found,'missing setts at '+x)
   }
  }
 }
 for(const night of [false,true]){
  const ids=new Set()
  atMarket(s,night,750,(id,p,a,as)=>{
   const clothes=styleOf(as,sundayBest(as,{},id,true))
   assert.ok(clothes.includes('apron')||clothes.includes('waistcoat'))
   assert.ok(!ids.has(id))
   ids.add(id)
   assert.ok(!siteBlocked(p.x,p.y,p.z),id+' at '+JSON.stringify(p))
  },new Map())
  assert.ok(ids.size>=(night?10:40))
 }
})

test('the public lane leads through the works door and around both sides of the boiler',()=>{
 const w=new World(),a=w.atlas
 const p=from(works,11.6,20)
 p.y=a.height(p.x,p.z)
 const walk=(x,z)=>{
  const start={...p},q=from(works,x,z),n=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.17)
  for(let i=1;i<=n;i++)assert.ok(walkable(a,p,start.x+(q.x-start.x)*i/n,start.z+(q.z-start.z)*i/n,w.w.province),x+','+z)
 }
 for(const [x,z] of [[11.6,12],[9.1,10],[9.1,-6.3],[14.1,-6.3],[14.1,9.5],[12,12],[11.6,19]])walk(x,z)
 const q=from(works,11.6,1)
 assert.ok(siteBlocked(q.x,works.y,q.z))
})
test('the shunting track stays behind its fence and out of the highway',async()=>{
 const {roadAt,roadLines,track}=await import('../shared/roads.js')
 const {siteCleared}=await import('../shared/sites.js')
 const w=new World(),b=s.outer.siding
 for(const lot of s.outer.plots){
  for(const x of [-lot.w/2,0,lot.w/2])for(const z of [-lot.d/2,0,lot.d/2]){
   const p=from(lot,x,z),r=roadAt(p.x,p.z,4)
   assert.ok(!reserveAt(p.x,p.z)&&!track(p.x,p.z,0)&&(!r||roadLines[r.road].street),lot.id)
  }
 }
 for(let i=-45;i<=45;i++)for(const z of [-4.6,0,4.6]){
  const {x,z:v}=from(b,i,z)
  assert.ok(siteCleared(x,v))
  assert.ok(siteBlocked(x,w.atlas.height(x,v),v))
 }
})
test('the second street honours existing claims and leaves the first street alone',()=>{
 const land={cityPlan:6,vehicles:{},builds:[],wayGone:[market.id]}
 const b=s.outer.siding
 const w={w:{province:land},earth:[{x:b.x,z:b.z,r:3}],people:{}}
 try{
  settleCities(w,true)
  assert.ok(b.plot.gone&&s.outer.second.every(l=>l.plot.gone))
  assert.ok(!works.plot.gone&&s.street.filter(l=>!l.q).every(l=>!l.plot.gone))
  const copy=structuredClone(w)
  settleCities(w,true)
  assert.deepEqual(w,copy)
 }finally{leavePlots([])}
})

test('every Bellows Fork street joins the shared roads and carries traffic without a dead end',async()=>{
 const {roadAt,roadLines,spans,track,wagonDistance}=await import('../shared/roads.js')
 const {country,driveStep,park}=await import('../shared/driving.js')
 const {vehicle,wrap}=await import('../shared/transport.js')
 const {byRoad,progress,station,waiting}=await import('../shared/wayfarers.js')
 const w=new World(),a=w.atlas,g=country(a,w.w.province)
 const streets=roadLines.filter(r=>r[0]==='bellows')
 assert.equal(streets.length,5)
 for(const r of streets){
  const n=roadLines.indexOf(r),l=r[3],S=r.S
  // Both ends must meet another road in the shared survey.
  for(const [x,z] of [[l[0],l[1]],[l.at(-2),l.at(-1)]]){
   const hit=[...spans(x,z,1)].some(o=>o.road!==n&&o.on&&Math.hypot(x-(o.u+Math.min(1,Math.max(0,((x-o.u)*o.dx+(z-o.v)*o.dz)/o.rr))*o.dx),z-(o.v+Math.min(1,Math.max(0,((x-o.u)*o.dx+(z-o.v)*o.dz)/o.rr))*o.dz))<.3)
   assert.ok(hit,r[1]+' loose end')
  }
  assert.ok(byRoad.get(n)?.length,r[1]+' traffic')
  const point=d=>{
   const c=Math.min(r.length_,Math.max(0,d)),i=Math.max(1,S.findIndex(v=>v>=c))
   const t=(c-S[i-1])/(S[i]-S[i-1])
   return [l[2*i-2]*(1-t)+l[2*i]*t,l[2*i-1]*(1-t)+l[2*i+1]*t]
  }
  for(const kind of ['car','buggy','horse']){
   const [x0,z0]=point(1),[x1,z1]=point(5)
   const v=park(g,vehicle(100,kind,1,{x:x0,z:z0,y:a.height(x0,z0),yaw:Math.atan2(x1-x0,z0-z1)}))
   let along=0
   for(let step=0;step<900&&along<r.length_-3;step++){
    const [X,Z]=point(along+5),prevY=v.y
    driveStep(g,v,{go:v.u<7?1:0,turn:wrap(Math.atan2(X-v.x,v.z-Z)-v.yaw)*5},.1)
    assert.ok(Math.abs(v.y-prevY)<.2,r[1]+' '+kind+' step')
    const q=roadAt(v.x,v.z,8)
    assert.ok(q,r[1]+' '+kind+' off road')
    if(q.road===n)along=Math.max(along,q.at)
   }
   assert.ok(along>=r.length_-4,r[1]+' '+kind+' reached '+along+'/'+r.length_)
  }
 }
 // Mail coach on Road 43 halts at Bellows Fork going both ways and takes riders.
 const mail=byRoad.get(43).find(j=>j.role==='mail')
 for(const trip of [3,2*Math.round(mail.length/mail.leg)-3]){
  const t=trip*mail.period+5,q=station(mail,progress(mail,t))
  assert.ok(waiting(mail,t)>0&&Math.hypot(q.x-s.x,q.z-s.z)<90,'mail stop '+trip)
  assert.ok(!siteBlocked(q.x,q.y,q.z),'mail clear '+trip)
 }
 assert.ok(Number.isFinite(wagonDistance({x:s.x,z:s.z},{x:roadLines[42][3][0],z:roadLines[42][3][1]})))
 for(const b of s.extension.plots){
  for(const u of [-b.w/2,0,b.w/2])for(const v of [-b.d/2,0,b.d/2]){
   const {x,z}=from(b,u,v),r=roadAt(x,z,4)
   assert.ok(!reserveAt(x,z)&&!track(x,z,0)&&(!r||roadLines[r.road].street),b.id)
  }
  if(b.kind==='playground'){
   assert.equal(siteFloor(b.x,b.z,b.y),b.y)
   continue
  }
  if(!b.plot.floors.length)continue
  const {x,z}=from(b,0,b.d/2+1.42)
  assert.ok(siteBlocked(b.x,b.y,b.z)&&!siteBlocked(x,b.y,z),b.id)
  assert.equal(siteFloor(x,z,b.y),b.y+.36)
 }
})

test('a claim on school hill spares the adjoining cottages and survives a second load',()=>{
 const {school,chapel}=s.extension
 const cottage=s.extension.plots.find(b=>b.kind==='home')
 const buildings=[{x:school.x,z:school.z,w:4,d:4}]
 const land={cityPlan:7,vehicles:{},builds:structuredClone(buildings),wayGone:[works.id]}
 const w={w:{province:land},earth:[{x:chapel.x,z:chapel.z,r:2}],people:{}}
 try{
  settleCities(w,true)
  assert.ok(school.plot.gone&&chapel.plot.gone&&works.plot.gone)
  assert.ok(s.extension.plots.find(b=>b.kind==='playground').plot.gone)
  assert.ok(!cottage.plot.gone&&!siteBlocked(school.x,school.y,school.z))
  assert.deepEqual(land.builds,buildings)
  const copy=structuredClone(w)
  settleCities(w,true)
  assert.deepEqual(w,copy)
 }finally{leavePlots([])}
})
