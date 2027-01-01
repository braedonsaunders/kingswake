// Check the actual surface drawn over the tester's swim, including its elevation.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {waterLevel} from '../shared/angling.js'

const x=40376,z=-7526
let level,centre
const v=await voyage('trout',({w,p,world,ashore})=>{
 const a=world.atlas,pond=a.country.waterAt(x,z)
 assert.equal(pond.name,'Trout Lake')
 level=waterLevel(a,x,z)
 centre=[(pond.box[0]+pond.box[2])/2,(pond.box[1]+pond.box[3])/2]
 w.time=955;p.shipless=false
 ashore(x,z,level-.59,1.2);p.district=''
 Object.assign(p.travel,{swim:true,pool:level,depth:0})
},{width:1600,height:900,quality:'high'})
try{
 await v.key('F2')
 await wait(1800)
 await v.snap('swim')
 const range=await v.frame.evaluate(([x,z])=>{
  const root=kw.scenery.getObjectByName('Inland waters')
  const m=root.children.find(m=>m.position.x===x&&m.position.z===z)
  m.geometry.computeBoundingBox()
  const {min,max}=m.geometry.boundingBox
  return [min.y,max.y].map(y=>m.position.y+y)
 },centre)
 for(const h of range)assert.ok(Math.abs(h-level)<.001,'mesh at '+h+' m, swimmer at '+level+' m')
 console.log('Trout Lake',level,'mesh bounds',range)
 for(const [k,eye,look] of [
  ['shore',[40300,level+3,-7065],[40300,level,-7030]],
  ['divide',[36800,3350,-6150],[36800,0,-8040]]
 ]){
  if(k==='divide'){
   await v.key('F4')
   await v.until(s=>s.mode==='fly',3000)
  }
  await v.frame.evaluate(([k,eye,look])=>{
   if(kw.soar.on)Object.assign(kw.soar.body,{x:eye[0],y:eye[1],z:eye[2],yaw:0,pitch:Math.atan2(-eye[1],eye[2]-look[2])})
   kw.night.pose=c=>{
    kw.w.time=955
    window.projection={near:c.near,y:c.position.y}
    if(k==='shore'){c.position.set(...eye);c.lookAt(...look)}
    return false
   }
  },[k,eye,look])
  await wait(3200)
  if(k==='divide'){
   const camera=await v.frame.evaluate(()=>window.projection)
   assert.equal(camera.near,14)
   assert.ok(camera.y>eye[1]&&camera.y<eye[1]+2)
  }
  await v.snap(k)
 }
 await v.key('F4')
 await v.until(s=>s.mode==='play',3000)
 await wait(1400)
 assert.ok(await v.frame.evaluate(()=>kw.walker.swim&&kw.swimmer?.active&&kw.swim))
 const back=await v.frame.evaluate(()=>window.projection)
 assert.equal(back.near,.04)
 assert.ok(Math.abs(back.y-level)<1)
 await v.snap('return')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
