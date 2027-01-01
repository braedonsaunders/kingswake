import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
const v=await voyage('posture',({p,ashore})=>{
 p.shipless=false;ashore(-21000,383)
},{init:fakePad})
try{
 const {page,snap,until,key,state}=v
 await wait(800)
 const at=n=>until(s=>(s.travel?.posture||0)===n,3500)
 const {press,push}=thumbs(page,snap)
 await press('A')
 await snap('standing')
 await key('KeyV',410);await at(1);await snap('duck')
 await key('KeyV');await at(0)
 await press('B',1100);await at(2);await snap('prone')
 const q=(await state()).travel
 await push('L',0,-1,790)
 const t=(await at(2)).travel,d=Math.hypot(q.x-t.x,q.z-t.z)
 assert(d>.12&&d<1.55,'crawl distance '+d)
 await press('B');await at(0)
 const before=(await state()).travel
 await press('B');await wait(620)
 const now=(await at(0)).travel
 assert(Math.hypot(before.x-now.x,before.z-now.z)>.65,'tap did not dodge')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
