import {testLake} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {atPier,castOff,face} from './castOff.mjs'
import {skipOpening} from './skipOpening.mjs'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'output/sea'
mkdirSync(out,{recursive:true})
const errors=[]
const browser=await chromium.launch({channel:'chrome',headless:true})
const {url,close}=await testLake(browser,'Ross','June')
let page
try{
 page=await browser.newPage({viewport:{width:1536,height:900}})
 page.setDefaultTimeout(32000)
 page.on('pageerror',e=>{if(/WebSocket/.test(e.message))return;errors.push(e.message);console.log(e.stack.slice(0,780))})
 page.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text()))errors.push(m.text());if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,850))})
 await page.goto(url)
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const until=async(fn,t=32000)=>{
  await page.waitForFunction(()=>!!window.render_game_to_text)
  const end=Date.now()+t
  while(Date.now()<end){
   const data=await state()
   if(fn(data))return data
   await page.waitForTimeout(140)
  }
  const o=await state()
  throw Error('timeout '+fn+' '+JSON.stringify([o.mode,o.page,o.travel,o.nav?.page,o.nav?.ship?.active,o.player?.atYard,o.district,o.prompt]))
 }
 const key=k=>page.keyboard.press(k)
 const snap=async name=>{
  await page.waitForTimeout(530)
  await page.screenshot({path:out+'/'+name+'.jpg',quality:94})
 }
 await page.fill('#pass','red canoe')
 await page.fill('#name','Ross')

 await page.click('#start-btn');await atPier(page,true)
 await until(o=>o.nav?.page==='yard')
 await snap('yard')
 await page.click('[data-nav="ashore"]')
 await until(o=>o.mode==='play'&&o.district==='west'&&o.travel)
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(700,430)
 assert.ok(Math.abs((await state()).travel.pitch)<.25,'landing camera should face the pier')
 await snap('west')
 await key('F2')
 await page.waitForSelector('body.clean-view')
 await snap('harbor')
 await key('F2')
 assert.equal(await page.locator('body.clean-view').count(),0)
 if(process.env.CREW){
  const guest=await browser.newPage({viewport:{width:1280,height:800}})
  guest.on('pageerror',e=>errors.push(e.message))
  try{
   await guest.goto(page.url())
   await guest.fill('#pass','red canoe')
   await guest.fill('#name','June')
   await guest.click('#start-btn')
   await guest.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play')
   await skipOpening(guest)
   const crew=await until(o=>o.players.length===2)
   const friend=await guest.evaluate(()=>JSON.parse(window.render_game_to_text()))
   assert.equal(friend.district,'west')
   const d=Math.hypot(friend.travel.x-crew.travel.x,friend.travel.z-crew.travel.z)
   assert.ok(d>.8&&d<3.1)
   await guest.screenshot({path:out+'/crew.jpg',quality:93})
   console.log('PASS new crew member joins the pier',d.toFixed(2),'m away')
  }finally{await guest.close()}
  await until(o=>o.players.length===1)
 }
 if(!process.env.SKIP_BOOK){
  // The gangway is just behind Osric. Face him from the pier.
  const {travel:q}=await state(),at=townSpot('west',0,0).town.npc.find(n=>n.role==='market')
  await face(page,Math.atan2(at.x-q.x,q.z-at.z))
  await until(o=>/Osric/.test(o.prompt),4500)
  await key('e')
  await until(o=>o.page==='talk'&&!o.travel.aboard,6500)
  assert.match(await page.locator('#dialog').innerText(),/Osric/i)
  await snap('osric')
  await key('Escape')
 }
 const {travel:q,player}=await until(o=>o.mode==='play')
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(700,430)
 await face(page,player.ship.yaw)
 await page.keyboard.down('w')
 try{await until(o=>Math.hypot(q.x-o.travel.x,q.z-o.travel.z)>7&&Math.abs(q.x-o.travel.x)>5.5)}
 finally{await page.keyboard.up('w')}
 await snap('street')
 await key('b');await page.mouse.move(950,410)
 await snap('survey');await key('b')
 await page.reload();await page.click('[data-do="continue"]')
 const after=await until(o=>o.travel&&o.mode==='play')
 assert.ok(Math.abs(after.travel.x-q.x)>5)
 await key('c')
 await page.click('#ledger [data-leaf="holdings"]')
 assert.match(await page.locator('#dialog').innerText(),/^Outposts\s+Locate a building[\s\S]*Found your first outpost/i)
 await key('Escape')
 await key('n')
 await until(o=>o.nav?.page==='yard')
 await page.click('[data-nav="depart"]');await castOff(page)
 await until(o=>o.nav?.page==='helm'&&o.player.ship.active)
 await key('w')
 await until(o=>o.player.ship.speed>.6)
 await snap('sail')
 await key('F2')
 await page.waitForSelector('body.clean-view')
 await snap('voyage')
 await key('F2')
 // Outside combat E opens the hold unless the guns are raised.
 await page.keyboard.down('g')
 try{await until(o=>o.nav?.aim);await key('q');await key('e')}
 finally{await page.keyboard.up('g')}
 await snap('guns')
 const guns=await state()
 assert.ok(guns.player.ship.ready.left&&guns.player.ship.ready.right)
 await key('m')
 await until(o=>o.nav?.page==='map')
 await snap('chart');await key('m')
 await key('v')
 await snap('helm')
 await page.reload();await page.click('[data-do="continue"]')
 await until(o=>o.nav?.page==='helm'&&o.player.ship.anchor)
 await snap('anchor')
 assert.deepEqual(errors,[])
 console.log('PASS shipyard / land / talk / walk / survey / rejoin / sail / broadsides / chart / ship saved at anchor')
}catch(e){
 if(page){
  console.log((await page.locator('body').innerText()).slice(0,520))
  await page.screenshot({path:out+'/failure.jpg',quality:90})
 }
 throw e
}finally{await close()}
