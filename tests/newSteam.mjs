import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import assert from 'node:assert/strict'
const v=await voyage('newSteam',({world,w,p,ashore})=>{
 const town=world.atlas.ports.find(o=>o.id==='west'),D=district(world.atlas,town)
 const q=D.world(1,D.tip-10)
 ashore(q.x,q.z,D.spawn.y,0)
 p.gold=1900;p.shipless=false;w.time=670
 Object.assign(w.workshop.known,{fire:true,forge:true,master:true})
},{width:1600,height:900})
const {key,page,until,snap}=v
const click=code=>page.locator('[data-nav="'+code+'"]').click({timeout:4000})
try{
 await wait(700);await key('KeyN');await until(s=>s.nav?.page==='yard')
 for(const hull of ['launch','tug','liner']){
  if(await page.locator('[data-nav="tab/hull"]').isVisible())await click('tab/hull')
  await click('shelf/hull')
  await page.click('[data-item="hull/'+hull+'"]')
  await page.click('[data-ct=buy]')
  await until(s=>s.nav?.preview?.hull===hull)
  await click('camera/0');await wait(1450);await snap(hull)
  await click('camera/1');await wait(1450);await snap(hull+'-deck')
 }
 await click('apply');await until(s=>s.player.ship.hull==='liner',5000)
 assert.equal((await v.state()).player.gold,840)
 assert.deepEqual(v.errors,[])
}catch(e){await snap('error');throw e}finally{await v.close()}
