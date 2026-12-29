import {wrap} from '../shared/transport.js'
const {abs,atan2,cos,exp,hypot,min,max,sign,sin}=Math
// Continue the last report for two missed ticks, then coast to a stop.
// When the lake comes back, close the gap at a bounded speed even if
// several seconds of reports arrived together.
export function followRide(m,v,chart,dt,clock,age=null){
 const plane=v.kind==='plane',a=m.at,h=min(dt,.1)
 const fresh=m.x!==v.x||m.z!==v.z||m.y!==v.y||m.heading!==v.yaw||m.speed!==v.v
 m.age=fresh?0:m.age+h
 m.x=v.x;m.z=v.z;m.y=v.y;m.heading=v.yaw;m.speed=v.v
 const late=min(.32,Number.isFinite(age)?max(0,age):m.age+.075),turn=(v.turn||0)*late,yaw=v.yaw+turn*.5
 const dx=v.x+sin(yaw)*v.v*late-a.x,dz=v.z-cos(yaw)*v.v*late-a.z,dy=v.y+(v.vy||0)*late-a.y
 const gap=hypot(dx,dz,dy),ease=1-exp(-h*12)
 const cap=max(plane?16:5,abs(v.v),m.pace||0)
 const k=min(age!=null&&gap<2?1:ease,(cap*1.65+1)*h/max(.0001,gap))
 m.pace=max(abs(v.v),(m.pace||0)*exp(-h))
 a.x+=dx*k;a.z+=dz*k;a.y+=dy*k
 a.yaw+=wrap(v.yaw+turn-a.yaw)*(age!=null?k:min(ease,k*2))
 let pitch=v.pitch,roll=plane?-(v.bank||0):v.roll
 if(pitch==null||roll==null){
  if(!m.lie){
   const y=(l,f)=>chart.height(v.x+sin(v.yaw)*l+cos(v.yaw)*f,v.z-cos(v.yaw)*l+sin(v.yaw)*f)
   m.lie=v.onIce?[0,0]:[atan2(y(1,0)-y(-1,0),2),atan2(y(0,.8)-y(0,-.8),1.6)]
  }
  ;[pitch,roll]=m.lie
 }
 a.pitch+=(pitch-a.pitch)*ease;a.roll+=(roll-a.roll)*ease
 const lift=plane&&!v.air?(v.onIce?.311:.022*sin(clock*2.6+v.x)):0
 a.lift=(a.lift??lift)+(lift-(a.lift??lift))*ease
 // Use distance on screen, including when catching up. Never run in place.
 const speed=h?hypot(dx,dz)*k/h:0
 m.see={...v,v:speed*sign(v.v||dx*sin(a.yaw)-dz*cos(a.yaw))}
}
