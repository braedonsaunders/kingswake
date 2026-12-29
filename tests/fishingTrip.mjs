// Reopen the lake with a fishing boat about to leave the stage.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {industryTown,run} from './industryTown.mjs'
let id
const v=await voyage('fishingTrip',({world,p,ashore})=>{
 const {h,d,yard,order}=industryTown(world,p),b=yard('fishery')
 run(world,2)
 order('assign',{id:d.folk[0].id,to:b.id})
 b.makes='fish'
 assert(run(world,350,()=>d.folk.some(q=>q.a==='skiff')))
 id=h.id
 const [x,z,a]=b.stage
 ashore(x,z,b.stage[4],Math.PI-a)
 p.district=''
},{width:1440,height:900,quality:'high'})
try{
 const page=v.frame
 await v.key('F2')
 await page.evaluate(id=>{
  const q=kw.hearths[id].folk.find(o=>o.cast)
  if(!q)throw Error('No trip')
  window.tripAt=q.at
  kw.night.pose=c=>{
   const hull=kw.scenery.getObjectByName('Skiff')
   if(!hull)return false
   const {x,y,z}=hull.position
   c.position.set(x+3.9,y+2.3,z+4.9)
   c.lookAt(x,y+.75,z)
   return false
  }
 },id)
 for(const [t,name] of [[6,'rowing'],[16,'casting'],[37,'home']]){
  await page.waitForFunction(t=>kw.w.time>=window.tripAt+t,t,{timeout:50000})
  await wait(200)
  await v.snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
