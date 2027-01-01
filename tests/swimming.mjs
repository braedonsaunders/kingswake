import {testLake} from './harness.mjs'
// Chrome against a disposable lake only. Covers swimming, diving, salvage and climbing out again.
import {atPier,face} from './castOff.mjs'
import {portFinds} from '../shared/dives.js'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT
if(out)mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const {url,close}=await testLake(browser,'Maren')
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
  await page.keyboard.down(k)
  try{await wait(fn)}finally{await page.keyboard.up(k)}
  await page.waitForTimeout(245)
 }
 await page.goto(url)
 await page.fill('#pass','red canoe')
 await page.fill('#name','Maren')
 await page.click('#start-btn')
 await atPier(page)
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(720,405)
 // Walk along the pier until the chest is abeam, then leap over the edge.
 const chest=portFinds.find(o=>o.id==='west'),{yaw}=(await state()).player.ship
 await face(page,yaw,0)
 await travel('w',({travel:q})=>(chest.x-q.x)*Math.sin(yaw)-(chest.z-q.z)*Math.cos(yaw)<.4)
 const p=(await state()).travel,bearing=Math.atan2(chest.x-p.x,p.z-chest.z)
 await face(page,bearing,0)
 await page.keyboard.down('w')
 try{
  await page.waitForTimeout(1150);await page.keyboard.press('Space',{delay:220})
  await wait(({travel:q})=>q.swim&&Math.hypot(q.x-chest.x,q.z-chest.z)<.8)
 }finally{await page.keyboard.up('w')}
 await face(page,bearing,-.71)
 // Depth starts at the swimmer's resting position, already below the
 // surface. Dive right to the bed, over 3.6 metres below lake level.
 await travel('x',o=>o.travel.y< -3.6&&o.swim.depth===o.swim.floor)
 await wait(o=>o.prompt.includes('pilot'))
 await snap('pilot')
 await key('e')
 await wait(o=>o.salvage?.west)
 await travel('Space',o=>o.swim.depth<.03)
 await face(page,bearing+Math.PI,.1)
 await travel('w',o=>o.prompt.includes('Climb up'))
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
  console.log(await page.evaluate(()=>{if(!window.render_game_to_text)return;const o=JSON.parse(render_game_to_text());return [o.travel,o.prompt,o.swim]}))
  if(out)await page.screenshot({path:out+'/problem.jpg'})
 }
 throw e
}finally{await close()}
