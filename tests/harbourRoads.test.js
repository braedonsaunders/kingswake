import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {spans} from '../shared/roads.js'

test('the whole cartway passes the Long Wick and both wings of Crown Shore market',()=>{
 const atlas=loadAtlas()
 for(const id of ['lamp','salt']){
  const port=atlas.ports.find(p=>p.id===id),d=district(atlas,port)
  let crossed=0
  for(const s of spans(port.landX,port.landZ,160)){
   if(!s.on||s.bridge)continue
   for(const side of [-1,-.5,0,.5,1]){
    let last
    for(let k=0;k<=s.long;k+=.2){
     const x=s.u+(k*s.dx+side*s.r*s.dz)/s.long,z=s.v+(k*s.dz-side*s.r*s.dx)/s.long
     if(Math.hypot(x-port.landX,z-port.landZ)>160)continue
     const h=d.ground(x,z)
     assert.ok(!d.runner(x,z),id+' blocked on '+s.road+' at '+[x,z])
     if(last!==undefined)assert.ok(Math.abs(h-last)<.42,id+' step on '+s.road+' at '+[x,z])
     last=h
     if(!side){const p=d.local(x,z);if(d.paved(p.x,p.z))crossed+=.2}
    }
   }
  }
  assert.ok(crossed>50,id)
 }
})
