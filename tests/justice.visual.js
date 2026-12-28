// PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/justice.visual.js
// Disposable landfall on the shared development server.
import {chromium} from 'playwright'
import {skipOpening} from './skipOpening.mjs'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import assert from 'node:assert/strict'
const out=process.env.OUT||homedir()+'/.scratch/tmp/kw-justice'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1360,height:800}})
 page.setDefaultTimeout(35000)
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()).player)
 const key=k=>page.keyboard.press(k)
 const snap=label=>page.screenshot({path:out+'/'+label+'.jpg',quality:92,animations:'disabled'})
 const until=async fn=>page.waitForFunction(fn,null,{polling:100,timeout:15000})
 try{
  await page.goto(process.env.URL||'http://127.0.0.1:4181/')
  await page.fill('#pass','red canoe')
  await page.fill('#name','Marin')
  await page.click('#start-btn')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
  await skipOpening(page)
  const p=await state()
  await key('4')
  await page.waitForSelector('.watch-status[data-tone=warn]:visible')
  await page.waitForTimeout(1250)
  await snap('warning')
  assert.equal(await page.locator('#prompt').isVisible(),false)
  assert.ok(await page.locator('.watch-speech').isVisible())
  await key('0')
  await until(()=>!JSON.parse(window.render_game_to_text()).player.justice.warning)
  assert.equal((await state()).hp,p.hp)
  await key('4')
  await key('x')
  await page.waitForTimeout(720)
  await key('x')
  await until(()=>JSON.parse(window.render_game_to_text()).player.justice.level>0)
  await snap('warrant')
  await key('0')
  await until(()=>JSON.parse(window.render_game_to_text()).player.justice.yieldAt>0)
  const fine=(await state()).justice.fine
  await key('p')
  await until(()=>JSON.parse(window.render_game_to_text()).player.justice.how==='pay')
  assert.equal((await state()).gold,p.gold-fine)
  await key('4')
  await key('x')
  await page.waitForTimeout(760)
  await key('x')
  await until(()=>JSON.parse(window.render_game_to_text()).player.justice.level>0)
  await until(()=>JSON.parse(window.render_game_to_text()).player.hp<100)
  await snap('combat')
  await key('j')
  await page.waitForSelector('.watch-status[data-tone=held]:visible')
  await page.setViewportSize({width:740,height:470})
  await snap('custody')
  const box=await page.locator('.watch-status').boundingBox()
  assert.ok(box&&box.x>=0&&box.x+box.width<=740&&box.y+box.height<230)
  await key('n')
  await key('4')
  await key('x')
  await page.waitForTimeout(420)
  assert.equal((await state()).tool,'hands')
  assert.ok((await state()).travel)
  await until(()=>!JSON.parse(window.render_game_to_text()).player.justice.duration)
  await snap('free')
  assert.equal((await state()).justice.level,0)
  // Isolated scene and naval previews have no game HUD to attach to.
  await page.evaluate(async()=>{
   const {makeJustice}=await import('/src/justice.js')
   const hud=document.getElementById('hud')
   hud.remove()
   try{
    const watch=makeJustice(null,{w:{province:{},time:0},clock:0})
    watch(.016,null,{})
   }finally{document.body.append(hud)}
  })
  assert.deepEqual(errors,[])
  console.log('Verified warning, stowing, warrant, payment, guard combat, surrender, custody and release.')
 }catch(error){
  await snap('failure').catch(()=>{})
  console.error(errors,(await state().catch(()=>null))?.justice,await page.locator('#notices').textContent())
  throw error
 }
}finally{
 await browser.close()
}
