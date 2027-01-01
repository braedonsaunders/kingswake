import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('refit11',({p,w})=>{w.time=700;p.shipless=false;p.gold=1000;p.travel=null;p.atYard=true;p.ship.active=false},{width:1280,height:720})
const {page,snap}=v,click=k=>page.click('[data-nav="'+k+'"]')
try{
 if(await page.locator('[data-nav="tab/hull"]').isVisible())await click('tab/hull')
 await click('tab/deck');await click('shelf/frame');await page.click('[data-item="frame/iron"]');await page.click('[data-ct=buy]');await wait(900);await snap('iron')
 assert.equal(await page.locator('.nv-metrics del').count(),3)
 await click('tab/gun');await click('shelf/battery');await page.click('[data-item="battery/drake"]')
 await page.click('[data-ct=compare]')
 await wait(500);await snap('guns')
 assert.match(await page.locator('.ct-stats').innerText(),/Damage.*32/is)
 assert.equal(await page.locator('.ct-stats em').count(),4)
 await page.click('[data-ct=buy]')
 assert.match(await page.locator('.nv-metrics').innerText(),/Repair kits/i)
 await snap('drake')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
