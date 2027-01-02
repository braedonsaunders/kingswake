import {testLake} from './harness.mjs'
// A fresh account on a throwaway lake with VITE_DIAG=1.
import assert from 'node:assert/strict'
import {startFrame} from '../shared/start.js'
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {skipOpening} from './skipOpening.mjs'
const out=process.env.OUT||'output/firstwalk';mkdirSync(out,{recursive:true});const wait=ms=>new Promise(r=>setTimeout(r,ms))
const b=await chromium.launch({channel:'chrome',headless:true}),page=await b.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(30000)
const {url,close}=await testLake(b)
page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,300)))
const st=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=n=>page.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:88}),text=()=>page.evaluate(()=>[...document.querySelectorAll('#hud *,#notices *,#landfall *,#navy *,#dialog *')].filter(e=>!e.children.length&&e.textContent.trim()&&e.checkVisibility({opacityProperty:true,visibilityProperty:true})).map(e=>e.textContent.trim()).join(' | ').slice(0,900))
try{
 await page.goto(url);await page.fill('#pass','red canoe');await page.fill('#name','Newcomer');await page.click('#start-btn');await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).mode==='play');await skipOpening(page);await wait(1500)
 const q=await st(),spot=startFrame().at(4.3,45.5)
 assert.ok(q.player.shipless&&!q.player.gear.skiff&&!q.player.gear.sword)
 assert.ok(Math.hypot(q.travel.x-spot.x,q.travel.z-spot.z)<12)
 await snap('landing');console.log('Shanty Bay',await text())
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(640,360)
 await wait(400)
 await page.keyboard.down('KeyW')
 try{await wait(800)}finally{await page.keyboard.up('KeyW')}
 await wait(400)
 const next=await st()
 assert.ok(!next.travel.swim&&Math.hypot(next.travel.x-q.travel.x,next.travel.z-q.travel.z)>1)
 await snap('walk')
}catch(e){await snap('failed');throw e}finally{await close()}
