import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('powderRoom',({w,p})=>{
 w.time=620;p.gold=1000;p.shipless=false;p.travel=null;p.atYard=true
 Object.assign(p.ship,{active:false,total:9000})
},{framed:true,width:1280,height:720})
const {frame}=v
try{
 if(await frame.locator('[data-nav="tab/hull"]').isVisible())await frame.click('[data-nav="tab/hull"]')
 await frame.click('[data-nav="tab/deck"]',{timeout:6000})
 await frame.click('[data-nav="shelf/hold"]')
 await frame.click('[data-item="hold/locker"]')
 await wait(400);await v.snap('build')
 assert.match(await frame.locator('.ct-detail').innerText(),/one repair kit/i)
 assert.ok(await frame.locator('[data-ct=buy]').isVisible())
 await frame.click('[data-ct=buy]')
 await wait(400);await v.snap('selected')
 assert.match(await frame.locator('[data-nav="shelf/hold"]').innerText(),/one repair kit/i)
 assert.ok(await frame.locator('.nv-launch [data-nav="depart"]').evaluate(b=>b.clientWidth>=b.scrollWidth))
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
