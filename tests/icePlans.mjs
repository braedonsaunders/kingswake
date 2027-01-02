// Exercise a city purchase through the same Workshop as a field build.
import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
import {voyage,wait} from './harness.mjs'
const game=await voyage('ice-plans',({world,p})=>{
 const port=world.atlas.ports.find(o=>o.id==='lamp')
 p.travel={...district(world.atlas,port).spawn,pitch:0,yaw:0,steps:0}
 p.district=port.id;p.gold=40
},{width:1280,height:760})
const {page,key,snap}=game
const click=action=>page.locator('[data-wk="'+action+'"]').click({timeout:10000})
try{
 await key('KeyO')
 await click('tab:Ice')
 await click('plans:yacht')
 assert.match(await page.locator('#workshop aside').innerText(),/Sylhaven/)
 await click('plans:steam')
 await wait(600);await snap('plans')
 await click('icePlan:steam')
 await page.waitForFunction(()=>kw.p.workshop?.icePlans?.steam)
 assert.equal(await page.evaluate(()=>kw.p.gold),28)
 await click('grade:3')
 await wait(450);await snap('learned')
 assert.match(await page.locator('#workshop aside').innerText(),/Expedition hut/i)
 assert.deepEqual(game.errors,[])
}finally{await game.close()}
