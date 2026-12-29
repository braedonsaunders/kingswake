import test from 'node:test'
import assert from 'node:assert/strict'
import {vessel,specs,sailing,drive,hulls} from '../shared/navy.js'
import {fend} from '../shared/fending.js'

const back=(hull,seconds,each)=>{
 const s=Object.assign(vessel(1,{id:'west',x:0,z:0,yaw:0},hull),{active:true,anchor:false,sail:0,oars:-1}),h=specs(s)
 for(let i=1;i<=seconds*20;i++){const q=drive(s,h,sailing(s,i*.05,h),0,.05);s.x=q.x;s.z=q.z;each?.(s,h)}
 return s
}
test('every ship can back out of a berth: ten metres in five seconds, and never faster than she sails',()=>{
 for(const hull of Object.keys(hulls)){
  const s=back(hull,5),h=specs(s)
  assert.ok(s.z>10,hull+' made only '+s.z.toFixed(1)+' m')
  assert.ok(-s.speed<h.speed*.6,hull+' goes astern too fast')
 }
})
test('rubbing along a pier on the way out hardly slows her',()=>{
 // A long wall down her left side, with her planks against it.
 const free=-back('liner',6).speed,wall=specs(back('liner',.05)).B/2
 const s=back('liner',6,(s,h)=>fend([{x:-wall-1.9,z:0,w:2,d:200,a:0}],s,h))
 assert.ok(-s.speed>free*.7,'only '+(-s.speed).toFixed(1)+' of '+free.toFixed(1))
})
