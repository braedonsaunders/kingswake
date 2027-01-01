import {voyage,wait} from './harness.mjs'
import {thumbs,fakePad} from './gamepad.mjs'
import assert from 'node:assert/strict'
const v=await voyage('tender',({p,w})=>{
 w.time=650;p.shipless=false;p.travel=null;p.atYard=false
 Object.assign(p.ship,{active:true,anchor:true,x:4400,z:-6500,yaw:0,speed:0,sail:0,canvas:0,grace:1e9,ambush:1e9})
},{width:1280,height:720,init:fakePad})
const {page,snap}=v,pad=thumbs(page,snap)
const row=()=>page.waitForFunction(()=>kw.tender?.active,null,{timeout:5000})
try{
 await wait(1700);await snap('anchor')
 console.log(await page.locator('#nv-use').textContent({timeout:2500}))
 await v.key('KeyF');await row();await wait(700);await snap('launch')
 await wait(1600);await snap('crossing')
 await page.waitForFunction(()=>!kw.tender.active)
 await wait(450);await snap('feet')
 await v.face(Math.PI,-.12);await wait(450)
 console.log((await v.state()).prompt)
 await v.key('KeyE');await row();await wait(1250);await snap('return')
 await pad.press('A',420)
 assert.equal(await page.evaluate(()=>kw.tender.active),false)
 await v.until(s=>s.mode==='nav',3000)
 const {anchor,x,z}=await page.evaluate(()=>kw.p.ship)
 assert.ok(anchor&&Math.hypot(x-4400,z+6500)<1)
 assert.deepEqual(v.errors,[])
}catch(e){await snap('failed');throw e}finally{await v.close()}
