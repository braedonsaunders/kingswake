import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {poseOf} from '../server/steamers.js'
import {toWorld,Y2} from '../shared/steamDeck.js'
const v=await voyage('paddle',({world,p,w})=>{
 const id='augusta';w.time=560;p.first={s:3};p.tool='hands';p.district=''
 const s=poseOf(world,id),x=0,z=-6.45,y=Y2
 p.travel={...toWorld(s,x,z),y,deck:{id,x,z,y,yaw:0},yaw:s.yaw+0,pitch:-.21,steps:0};p.line={paid:id}
},{width:1280,height:720,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 await page.evaluate(()=>{const l=window.kw.steam,o=l.camera;l.camera=(c,...a)=>{window.__eye=c;return o(c,...a)}})
 const read=()=>page.evaluate(()=>{const {w,walker:q}=window.kw;return {deck:q.deck,...w.province.steam.augusta?.drive}})
 await pad.down('A',0);await wait(450);await snap('enter')
 await pad.press('X');await wait(550)
 const start=await read();console.log(start,v.errors.slice(0,2));assert.ok(start.pilot)
 await pad.push('L',.8,-.6,1800);await snap('steer')
assert.match(await page.locator('body').innerText(),/Hold A to stop · X to leave/i)
 const turn=await read();console.log(turn)
 const eyes=()=>page.evaluate(()=>{const c=window.__eye,s=window.kw.steamers.list.find(l=>l.s.id==='augusta').at;return {far:Math.hypot(c.position.x-s.x,c.position.z-s.z),y:c.position.y}})
 const out=await eyes();console.log(out);assert.ok(out.far>45&&out.y>14)
 await pad.press('R3');await wait(900);const near=await eyes();assert.ok(near.far<14);await snap('inside')
 await pad.press('R3');await wait(1200)
 assert.ok(Math.abs(turn.yaw-start.yaw)>.03)
 await pad.press('A',3200);await wait(320)
 assert.ok(Math.abs((await read()).v)<.1)
 await page.keyboard.down('s');await wait(1100);await page.keyboard.up('s')
 await snap('reverse');assert.ok((await read()).v<-.4)
 await pad.press('X');await wait(500)
 assert.ok(!(await read()).pilot)
 await wait(700);assert.ok((await eyes()).far<14);await snap('left')
 // Free to walk about again, out through the door.
 const stood=(await read()).deck;await pad.push('L',0,1,1300);const walked=(await read()).deck
 assert.ok(Math.hypot(walked.x-stood.x,walked.z-stood.z)>1,JSON.stringify([stood,walked]));await snap('walked')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
