// Server preload for disposable browser worlds only.
const here=process.cwd()
const {World}=await import(here+'/server/world.js')
const {vehicle,travelSeat}=await import(here+'/shared/transport.js')
const {siteById,siteFloor}=await import(here+'/shared/sites.js')
let world
const add=World.prototype.add
World.prototype.add=function(...args){world=this;return add.apply(this,args)}
process.on('message',({stage:m})=>{
 if(!m||!world)return
 const w=world.w
 if(m.time!=null)w.time=m.time
 for(const p of world.active.values()){
  if(m.timeOnly)continue
  const {x,z,yaw,pitch}=m
  let y=world.atlas.height(x,z)
  if(m.id){
   const s=siteById.get(m.id)
   if(s)y=Math.max(y,siteFloor(x,z,y+2,.8,w.time,w.province.sites.state))
  }
  const at={x,z,y,yaw,pitch,steps:0}
  if(m.horse){
   const v=vehicle(++w.serial,'horse',p.id,at)
   w.province.vehicles={[v.id]:v}
   p.travel=travelSeat(v)
  }else p.travel=at
  world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:''})
 }
})
