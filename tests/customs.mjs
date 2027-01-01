// Start on the inside approach, close enough to see the inspector and
// the buyer, and use the ordinary helm controls for both transactions.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {placePlayer,starts} from '../server/starts.js'
import {fences} from '../shared/tradeGoods.js'

const gig=fences.find(o=>o.port==='elm')
const v=await voyage('customs',({w,world,p})=>{
 const card=starts.get('customs')
 w.time=card.time
 placePlayer(world,p,0,card)
 Object.assign(p.ship,{x:gig.x-32,z:gig.z})
 if(p.first)p.first.s=3
},{quality:'high',width:1920,height:1080})
const {page}=v
try{
 await v.until(s=>s.mode==='nav')
 const gold=await page.evaluate(()=>kw.p.gold)
 async function order(id,file){
  await v.key('Tab')
  const b=page.locator('[data-nav="runCargo/'+id+'"]')
  await b.waitFor({timeout:5000})
  await b.scrollIntoViewIfNeeded();await wait(320)
  await v.snap(file)
  await b.click({timeout:4000})
 }
 await order('hide:redWax','hide')
 await page.waitForFunction(()=>kw.p.ship.pocket?.key==='redWax',null,{timeout:5000})
 await wait(1200)
 await v.snap('approach')
 await page.waitForFunction(()=>kw.p.ship.search?.passed,null,{timeout:48000})
 await order('sell:redWax','sell')
 await page.waitForFunction(()=>!kw.p.ship.pocket,null,{timeout:5500})
 assert.equal(await page.evaluate(()=>kw.p.gold),gold+gig.sell.redWax)
 await v.snap('paid')
 await v.key('F4')
 await page.waitForFunction(()=>window.kw?.soar?.body,null,{timeout:12000})
 await page.addStyleTag({content:'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'})
 await page.evaluate(o=>Object.assign(kw.soar.body,o),{x:gig.x-6,z:gig.z+5,y:2.2,yaw:Math.atan2(6,5),pitch:-.17})
 await wait(1900)
 await v.snap('buyer')
 assert.deepEqual(v.errors,[])
} catch(e){
 console.error(v.errors,await page.evaluate(()=>[kw.p.ship.search,kw.p.ship.pocket,kw.p.ship.goods.redWax,document.querySelector('#navy')?.textContent.slice(-500)]))
 await v.snap('failed');throw e
}finally{await v.close()}
