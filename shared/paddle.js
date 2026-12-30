// The bridge is reached through the after door of the wheelhouse.
// Locomotion stays in the deck frame as the hull turns beneath everyone.
import {Y2,unwalled} from './steamDeck.js'
const {sin,cos,abs,max,min,hypot,atan2}=Math
export const bridge={x:0,z:-8.24,y:Y2}
export const atHelm=d=>!!d&&!d.hull&&abs(d.y-Y2)<.42&&hypot(d.x,d.z-bridge.z)<2.35&&unwalled(d,bridge)
const approach=(a,b,k)=>a+min(k,max(-k,b-a))
export function engine(p,order,dt){
 const rudder=approach(p.rudder,order.right,dt*1.65)
 const target=order.stop?0:order.fwd*(order.fwd<0?4:13)
 const v=approach(p.v,target,dt*(order.stop?3.8:p.v*target<0?2.1:target===0?.48:1.15))
 // Differential paddle thrust can turn a stopped ship. A hard turn at
 // full speed takes roughly thirty seconds for half a circle.
 const turn=approach(p.turn,rudder*(.074+.052*min(1,abs(v)/8)),dt*.085)
 const yaw=p.yaw+dt*turn,speed=(p.v+v)*dt/2
 return {x:p.x+sin(yaw)*speed,z:p.z-cos(yaw)*speed,yaw,v,turn,rudder}
}
export function afloat(chart,p){
 const c=cos(p.yaw),s=sin(p.yaw)
 for(let i=-20;i<=20;i+=5){
  const x=p.x-i*s,z=p.z+i*c,w=abs(i)>15?2:4.6
  for(const j of [-w,0,w])if(!(chart.height(x+j*c,z+j*s)<-1.6))return false
 }
 return true
}
export function driven(out,s,p,now){
 // Follow the authoritative velocity between samples. A late packet can coast
 // for one tick without making a player on the stairs change decks.
 const t=max(-.1,min(.1,now-p.time)),yaw=p.yaw+p.turn*t
 return Object.assign(out,{ship:s,x:p.x+sin(yaw)*p.v*t,z:p.z-cos(yaw)*p.v*t,yaw,speed:p.v,way:p.v<0?-1:1,
  at:0,port:null,head:null,left:0,eta:0,from:p.from,to:p.to})
}
export function unwind(p,track,dt,speed=13){
 // A return follows exactly the water already sounded by this hull, even
 // inside a winding channel. Move stern first when retracing forward travel.
 let left=dt
 while(track.length&&left>0){
  const [x,z,yaw]=track.at(-1),d=hypot(x-p.x,z-p.z),a=atan2(sin(yaw-p.yaw),cos(yaw-p.yaw))
  const duration=max(d/speed,abs(a)/.15,.001),k=min(1,left/duration)
  p.v=((x-p.x)*sin(yaw)-(z-p.z)*cos(yaw))/duration;p.turn=a/duration;p.rudder=0
  p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;p.yaw+=a*k
  left-=duration
  if(k===1)track.pop()
 }
}
