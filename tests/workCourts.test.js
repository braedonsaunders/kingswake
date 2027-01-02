import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {approaches} from '../shared/courtWalks.js'
import {lotsNear,lotById,lotCleared,setLotExclusions} from '../shared/lots.js'
import {lotBlocked} from '../shared/lotRules.js'
import {backlot,behind,yardBlocked,yardHeight,yardClearance} from '../shared/backlots.js'
import {courtMap} from '../shared/courtMap.js'
import {courtKey,courtStride,parcel} from '../shared/workCourts.js'
import {dayRounds} from '../shared/lotRounds.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'
import {Mason} from '../src/portsMason.js'
import {backyard} from '../src/lots/backyards.js'

const land=loadAtlas(),entries=Object.entries(courtMap)
test('all fourteen cities have working courts clear of the real communities, streets and door walks',()=>{
 const cities=new Set(),sites=new Set(),types=new Set()
 let checks=0
 for(const [id,codes] of entries){
  const q=lotById(id)
  assert.ok(q,id)
  cities.add(q.city)
  const plan=backlot(q)
  for(const key of codes){
   const {x,z,size,walk}=parcel(q,key)
   assert.equal(courtKey(q,x,z,size)+walk*courtStride,key)
   const site=x+z*131072
   assert.ok(!sites.has(site),id)
   sites.add(site)
  }
  for(const o of plan.items){
   if(!o.court)continue
   types.add(o.type)
   const floor=yardHeight(land,q,o)
   if(!floor)continue
   assert.ok(yardClearance(o.x,o.z,.4),id)
   if(o.h)assert.ok(yardBlocked(land,o.x,floor.y,o.z,.3,1.7),id+' '+o.type)
   for(const u of [-.5,0,.5])for(const t of [-.5,0,.5]){
    const p=behind(q,o.u+u*o.w,o.t+t*o.d)
    assert.ok(!reserveAt(p.x,p.z)&&!lotCleared(p.x,p.z,.1)&&!track(p.x,p.z,1.25),id)
    checks++
   }
  }
 }
 assert.equal(cities.size,14)
 assert.ok(sites.size>30000&&checks>800000)
 for(const key of ['cart','stable','hay','pins','vat','run','apple','frame','fruit'])assert.ok(types.has(key),key)
})

test('work shifts and ninepins run from the threshold through clear bends to distinct stations',()=>{
 let workers=0,kids=0
 const stations=new Set()
 for(const [id,keys] of entries){
  const key=keys.find(k=>k>=courtStride)
  if(!key)continue
  const q=lotById(id),c=parcel(q,key),kid=c.kind==='game'
  const p={seed:q.seed,kid,member:kid?2:0}
  const job=dayRounds(p,q,{}).filter(t=>t.job==='work').at(-1)
  const at=job.route.end
  assert.ok(Math.hypot(at.x-c.x,at.z-c.z)<2,id)
  const mark=at.x+','+at.z
  assert.ok(!stations.has(mark))
  stations.add(mark)
  for(const {a,b,d} of job.route.edges.slice(1)){
   const n=Math.ceil(d/.45)
   for(let i=1;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!lotBlocked(land,x,land.height(x,z),z,.4,1.75),id)
   }
  }
  if(kid)kids++
  else workers++
 }
 assert.ok(workers>3000&&kids>0)
})

test('a claim takes out the shared work site and its job together',()=>{
 const [id,codes]=entries.find(([,codes])=>codes.some(k=>k>=courtStride))
 const q=lotById(id),c=parcel(q,codes.find(k=>k>=courtStride))
 const p={seed:q.seed,kid:c.kind==='game',member:c.kind==='game'?2:0}
 function atWork(){return dayRounds(p,q,{}).filter(t=>t.job==='work').at(-1).route.end}
 const start=atWork()
 try{
  setLotExclusions([{x:c.x,z:c.z,r:.6}])
  assert.ok(!backlot(q)?.parcels?.some(a=>a.x===c.x&&a.z===c.z))
  assert.notDeepEqual(atWork(),start)
 }finally{setLotExclusions([])}
 assert.deepEqual(atWork(),start)
})

test('every craft has a sound winter and summer kit at both distances',()=>{
 const seen=new Set()
 for(const [id,keys] of entries){
  const q=lotById(id)
  for(const k of keys){
   const {kind}=parcel(q,k)
   if(seen.has(kind)||kind==='path')continue
   seen.add(kind)
   for(const near of [true,false])for(const winter of [true,false]){
    const m=new Mason()
    backyard(m,q,{height:()=>5},near,winter)
    for(const b of Object.values(m.batches))assert.ok(b.vertices.subarray(0,b.count*11).every(Number.isFinite),kind)
    if(winter)assert.ok(!m.batches.washing,kind)
   }
  }
 }
})

test('no new work takes space on the old stair approaches, including either verge',()=>{
 for(const {points,city} of approaches){
  const lots=lotsNear(points[0].x,points[0].z,148)
  for(const q of lots)for(const o of backlot(q)?.items||[]){
   if(!o.court)continue
   const safe=1.85+Math.hypot(o.w,o.d)/2
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*4)
    for(let j=0;j<=n;j++)assert.ok(Math.hypot(o.x-a.x-(b.x-a.x)*j/n,o.z-a.z-(b.z-a.z)*j/n)>=safe,city+' '+q.id)
   }
  }
 }
})
