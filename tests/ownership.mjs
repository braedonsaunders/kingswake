// Start with an empty server and two actual sign-ups. No seeded inventory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {steady} from './harness.mjs'
import {looked} from './skipOpening.mjs'
const out=resolve(process.env.OUT||'output/ownership')
mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/lake-'),errors=[]
const server=spawn(process.execPath,['server/index.js',...process.env.KINGSWAKE_BUILD?[]:['--dev']],{env:{...process.env,PORT:'0',KINGSWAKE_DATA:data,KINGSWAKE_PASSWORD:''},stdio:['ignore','pipe','inherit']})
const gone=once(server,'close')
let browser
try{
 let log=''
 while(!/listening on \d+/.test(log))log+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
 const url='http://127.0.0.1:'+log.match(/listening on (\d+)/)[1]+'/'
 browser=await chromium.launch({channel:'chrome',args:steady})
 const state=page=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const start=async name=>{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
  page.setDefaultTimeout(45000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.fill('#name',name);await page.fill('#pass','river crossing')
  await page.click('#start-btn')
  await page.waitForFunction(()=>window.render_game_to_text&&document.getElementById('loading').hidden&&JSON.parse(window.render_game_to_text()).mode==='dialog')
  await looked(page)
  const {player:p}=await state(page)
  assert.deepEqual([p.gold,p.goods.wood,p.goods.food],[0,0,4])
  return page
 }
 const a=await start('Hazel')
 assert.ok((await state(a)).player.shipless)
 assert.ok((await state(a)).player.gear.skiff)
 await a.keyboard.press('i')
 await a.waitForTimeout(700)
 assert.equal((await state(a)).mode,'dialog')
 await a.screenshot({path:out+'/provisions.jpg',quality:92})
 const b=await start('Juniper')
 await b.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).players.length===2)
 const one=await state(a),two=await state(b)
 assert.notEqual(one.player.id,two.player.id)
 assert.ok(two.player.shipless&&two.player.gear.skiff)
 assert.ok(Math.hypot(one.travel.x-two.travel.x,one.travel.z-two.travel.z)>1)
 assert.deepEqual(errors,[])
 console.log('Two new accounts, each with a canoe and a place on the landing.')
}finally{
 await browser?.close()
 server.kill('SIGTERM');await gone
 rmSync(data,{recursive:true,force:true})
 if(errors.length)console.error(errors)
}
