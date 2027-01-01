import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import assert from 'node:assert/strict'
const q=townSpot('west',0,19)
const v=await voyage('skylines',({ashore,w,p})=>{
 ashore(q.x,q.z,q.y,q.yaw)
 p.shipless=false;w.time=570
},{width:1600,height:900,quality:'high',options:{resolution:'full',fov:76}})
const views={
 west:[q.x,q.y+1.68,q.z,1,.26,1],bay:[-21106,4,378,1,.27,1],water:[0,2,0,1,.22,.5],
 woods:[-18100,1530,-5500,-.2,-.94,-.35],high:[-18100,2980,-5500,-.2,-.7,-.65]
}
try{
 await v.key('F2')
 for(const k of (process.env.VIEWS||Object.keys(views).join(',')).split(',')){
  await v.frame.evaluate(([x,y,z,u,v,w])=>{
   kw.night.pose=c=>{
    kw.w.time=570
    c.position.set(x,y,z);c.lookAt(x+u,y+v,z+w)
    return false
   }
  },views[k])
  await wait(3300)
  await v.snap(k)
  if(process.env.PACE)console.log(k,await v.frame.evaluate(async()=>{
   const frames=[]
   let prev
   for(let i=0;i<210;i++){
    const at=await new Promise(requestAnimationFrame)
    if(i>=30)frames.push(at-prev)
    prev=at
   }
   frames.sort((a,b)=>a-b)
   return [frames.reduce((a,b)=>a+b,0)/frames.length,frames[90],frames[171],frames.filter(t=>t>25).length]
  }))
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
