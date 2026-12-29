// Photograph an actual load aboard a town barge, both at the landing and
// underway. Set SEA=.5 for a save made half way to the destination.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {runs,whereBarge} from '../shared/barges.js'
import {at} from '../shared/foundation.js'
import {industryTown,run} from './industryTown.mjs'

const {atan2,hypot}=Math
const sea=Number(process.env.SEA||0)
let wharf,h,line
const v=await voyage('barge',({world,p,ashore,w})=>{
 const t=industryTown(world,p)
 ;({wharf,h}=t)
 t.order('route',{b:wharf.id,to:'elm',send:'wood',bring:'gold'})
 t.order('staff',{to:wharf.id,n:1})
 line=t.d.lines[wharf.id]
 assert.equal(line.to,'elm')
 assert.equal(t.d.folk.filter(q=>q.j===wharf.id).length,2)
 assert(run(world,1250,()=>sea?line.at>0:line.load?.n>0),'waiting for a loaded barge')
 assert.equal(line.load.k,'wood')
 if(sea){
  assert.equal(line.load.n,100)
  run(world,runs(line).out*sea)
  assert.equal(whereBarge(line,w.time).leg,'out')
 }
 const pos=at(wharf,2,-6)
 ashore(pos.x,pos.z,undefined,atan2(wharf.x-pos.x,pos.z-wharf.z))
 console.log(wharf.id,line.name,line.load,whereBarge(line,w.time).leg)
},{width:1440,height:860,quality:process.env.QUALITY||'balanced',dpr:+(process.env.DPR||1),options:{god:true}})
const {frame:page,snap}=v
async function look(name,bearing,range,up){
 // Pass a short stretch of arc to the camera. Never move the player or ship.
 const now=await page.evaluate(()=>kw.w.time)
 const track=Array.from({length:101},(_,i)=>whereBarge(line,now+i*.15,{}))
 await page.evaluate(({now,track,bearing,range,up})=>{
  kw.night.pose=c=>{
   const t=Math.min(99,Math.max(0,(kw.w.time-now)/.15)),k=Math.floor(t),f=t-k
   const a=track[k],b=track[k+1],x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
   const yaw=a.yaw+bearing
   c.position.set(x+Math.sin(yaw)*range,up,z-Math.cos(yaw)*range)
   c.lookAt(x,2.4,z)
   return false
  }
 },{now,track,bearing,range,up})
 await wait(2200)
 const ship=await page.evaluate(()=>{
  const scene=kw.scenery.getObjectByName('Traffic')
  return scene?.children.filter(o=>o.visible&&!o.isInstancedMesh).map(o=>[o.name,o.position.x,o.position.z,o.getObjectByName('square')?.scale.y])
 })
 const q=whereBarge(line,await page.evaluate(()=>kw.w.time))
 await snap(name)
 const boat=ship?.find(([,x,z,sail])=>sail!=null&&hypot(x-q.x,z-q.z)<8)
 assert(boat,JSON.stringify([q,ship]))
 if(q.stop)assert.ok(boat[3]<.06,'the sail should be furled at the landing')
 else if(q.way>.5)assert.ok(boat[3]>.95,'under sail')
}
try{
 const saved=await page.evaluate(([id,b])=>kw.hearths[id].lines[b],[h.id,wharf.id])
 assert.equal(saved.to,'elm')
 assert.equal(saved.load?.k,'wood')
 if(!sea&&!process.env.QUICK){
  await v.snap('walk')
  await v.key('KeyG')
  await page.locator('.hb .tabs button').filter({hasText:/^Routes/}).click()
  await wait(500);await snap('book');await v.key('Escape')
  await v.key('KeyM');await wait(1500);await snap('chart');await v.key('Escape')
 }
 await v.key('F2')
 if(sea){
  await look('sea-a',.9,21,5)
  await look('sea-b',-2.2,16,3.4)
  await look('sea-c',2.6,26,4)
 }else{
  await look('landing',1.34,23,9)
  await look('crew',-.72,15,6)
  await look('top',2.6,24,22)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
