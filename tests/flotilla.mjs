import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
let uid
const v=await voyage('flotilla',({world,p,w})=>{
 w.time=575;p.shipless=false;p.gold=500;p.travel=null;p.atYard=true
 const s=p.ship;uid=s.uid
 p.ship.plans={trader:{hull:'trader',fit:p.ship.fit}}
 world.action(p,{type:'navy',op:'refit',design:{name:'Dancer',fit:s.fit,hull:'trader'},rev:s.rev})
 p.travel={x:s.x-60,z:s.z+12,y:-.5,steps:0,yaw:1.57,pitch:0,swim:true,depth:0};p.atYard=false;p.district=''
},{width:1440,height:810,init:fakePad})
try{
 const {page,snap}=v,pad=thumbs(page,snap)
 const read=()=>page.evaluate(()=>{const {w,walker:q,p}=window.kw;return [q?.x,q?.z,q?.swim,p.ship.name,w.province.berths.map(o=>[o.name,o.x,o.z,o.eta,w.time]),q?.aboard]})
 await page.keyboard.press('m')
 const chart=page.locator('#lb-map')
 await chart.waitFor({timeout:4500});await wait(420)
 await chart.click({position:{x:744,y:422}})
 await page.mouse.move(1250,100);await wait(300)
 await snap('chart')
 await page.locator('#lb-card [data-lb=ships]').click({timeout:3000})
 await page.locator('.shiplist').waitFor({timeout:2500})
 await page.keyboard.press('Escape');await wait(330)
 await pad.down('A',0);await wait(250)
 await pad.lean('Recall ship');await wait(200);await snap('fleet')
 console.log(await read(),v.errors.slice(0,2))
 await pad.reach('fleet-send-'+uid);await pad.press('A');await wait(700)
 assert.ok((await read())[4][0][3])
 await wait(9700);await snap('approach')
 await page.waitForFunction(()=>!window.kw.w.province.berths[0].eta)
 await wait(560);await snap('ladder')
 console.log(await read(),v.errors.slice(0,3))
 await pad.press('X');await wait(1400);await snap('aboard')
 const result=await read();console.log(result)
 assert.ok(result[5]);assert.equal(result[3],'Daybreak')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
