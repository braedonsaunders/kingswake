import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const v=await voyage('chartcard',({p,w})=>{
 p.shipless=false;p.travel=null;p.atYard=false;w.time=680
 Object.assign(p.ship,{active:true,anchor:true,x:-26859,z:1024,speed:0})
},{width:1200,height:720})
try{
 const {page,key}=v
 await v.snap('compass')
 await key('KeyM');await wait(800)
 await page.mouse.click(316,360);await wait(800)
 const n=await page.evaluate(()=>{
  const c=document.querySelector('#nv-map'),b=document.querySelector('#nv-card').getBoundingClientRect()
  if(!b.width)throw Error('Missing card')
  return c.placeNames.filter(n=>Math.hypot(n.x-316,n.y-360)<85&&n.x+n.w>b.left&&n.x-n.w<b.right&&n.y>b.top&&n.y-12<b.bottom).length
 })
 await v.snap('pin');assert.equal(n,0)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
