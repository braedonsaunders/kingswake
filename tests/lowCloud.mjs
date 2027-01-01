import {voyage,wait} from './harness.mjs'
import {fogAt} from '../shared/fog.js'
import assert from 'node:assert/strict'
const t=398,x=fogAt(t,0,-4000).front
const v=await voyage('cloud',({p,w,ashore})=>{
 w.time=t;p.shipless=false;ashore(-22131,-415,1.6)
},{width:1200,height:760,quality:'high'})
try{
 await v.key('F2')
 for(const height of [170,610]){
  await v.page.evaluate(({height,t,x})=>{
   kw.night.pose=c=>{
    kw.w.time=t
    c.position.set(x+height*1.5,height,-4000);c.lookAt(x-340,0,-3560)
    return false
   }
  },{height,t,x})
  await wait(3800);await v.snap('fog'+height)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
