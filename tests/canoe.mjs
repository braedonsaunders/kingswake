import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
const v=await voyage('canoe',({ashore,w,p})=>{
 const {x,y,z}=townSpot('west',0,16)
 ashore(x,z,y);p.shipless=false;w.time=650
},{framed:true,width:1440,height:900})
try{
 await v.key('KeyM')
 await v.frame.click('[data-lb="tab/places"]',{timeout:6000})
 await v.frame.click('[data-lb="see/p.canoepassage"]',{timeout:4000})
 await wait(1800);await v.snap('passage')
 const rect=await v.frame.locator('canvas:visible').last().boundingBox()
 await v.page.mouse.move(rect.x+rect.width*.53,rect.y+rect.height*.53)
 for(let i=0;i<4;i++){await v.page.mouse.wheel(0,210);await wait(180)}
 await wait(1600);await v.snap('edge')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
