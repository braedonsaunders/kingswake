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
