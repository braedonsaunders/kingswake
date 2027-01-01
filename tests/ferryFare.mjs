// Put the last four receipts in the book, then play the conversation.
// A live patrol must not replace the named elf at her fixed post.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {townAt} from '../shared/lakeside.js'
import {quayGuard} from '../shared/citizens.js'
import {charts} from '../shared/treasure.js'
const h=charts.fare
let index
const v=await voyage('fare',({w,p,world,ashore})=>{
 const d=townAt(world.atlas,h.x,h.z),a=d.world(-.2,29)
 ashore(a.x,a.z,1.29,Math.atan2(h.x-a.x,a.z-h.z))
 p.district='crown';w.time=590
 index=quayGuard(d,w,p.travel).i
 for(const id of ['goat','milk','cheese','promise']){
  w.province.sites.found['hoard.'+id]=p.name;p.maps.push(id)
 }
 p.maps.push('fare')
},{quality:'high',width:1920,height:1080})
try{
 await wait(4500)
 await v.snap('watch')
 const seen=await v.page.evaluate(i=>{
  const guard=window.kw.towns.person('crown',i)
  return [guard?.actor?.profile?.name,guard?.visible]
 },index)
 await v.key('KeyJ');await wait(500)
 await v.page.click('[data-lb="tab/maps"]')
 await v.page.click('[data-lb="see/m.fare"]')
 await wait(730);await v.snap('receipts')
 await v.page.locator('#lb-note canvas').screenshot({path:v.out+'/slips.png'})
 await v.key('KeyJ');await wait(880)
 await v.key('KeyE');await wait(980)
 await v.snap('gap')
 for(const page of ['beard','goat','wage','paid']){
  await v.page.click('[data-say="0"]',{timeout:3600})
  await wait(890);await v.snap(page)
 }
 assert.deepEqual(v.errors,[])
 assert.ok(await v.page.evaluate(()=>window.kw.p.tales.includes('joined.crown.fare')))
 assert.deepEqual(seen,['Vessa Quill',true])
}finally{await v.close()}
