// A built game on its own server, on a new lake, the way somebody meets it: the
// front page, a landfall, a walk, the boat. URL=http://… OUT=dir node tests/live.mjs
import {skipOpening} from './skipOpening.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
const url=process.env.URL,out=process.env.OUT||'output/live';mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist']}),page=await browser.newPage({viewport:{width:1440,height:860}}),errors=[],lost=[]
let bytes=0
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
page.on('response',async r=>{if(r.status()>=400)lost.push(r.status()+' '+r.url());bytes+=+(r.headers()['content-length']||0)})
const wait=ms=>new Promise(r=>setTimeout(r,ms)),snap=n=>page.screenshot({path:out+'/'+n+'.jpg',quality:90}),state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
try{
 let t=Date.now();await page.goto(url);await wait(1500);await snap('front')
 await page.fill('#pass','red canoe');await wait(500);await snap('landfall')
 await page.fill('#name','Rowan').catch(()=>{});await page.click('#start-btn')
 await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play',null,{timeout:60000});console.log('in play after',((Date.now()-t)/1000).toFixed(1),'s,',(bytes/1e6).toFixed(0),'MB')
 await skipOpening(page)
 await wait(2500);await snap('play');await page.keyboard.down('KeyW');await wait(2500);await page.keyboard.up('KeyW');await snap('walked')
 const s=await state();console.log(s.mode,JSON.stringify(s.travel||s.player).slice(0,160));assert.deepEqual(lost,[]);assert.deepEqual(errors,[]);console.log('ok live')
}catch(e){await snap('failed');console.log(errors.slice(0,5),lost.slice(0,5));throw e}finally{await browser.close()}
