// A real founding fire, followed by the player's own inventory and meal.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
process.env.VITE_DIAG='1'
const v=await voyage('feast',({world,p,w})=>{
 const x=-18390,z=2271
 w.time=630;p.shipless=false
 p.goods.wood=2;p.district=''
 p.travel={x,z:z+6,y:world.atlas.height(x,z+6),yaw:0,pitch:-.23,steps:0}
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x,z,r:0})
 assert.ok(w.province.holds[0])
 Object.assign(p.travel,{z:z+2.6,y:world.atlas.height(x,z+2.6)})
 p.food=40;p.goods.meat=2;p.goods.fish=1;p.goods.grunt=1
 p.belt=[null,'grunt','sword','axe','bow','pick','hammer','shovel']
},{width:1280,height:720,init:fakePad})
const {page,key,snap}=v,pad=thumbs(page,snap)
const check=async f=>page.waitForFunction(f,null,{timeout:6400})
try{
 await pad.down('LT',0);await v.face(0,-.24);await wait(610)
 await snap('camp')
 await key('KeyE')
 await check(()=>document.querySelector('#roasting.ready'))
 await wait(180);await snap('gold')
 await pad.press('X')
 await check(()=>kw.p.goods.roast===2)
 await key('Digit1');await check(()=>kw.p.dishes?.length===1)
 await wait(770);await snap('serving')
 await wait(2860);await key('Digit2')
 await check(()=>kw.p.dishes?.[0]?.k==='grunt')
 await wait(720);await snap('dessert')
 await wait(2760);await pad.down('LT');await check(()=>document.querySelector('[data-cook="spitfish"]')?.textContent.includes('Roast fish'))
 await pad.press('Down')
 await check(()=>document.querySelector('[data-cook="spitfish"]').matches('.pad-at,:focus'))
 await pad.press('A')
 await check(()=>!document.querySelector('#roasting').hidden)
 await pad.down('LT',0);await key('KeyE')
 await check(()=>kw.p.goods.spitfish===1)
 await key('KeyI');await wait(500)
 await snap('pack')
 await key('KeyI');await check(()=>kw.mode==='play')
 await key('Digit2');await check(()=>kw.p.dishes?.length===2)
 await wait(780);await snap('two-benefits')
 assert.ok(await page.evaluate(()=>kw.p.goods.spitfish===0&&kw.p.food>95))
 assert.deepEqual(v.errors,[])
 console.log(await page.evaluate(()=>[kw.p.dishes,kw.p.goods.roast,kw.p.goods.spitfish]))
}catch(e){
 console.log(await page.evaluate(()=>[kw.mode,kw.p.belt,kw.p.dishes,kw.p.goods.roast,document.getElementById('prompt')?.textContent]))
 await snap('failed')
 throw e
}finally{await v.close()}
