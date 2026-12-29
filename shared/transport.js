import {aerodromes,planeSpec,planeState} from './floatplane.js'
import {track,rails} from './roads.js'
import {walkable,nearbyGround} from './lakeside.js'
import {distance} from './rules.js'

export const machines={
 plane:planeSpec,
 horse:{name:'Saddle horse',speed:11,width:.34,front:1,back:.85,seat:1.54},
 buggy:{name:'Horse and buggy',speed:9.5,width:.86,front:3.27,back:1.08,seat:1.16,team:true},
 carriage:{name:'Mail carriage',speed:8.5,width:.96,front:3.73,back:1.65,seat:1.35,team:true},
 car:{name:'Steam roadster',speed:17,width:.91,front:1.47,back:1.5,seat:1.03}
}
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const ahead=(o,d=0,r=0)=>({x:o.x+Math.sin(o.yaw)*d+Math.cos(o.yaw)*r,z:o.z-Math.cos(o.yaw)*d+Math.sin(o.yaw)*r})
export function vehicle(id,kind,owner,q){
 return {id,kind,owner,...(kind==='plane'?planeState():{}),x:q.x,z:q.z,y:kind==='plane'?0:q.y,yaw:q.yaw,v:0,turn:0}
}
export function travelSeat(v){
 return {...ahead(v,v.kind==='car'?.05:v.kind==='carriage'?.66:0),y:v.y+(v.kind==='plane'?1:0),yaw:v.yaw,pitch:0,posture:0,steps:0,ride:v.id}
}
export const closeTo=(q,v)=>distance(q,v)<3.75&&Math.abs(q.y-v.y)<2.45
// Sweep the corners, axle, drawbar and horse through the same obstacles
// as a walker. Validate the turn as well as the straight part of the step.
export function fitsOnLand(chart,land,v,to,spawn=false){
 const spec=machines[v.kind]
 const centre={x:v.x,y:v.y,z:v.z}
 if(!walkable(chart,centre,to.x,to.z,land)||centre.swim||centre.wade>.31||Math.abs(centre.y-v.y)>.52)return false
 to.y=centre.y
 const {front,back,width}=spec
 const check=(u,d)=>{
  const point=ahead(to,u,d),q=spawn?{...centre}:{...ahead(v,u,d),y:v.y}
  q.y=nearbyGround(chart,q,q.x,q.z,land)
  if(!walkable(chart,q,point.x,point.z,land)||q.swim||q.wade>.31||Math.abs(q.y-to.y)>.46+Math.abs(u)*.46)return false
  return !land.builds.some(b=>b.done&&b.kind==='deck'&&Math.abs(point.x-b.x)<1.51&&Math.abs(point.z-b.z)<1.51&&b.y>q.y+.56&&b.y-q.y<spec.seat+1.42)
 }
 if(!check(front,0)||!check(-back,0))return false
 for(const s of [-1,1]){
  if(!check(0,width*s)||!check(-back,width*s)||!check(spec.team?1:front,width*s))return false
  if(spec.team&&!check(front-.62,.3*s))return false
 }
 return true
}
export function groundStep(chart,land,v,input,dt){
 const m=machines[v.kind],road=track(v.x,v.z)
 const pace=m.speed*(road?1:v.kind==='horse'?.84:.49)
 const aim=input.brake?0:input.go*(input.go<0?2.25:pace*(input.fast?1:.55))
 const dv=dt*(input.brake?19:aim*v.v<0?14:aim===0?7:v.kind==='car'?5:6)
 v.v+=clamp(aim-v.v,-dv,dv)
 const twist=input.turn*(v.kind==='horse'?1.95:1.36)*Math.min(1,Math.abs(v.v)/1.4+(v.kind==='horse'?1:0))*Math.sign(v.v||1)
 v.turn+=(twist-v.turn)*(1-Math.exp(-7*dt))
 const n=Math.max(1,Math.ceil((Math.abs(v.v)+Math.abs(v.turn)*m.front)*dt/.19))
 if(!v.v&&Math.abs(v.turn)<.001)return
 for(let i=0;i<n;i++){
  const yaw=wrap(v.yaw+v.turn*dt/n),q={yaw,...ahead({...v,yaw},v.v*dt/n)}
  if(!fitsOnLand(chart,land,v,q)){v.v=v.turn=0;return false}
  Object.assign(v,q)
 }
 return true
}

export const prices={plane:145,horse:12,buggy:28,carriage:46,car:85}
const found=new Set(['bell-plane','elm-horse','tarn-buggy','kiln-car','pine-carriage'])
export const priceOf=v=>found.has(v.id)?0:prices[v.kind]
export function stockAt(w,q,howFar,chart){
 const land=w.province
 const stock=chart?rails.concat(aerodromes(chart)):rails
 return stock.filter(v=>distance(q,v)<howFar&&!(land.sold?.[v.id]>w.time)&&!Object.values(land.vehicles||{}).some(o=>distance(o,v)<4))
}
