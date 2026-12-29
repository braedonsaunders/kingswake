import {voyage,wait} from './harness.mjs'
import {around,whereAt} from '../shared/traffic.js'
import {fakePad,thumbs} from './gamepad.mjs'
import assert from 'node:assert/strict'
const {sin,cos,hypot}=Math
let target
const v=await voyage('helmUse',({world,p,w})=>{
 w.time=700;p.first={s:5};p.travel=null;p.atYard=false
 const boat=around(world.atlas,w.time,-21800,900,5000).find(o=>{
  if(o.k!=='pedlar')return false
  const q=whereAt(o,w.time),c=whereAt(o,w.time+25)
  return world.atlas.height(q.x+sin(q.yaw)*51,q.z-cos(q.yaw)*51)<-4&&Math.abs(c.yaw-q.yaw)<.24&&q.speed>1.3
 })
 const q=whereAt(boat,w.time);target=boat.id
 Object.assign(p.ship,{active:true,anchor:true,x:q.x+sin(q.yaw)*51,z:q.z-cos(q.yaw)*51,yaw:q.yaw+Math.PI,speed:0,sail:0,canvas:0})
},{width:1300,height:765,init:fakePad})
const {page,snap}=v,pad=thumbs(page,snap)
const look=()=>page.evaluate(id=>{
 const g=window.kw,s=g.p.ship,l=g.traffic.live.get(id)
 return {d:l?Math.hypot(l.x-s.x,l.z-s.z):null,text:document.querySelector('#nv-use')?.innerText}
},target)
try{
 await wait(1200)
 let far=await look()
 console.log('far',far)
 assert(far.d>36&&!far.text?.includes('floating shop'))
 await snap('far')
 await page.waitForFunction(()=>/floating shop/i.test(document.querySelector('#nv-use')?.innerText),null,{timeout:22000})
 const near=await look();console.log('near',near)
 assert(near.d<=36.5)
 await snap('near')
 await pad.press('A');await pad.push('R',1,0,700)
 await wait(350)
 const turned=await look();console.log('turned',turned)
 assert(!turned.text?.includes('floating shop'))
 await snap('turned')
 assert.deepEqual(v.errors,[])
}catch(e){console.log(await look(),v.errors.map(String).slice(0,3));await snap('failure');throw e}
finally{await v.close()}
