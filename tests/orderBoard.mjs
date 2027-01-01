import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
import {boardAt} from '../shared/notices.js'
import {voyage,wait} from './harness.mjs'
const id='crown'
const v=await voyage('warrant',({world,w,p,ashore})=>{
 w.time=600
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id===id))
 const {x,z}=boardAt(d.lots.find(o=>o.type==='notice'))
 const target=d.world(x,z),start=d.world(x,z+2.2)
 ashore(start.x,start.z,d.level(x,z+2.2),Math.atan2(target.x-start.x,start.z-target.z))
 p.district=id
 p.jobs.orders={cutwardens:{state:'joined',standing:3}}
},{quality:'high',width:1440,height:900})
try{
 const {page}=v
 await v.until(s=>s.mode==='play',45000)
 await wait(1500)
 await v.snap('board')
 await v.key('KeyE',70)
 await wait(550)
 await v.snap('post')
 const mark=page.locator('[data-do="notice/0"]')
 await mark.waitFor({timeout:3500})
 assert.match(await mark.locator('..').innerText(),/Keys on the String/i)
 await mark.click()
 await wait(1200)
 await v.snap('tracked')
 await v.key('KeyL')
 await page.locator('[data-q="tab Orders"]').click()
 await page.locator('[data-q="jtrack patrol.crown"]').waitFor({timeout:3000})
 await wait(620)
 await v.snap('ports')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
