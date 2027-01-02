import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {districtAt} from '../shared/lotDistricts.js'
import {harbourJoins} from '../shared/harbourJoins.js'
import {reserveAt} from '../shared/reserves.js'
import {lotWorld} from '../shared/lotPlan.js'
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
