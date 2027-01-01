// A real mine face and a fresh survey on the chart. Run with VITE_DIAG=1.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {veins,stands,outcrops} from '../shared/resources.js'
import {nearbyGrove,aimGrove} from '../shared/grove.js'
import {seamOf} from '../shared/materials.js'
import {places} from '../shared/places.js'
import {yearStartFor} from '../shared/season.js'

const q=veins.find(v=>v.id===(process.env.SEAM||'westarm'))
const v=await voyage('prospects',({world,p,w,ashore})=>{
 p.shipless=false;p.places=places.filter(o=>Math.hypot(o.x-q.x,o.z-q.z)<4200).map(o=>o.id);w.time=580;w.yearStart=yearStartFor(w.time,7,5)
 const a=world.atlas.source
 const rocks=[...nearbyGrove(a,q.x,q.z,46)].filter(n=>seamOf(n)===q.k).sort((x,y)=>y.s-x.s)
 for(const r of rocks){
  const x=r.x,z=r.z+r.radius+1.4,y=a.height(x,z)
  if(y<.5||aimGrove(a,{x,z,y,yaw:0})?.id!==r.id||[...nearbyGrove(a,x,z,2)].some(n=>Math.hypot(x-n.x,z-n.z)<n.radius+.5))continue
  ashore(x,z,y);p.travel.pitch=-.29;p.tool='pick'
  return
 }
 assert.fail(q.name)
},{width:1280,height:720,quality:'high',init:fakePad})
const {page,snap}=v,{press,down,at}=thumbs(page,snap)
try{
 await wait(5400)
 await snap(q.k)
 if(!process.env.SEAM){
  await v.key('KeyM')
  await page.click('[data-lb="tab/resources"]')
  await page.click('[data-lb="all"]')
  await wait(1000)
  assert.equal(await page.locator('#lb-list button').count(),veins.length+stands.length+outcrops.length)
  assert.equal(await page.evaluate(()=>document.querySelector('#lb-map').marks.length),veins.length+stands.length+outcrops.length)
  await snap('survey')
  await page.setViewportSize({width:3840,height:2160})
  await page.click('[data-lb="see/u.south"]')
  await wait(1700)
  const card=await page.locator('#lb-card').boundingBox()
  assert.ok(card&&card.x>=0&&card.y>=0&&card.x+card.width<=3840&&card.y+card.height<=2160)
  assert.match(await page.innerText('#lb-card'),/Hard maple/i)
  await snap('maple-4k')
  await page.setViewportSize({width:1280,height:720})
  await wait(500)
  await page.click('[data-lb="see/u.northwest"]')
  await wait(1500)
  await snap('garnet-map')
  await page.click('[data-lb="pin"]',{timeout:3500})
  await page.waitForFunction(()=>kw.p.waypoint?.name?.includes('Garnet'),null,{timeout:3500})
  await v.key('Escape');await wait(300);await v.key('Escape');await wait(400)
  await down('A',0);await wait(600);await press('Left');await wait(650)
  await press('Y');await wait(300)
  await press('RB');await press('LB');await wait(380)
  assert.match(await page.innerText('.lb-drawer h2'),/resources/i)
  console.log('pad',await at())
  await press('Down');await press('A');await wait(1420)
  await snap('pad')
  console.log('selected',await at())
  assert.match(await at(),/Set waypoint/)
  await press('A')
  await page.waitForFunction(()=>kw.p.waypoint?.name?.includes('Nickel'),null,{timeout:3500})
  await press('A')
  await page.waitForFunction(()=>!kw.p.waypoint,null,{timeout:3500})
  await press('B');await wait(250);await press('B');await wait(500)
 }
 // Connect at rest. Held buttons at connection are ignored until released.
 await down('RT',0);await wait(520);await down('RT')
 try{await page.waitForFunction(k=>kw.p.goods[k]>0,q.k,{timeout:13000})}finally{await down('RT',0)}
 await wait(300);await snap(q.k+'-mined')
 assert.deepEqual(v.errors,[])
} catch(e){await snap('failure');console.log(v.errors);throw e}finally{await v.close()}
