import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
// The shallows off Hobb's Balloon leave no room to start a pilot route.
const v=await voyage('channel11',({p,w})=>{
 w.time=620;p.shipless=false;p.travel=null;p.atYard=false
 Object.assign(p.ship,{active:true,anchor:true,x:-21978,z:-526,yaw:Math.PI,sail:0,speed:0,canvas:0,grace:1e8,ambush:1e8})
},{width:1280,height:720,options:{flying:false}})
const {page,key,snap}=v
try{
 await key('KeyM');await wait(700)
 await page.click('[data-nav="resetmap"]')
 await wait(600);await page.mouse.click(336,357)
 await page.click('[data-nav="follow"]',{timeout:5000})
 const notice=page.locator('#nv-route-error')
 await notice.waitFor({state:'visible',timeout:3000})
 await wait(400);await snap('channel')
 assert.match(await notice.innerText(),/No open channel/)
 const {x,y,width,height}=await notice.boundingBox()
 assert.ok(x>50&&x+width<1280&&y>0&&y+height<685)
 await key('KeyM');await wait(600)
 const settings=page.locator('#dialog [data-do="settings"]')
 for(let n=0;n<3&&!await settings.isVisible();n++){await key('Escape');await wait(700)}
 await settings.click({timeout:4000})
 await page.locator('#flying').waitFor({timeout:3000})
 const month=page.locator('#preview')
 assert.equal(await month.isVisible(),false)
 const start=await page.evaluate(()=>kw.w.yearStart)
 await page.locator('#flying').check({timeout:4000})
 await month.selectOption('1',{timeout:4000})
 await page.waitForFunction(()=>kw.p.preview===1,null,{timeout:4000})
 await snap('settings')
 assert.equal(await page.evaluate(()=>Number(kw.p.preview)),1)
 assert.equal(await page.evaluate(()=>kw.w.yearStart),start)
 await page.locator('#flying').uncheck({timeout:4000})
 assert.equal(await month.isVisible(),false)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
