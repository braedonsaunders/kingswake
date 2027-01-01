// Photograph the real room, standing just inside its door, facing the keeper.
import {voyage,wait} from './harness.mjs'
import {rounds} from '../shared/rounds.js'
import {district} from '../shared/streets.js'
import {townJobs} from '../shared/townJobs.js'
import {allBranches,readJob} from '../shared/jobs.js'
import {keepsakes} from '../shared/trades.js'
import {shopPoint} from '../shared/shops.js'
const ids=process.argv.slice(2),rooms=[],shelf=!!process.env.SHELF
const v=await voyage('counters',({world,w,ashore,p})=>{
 w.time=620
 // Stage completed journals for a separate full-shelf view.
 if(shelf)for(const {id,giver} of townJobs){
  const b=allBranches(readJob(id).job)[0]
  p.jobs.done[id]={b}
  const {changes,end}=readJob(id,p.jobs)
  w.province.jobs.changes[id]={...changes,place:giver.split('.')[0],end,by:p.name}
 }
 for(const port of world.atlas.ports){
  if(ids.length&&!ids.some(id=>id.split('.')[0]===port.id))continue
  const d=district(world.atlas,port)
  for(const l of d.shops)if(l.shop.people&&(!ids.length||ids.includes(port.id)||ids.includes(l.shop.id))){
   if(shelf&&!keepsakes(w,l.shop).length)continue
   const c=l.shop.counters[0],q=shopPoint(l,shelf?.05:ids.length?-.68:.48,Math.min(l.d/2-.7,c.z+(shelf?2.71:ids.length?3.5:3.8))),a=d.world(q.x,q.z),b=d.world(c.at.x,c.at.z)
   // A quiet time in the normal shopping day, clear of passing customers.
   const r=rounds(d)
   let hour=shelf?625:ids.length?90:600
   while(!ids.length&&hour<1100&&r.who.some(({k})=>[0,3,7,12].some(dt=>{
    const o=r.at(k,hour+dt,w.shops)
    return o&&Math.hypot(o.x-q.x,o.z-q.z)<4.8
   })))hour+=19
   rooms.push({hour,name:l.shop.id+(shelf?'-shelf':''),port:port.id,x:a.x,z:a.z,y:l.y,yaw:Math.atan2(b.x-a.x,a.z-b.z),pitch:shelf?.08:-.105})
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
  if(ids.length){
   await v.ask('({w,arg})=>{w.time=arg}',shelf?430:1020)
   await wait(3200)
   await v.snap(q.name+'-late')
  }
  console.log(q.name,JSON.stringify((await v.state()).travel).slice(0,128))
  if(v.errors.length)throw Error(v.errors[0])
 }
}finally{await v.close()}
