// Photograph the real room, standing just inside its door, facing the keeper.
import {voyage,wait} from './harness.mjs'
import {rounds} from '../shared/rounds.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'
const ids=process.argv.slice(2),rooms=[]
const v=await voyage('counters',({world,w,ashore,p})=>{
 w.time=620
 for(const port of world.atlas.ports){
  if(ids.length&&!ids.some(id=>id.split('.')[0]===port.id))continue
  const d=district(world.atlas,port)
  for(const l of d.shops)if(l.shop.people&&(!ids.length||ids.includes(port.id)||ids.includes(l.shop.id))){
   const c=l.shop.counters[0],q=shopPoint(l,ids.length?1.62:.48,Math.min(l.d/2-.7,c.z+(ids.length?2.55:3.8))),a=d.world(q.x,q.z),b=d.world(c.at.x,c.at.z)
   // A quiet time in the normal shopping day, clear of passing customers.
   const r=rounds(d)
   let hour=ids.length?325:600
   while(hour<1100&&r.who.some(({k})=>[0,3,7,12].some(dt=>{
    const o=r.at(k,hour+dt,w.shops)
    return o&&Math.hypot(o.x-q.x,o.z-q.z)<4.8
   })))hour+=19
   rooms.push({hour,name:l.shop.id,port:port.id,x:a.x,z:a.z,y:l.y,yaw:Math.atan2(b.x-a.x,a.z-b.z),pitch:-.105})
  }
 }
 const q=rooms[0]
 ashore(q.x,q.z,q.y,q.yaw);p.district=q.port
},{width:1600,height:900,quality:'high',preload:'./tests/fightFixture.mjs'})
try{
 await v.until(s=>s.mode==='play',45000)
 let lastPort
 for(const q of rooms){
  await v.ask('({p,w,arg})=>{w.time=arg.hour;Object.assign(p.travel,arg);p.district=arg.port}',q)
  await v.page.evaluate(q=>{Object.assign(kw.walker,q);kw.clean=true;document.body.classList.add("clean-view")},q)
  await v.until(s=>s.travel&&Math.hypot(s.travel.x-q.x,s.travel.z-q.z)<.5,12000)
  await v.face(q.yaw,q.pitch)
  await wait(q.port!==lastPort?4400:2500)
  lastPort=q.port
  await v.snap(q.name)
  console.log(q.name,JSON.stringify((await v.state()).travel).slice(0,128))
  if(v.errors.length)throw Error(v.errors[0])
 }
}finally{await v.close()}
