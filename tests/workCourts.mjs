import {voyage,wait} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import assert from 'node:assert/strict'
const game=await voyage('workCourts',({p,w,ashore})=>{
 w.time=862;w.yearStart=yearStartFor(862,7,9)
 p.atYard=false;p.shipless=true;p.safe=w.time+150
 ashore(33428.8,-8746.7);p.district='crown'
},{source:true,width:1600,height:900,quality:'high',options:{resolution:'full'}})
const {page}=game
try{
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 async function shot(name,x,z,yaw,pitch,height){
  await page.evaluate(({x,z,yaw,pitch,height})=>{
   const y=height??kw.shore.height(x,z)+1.66
   kw.night.pose=c=>{
    c.position.set(x,y,z)
    c.rotation.set(pitch,yaw,0,'YXZ')
    return false
   }
   Object.assign(kw.walker,{x,y,z,pitch,yaw:-yaw})
  },{x,z,yaw,pitch,height})
  await wait(1300)
  await page.waitForFunction(()=>kw.lots.stats().pending===0,null,{timeout:50000})
  await game.snap(name)
  console.log(name,await page.evaluate(()=>[kw.lots.stats().pending,kw.lots.stats().peak,kw.lots.stats().peaks]))
 }
 await shot('seam',33428.8,-8746.7,-.71,-.054)
 await shot('yards',33900,-8800,0,-.445,69.29)
 await shot('cart',33929.452,-8876.249,-2.849857,-.13)
 await shot('stable',33967.452,-8878.249,-2.849857,-.13)
 await shot('work',33996.916,-8708.471,-.386736,-.15)
 assert.deepEqual(game.errors,[])
}finally{await game.close()}
