import test from 'node:test'
import assert from 'node:assert/strict'
import {marketOrigin} from '../shared/anchorWards.js'
import {lotLocal} from '../shared/lotPlan.js'
import {roadMap} from '../src/roads.js'

test('Anchor Market flags reach the four rotated corners on foot and in flight',()=>{
 const m=roadMap(),{roadbed,roadCentre}=m.uniforms
 const {width:n,data}=roadbed.value.image
 m.update(marketOrigin.x+32,marketOrigin.z-18)
 const c=roadCentre.value
 for(const far of [false,true]){
  const scale=far?5:.5,x=far?c.z:c.x,z=far?c.w:c.y
  let corners=0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const p=lotLocal(marketOrigin,x+(i+.5-n/2)*scale,z+(j+.5-n/2)*scale)
   if(Math.max(Math.abs(p.x),Math.abs(p.z))>25.5-scale*.5)continue
   if(Math.min(Math.abs(p.x),Math.abs(p.z))>17)corners++
   const k=4*(i+(j+(far?n:0))*n)
   assert.equal(data[k+2],255,JSON.stringify({far,...p}))
   assert.equal(data[k],255)
   if(!far)assert.ok(data[k+3]>=24)
  }
  assert.ok(corners>=4)
 }
 roadbed.value.dispose()
})
