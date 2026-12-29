import {bearingIce,iceHeight,iceMargin} from './ice.js'
import {nearbyGrove,bulk} from './grove.js'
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
 const centre={x:v.x,y:v.y,z:v.z}
 if(!walkable(chart,centre,to.x,to.z,land,false)||centre.swim||centre.wade>.31||Math.abs(centre.y-v.y)>.52)return false
 to.y=centre.y
 const {front,back,width}=spec
 for(const o of nearbyGrove(chart.source,to.x,to.z,front+3)){
  if(land.felled[o.id]||Math.abs(o.y-to.y)>1.3)continue
  const next=clearance(to,o,spec),radius=o.type==='rock'?bulk(o):Math.max(.14,bulk(o)-.21)
  if(next>=radius)continue
  // An old save or a regrown tree can start inside the vehicle. It
  // must be possible to get out, but never push farther into a trunk.
  if(spawn||next+1e-7<clearance(v,o,spec))return false
 }
 const check=(u,d)=>{
  const point=ahead(to,u,d),q=spawn?{...centre}:{...ahead(v,u,d),y:v.y}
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
// Wheel angle is independent of speed and spin. Use a rear axle at low
// speeds, progressively less steering lock at speed, and reverse along
// the same arc. A saddle horse can turn on the spot.
export function groundStep(chart,land,v,input,dt){
 const m=machines[v.kind],road=track(v.x,v.z),horse=v.kind==='horse',car=v.kind==='car'
 const ice=v.y===iceHeight&&bearingIce(chart,v.x,v.z)
 // Runners glide farther. Narrow tyres turn more gently on the lake
 // and need a little more stopping distance than on a packed road.
 const pace=m.speed*(ice?(horse?.86:car?.92:1.12):road?1:horse?.95:car?.71:.74)
 const speed=Math.abs(v.v),go=clamp(input.go||0,-1,1)
 const aim=input.brake?0:go*(go<0?(car?4.8:horse?3.6:3.1):pace*(input.fast?1:.64))
 const brake=input.brake||aim*v.v<0
 const grip=!ice?1:car?.56:horse?.89:.78
 const rate=brake?grip*(car?15:13):!aim?(ice&&!horse?1.86:car?3.6:7):grip*(car?8.9-3.6*speed/m.speed:horse?9:6.8)
 v.v+=clamp(aim-v.v,-rate*dt,rate*dt)
 const lock=horse?1:car?.71/(1+.012*speed*speed):.68/(1+.009*speed*speed)
 const steer=clamp(input.turn||0,-1,1)*lock
 v.steer=(v.steer||0)+(steer-(v.steer||0))*(1-Math.exp(-dt*(steer?13:18)))
 const axle=car?2.03:v.kind==='buggy'?1.28:2.13
 const rateTurn=horse?v.steer*(2.95-1.25*speed/m.speed):Math.tan(v.steer)*v.v/axle
 const limit=horse?3:car?Math.min(1.75,19/Math.max(speed,1)):1.62
 const angular=clamp(rateTurn,-limit,limit)
 v.turn=ice&&!horse&&speed>2?v.turn+(angular-v.turn)*(1-Math.exp(-dt*6)):angular
 if(!v.v&&Math.abs(v.turn)<.001){v.turn=0;return}
 const n=Math.max(1,Math.ceil((Math.abs(v.v)+Math.abs(v.turn)*m.front)*dt/.16))
 // If an outside corner meets a trunk, release the turn before stopping.
 // Backing away then retraces the last clear track even with the stick held.
 for(let i=0;i<n;i++){
  const step=v.v*dt/n,angle=v.turn*dt/n
  const roll=delta=>{
   const yaw=wrap(v.yaw+delta)
   const q={yaw,...ahead({x:v.x,z:v.z,yaw:v.yaw+delta*.5},step,horse?0:delta*axle*.41)}
   if(!fitsOnLand(chart,land,v,q))return false
   Object.assign(v,q)
   if(q.y===iceHeight&&bearingIce(chart,q.x,q.z))v.onIce=true
   else if(v.onIce)delete v.onIce
   return true
  }
  if(roll(angle))continue
  if(angle&&step&&(roll(angle*.35)||roll(0))){v.turn*=.35;continue}
  v.v=v.turn=0
  return false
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

export const prices={plane:145,horse:12,buggy:28,carriage:46,car:85}
const found=new Set(['bell-plane','elm-horse','tarn-buggy','kiln-car','pine-carriage'])
export const priceOf=v=>found.has(v.id)?0:prices[v.kind]
export function stockAt(w,q,howFar,chart){
 const land=w.province
 const stock=chart?rails.concat(aerodromes(chart)):rails
 return stock.filter(v=>distance(q,v)<howFar&&!(land.sold?.[v.id]>w.time)&&!Object.values(land.vehicles||{}).some(o=>distance(o,v)<4))
}
