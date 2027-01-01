// Photograph the same streets by day and night. VITE_DIAG=1 build, High,
// native headed Chrome. The server stays in an isolated fixture.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {yearStartFor} from '../shared/season.js'
const places=[],inns=!!process.env.INNS
const v=await voyage('wards',({p,w,world,ashore})=>{
 p.shipless=false;w.time=580;w.yearStart=yearStartFor(w.time,7,5)
 for(const port of world.atlas.ports){
  const d=district(world.atlas,port),{id,name}=port
  if(id==='west')ashore(d.spawn.x,d.spawn.z,d.spawn.y,d.yaw)
  if(process.env.ONLY&&!process.env.ONLY.split(',').includes(id))continue
  const [x,z,u,v]=!process.env.MEASURE&&d.square?.view||[0,d.street-3,0,d.back-6]
  const centre=(d.back+d.street)/2,h=port.kind==='capital'?122:port.id==='rook'?114:77
  const pos=(x,z,y)=>{const q=d.world(x,z);return [q.x,y,q.z]}
  const air=[pos(-10,centre+46,h+d.top),pos(0,centre+3,d.court)]
  const eye=[pos(x,z,d.level(x,z)+1.63),pos(u,v,d.court+2.2)]
  if(inns){
   const l=d.lots.find(p=>p.room),{host,table}=l.room,f=Math.sign(host.x)
   const at=(x,z,h)=>pos(l.x+x,l.z+z,l.y+h)
   const counter=[at(-f*.62,2.34,1.65),at(host.x,host.z,1.4)]
   const cards=[at(f*.5,2.2,1.54),at(table.x,table.z,1.17)]
   places.push({id,name,eye:counter,air:cards})
  }else places.push({id,name,eye,air})
 }
},{headed:true,nativeFrames:true,framed:true,width:1280,height:800,quality:'high',options:{resolution:'full'}})
const {frame,snap}=v
try{
 await v.page.bringToFront()
 await v.key('F2');await wait(1400)
 await frame.evaluate(()=>{
  const safe=kw.safe
  kw.safe=(k,f,...a)=>{
   if(k!=='towns')return safe(k,f,...a)
   const t=performance.now()
   try{return safe(k,f,...a)}finally{window.work+=performance.now()-t}
  }
  kw.night.pose=c=>{
   c.position.set(...window.cam[0]);c.lookAt(...window.cam[1])
   kw.w.time=window.hour
   return false
  }
  window.cam=[[0,0,0],[0,0,1]];window.hour=580
 })
 for(const place of places){
  const {id,air,eye,name}=place
  const stats=await frame.evaluate(async({eye,name,inns})=>{
   window.work=0;window.hour=580;window.cam=eye
   const start=performance.now(),next=()=>new Promise(requestAnimationFrame)
   let ready=false,group
   for(let i=0;i<950&&!ready;i++){
    await next()
    group??=kw.scenery.getObjectsByProperty('name',name).find(g=>g.isGroup&&g.children.length)
    ready=group?.visible&&group.children.slice(0,5).every(g=>!g.visible||g.children.length)
   }
   if(!ready)throw Error('Town did not load: '+name)
   const loading=performance.now()-start,cost=work
   if(inns)return {ready,loading,cost}
   for(let i=0;i<80;i++)await next()
   const durations=[]
   window.work=0
   let then=await next()
   for(let i=0;i<100;i++){
    const now=await next();durations.push(now-then);then=now
   }
   const mean=durations.reduce((s,n)=>s+n,0)/durations.length
   return {ready,loading,cost,mean,p95:durations.sort((a,b)=>a-b)[95],tick:work/101,day:kw.day}
  },{eye,name,inns})
  console.log(JSON.stringify({id,...stats},(_,v)=>typeof v==='number'?+v.toFixed(3):v))
  assert.ok(stats.ready,id)
  if(!process.env.MEASURE)for(const [label,cam,time] of inns?[['bar',eye,580],['snug',air,1580]]:[['eye',eye,580],['air',air,580],['moon',air,1580],['night',eye,1580]]){
   await frame.evaluate(([c,t])=>{window.cam=c;window.hour=t},[cam,time])
   await wait(label==='moon'||label==='snug'?2100:880)
   await snap(id+'-'+label)
  }
  assert.deepEqual(v.errors,[])
 }
}finally{await v.close()}
