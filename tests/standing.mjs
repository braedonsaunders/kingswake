import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
import {voyage} from './harness.mjs'
import {attend} from '../shared/attend.js'
const [width,height]=(process.env.SIZE||'1280x720').split('x').map(Number);let at
const v=await voyage('standing',({p,w,ashore})=>{
 p.jobs.open['still.boat']={s:0,b:[]}
 w.time=760;const t=townSpot('west',0,-.3).town;attend(t,w.time);at=t.npc.find(n=>n.role==='market')
 const l=t.local(at.x,at.z),q=t.world(l.x,l.z-1.9);ashore(q.x,q.z,at.y||undefined,Math.atan2(at.x-q.x,q.z-at.z))
 Object.assign(p.standing,{human:70,elf:30,dwarf:-25,vesk:-70});p.shipless=false;p.gold=200;Object.assign(p.goods,{wood:60,fish:24,food:12,stone:8});Object.assign(p.ship,{port:'west',active:false})
},{width,height})
const {page,wait,snap}=v
const speak=async()=>{
 const q=(await v.state()).travel
 await v.face(Math.atan2(at.x-q.x,q.z-at.z));await wait(500);await v.key('KeyE')
 await page.waitForSelector('[data-say="extra/parcels"]',{timeout:7000})
}
page.setDefaultTimeout(8000)
try{
 await speak()
 assert.equal(await page.locator('[data-say]').first().getAttribute('data-say'),'extra/job/still.boat')
 await snap('talk')
 await page.click('[data-say="extra/parcels"]')
 await page.waitForSelector('[data-say="0"]')
 await snap('parcel')
 await page.click('[data-say="0"]')
 await v.until(s=>s.mode==='play')
 await speak()
 await page.click('[data-say="extra/job/town-bowls"]')
 await page.click('[data-say="0"]')
 await v.until(s=>s.mode==='play')
 await wait(600);await v.key('KeyL')
 await page.click('[data-q="tab Active"]')
 assert.ok(await page.locator('[data-q="read town-bowls"]').count())
 assert.ok(await page.locator('[data-q="read ~bale"]').count())
 assert.equal(await page.locator('.q-row').first().getAttribute('data-q'),'read still.boat')
 await wait(700);await snap('active')
 for(const t of ['Nearby','Rumours','Resolved'])await page.click('[data-q="tab '+t+'"]')
 await v.key('Escape');await wait(500);await v.key('KeyG')
 await page.waitForSelector('.standing')
 assert.equal(await page.locator('.standing svg').count(),7)
 await wait(700);await snap('standing')
 assert.deepEqual(v.errors,[])
} catch(e){await snap('failed');throw e}finally{await v.close()}
