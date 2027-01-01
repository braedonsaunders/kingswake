// Read each leaf in the Lake Book, then find the chest with the interact key.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {charts} from '../shared/treasure.js'
import {grantMap} from '../server/drift.js'

const first=['gullWake','rushes','redThwart','thimble','littleOak','table','gullWing','redWater','fiddle','plum']
const h=charts.thimble
const v=await voyage('charts',({ashore,p,w,world})=>{
 ashore(h.x,h.z+1.15,undefined,0);w.time=670
 for(const id of first)grantMap(world,p,id)
},{quality:'high',width:1920,height:1080})
try{
 await wait(2500)
 await v.key('KeyJ')
 await v.page.click('[data-lb="tab/maps"]')
 for(const id of first){
  await v.page.click('[data-lb="see/m.'+id+'"]')
  await wait(540)
  const paper=v.page.locator('#lb-note canvas')
  if(id==='gullWing')assert.equal(await paper.evaluate(c=>c.getContext('2d').getImageData(490,180,1,1).data[3]),0)
  await paper.screenshot({path:v.out+'/'+id+'.png'})
  if(id==='rushes')await v.snap('book')
 }
 await v.key('KeyJ');await wait(500)
 await v.face(0,-.79)
 await wait(1200);await v.snap('closed')
 await v.key('KeyE');await wait(1200)
 await v.snap('open')
 const labels=await v.page.locator('#purse').innerText()
 assert.match(labels,/captain’s pay bag/i)
 assert.doesNotMatch(labels,/captainPouch|coinPouch/)
 assert.ok(await v.page.evaluate(()=>window.kw.w.province.sites.found['hoard.thimble']))
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
