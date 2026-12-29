import {bearingIce,iceHeight} from './ice.js'
// A fictional crewed lake flier inspired by Langley's 1896 steam Aerodrome.
// The original was an unpiloted, catapult-launched experiment.
// https://www.smithsonianmag.com/smithsonian-institution/odd-early-flying-machine-made-history-didnt-have-right-stuff-180977658/
import {district} from './streets.js'
import {nearbyGrove} from './grove.js'
import {onWharf} from './works.js'
import {distance} from './rules.js'
const {sin,cos,abs,min,max,ceil}=Math
const clamp=(n,a,b)=>min(b,max(a,n))
// Roll in radians. A side view down the wings can exaggerate the apparent bank.
export const bankLimit=35*Math.PI/180
const berths=new WeakMap()
export const planeSpec={name:'Steam floatplane',seat:1.2,width:5,front:3,back:3.9}
export function aerodromes(chart){
 const source=chart.source||chart
 let offers=berths.get(source)
 if(!offers){
  offers=[]
  for(const port of source.ports){
   if(!['west','rook','bell'].includes(port.id))continue
   const d=district(source,port),point=d.world(-13,d.tip+7)
   offers.push({kind:'plane',id:port.id+'-plane',port:port.id,...point,y:0,yaw:d.yaw+Math.PI+(port.id==='west'?.52:0),turn:0,v:0})
  }
  berths.set(source,offers)
 }
 return offers
}
export const planeState=()=>({fuel:95,hp:100,vy:0,air:false,bank:0,pitch:0,throttle:0})
export const tied=v=>!v.air&&abs(v.v)<1.5
function water(v){return {x:v.x,z:v.z,yaw:v.yaw,onIce:v.onIce}}
export function restFloats(chart,v){
 if(v.air)return
 if(bearingIce(chart,v.x,v.z)){v.onIce=true;v.y=iceHeight}
 else{delete v.onIce;v.y=0}
}
export function moor(v){
 if(v.air&&v.lastWater)Object.assign(v,v.lastWater)
 Object.assign(v,{air:false,stall:false,bank:0,pitch:0,y:v.onIce?iceHeight:0,vy:0,v:0,turn:0,throttle:0})
 delete v.lastWater
}
// Lift depends on airspeed, even if the engine has stopped. Losing the
// boiler gives a glide. Holding the nose too high eventually stalls the wing.
export function flyStep(chart,land,v,c,dt){
 const reverse=!v.air&&c.go<0&&v.v<.1
 const throttle=v.hp>0&&v.fuel>0?(reverse?.42:max(0,c.go)):0
 v.throttle+=clamp(throttle-v.throttle,-dt*2,dt*1.2)
 v.fuel=max(0,v.fuel-v.throttle*dt)
 const climb=clamp(c.climb||0,-1,1)
 v.pitch+=clamp((v.air?climb*(climb>0?.35:.28):v.v>14?max(0,climb)*.18:0)-v.pitch,-.67*dt,.67*dt)
 // A shallow flare as the floats approach water. Do not give a stalled
 // wing lift or rescue a dive that began too low to recover.
 const clearance=clamp((v.y-.14)/5,0,1)
 const targetBank=v.air?clamp(c.turn,-1,1)*bankLimit*(.12+.88*clearance):0
 v.bank=clamp(v.bank+(targetBank-v.bank)*min(1,dt*2.4),-bankLimit,bankLimit)
 v.turn=v.air?v.bank*.55:c.turn*.76*clamp(v.v*.6,-1,1)
 v.yaw+=v.turn*dt
 const accel=6.4*v.throttle-(v.air?1.15:v.onIce?.88:1.65)*min(1,v.v*.35)-v.v*v.v*.0029-12*sin(v.pitch)-(c.brake?6:0)
 v.v=reverse?max(-2.6,v.v-v.throttle*dt*3):v.v<0?min(0,v.v+dt*4):clamp(v.v+accel*dt,0,48)
 if(!v.air&&v.v>=17&&climb>.1&&v.hp>0){v.lastWater=water(v);delete v.onIce;v.air=true;v.vy=2}
 v.stall=v.air&&v.v<(v.stall?16:13)
 if(v.air){
  let target=v.stall?-9:v.v*sin(v.pitch)-max(0,19-v.v)*.6-(throttle<.2?1.6:0)
  if(!v.stall&&v.y<5&&target<0&&v.vy>-8){
   target=max(target,-.72-clearance*5)
   v.pitch+=max(0,.065-v.pitch)*(1-clearance)*min(1,dt*3.3)
  }
  v.vy+=(target-v.vy)*min(1,dt*(v.y<5?4:2.45))
  if(v.stall){v.pitch=min(-.19,v.pitch);v.v+=dt*2.9}
 }
 const impact=damage=>{
  v.hp=max(0,v.hp-damage);moor(v);restFloats(chart,v)
  return damage
 }
 const n=max(1,ceil(abs(v.v)*dt/.75)),bounds=chart.bounds
 for(let i=0;i<n;i++){
  const x=v.x+sin(v.yaw)*v.v*dt/n,z=v.z-cos(v.yaw)*v.v*dt/n,y=min(470,v.y+v.vy*dt/n)
  const ground=chart.height(x,z)
  const icy=y<.4&&bearingIce(chart,x,z),surface=icy?iceHeight:0
  let blocked=x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ||ground>=max(surface,y)-(icy?.05:.26)
  if(!blocked&&ground>-.5&&ground>y-28){
   for(const o of nearbyGrove(chart.source||chart,x,z,4))if(!land.felled[o.id]&&o.y+o.height>y+.15&&distance(o,{x,z})<1.25+o.radius){blocked=true;break}
  }
  if(!blocked&&y<max(ground+14,8)){
   const port=chart.nearest(x,z)
   if(distance({x,z},{x:port.landX,z:port.landZ})<220){
    const d=district(chart,port)
    const local=d.local(x,z)
    if(y<1.6&&d.paved(local.x,local.z)||y<ground+10&&d.blocked(x,z))blocked=true
   }
   for(const b of land.builds){
    if(!b.done)continue
    if(b.jetty?y<b.y+1.5&&onWharf(b,x,z,1.35):abs(x-b.x)<5&&abs(z-b.z)<5&&b.y+7>y){blocked=true;break}
   }
  }
  if(blocked)return impact(v.v>4||v.air?min(80,ceil(1.65*v.v+abs(v.vy)*3)):0)
  // The same floats can slide across the lip into an open channel.
  // Only a descent through the surface counts as a landing.
  v.x=x;v.z=z;v.y=v.air?max(surface,y):surface
  if(icy&&v.y===surface)v.onIce=true
  else if(v.onIce)delete v.onIce
  if(v.air&&y<=surface){
   const hard=v.stall||abs(v.vy)>4.6||abs(v.bank)>.5
   const descent=abs(v.vy),roll=abs(v.bank),crash=v.stall||descent>8.5||roll>.79
   v.air=v.stall=false;delete v.lastWater
   if(crash)return impact(min(85,ceil(descent*4+v.v*.57+roll*20)))
   // The floats plane on the surface with most of their momentum intact.
   v.vy=0;v.v*=hard?.7:.94
   if(hard){
    const loss=ceil(descent*1.65+roll*9)
    v.hp=max(0,v.hp-loss)
    return loss
   }
   return 0
  }
 }
}
