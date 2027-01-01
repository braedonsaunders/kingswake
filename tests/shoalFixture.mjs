// Put one observer at each leg of the course on a disposable lake.
// The game still resolves sight, hearing, climbing and the consequences.
import {World} from '../server/world.js'
import {siteById,siteFloor,toWorld} from '../shared/sites.js'
import {lee} from '../shared/shoal.js'
import {quests} from '../shared/orders/shoalwalkers.js'
import {offset} from '../shared/navy.js'
let world
const add=World.prototype.add
World.prototype.add=function(...args){world=this;return add.apply(this,args)}
process.on('message',({shoal:a})=>{
 if(!world||!a)return
 const w=world.w
 for(const p of world.active.values()){
  const [job,s,time,u,v,pitch,depth]=a
  w.time=time
  const id=quests[job].id,book=p.jobs
  book.open={[id]:{s,t:time-5,b:[],n:0}}
  book.track=id;book.rev++
  const site=siteById.get('gander-station'),l=lee(w)
  let {x,z}=job===0?toWorld(site,u,v):offset(l.s,u,v)
  const look=job===0?toWorld(site,v<18?3:1.4,v<18?19:46):l.rope
  const yaw=Math.atan2(look.x-x,z-look.z)
  const y=job===0?Math.max(world.atlas.height(x,z),siteFloor(x,z,5)):-.59-depth
  p.travel={x,y,z,yaw,steps:0,pitch,...(job===0?{}:{swim:true,depth})}
  world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:''})
 }
})

import {stepTarget,readJob} from '../shared/jobs.js'
import {rigTrick} from '../server/shoal.js'
process.on('message',({late:a})=>{
 if(!world||!a)return
 const w=world.w
 for(const p of world.active.values()){
  const [job,s,time,x0,z0,u,v,pitch,aboard]=a
  w.time=time
  const id=quests[job-1].id,book=p.jobs
  const r={s,t:time-2,b:[],n:0}
  book.open={[id]:r}
  book.track=id;book.rev++
  const entry=readJob(id,book)
  rigTrick(p,r,entry.step.trick)
  const target=stepTarget(entry,time,w,p.id)
  const site=siteById.get(entry.step.at)
  const point=(x,z)=>site?toWorld(site,x,z):{x:x+target.x,z:z+target.z}
  const {x,z}=point(x0,z0),look=point(u,v)
  const yaw=Math.atan2(look.x-x,z-look.z)
  if(aboard){
   p.travel=null
   Object.assign(p.ship,{x,z,yaw,active:true,speed:0,anchor:true})
   r.ship=p.ship.id
  }else{
   p.ship.active=false
   const y=Math.max(world.atlas.height(x,z),siteFloor(x,z,5,.62,time))
   p.travel={x,y,z,yaw,steps:0,pitch}
  }
  world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:''})
 }
})
