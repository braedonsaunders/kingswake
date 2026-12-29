import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('refit11',({p,w})=>{w.time=700;p.first={s:9};p.gold=1000;p.travel=null;p.atYard=true;p.ship.active=false},{width:1280,height:720})
const {page,snap}=v,click=k=>page.click('[data-nav="'+k+'"]')
try{
 await click('tab/deck');await click('fit/frame/iron');await wait(900);await snap('iron')
 assert.equal(await page.locator('.nv-metrics del').count(),3)
 await click('tab/gun');await page.locator('[data-nav="fit/battery/drake"]').scrollIntoViewIfNeeded()
 await wait(500);await snap('guns')
 assert.match(await page.locator('[data-nav="fit/battery/drake"]').innerText(),/32 damage/i)
 assert.equal(await page.locator('[data-nav="fit/battery/drake"] del').count(),4)
 await click('fit/battery/drake')
 assert.match(await page.locator('.nv-metrics').innerText(),/Repair kits/i)
 await snap('drake')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
