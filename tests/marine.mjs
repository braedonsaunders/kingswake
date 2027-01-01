import {district} from '../shared/streets.js'
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {trafficNear,damageBoat} from '../server/marine.js'
let yaw,pitch
const v=await voyage('marine',({world,p,w})=>{
 w.time=660;p.shipless=false;p.gear.pistol=true;p.tool='pistol';p.loaded={pistol:true}
 p.belt=['axe','pick','shovel','sword','pistol','hammer',null,'lantern']
 const q=p.travel,s=trafficNear(world,q).find(b=>b.key==='pwest.0')
 const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west'))
 Object.assign(q,d.world(-3.38,30.1))
 damageBoat(world,p,{s,x:s.x,z:s.z},38)
 delete p.justice
 yaw=q.yaw=Math.atan2(s.x-q.x,q.z-s.z)
 pitch=q.pitch=Math.atan2(.68-q.y-1.58,Math.hypot(s.x-q.x,s.z-q.z))
},{width:1280,height:720,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 await v.key('Digit5');await wait(270);await v.face(yaw,pitch)
 await pad.down('LT',1);await wait(550);await snap('aim')
 await pad.press('RT',140);await pad.down('LT',0);await wait(650)
 await snap('hit')
 const result=await page.evaluate(()=>{const {w,p}=window.kw;return {sea:w.province.damageAtSea,level:p.justice?.level,tool:p.tool,loaded:p.loaded}})
 console.log(result)
 assert.equal(result.loaded.pistol,5)
 assert.ok(result.sea['pwest.0'].sunk);assert.equal(result.level,3)
 await wait(1350);await snap('sinking');await wait(7550);await snap('salvage')
 assert.equal(v.errors.length,0)
}finally{await v.close()}
