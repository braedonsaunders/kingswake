// Chrome against a disposable lake only. Covers swimming, diving, salvage and climbing out again.
import {skipOpening} from './skipOpening.mjs'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT
if(out)mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 const errors=[]
 page.on('pageerror',e=>{if(/WebSocket/.test(e.message))return;console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text()))errors.push(m.text())})
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const snap=async name=>{
  if(out)await page.screenshot({path:out+'/'+name+'.jpg',quality:92})
 }
 const wait=async fn=>{
  for(let i=0;i<116;i++){
   const s=await state()
   if(fn(s))return s
   await page.waitForTimeout(70)
  }
  const s=await state()
  throw Error([fn,s.mode,s.page,s.nav?.page,JSON.stringify(s.nav?.aim),errors.join()].join(' '))
 }
 const key=k=>page.keyboard.press(k)
 const travel=async(k,fn)=>{
  await page.keyboard.down(k);await wait(fn);await page.keyboard.up(k)
  await page.waitForTimeout(245)
 }
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 await page.fill('#pass','red canoe')
 await page.fill('#name','Maren')
 await page.click('#start-btn')
 await wait(o=>o.travel&&o.mode==='play')
 await skipOpening(page)
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(720,405)
 const face=async(yaw,pitch)=>{
  await page.waitForTimeout(280)
  await page.evaluate(([yaw,pitch])=>{
   const p=JSON.parse(render_game_to_text()).travel
   document.dispatchEvent(new PointerEvent('pointermove',{movementX:0,movementY:0}))
   document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round((yaw-p.yaw)/.0021),movementY:Math.round((p.pitch-pitch)/.0021)}))
  },[yaw,pitch])
 }
 await face(0,0)
 // Nobody walks off a quay by accident. It takes a leap.
 await page.keyboard.down('w');await page.waitForTimeout(1900);await page.keyboard.press('Space',{delay:220})
 await wait(o=>o.travel.z<376);await page.keyboard.up('w')
 await face(0,-.71)
 await travel('x',o=>o.swim.depth>3.6)
 await wait(o=>o.prompt.includes('pilot'))
 await snap('pilot')
 await key('e')
 await wait(o=>o.salvage?.west)
 await travel('Space',o=>o.swim.depth<.03)
 await face(Math.PI,.1)
 await travel('w',o=>o.prompt.includes('Pull up'))
 await snap('edge')
 await key('e')
 await wait(o=>!o.swim.active&&o.travel.y>1)
 await page.waitForTimeout(340)
 await snap('pull')
 await page.waitForTimeout(690)
 await snap('pier')
 assert.equal((await state()).travel.swim,false)
 assert.deepEqual(errors,[])
 console.log('PASS walk into lake, dive, chest, ascend, climb onto pier')
}catch(e){
 const page=browser.contexts()[0]?.pages()[0]
 if(page){
  console.log(await page.evaluate(()=>{const o=JSON.parse(render_game_to_text());return [o.travel,o.prompt,o.swim]}))
  if(out)await page.screenshot({path:out+'/problem.jpg'})
 }
 throw e
}finally{await browser.close()}
