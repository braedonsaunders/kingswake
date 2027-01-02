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
