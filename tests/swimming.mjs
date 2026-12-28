// Chrome against a disposable lake only. Covers swimming, diving, salvage and return to a skiff.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT
if(out)mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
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
 await page.click('[data-do="new"]')
 await page.fill('#name','Maren')
 await page.evaluate(()=>{sessionStorage.kwFrom='home'})
 await page.click('#start-btn')
 await wait(o=>o.mode==='play')
 await page.mouse.click(720,405)
 await travel('w',o=>o.player.z<24)
 await travel('d',o=>o.player.x>3.74)
 await travel('w',o=>o.player.z<10.9)
 await wait(o=>o.swim?.active)
 await snap('surface')
 await page.evaluate(()=>{
  const p=JSON.parse(render_game_to_text()).player
  const yaw=Math.atan2(4.5-p.x,p.z-9.2)
  document.dispatchEvent(new PointerEvent('pointermove',{movementX:Math.round((yaw-p.yaw)/.0021),movementY:Math.round((p.pitch+.67)/.0021)}))
 })
 await travel('x',o=>o.swim.submerged&&o.swim.depth>=Math.min(o.swim.floor-.01,1.4))
 await snap('dive')
 const deep=await wait(o=>o.prompt.includes('ferryman'))
 assert.ok(deep.swim.air<20)
 await key('e')
 await wait(o=>o.salvage?.ferry)
 await snap('salvage')
 await travel('Space',o=>o.swim.depth<.03)
 await key('e')
 await wait(o=>o.player.boat&&!o.swim.active)
 await snap('skiff')
 await key('e')
 await wait(o=>!o.player.boat&&o.swim.active)
 // The province pier is not aligned with the compass. Exit on its long
 // side by the pilot's float, then climb back between two mooring posts.
 await key('n')
 await wait(o=>o.nav?.page==='yard')
 await page.click('[data-nav="ashore"]')
 await wait(o=>o.travel&&o.mode==='play')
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
 await travel('w',o=>o.travel.z<376)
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
 console.log('PASS walk into lake, tread, dive, air, chest, ascend, board, disembark, West Reach dive, climb onto pier')
}catch(e){
 const page=browser.contexts()[0]?.pages()[0]
 if(page){
  console.log(await page.evaluate(()=>{const o=JSON.parse(render_game_to_text());return [o.player.x,o.player.y,o.player.z,o.player.yaw,o.player.pitch,o.prompt,o.swim]}))
  if(out)await page.screenshot({path:out+'/problem.jpg'})
 }
 throw e
}finally{await browser.close()}
