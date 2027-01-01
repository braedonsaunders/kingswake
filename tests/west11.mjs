process.env.VITE_DIAG="1"
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import assert from 'node:assert/strict'
let d
const v=await voyage('west11',({ashore,w,p,world})=>{
 d=district(world.atlas,world.atlas.ports.find(o=>o.id==='west'))
 const pt=d.world(0,36)
 ashore(pt.x,pt.z,1.4,-d.yaw)
 w.time=0;p.shipless=false
},{width:1280,height:720,options:{flying:true}})
try{
 const {page}=v
 await v.key('F2')
 async function look(name,time,x,z,h,a,b=0,month=0){
  await page.evaluate(o=>{
   kwSend("season",{op:"preview",month:o.month})
   kw.framesSeen=0;kw.night.pose=c=>{
    kw.framesSeen++
    kw.w.time=o.time
    c.position.set(o.x,o.h,o.z);c.rotation.set(o.b,o.a,0,'YXZ')
    return false
   }
  },{...d.world(x,z),h,time,a:-d.yaw-a,b,month})
  await page.waitForFunction(()=>kw.framesSeen>9)
  await wait(name==='dawn'||month?3400:1800);await v.snap(name)
 }
 await look('dawn',0,0,36,3.07,.19,.06)
 await look('water',80,2.2,32.5,3.22,2.16,-.41)
 await look('hull',80,2.6,39,3.23,2.6,-.63)
 await look('inn',430,-13,8,4,0,.19)
 await look('tap',430,-13.3,.6,3.76,0)
 await look('hall',550,-3,-56.5,8.82,0)
 await look('winter',550,0,25,6,0,0,1)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
