import {test} from 'node:test'
import assert from 'node:assert/strict'
import {enrol} from '../src/crowd.js'
import {streetSpace} from '../src/streetSpace.js'

test('a walker, visitor, ferry passenger, and two people trying to stand in the same spot share the street',()=>{
 const d={world:(x,z)=>({x:x+50,z}),local:(x,z)=>({x:x-50,z}),level:()=>1,blocked:(x,z)=>z<-.1}
 const people=[{group:{visible:true,position:{x:0,y:1,z:0}}}]
 const leave=enrol({group:{visible:true},at:()=>({x:50.6,y:1,z:0})})
 const passenger={shown:true,x:49.4,y:1,z:0}
 try{
  const space=streetSpace({d,people},{people:[passenger]}),pair=[{},{}]
  for(let i=0;i<100;i++){
   space.begin()
   const used=[[0,0],[.6,0],[-.6,0]]
   for(const h of pair){
    space.neighbours(0,1,0);space.place(h,0,0,Math.PI,.05)
    const {dx:x,dz:z}=h
    assert.ok(!d.blocked(x+50,z))
    for(const [u,v] of used)assert.ok(Math.hypot(x-u,z-v)>.57)
    if(h.seen)assert.ok(Math.hypot(x-h.x,z-h.z)<.1)
    Object.assign(h,{seen:true,x,z});used.push([x,z]);space.add(x,1,z)
   }
  }
 }finally{leave()}
})
