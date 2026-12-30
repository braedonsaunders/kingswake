// Cuts every corner between the dock and the quay, at a walk and at a run, and
// never ends up in the lake. A jump still does. node tests/quay.mjs
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
let d
const v=await voyage('quay',({world,p,ashore})=>{
 const port=world.atlas.ports.find(q=>q.id==='west');d=district(world.atlas.source||world.atlas,port)
 const q=d.world(1.5,15);ashore(q.x,q.z,d.ground(q.x,q.z),port.yaw||0);p.places=['west','west-bay'];p.god=true
},{width:960,height:600,quality:'low'})
try{
 await v.until(s=>s.mode==='play',60000);await wait(1200)
 // Reset between runs. The cargo stacks on the quay block the direct
 // route back. Every corner, the edge and the jump still use real keys.
 const reset=async z=>{
  const start=d.world(0,z)
  await v.page.evaluate(()=>kwSend('soar',{op:'up'}))
  await wait(250)
  await v.page.evaluate(q=>kwSend('soar',{op:'land',...q}),{...start,yaw:d.yaw})
  await v.until(({travel:q})=>q&&!q.swim&&Math.hypot(q.x-start.x,q.z-start.z)<.6,4000)
  await wait(240)
 }
 const at=async()=>{const {travel:q}=await v.state();return {...d.local(q.x,q.z),swim:q.swim,y:q.y}}
 let wet=0,n=0
 for(const side of [1,-1])for(const run of [false,true])for(const [a,b] of [[14,9.4],[12.4,7.8],[11.4,8.9]]){
  if(n)await reset(15)
  else{const p=d.world(0,15);await v.walk(p.x,p.z,{near:.6,t:9000})}
  const from=d.world(side*2.6,a);await v.walk(from.x,from.z,{near:.8,t:5000})
  const to=d.world(side*7.5,b-1.8),q=(await v.state()).travel
  await v.face(Math.atan2(to.x-q.x,q.z-to.z));if(run)await v.page.keyboard.down('ShiftLeft')
  await v.page.keyboard.down('KeyW');await wait(run?1100:1700);await v.page.keyboard.up('KeyW');await v.page.keyboard.up('ShiftLeft')
  const s=await at();n++;if(s.swim||s.y<.5){wet++;console.log('in the lake',side,run,a,b,JSON.stringify(s));await v.snap('wet'+n);break}
  if(n===1||n===5)await v.snap('corner'+n)
 }
 console.log(n,'corners cut,',wet,'swims')
 // Straight at the edge, and then over it on purpose.
 if(!wet){
  await reset(18);const q=(await v.state()).travel,to=d.world(12,18);await v.face(Math.atan2(to.x-q.x,q.z-to.z))
  await v.page.keyboard.down('KeyW');await wait(1800);let s=await at();console.log('held at the edge',JSON.stringify(s));assert(!s.swim)
  await v.page.keyboard.press('Space',{delay:220});await wait(1500);await v.page.keyboard.up('KeyW');s=await at();console.log('jumped',JSON.stringify(s));assert(s.swim)
 }
 assert.equal(wet,0);assert.equal(n,12);assert.deepEqual(v.errors,[]);console.log('ok quay')
}finally{await v.close?.()}
