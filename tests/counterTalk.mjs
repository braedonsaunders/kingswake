// A customer can talk to a working keeper and get back to the same till.
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
import assert from 'node:assert/strict'
const v=await voyage('counterTalk',({world,w,ashore,p})=>{
 w.time=620
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='crown'))
 const l=d.shops.find(l=>l.shop.kind==='baker'),c=l.shop.counters[0]
 const q=shopPoint(l,c.x,c.z+1.48),a=d.world(q.x,q.z),b=d.world(c.at.x,c.at.z)
 ashore(a.x,a.z,l.y,Math.atan2(b.x-a.x,a.z-b.z));p.district='crown'
},{quality:'high',width:1600,height:900,preload:'./tests/fightFixture.mjs'})
try{
 await v.until(s=>s.mode==='play',45000)
 await wait(2600)
 const label=await v.page.evaluate(()=>{
  const o=kw.shops.offer();o?.go();return o?.text
 })
 assert.match(label,/Trade with Ivy Sedge/)
 const counter=v.page.locator('.ct-controls button')
 await counter.waitFor({timeout:5000})
 await v.key('KeyT')
 const choose=async text=>v.page.locator('.replies button').filter({hasText:text}).first().click({timeout:5000})
 await choose('How do you tell')
 await choose('And a bad one')
 assert.match(await v.page.locator('.talk').innerText(),/midnight/)
 await v.snap('ivy')
 await choose('Let me see your stock')
 await counter.waitFor({timeout:5000})
 await counter.click()
 await choose(/Have you met|Do I remind/)
 await choose('I had another question')
 await choose('Let me see your stock')
 await counter.waitFor({timeout:5000})
 assert.equal(v.errors.length,0,v.errors[0])
} catch(e){
 await v.snap('failed')
 console.error((await v.page.locator('#dialog').innerText()).slice(0,450))
 throw e
}finally{await v.close()}
