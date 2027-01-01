import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {thumbs,fakePad} from './gamepad.mjs'
import {district} from '../shared/streets.js'
import {vendorsOf,townKey} from '../shared/citizens.js'
let yaw,key
const v=await voyage('citizens',({world,p,w,ashore})=>{
 const d=district(world.atlas.source,world.atlas.ports[0]),vendors=vendorsOf(d)
 const {x,y,z}=vendors.find(q=>q.angler),at=d.world(x,z),q=d.world(x,z-.95)
 key=townKey(d.port.id,d.npc.length+d.paths.length)
 yaw=Math.atan2(at.x-q.x,q.z-at.z)
 ashore(q.x,q.z,y,yaw);w.time=580;p.shipless=false;p.tool='sword'
},{width:1280,height:720,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 await v.face(yaw,-.32);await pad.down('RT',0);await wait(600)
 const read=()=>page.evaluate(k=>{const {p,w,walker:q}=window.kw;return [p.tool,q.x,q.z,q.yaw,p.justice?.charge,w.province.casualties?.[k]?.hp,w.province.bodies?.map(b=>b.actor)]},key)
 if((await read())[0]==='hands'){await page.keyboard.press('r');await wait(230)}
 console.log(await read());await snap('before')
 // Keep the second cut on the heels of the first. A screenshot between
 // trigger presses used to give the angler time to run out of reach.
 await Promise.all([pad.press('RT',690),(async()=>{
  await page.waitForFunction(k=>kw.w.province.casualties?.[k]?.hp>0,key,{timeout:2500})
  await snap('alarm');console.log(await read())
 })()])
 await wait(600);await snap('after');console.log(await read())
 console.log(v.errors.slice(0,2))
 assert.ok((await read())[6]?.includes(key));assert.deepEqual(v.errors,[])
}finally{await v.close()}
