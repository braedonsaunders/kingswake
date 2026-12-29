// VITE_DIAG=1. Hire a shore gunner from the Work page and order maple pins.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {industryTown,run} from './industryTown.mjs'
let h,gun,saw,smoke
const v=await voyage('waterfront',({world,p,w,ashore})=>{
 const town=industryTown(world,p)
 h=town.h
 const {yard}=town
 gun=yard('shoreGun')
 saw=yard('sawpit')
 smoke=yard('smokeShed')
 for(const k of ['rootCellar','slipway','dockCrane','balcony','coveredBridge'])yard(k)
 Object.assign(w.workshop.known,{salt:true,join:true})
 Object.assign(town.d.stock,{maple:32,fish:32,whitefish:3,gold:60})
 run(world,3)
 ashore(h.x+3.4,h.z+4,undefined,0)
 p.district=''
},{width:1440,height:900,quality:'high'})
try{
 const {frame:page,snap}=v
 await v.key('KeyG')
 await page.locator('.hb .tabs button').filter({hasText:/^Work/}).click()
 await page.waitForSelector('[data-hb="makes/'+smoke.id+'/whitefish"]',{timeout:5000})
 await page.click('[data-hb="more/'+gun.id+'"]')
 await page.waitForFunction(([id,j])=>kw.hearths[id].folk.some(q=>q.j===j&&q.militia),[h.id,gun.id],{timeout:6000})
 await page.waitForSelector('[data-hb="less/'+gun.id+'"]:enabled',{timeout:5000})
 await snap('militia')
 await page.click('[data-hb="makes/'+saw.id+'/maplepins"]')
 await page.waitForFunction(id=>kw.w.province.builds.find(b=>b.id===id)?.makes==='maplepins',saw.id,{timeout:6000})
 await wait(380)
 await snap('orders')
 await page.locator('.hb .tabs button').filter({hasText:/^Stores/}).click()
 const fish=page.locator('.hb-stock>div').filter({hasText:/smoked whitefish/i})
 await fish.scrollIntoViewIfNeeded({timeout:4000})
 assert.match(await fish.locator('b').innerText(),/^3\s*\//)
 await snap('stores')
 await v.key('Escape')
 await v.key('F2')
 for(const [name,at] of [['town',h],['gun',gun],['smoker',smoke]]){
  await page.evaluate(({x,y,z,span})=>{
   kw.night.pose=c=>{
    c.position.set(x+span*.57,y+span*.61,z+span)
    c.lookAt(x,y+.84,z)
    return false
   }
  },{x:at.x,y:at.y||0,z:at.z,span:name==='town'?36:6})
  await wait(1500)
  await snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
