import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {country,park,driveStep} from '../shared/driving.js'
import {iceHeight,bearingIce} from '../shared/ice.js'

test('a roadster reaching a jagged shipping channel stops without a sideways kick and backs off',()=>{
 const world=new World(),w=world.w
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(world)
 const c=country(world.atlas,w.province)
 for(let x=-32834;x<-32784;x+=3){
  let z=2490
  while(z<2800&&bearingIce(world.atlas,x,z))z+=.25
  assert.ok(z<2800)
  const s=park(c,{x,z:z-8,y:iceHeight,yaw:Math.PI,kind:'car',v:13})
  let hit=false
  for(let i=0;i<90;i++){
   driveStep(c,s,i<32?{}:{brake:true},1/60)
   if(s.knock>1&&s.material==='ice')hit=true
   assert.ok(Math.abs(s.w)<.05&&Math.abs(s.r)<.05&&Math.abs(s.x-x)<.05)
  }
  assert.ok(hit&&s.z<z&&Math.abs(s.u)<.1)
  const stop=s.z
  for(let i=0;i<20;i++)driveStep(c,s,{go:-1},.1)
  assert.ok(s.z<stop-1)
 }
})
