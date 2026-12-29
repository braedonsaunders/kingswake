import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('bottle',({w,p,ashore})=>{
 w.time=680;p.first={s:9}
 ashore(-12000,-2000,-.55)
 p.travel.swim=true;p.travel.depth=0;p.district=''
 w.province.drift=[{id:'message',k:'bottle',x:-12000,z:-2002,t:960,a:0}]
},{width:1280,height:720})
try{
 await v.page.waitForFunction(()=>document.querySelector('#prompt').innerText.includes('Pick up bottle'),null,{timeout:6000})
 await wait(800);await v.snap('reach')
 await v.key('KeyE')
 await v.page.waitForFunction(()=>!kw.w.province.drift.length)
 await wait(500);await v.snap('read')
 assert.match(await v.page.locator('body').innerText(),/letter in a bottle|treasure map/i)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
