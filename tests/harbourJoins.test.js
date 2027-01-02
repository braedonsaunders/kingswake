import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {districtAt} from '../shared/lotDistricts.js'
import {harbourJoins} from '../tools/harbourJoins.js'
import {reserveAt} from '../shared/reserves.js'
import {lotWorld,lotPlan} from '../shared/lotPlan.js'
import {spans,track} from '../shared/roads.js'
import {district} from '../shared/streets.js'

test('fourteen harbour towns keep dry court walks and clear gardens on the way to the wards',()=>{
 const atlas=loadAtlas(),towns=new Set()
 for(const q of harbourJoins){
  const {x,z,road,set}=q,city=districtAt(x,z).city
  const name=city+' '+x+' '+z
  const town=district(atlas,atlas.ports.find(p=>p.id===city))
  const gap=Math.hypot(x-road.x,z-road.z)-set-q.d/2
  if(Math.abs(gap)<.02){
   towns.add(city)
   assert.ok(Math.hypot(x-town.port.landX,z-town.port.landZ)<410,name)
  }else{
   assert.ok(spans(road.x,road.z,.03).some(s=>Math.abs(s.r-gap)<.02),name)
  }
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const p=lotWorld(q,q.w*i/10,q.d*j/10)
   assert.ok(atlas.height(p.x,p.z)>(atlas.still(p.x,p.z)??0)+.34,name)
   assert.ok(!reserveAt(p.x,p.z)&&!town.yard(p.x,p.z)&&!track(p.x,p.z,.45),name)
  }
  for(let i=0;i<=20;i++){
   const p=lotWorld(q,0,q.d/2+(set+gap)*i/20)
   assert.ok(!town.blocked(p.x,p.z)&&atlas.height(p.x,p.z)>(atlas.still(p.x,p.z)??0)+.19,name)
  }
 }
 assert.equal(towns.size,14)
})

test('the steep banks leave the carriageway open and the soil inside the coping',async()=>{
 const {harbourBanks}=await import('../shared/harbourBanks.js')
 const {wardSolid}=await import('../shared/anchorWards.js')
 const {lotIntersects}=await import('../shared/lots.js')
 const atlas=loadAtlas()
 for(const q of harbourBanks){
  const {x,z,w,ledge}=q,y=atlas.height(x,z),name=q.city+' '+x+' '+z
  assert.ok(!lotIntersects(x,z,w/2)&&wardSolid(x,y+.1,z,.3,atlas),name)
  for(let i=-3;i<=3;i++)for(const v of [-.9,0,.9]){
   const p=lotWorld(q,w*i/6,v),h=atlas.height(p.x,p.z)
   assert.ok(!track(p.x,p.z,1)&&!reserveAt(p.x,p.z),name)
   assert.ok(h>y-1.85&&h<y+ledge-.1,name)
  }
 }
})

test('the old steps lead both ways to a street or court in all fourteen towns',async()=>{
 const {World}=await import('../server/world.js')
 const {walk}=await import('./cityProof.mjs')
 const {approaches,courtWalks,onHarbourPaving}=await import('../shared/courtWalks.js')
 const {lotAt,lotsNear}=await import('../shared/lots.js')
 const {roadAt}=await import('../shared/roads.js')
 const world=new World(),atlas=world.atlas
 world.w.time=680
 assert.equal(new Set(approaches.map(o=>o.city)).size,14)
 for(const {city,points} of approaches){
  const town=district(atlas,atlas.ports.find(p=>p.id===city))
  const first=points[0],end=points.at(-1),local=town.local(first.x,first.z)
  const name=city+' '+first.x
  assert.ok(town.decks.some(q=>['trail','bridge'].includes(q.type)&&
   Math.abs(local.x-q.x)<q.w/2+.1&&local.z<=q.front+.1&&local.z>=q.back-.1),name)
  assert.ok(roadAt(end.x,end.z)?.gap<.5||lotsNear(end.x,end.z,16).some(q=>
   Math.hypot(end.x-q.road.x,end.z-q.road.z)<.08),name)
  assert.ok(!walk(world,points).blocked,name+' uphill')
  assert.ok(!walk(world,[...points].reverse()).blocked,name+' downhill')
  const lines=courtWalks(end.x,end.z,65)
  for(let i=1;i<points.length;i++){
   const p=points[i-1],q=points[i],dx=q.x-p.x,dz=q.z-p.z
   for(let k=0;k<=20;k++){
    const x=p.x+dx*k/20,z=p.z+dz*k/20
    assert.ok(!reserveAt(x,z)&&!lotAt(x,z,1.32),name)
    assert.ok(onHarbourPaving(city,x,z),name)
   }
   assert.ok(track(p.x+dx/2,p.z+dz/2)||lines.some(([x,z,u,v])=>x===p.x&&z===p.z&&u===dx&&v===dz),name)
  }
 }
})

test('every open door on a harbour join can be reached and left again past the old yards',async()=>{
 const {World}=await import('../server/world.js')
 const {walk}=await import('./cityProof.mjs')
 const {lotAt}=await import('../shared/lots.js')
 const world=new World(),blocked=[]
 world.w.time=680
 for(const {x,z} of harbourJoins){
  const lot=lotAt(x,z),plan=lotPlan(lot)
  if(!plan.enter)continue
  const step=lotWorld(lot,0,lot.d/2+plan.ramp.d+.2),inside=lotWorld(lot,0,lot.d/2-1)
  const run=walk(world,[lot.road,step,inside,step,lot.road])
  if(run.blocked)blocked.push({city:lot.city,id:lot.id,at:run.blocked})
 }
 assert.deepEqual(blocked,[])
})
