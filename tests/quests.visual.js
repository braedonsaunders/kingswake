// PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/quests.visual.js
// Disposable save on the checkout's QA server. Walk straight up the landing
// road from Osric to Nell and then to Kit without injecting position or saves.
import {chromium} from 'playwright'
import {skipOpening} from './skipOpening.mjs'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import assert from 'node:assert/strict'
const out=process.env.OUT||homedir()+'/.scratch/tmp/kw-quests'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1360,height:820}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,270))})
 const snap=name=>page.screenshot({path:out+'/'+name+'.jpg',quality:90,animations:'disabled'})
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const key=k=>page.keyboard.press(k)
 const click=cmd=>page.locator('[data-q="'+cmd+'"]').click({timeout:5000})
 const expect=async text=>page.locator('#q-book article').getByText(text,{exact:false}).first().waitFor({timeout:5000})
 async function walk(steps){
  await key('l')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  try{
   await page.waitForFunction(n=>JSON.parse(window.render_game_to_text()).travel.steps>=n,steps,{timeout:22000,polling:25})
  }finally{
   await page.keyboard.up('w')
   await page.keyboard.up('Shift')
  }
  await page.waitForTimeout(200)
  await key('l')
 }
 try{
  await page.goto(process.env.URL||'http://127.0.0.1:4181/')
  await page.fill('#pass','red canoe')
  await page.fill('#name','Bryn')
  await page.click('#start-btn')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
  await skipOpening(page)
  const before=(await state()).player.gold
  await key('l')
  await expect('Osric Grey')
  await page.evaluate(()=>document.fonts.ready)
  await page.waitForTimeout(400)
  await snap('landing')
  await click('tab Rumours')
  await click('read bell')
  await expect('Bellsound')
  await snap('rumours')
  await click('track')
  await page.waitForSelector('[data-q=track][aria-pressed=true]')
  await click('tab Nearby')
  await click('read bowls')
  await click('choose 0')
  await expect('Show Nell')
  await click('confirm')
  await click('abandon')
  await expect('Osric Grey')
  await click('choose 0')
  await expect('Show Nell')
  await snap('active')
  await walk(66)
  await expect('Ferry cook')
  await snap('choice')
  await page.setViewportSize({width:390,height:780})
  await snap('narrow')
  assert.equal(await page.locator('#q-book').evaluate(el=>el.scrollWidth<=el.clientWidth),true)
  await page.setViewportSize({width:1360,height:820})
  await click('choose 1')
  await expect('register')
  await walk(93)
  await expect('Sign as their surety')
  await click('choose 0')
  await expect('Nine living names')
  await snap('ending')
  const end=await state()
  assert.deepEqual(end.quests.done.bowls,[0,1,0])
  assert.equal(end.player.gold,before+7)
  await click('lead star')
  await expect('Star Printer')
  await key('l')
  await page.reload()
  await page.click('[data-do=continue]')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
  assert.deepEqual((await state()).quests.done.bowls,[0,1,0])
  await key('c')
  await page.click('[data-do=quests]')
  await click('tab Resolved')
  await expect('Nine living names')
  assert.deepEqual(errors,[])
  console.log('Verified tracking, abandonment, proximity, branching dialogue, reward, follow-up and reload.')
 }catch(e){
  await snap('failure').catch(()=>{})
  const s=await state().catch(()=>({}))
  console.error(errors,s.travel,s.quests,await page.locator('#notices').textContent())
  throw e
 }
}finally{await browser.close()}
