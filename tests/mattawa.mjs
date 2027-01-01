import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
const v=await voyage('mattawa',({ashore,w,p})=>{
 w.time=990;p.shipless=false
 ashore(47000,-6322)
 p.district=''
},{width:1600,height:900,quality:'high',options:{god:true}})
try{
 const page=v.frame
 await page.evaluate(()=>kw.soar.start())
 await wait(900)
 await v.key('F2')
 for(const [name,x,z,y,yaw,pitch] of [
  ['edge',47000,-6322,850,1.48,-.32],['approach',47500,-8320,310,1.56,-.16],
  ['river',49400,-8310,133,1.56,-.13],['low',49900,-8310,13,1.59,-.01],
  ['above',49000,-7000,2100,1.15,-.58],['bend',50500,-8180,85,2.05,-.16],
  ['turtle',52300,-7620,265,1.6,-.22]]){
  await page.evaluate(o=>Object.assign(kw.soar.body,o),{x,z,y,yaw,pitch})
  await wait(2400)
  await v.snap(name)
  assert.equal(await page.evaluate(()=>kw.soar.body.x),x)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
