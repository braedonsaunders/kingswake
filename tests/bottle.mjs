import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {thumbs,fakePad} from './gamepad.mjs'
import {launch} from '../shared/skiffs.js'
const row=process.env.ROW==='1'
const v=await voyage('bottle',({w,p,ashore})=>{
 w.time=680;p.shipless=false
 ashore(-12000,-2000,-.55)
 p.district=''
 if(row){
  w.province.skiffs={west:{...launch(-12000,-2000,0),at:w.time}}
  Object.assign(p.travel,{row:'west',seat:0})
 }else Object.assign(p.travel,{swim:true,depth:0})
 w.province.drift=[{id:'message',k:'bottle',x:-12000,z:row?-2003.8:-2002,t:960,a:0}]
},{width:1280,height:720,init:row?fakePad:undefined})
try{
 await v.page.waitForFunction(()=>document.querySelector('#prompt').innerText.includes('Pick up bottle'),null,{timeout:6000})
 const pad=row&&thumbs(v.page,v.snap)
 if(row){
  await pad.press('R3')
  assert.equal(await v.page.evaluate(()=>kw.walker.row),'west')
 }
 await wait(800);await v.snap('reach')
 if(row)await pad.press('X',220)
 else await v.key('KeyE')
 await v.page.waitForFunction(()=>!kw.w.province.drift.length,null,{timeout:5000})
 await wait(500);await v.snap('read')
 assert.match(await v.page.locator('body').innerText(),/letter in a bottle|treasure map/i)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
