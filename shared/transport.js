import {bearingIce,iceHeight,iceMargin} from './ice.js'
import {nearbyGrove,bulk} from './grove.js'
import {bushNear} from './forestThings.js'
import {planeSpec,planeState} from './floatplane.js'
import {stock,offer,vacant} from './dealers.js'
import {crowded} from './bodies.js'
import {walkable,nearbyGround} from './lakeside.js'
import {distance} from './rules.js'

export const machines={
 plane:planeSpec,
 horse:{name:'Saddle horse',speed:13,width:.34,front:1,back:.85,seat:1.54},
 buggy:{name:'Horse and buggy',speed:10.5,width:.84,front:3.65,back:1.33,seat:1.38,team:true},
 carriage:{name:'Mail carriage',speed:9.4,width:.9,front:4.55,back:2,seat:2.01,team:true},
 car:{name:'Steam roadster',speed:24,width:.92,front:1.66,back:1.75,seat:1.19}
}
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const ahead=(o,d=0,r=0)=>({x:o.x+Math.sin(o.yaw)*d+Math.cos(o.yaw)*r,z:o.z-Math.cos(o.yaw)*d+Math.sin(o.yaw)*r})
export function vehicle(id,kind,owner,q){
 return {id,kind,owner,...(kind==='plane'?planeState():{}),x:q.x,z:q.z,y:kind==='plane'?0:q.y,yaw:q.yaw,v:0,turn:0}
}
// Spare seats in model space, front bench first. Seat zero is the driver.
export const seats={
 buggy:[[-.21,1.375,.29]],
 carriage:[[-.3,2.01,-.72],[-.28,1.36,.75],[.28,1.36,.75]],
 car:[[.24,1.19,.28],[-.24,1.19,1.14],[.24,1.19,1.14]]
}
// Whoever holds the reins, which need not be whoever owns her.
export const driverOf=(v,players)=>{for(const p of players)if(p.travel?.ride===v.id&&!p.travel.passenger)return p;return null}
export function spare(v,players){
 if(!seats[v.kind]||v.air||Math.abs(v.v)>1.7)return 0
 const used=new Set()
 for(const p of players)if(p.travel?.ride===v.id)used.add(p.travel.passenger)
 return 1+seats[v.kind].findIndex((_,i)=>!used.has(i+1))
}
export function travelSeat(v,passenger){
 if(passenger){
  const [x,,z]=seats[v.kind][passenger-1]
  return {...ahead(v,-z,x),y:v.y,yaw:v.yaw,pitch:0,posture:0,steps:0,ride:v.id,passenger}
 }
 return {...ahead(v,v.kind==='car'?-.28:v.kind==='carriage'?.72:v.kind==='buggy'?-.29:0),y:v.y+(v.kind==='plane'?1:0),yaw:v.yaw,pitch:0,posture:0,steps:0,ride:v.id}
}
export const closeTo=(q,v)=>distance(q,v)<(v.kind==='plane'?5.2:3.75)&&Math.abs(q.y-v.y)<2.45
// A trunk is a circle against the whole chassis, not just the wheel
// contact points. The horse ahead of a cart has its own narrow outline.
function clearance(q,o,m){
 const dx=o.x-q.x,dz=o.z-q.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw)
 const side=Math.abs(dx*c+dz*s),along=dx*s-dz*c
 const gap=(back,front,width)=>Math.hypot(Math.max(0,side-width),Math.max(0,along-front,-back-along))
 return m.team?Math.min(gap(m.back,1,m.width),gap(0,m.front,.34)):gap(m.back,m.front,m.width)
}
// Sweep the corners, axle, drawbar and horse through the same obstacles
// as a walker. Validate the turn as well as the straight part of the step.
export function fitsOnLand(chart,land,v,to,spawn=false){
 const spec=machines[v.kind]
 const centre={x:v.x,y:v.y,z:v.z,ride:v.id||'new'}
 if(!walkable(chart,centre,to.x,to.z,land,false)||centre.swim||centre.wade>.31||Math.abs(centre.y-v.y)>.52)return false
 to.y=centre.y
 if(crowded(land,v,to))return false
 const {front,back,width}=spec
 for(const o of [...nearbyGrove(chart.source,to.x,to.z,front+3),...chart.source?.country?bushNear(chart,to.x,to.z,front+3,land.builds):[]]){
  if(land.felled[o.id]||Math.abs(o.y-to.y)>1.3)continue
  const next=clearance(to,o,spec),radius=o.type==='rock'?bulk(o):Math.max(.14,bulk(o)-.21)
  if(next>=radius)continue
  // An old save or a regrown tree can start inside the vehicle. It
  // must be possible to get out, but never push farther into a trunk.
  if(spawn||next+1e-7<clearance(v,o,spec))return false
 }
 const check=(u,d)=>{
  const point=ahead(to,u,d),q=spawn?{...centre}:{...ahead(v,u,d),y:v.y,ride:centre.ride}
  q.y=nearbyGround(chart,q,q.x,q.z,land)
  if(!walkable(chart,q,point.x,point.z,land,false)||q.swim||q.wade>.31||Math.abs(q.y-to.y)>.46+Math.abs(u)*.46)return false
  return !land.builds.some(b=>b.done&&b.kind==='deck'&&Math.abs(point.x-b.x)<1.51&&Math.abs(point.z-b.z)<1.51&&b.y>q.y+.56&&b.y-q.y<spec.seat+1.42)
 }
 if(!check(front,0)||!check(-back,0))return false
 for(const s of [-1,1]){
  if(!check(0,width*s)||!check(-back,width*s)||!check(spec.team?1:front,width*s))return false
  if(spec.team&&!check(front-.62,.3*s))return false
 }
 return true
}
// Look a braking distance past the leading axle, including when
// reversing. Channels aren't obstacles for an aircraft on floats.
export function iceWarning(chart,v){
 if(!v.onIce||v.kind==='plane')return ''
 const spec=machines[v.kind],back=v.v<-.05
 const edge=back?spec.back:spec.front
 const look=3+Math.abs(v.v)*.7+v.v*v.v/(v.kind==='car'?16:20)
 for(let d=edge;d<edge+look;d+=1){
  const at=ahead(v,back?-d:d)
  if(!chart.water(at.x,at.z))break
  if(iceMargin(chart,at.x,at.z)<.04)return back?'Thin ice or open water behind you':'Thin ice or open water ahead'
 }
 return ''
}

export const worth={plane:110,horse:7,buggy:14,carriage:23,car:95}
export const priceOf=v=>v.cost||0
export const stockAt=(w,q,howFar)=>{
 const items=stock.filter(v=>distance(q,v)<howFar&&!vacant(w.province,v)).map(v=>offer(w.province,v))
 const pen=w.province?.encounters?.['den-horses']
 if(pen?.horses&&!pen.retired)for(const v of pen.horses)if(distance(q,v)<howFar)items.push(v)
 return items
}
