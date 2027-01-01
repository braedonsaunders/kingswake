import {castOff} from './castOff.mjs'
// Access the same hold at the pier, at sea and on the Xbox wheel.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {district} from '../shared/streets.js'
const v=await voyage('cargo',({w,world,p,ashore})=>{
 const port=world.atlas.ports.find(o=>o.id==='west'),D=district(world.atlas,port)
 const q=D.world(1,D.tip-10),mark=D.world(2.8,D.tip-10)
 ashore(q.x,q.z,D.spawn.y,Math.atan2(mark.x-q.x,q.z-mark.z))
 p.shipless=false;w.time=700;p.goods.oil=7
},{width:1280,height:720,init:fakePad})
const {key,page,until,snap}=v
const pad=thumbs(page,snap)
const check=async title=>{
 await page.waitForSelector('[data-grid="side"]',{timeout:5000})
 assert.match(await page.locator('.iv-tabs .on').textContent(),/Hold/)
 await snap(title)
}
try{
 await wait(900)
 console.log('Pier prompt',(await v.state()).prompt)
 await until(s=>/Open ship.s hold/.test(s.prompt),4000)
 await key('KeyE');await check('pier')
 await page.locator('[data-grid="pack"] [aria-label="Beacon oil, 7"]').click({modifiers:['Shift']})
 await until(s=>s.player.ship.goods.oil===7)
 await key('KeyI');await until(s=>s.mode==='play')
 await key('KeyN');await until(s=>s.nav?.page==='yard')
 await page.click('[data-nav="depart"]');await castOff(page)
 const active=s=>s.mode==='nav'&&s.nav?.page==='helm'&&s.player.ship.active
 await until(active);await wait(1300)
 await page.keyboard.press('Shift+KeyE');await check('aboard')
 await page.locator('[data-grid="side"] [aria-label="Beacon oil, 7"]').click({modifiers:['Shift']})
 await until(s=>s.player.ship.goods.oil===0&&s.player.goods.oil===7)
 await key('KeyI');await until(active)
 await wait(900);await pad.press('A');await pad.lean('Hold');await check('wheel')
 await pad.press('B');await until(active)
 assert.deepEqual(v.errors,[])
 console.log('The pier, helm and wheel all reached the same hold')
}catch(e){await snap('failed');throw e}finally{await v.close()}
process.exit()
