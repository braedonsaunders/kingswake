// The pause menu on foot, in the air and at sea.
import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('pause-menu',({p,ashore,world})=>{p.shipless=false;ashore(-21000,383);world.w.time=1000;p.god=true;p.preview=7},{width:1512,height:860,dpr:1})
const {page}=v
try{
 await page.waitForFunction(()=>window.kw?.mode==='play',null,{timeout:60000});await wait(1200)
 await page.keyboard.press('Escape');await wait(500);await page.screenshot({path:v.out+'/foot.png'})
 await page.click('.pm [data-do=fullscreen]');await wait(700)
 assert.equal(await page.evaluate(()=>!!document.fullscreenElement),true);assert.equal(await page.textContent('.pm [data-do=fullscreen]'),'Leave full screen')
 await page.screenshot({path:v.out+'/full.png'})
 await page.keyboard.press('Escape');await wait(400);await page.keyboard.press('Escape');await wait(500)
 console.log('still full after the menu key',await page.evaluate(()=>[!!document.fullscreenElement,window.kw.mode]))
 await page.click('.pm [data-do=fullscreen]');await wait(500);assert.equal(await page.evaluate(()=>!!document.fullscreenElement),false)
 await page.keyboard.press('Escape');await wait(300);await page.keyboard.press('F4');await wait(3500);await page.screenshot({path:v.out+'/air.png'})
 await page.keyboard.press('Escape');await wait(600);await page.screenshot({path:v.out+'/fly.png'})
 assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#soar canvas')).visibility),'hidden')
 await page.click('[data-do=soar-names]');await wait(500);await page.keyboard.press('Escape');await wait(400)
 assert.equal(await page.getAttribute('[data-do=soar-names]','aria-checked'),'false')
 assert.deepEqual(v.errors||[],[]);console.log('ok')
}finally{await v.close()}
