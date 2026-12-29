// Loaded only by the private voyage child. Place the pair between runs and
// block the real simulation thread on request. Movement still comes over ws.
import {World} from '../server/world.js'
import {vehicle,travelSeat,ahead} from '../shared/transport.js'
let world
const add=World.prototype.add
World.prototype.add=function(...args){world=this;return add.apply(this,args)}
process.on('message',({pair})=>{
 if(!world||!pair)return
 if(pair.stall)return Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,3000)
 const {name,driver,id,stand}=pair,w=world.w,kind=name==='roadster'?'car':name
 const at={x:-22445,z:-536,yaw:-1.79}
 at.y=world.atlas.height(at.x,at.z)
 const v=vehicle(id,kind,driver,at)
 if(kind==='plane')Object.assign(v,{y:at.y+28,v:24,air:true,throttle:.5})
 if(name==='roadster')v.look={paint:'red'}
 w.province.vehicles={[id]:v}
 for(const p of world.active.values()){
  const side=stand?2.2:kind==='plane'?16:7,q=ahead(at,stand?0:kind==='plane'?38:5,side)
  p.travel=p.id===driver?travelSeat(v):{...q,y:world.atlas.height(q.x,q.z),yaw:at.yaw-(stand?Math.PI/2:kind==='plane'?1.42:2),pitch:kind==='plane'?1.02:-.08,steps:0}
  world.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:''})
 }
})
