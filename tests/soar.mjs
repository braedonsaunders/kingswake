import {testLake} from './harness.mjs'
import {atPier} from './castOff.mjs'
// Up from the street and from the yard, round the lake, and down again.
// OUT=dir node tests/soar.mjs
import {skipOpening} from './skipOpening.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
const out=process.env.OUT||'output/soar';mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome'}),errors=[]
const {url,close}=await testLake(browser,'Soaryard')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const only=(process.env.ONLY||'land,yard').split(',')
try{
 for(const from of only){
  const context=await browser.newContext({viewport:{width:1440,height:860}}),page=await context.newPage()
  page.on('pageerror',e=>/WebSocket/.test(e.message)||errors.push(from+' '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/WebSocket|websocket/.test(m.text()))errors.push(from+' '+m.text().slice(0,300))})
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=n=>page.screenshot({path:`${out}/${from}_${n}.jpg`,type:'jpeg',quality:88}),mode=k=>page.waitForFunction(k=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode===k,k,{timeout:60000})
  await page.addInitScript(()=>{localStorage.kwOptions??=JSON.stringify({quality:'low',mute:true,flying:true})});await page.goto(url);await wait(900);await page.fill('#name','Soar'+from);await page.fill('#pass','red canoe');await page.click('#start-btn')
  await mode('play');await wait(1500)
  if(from==='yard'){await atPier(page,true);await mode('nav')}else await skipOpening(page)
  await page.keyboard.press('F4');await mode('fly');await wait(2500);await snap('up')
  await page.keyboard.down('KeyW');await page.keyboard.down('Space');await wait(3500);await page.keyboard.up('Space');await page.keyboard.up('KeyW');await wait(900);await snap('high')
  let s=await state();console.log(from,'flying',JSON.stringify(s.soar))
  if(from==='land'){
   await page.keyboard.press('KeyM');await wait(900);await snap('chart')
   await page.click('[data-lb="tab/places"]');await wait(400);await page.evaluate(()=>[...document.querySelectorAll('.lb-row')].find(b=>/Gull Island|Callander Bay|Gull/.test(b.textContent)).click());await wait(400);await page.click('[data-lb="fly"]');await wait(4500);await snap('there')
   await page.keyboard.press('Escape');await wait(400);await snap('menu');await page.click('#dialog [data-do="god"]');await wait(500);await mode('fly')
   await page.keyboard.press('Enter');await wait(3500);s=await state();console.log('set down',s.mode,JSON.stringify(s.travel||s.player).slice(0,140));await snap('down')
   if(s.mode==='fly'){await page.keyboard.press('F4');await mode('play')}
  }else{await page.keyboard.press('F4');await mode(from==='yard'?'nav':'play');await wait(1200);await snap('back')}
  await context.close()
 }
 assert.deepEqual(errors,[]);console.log('ok soar')
}catch(e){console.log(errors.slice(0,6));throw e}finally{await close()}
