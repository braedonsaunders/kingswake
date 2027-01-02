// A browser at anchor watches another captain on the real server.
// Delay incoming snapshots themselves. CDP latency misses WebSocket frames.
import {voyage,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const v=await voyage('passing-ship',({p,w})=>{
 w.time=660;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(p.ship,{active:true,anchor:true,x:-17000,z:1500,yaw:0,grace:1e9,ambush:1e9,total:9000})
},{width:1280,height:720,preload:'./tests/fightFixture.mjs',before:async page=>{
 await page.routeWebSocket('**',socket=>{
  const server=socket.connectToServer()
  server.onMessage(data=>setTimeout(()=>socket.send(data),90))
 })
}})
try{
 const {page}=v
 await v.until(s=>s.mode==='nav')
 const o=vessel(2,{id:'west',x:-16964,z:1515},'sovereign')
 o.fit.cloth='silk'
 const id=await v.ask(`({world,arg})=>{
  const p=world.add('ash','Ash')
  p.atYard=false;p.shipless=false;p.travel=null
  Object.assign(p.ship,arg,{id:p.id,active:true,anchor:true,grace:1e9,ambush:1e9,total:9000})
  return p.id
 }`,o)
 await page.waitForFunction(id=>window.kw.drawnHull(id)?.visible,id,{timeout:18000})
 await wait(1100)
 await v.ask(`({world,w,arg})=>{Object.assign(world.active.get(arg).ship,{anchor:false,speed:33.528,canvas:1,sail:3,gust:w.time+180,order:'sheet'})}`,id)
 await wait(1200)
 await v.snap('passing')
 const points=await page.evaluate(id=>new Promise(resolve=>{
  const points=[],start=performance.now()
  function read(){
   const root=window.kw.drawnHull(id),time=performance.now()-start
   if(root?.visible)points.push([time,root.position.x,root.position.z])
   if(time<5500)requestAnimationFrame(read)
   else resolve(points)
  }
  read()
 }),id)
 assert.ok(points.length>20)
 const start=points[0],end=points.at(-1)
 const mph=(start[2]-end[2])*1000/(end[0]-start[0])/.44704
 const residual=points.slice(1).map(([t,x,z],i)=>points[i][2]-z-33.528*(t-points[i][0])/1000)
 const worst=Math.max(...residual.map(Math.abs))
 const backwards=points.slice(1).filter((q,i)=>q[2]>points[i][2]+.01).length
 console.log({frames:points.length,mph,worst,backwards})
 assert.ok(Math.abs(mph-75)<5)
 assert.equal(backwards,0)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
