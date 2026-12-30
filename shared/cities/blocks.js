import {layout,deux} from './plan.js'
import {from,block,room} from '../plan.js'
import {counter} from './counters.js'

const {cos,sin,hypot,max,ceil}=Math

// Only the whole city goes in the gazetteer. A footprint is a small site
// in the ground index so a footstep never tests a streetful of walls.
function footprint(x,z,r){
 return {x,z,r,y:0,c:1,n:0,plot:true,shape:[],clear:[],floors:[],solids:[]}
}
function plan(def){
 const {id,name,x,z}=def,{streets,lots,squares}=layout(def)
 const plots=[],marks=[],rooms=[],dirt=[]
 const quays=def.quays||[]
 // Put the map pin on the market, clear of the through road.
 const pin=squares[0]
 for(const q of quays){
  const p=footprint(x+q.x,z+q.z,hypot(q.w,q.d)/2+55)
  q.plot=p
  q.id=id+'.quay'+plots.length
  q.wall={x:p.x,z:p.z,a:-q.a,w:q.w/2,d:q.d/2,material:'pier'}
  p.clear.push({x:-q.dx*16,z:-q.dz*16,a:q.a,w:q.w+12,d:53})
  p.floors.push({x:0,z:0,a:q.a,w:q.w,d:q.d,y:q.y})
  plots.push(p)
 }
 if(def.bridge){
  const {x:u,north,south,deck}=def.bridge
  const p=footprint(x+u,z+(north+south)/2,(south-north)/2+20)
  p.clear.push({x:0,z:0,w:11,d:south-north+38})
  for(const side of [-1,1]){
   const at=side*(south-north)/2
   const n=side<0?32:18
   for(let i=0;i<n;i++)p.floors.push({x:0,z:at+side*(i+.5)*.36,w:3.4,d:.36,y:deck-i*.18})
  }
  def.bridge.steps=p.floors
  plots.push(p)
 }
 let r=0
 for(const b of lots){
  b.id=id+'.'+b.street+'-'+b.k
  const plot=footprint(b.x,b.z,hypot(b.w,b.d)/2+3),o={x:0,z:0,a:b.a,w:b.w,d:b.d}
  b.plot=plot
  plot.clear.push({...o,w:b.w+3,d:b.d+3})
  plot.shape.push({...o,w:b.w+.35,d:b.d+.35,turn:[cos(b.a),sin(b.a)],fall:1.65})
  const desk=counter(def,b)
  if(desk){
   const walls=room({...o,top:3.65,t:.3,doors:[{side:'f',at:0,w:1.95}]})
   plot.solids.push(...walls.solids,block(o,0,0,b.w*.53,.85,1.05))
   plot.floors.push(walls.floor)
   b.room={...walls.dark,x:b.x-x,z:b.z-z}
   rooms.push(b.room)
   b.mark={id:b.street+'-'+b.k,x:b.x-pin.x,z:b.z-pin.z,talk:desk,label:desk.name,reach:2.2,when:()=>!plot.gone}
   marks.push(b.mark)
  }else plot.solids.push(block(o,0,0,b.w,b.d,b.h+1,-1))
  plots.push(plot)
  r=max(r,hypot(b.x-x,b.z-z)+16)
 }
 for(const q of squares){
  const plot=footprint(q.x,q.z,hypot(q.w,q.d)/2+3)
  plot.clear.push({x:0,z:0,w:q.w+3,d:q.d+3})
  plots.push(plot)
 }
 for(const s of streets){
  if([20,21,48,85].includes(s.index)&&id==='deux'){
   const {x,z,w,d,a}=s.path,p=footprint(x,z,w/2+6)
   s.walk={x:0,z:0,w:w+1,d:d+.6,a,y:1.54}
   p.floors.push(s.walk)
   plots.push(p)
  }
  dirt.push([s.x-pin.x,s.z-pin.z,s.u-pin.x,s.v-pin.z,s.width])
  const n=ceil(s.length/48),step=s.length/n
  for(let i=0;i<n;i++){
   const p=from(s,(i+.5)*step,0),plot=footprint(p.x,p.z,step/2+8)
   plot.clear.push({x:0,z:0,a:s.a,w:step+2,d:s.width*2+4})
   plots.push(plot)
  }
 }
 const site={id,name,x:pin.x,z:pin.z,y:0,yaw:0,r:r+hypot(pin.x-x,pin.z-z),city:true,dirt,marks,kind:'City',way:true,small:true,line:def.text}
 return {id,name,x,z,r,city:def,site,streets,lots,squares,quays,plots,rooms,marks}
}
export const cities=[deux].map(plan)
export function seatCities(ground,changed){
 for(const city of cities)if(!changed||changed(city))for(const b of city.lots){
  const y=ground(b.f.x,b.f.z)+.1
  b.y=b.plot.y=y
  b.plot.shape[0].y=y-.095
  if(b.mark){
   b.mark.y=y
   b.room.y0=y-.15;b.room.y1=y+3.65
  }
 }
}
// The lake book remembers an old claim even after its owner takes it down.
export function leavePlots(ids){
 const leave=new Set(ids)
 for(const s of cities)for(const b of [...s.lots,...s.quays])b.plot.gone=leave.has(b.id)
}
