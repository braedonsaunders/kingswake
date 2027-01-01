import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {nearbyGrove} from '../shared/grove.js'
let pine
const v=await voyage('eyeLeaves',({ashore,w,p,world})=>{
 pine=nearbyGrove(world.atlas,-24996,-5293,36).find(n=>n.name==='Old white pine'&&n.s>.7)
 ashore(pine.x+1,pine.z+1,pine.y)
 w.time=675;p.shipless=false;p.district=''
},{width:1280,height:720,quality:'high'})
try{
 await v.key('F2')
 for(const [name,x,y,z] of [['approach',.8,4.72,2.9],['bough',.42,4.72,1.2],['close',.31,4.72,.74],['trunk',0,1.62,.61]]){
  await v.page.evaluate(({o,x,y,z})=>{
   kw.night.pose=c=>{
    kw.w.time=675
    c.position.set(o.x+x,o.y+y,o.z+z);c.lookAt(o.x,o.y+y-.1,o.z)
    return false
   }
  },{o:pine,x,y,z})
  await wait(name==='approach'?2000:680)
  await v.snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
