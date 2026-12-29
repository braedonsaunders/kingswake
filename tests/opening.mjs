// New arrivals and returns on an isolated lake. Test with a controller that
// first connects mid-shot as well as the mouse and keyboard.
import {looked} from './skipOpening.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {steady} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'

const out=resolve(process.env.OUT||'output/opening/test')
mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/lake-'),errors=[]
const server=spawn(process.execPath,['server/index.js',...process.env.KINGSWAKE_BUILD?[]:['--dev']],{env:{...process.env,PORT:'0',KINGSWAKE_DATA:data,KINGSWAKE_PASSWORD:''},stdio:['ignore','pipe','inherit']})
const gone=once(server,'close')
let browser
try{
 let log=''
 while(!/listening on \d+/.test(log))log+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
 const url='http://127.0.0.1:'+log.match(/listening on (\d+)/)[1]+'/'
 browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist',...steady]})
 for(const test of (process.env.ONLY||'Key,Click,Pad,Reduced,Watch').split(',')){
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:test==='Reduced'?'reduce':'no-preference'})
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(e.message)})
  await page.addInitScript(fakePad)
  await page.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:false})})
  const pad=thumbs(page,()=>{})
  const snap=name=>page.screenshot({path:out+'/'+name+'.jpg',quality:92})
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const arrive=()=>page.waitForFunction(()=>window.render_game_to_text&&document.getElementById('loading').hidden&&['play','dialog'].includes(JSON.parse(window.render_game_to_text()).mode))
  const visible=id=>page.evaluate(id=>{
   const el=document.getElementById(id),s=getComputedStyle(el)
   return !!el.getClientRects().length&&s.visibility==='visible'&&+s.opacity>.5
  },id)
  await page.goto(url)
  await page.fill('#name',test)
  await page.fill('#pass','river crossing')
  await page.click('#start-btn')
  await arrive()
  const then=Date.now(),before=await state()
  assert.equal(await page.locator('#opening').count(),test==='Reduced'?0:1)
  if(test!=='Reduced'){
   await page.waitForTimeout(1600)
   for(const id of ['quest','bar','keys','prompt','landfall'])assert.equal(await visible(id),false,id)
  }
  if(test==='Key')await page.keyboard.press('e')
  if(test==='Click')await page.mouse.click(590,430)
  if(test==='Pad')await pad.press('X',480)
  if(test==='Watch'){
   await page.waitForFunction(()=>+getComputedStyle(document.getElementById('opening')).opacity>.9)
   await snap('title')
  }
  await page.waitForSelector('#opening',{state:'detached',timeout:test==='Watch'?18000:1500})
  if(test==='Watch')assert.ok(Date.now()-then>=11700&&Date.now()-then<=18500)
  await looked(page,test==='Pad'?async()=>{await page.waitForTimeout(500);await snap('look-pad');await page.locator('#dialog [data-mr="done/"]').focus();await pad.press('A')}:undefined)
  const now=await state()
  assert.equal(now.mode,'play')
  assert.equal(now.player.tool,before.player.tool)
  assert.ok(Math.hypot(now.travel.x-before.travel.x,now.travel.z-before.travel.z)<.2)
  if(test==='Watch'){
   await page.waitForFunction(()=>document.getElementById('subtitle')?.textContent.includes('wet boots'),null,{timeout:6000})
   for(const id of ['prompt','quest','heading','vitals','bar','keys','landfall'])assert.equal(await visible(id),false,id)
   await snap('hail')
  }
  await page.waitForFunction(()=>document.body.classList.contains('pier-hint'),null,{timeout:10000})
  await page.waitForTimeout(450)
  assert.match((await state()).prompt,/Talk to Osric Grey/)
  assert.ok(await visible('prompt'))
  for(const id of ['padline','bar','keys','quest','landfall'])assert.equal(await visible(id),false,id)
  await snap(test)
  if(test==='Pad')await pad.press('X')
  else await page.keyboard.press('e')
  await page.waitForFunction(()=>document.getElementById('dialog').textContent.includes('Lot forty-one'),null,{timeout:6000})
  assert.equal((await state()).mode,'dialog')
  if(test==='Watch'){
   await page.waitForTimeout(1400)
   await snap('conversation')
   await page.reload()
   await page.click('[data-do="continue"]')
   await arrive()
   assert.equal(await page.locator('#opening,body.first-pier').count(),0)
   await snap('return')
  }
  console.log('ok',test)
  await page.close()
 }
 assert.deepEqual(errors,[])
}finally{
 await browser?.close()
 server.kill('SIGTERM');await gone
 rmSync(data,{recursive:true,force:true})
}
