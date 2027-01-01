// Compare both versions at identical door coordinates, and angle. Find a clear view between customers.
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {shopPoint} from '../shared/shops.js'
import assert from 'node:assert/strict'
const rooms=[],ids=process.argv.slice(2)
const v=await voyage(process.env.TOUR||'door',({world,w,ashore,p})=>{
 w.time=610
 for(const port of world.atlas.ports){
  const d=district(world.atlas,port)
  for(const l of d.shops)if(l.shop.people&&(!ids.length||ids.some(id=>id===port.id||id===l.shop.id))){
   const q=shopPoint(l,0,l.d/2-.67),a=d.world(q.x,q.z),b=d.world(l.x,l.z)
   const day=rounds(d)
   const clear=time=>!day.who.some(({k})=>[0,3,6,9].some(dt=>{
    const p=day.at(k,time+dt)
    return p&&Math.abs(p.x-l.x)<l.d/2+.3&&Math.abs(p.z-l.z)<l.w/2+.3
   }))
   const hour=Number(process.env.HOUR)||Array.from({length:34},(_,i)=>610+22*i).find(clear)||1220
   rooms.push({hour,name:l.shop.id,port:port.id,x:a.x,z:a.z,y:l.y,yaw:Math.atan2(b.x-a.x,a.z-b.z),pitch:-.105})
  }
 }
 const q=rooms[0]
 ashore(q.x,q.z,q.y,q.yaw);p.district=q.port
},{width:3840,height:2160,quality:'high',preload:'./tests/fightFixture.mjs'})
try{
 await v.until(s=>s.mode==='play',45000)
 let last
 for(const {hour,...q} of rooms){
  await v.ask('({p,w,arg:{hour,q}})=>{w.time=hour;Object.assign(p.travel,q);p.district=q.port}',{hour,q})
  await v.page.evaluate(q=>{Object.assign(kw.walker,q);kw.clean=true;document.body.classList.add('clean-view')},q)
  await v.until(s=>s.travel&&Math.hypot(s.travel.x-q.x,s.travel.z-q.z)<.5,12000)
  await v.face(q.yaw,q.pitch)
  await wait(q.port!==last?4600:2300)
  last=q.port
  const stats=await v.page.evaluate(id=>{
   const room=kw.scenery.getObjectByName(id)?.getObjectByName('Shop interior')
   if(!room)return null
   let draws=0
   room.traverseVisible(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    draws+=Array.isArray(o.material)?g.groups.length:1
   })
   return {draws}
  },q.name)
  console.log(q.name,hour,JSON.stringify(stats))
  await v.snap(q.name)
  assert.ok(stats?.draws,q.name)
  if(v.errors.length)throw Error(v.errors[0])
 }
}finally{await v.close()}
