// Matched views of the passenger line, shot in one voyage.
import {resident} from './shipCount.mjs'
import {voyage,wait} from './harness.mjs'
import {loadAtlas} from '../server/atlas.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import {writeFileSync} from 'node:fs'
process.env.VITE_DIAG='1'
const A=loadAtlas(),ship=shipOf.get('augusta')
const v=await voyage('line',({w,p})=>{
 w.time=560;p.gold=40
 const s=galleyAt(A,ship,w.time),x=0,z=-7.4,y=4.72,yaw=Math.PI,q=toWorld(s,x,z)
 p.travel={...q,y,yaw:s.yaw+yaw,pitch:-.05,steps:0,deck:{id:'augusta',x,z,y,yaw}}
 p.district='';p.line={paid:'augusta'}
},{width:1120,height:672,before:async page=>{
 await page.route('**/src/province.js*',async route=>{
  const response=await route.fetch()
  await route.fulfill({response,body:(await response.text()).replace("const moved=shadowFrom.distanceToSquared",`
   if(window.lineView){
    const l=g.galleys.list.find(l=>l.s.id==='augusta')
    if(l?.near){
     const [from,to,fov]=window.lineView
     camera.position.copy(l.near.localToWorld(new T.Vector3(...from)))
     camera.lookAt(l.near.localToWorld(new T.Vector3(...to)))
     camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
     window.lineModel=l
    }
   }
   const moved=shadowFrom.distanceToSquared`)})
 })
}})
const {page}=v
try{
 await page.addStyleTag({content:'body *:not(canvas):not(:has(canvas)){display:none!important}'})
 const views={
  saloon:[[0,6.25,-7.4],[.7,5.7,1],76],
  office:[[2.32,3.42,-9.21],[-1.6,2.85,-7.1],76],
  upper:[[2.07,9.31,11.88],[3.63,8.3,4.5],78],
  rail:[[4.06,6.29,10.7],[4.3,5.85,3],78],
  stern:[[-2.61,6.24,13.46],[1.54,6.42,15.79],83],
  beam:[[49,12,14],[0,10,0],43]
 }
 for(const [k,view] of Object.entries(views)){
  await page.evaluate(view=>window.lineView=view,view)
  await page.waitForFunction(()=>window.lineModel?.rooms)
  if(k==='saloon')await page.waitForFunction(()=>{
   let waiting=false
   window.lineModel.rooms.traverse(o=>{
    if(o.material?.name==='Prints'&&o.material.map?.isDataTexture)waiting=true
   })
   return !waiting
  },null,{timeout:30000})
  await wait(k==='saloon'?2300:950)
  if(!process.env.COUNT_ONLY)await v.snap(k)
 }
 const counts=await Promise.all(['near','rooms'].map(k=>resident(page,k)))
 writeFileSync(v.out+'/line.json',JSON.stringify(counts.map(o=>o.triangles)))
 if(v.errors.length)throw Error(v.errors[0])
}finally{await v.close()}
