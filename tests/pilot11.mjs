import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const before=!!process.env.BEFORE
const v=await voyage('pilot11',({w,p})=>{
 w.time=620;p.shipless=false;p.travel=null;p.atYard=false
 Object.assign(p.ship,{active:true,anchor:true,x:-26859,z:1024,yaw:Math.PI,sail:0,speed:0,canvas:0,bill:{from:'west',to:'oak',cargo:2,pay:32},grace:1e8,ambush:1e8})
},{width:1280,height:720})
const {page,key,snap}=v
try{
 await wait(1300)
 await snap('helm')
 console.log(await page.locator('#nv-use').innerText())
 if(!before){
  // The ship must show even while the shores are being traced.
  assert.ok(await page.locator('#nv-dial').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]))
  const dial=await page.locator('#nv-dial').boundingBox(),label=await page.locator('#nv-mapbox span').boundingBox()
  assert.ok(label.y>dial.y+dial.height&&Math.abs(dial.height-dial.width)<2)
  assert.ok(await page.locator('.nv-nav').evaluate(el=>el.getBoundingClientRect().left>innerWidth*.618+12))
  const ready=await page.evaluate(()=>kw.p.ship.ready)
  await page.mouse.click(630,356);await wait(280);await page.mouse.click(630,356);await wait(420)
  assert.deepEqual(await page.evaluate(()=>kw.p.ship.ready),ready)
 }
 await key('KeyH');await wait(550);await snap('help')
 assert.deepEqual(await page.locator('.nv-guide h3').allTextContents(),['Sailing','Fighting','Cargo and boats','Other'])
 await key('KeyH');await wait(550)
 await key('KeyM');await wait(900);await snap('chart')
 if(!before){
  // Still Water and its packet are under a single badge on the full chart.
  await page.click('[data-nav="resetmap"]')
  await wait(600);await page.mouse.click(336,357)
  await page.waitForFunction(()=>!!kw.p.waypoint,null,{timeout:4000})
  assert.equal(await page.evaluate(()=>kw.p.waypoint.name),'Still Water')
  await wait(250);await snap('selected')
  await page.click('[data-nav="clear"]',{timeout:5000})
  await page.waitForFunction(()=>!kw.p.waypoint,null,{timeout:4000})
 }else await key('KeyM')
 await wait(500)
 await key('KeyF');await wait(1600);await snap('approach')
 if(!before){
  await v.until(s=>s.mode==='play',60000)
  await wait(600);await snap('paid')
  const {ship,gold}=await page.evaluate(()=>({ship:kw.p.ship,gold:kw.p.gold}))
  assert.equal(ship.port,'oak');assert.equal(ship.bill,null);console.log('cash',gold)
  assert.match(await page.locator('#landfall').innerText(),/Freight delivered/i)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
