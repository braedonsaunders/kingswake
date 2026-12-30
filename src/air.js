// The picture and the name follow one path. Keep it even when the person is
// too far away to draw. A fast pass can cross the whole view between reports.
const {sin,cos,atan2,hypot,min,max,exp}=Math
const clamp=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x)
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
function blend(q,a,b,k){
 q.x=a.x+(b.x-a.x)*k;q.y=a.y+(b.y-a.y)*k;q.z=a.z+(b.z-a.z)*k
 q.yaw=a.yaw+turn(a.yaw,b.yaw)*k;q.pitch=a.pitch+(b.pitch-a.pitch)*k
 q.speed=a.speed+(b.speed-a.speed)*k
}
export function airborne(paths,p,w,dt){
 const {air,travel,id}=p
 let s=paths.get(id)
 if(!air&&!s)return
 if(!air){
  if(!travel||hypot(travel.x-s.x,travel.z-s.z)>620){paths.delete(id);return}
  if(!s.down){
   s.down={x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,speed:s.speed}
   s.duration=min(.95,.38+Math.abs(s.y-travel.y)*.012);s.start=w.time
  }
  const k=clamp((w.time-s.start)/s.duration)
  if(k===1){paths.delete(id);return}
  blend(s,s.down,{...travel,yaw:travel.yaw??s.down.yaw,pitch:0,speed:0},ease(k))
  s.pitch-=.62*sin(k*Math.PI);s.lift=1-ease(k);s.bank*=exp(-dt*8)
  return s
 }
 if(!s||s.down||w.stamp<s.stamp||w.stamp-s.stamp>.7){
  const up=travel&&hypot(travel.x-air.x,travel.z-air.z)<3&&Math.abs(travel.y-air.y)<12
  s={...air,stamp:w.stamp,past:[],bank:0,lift:up?0:1,start:up?w.time:-Infinity}
  paths.set(id,s)
 }
 const past=s.past
 if(!past.length||s.stamp!==w.stamp){
  past.push({...air,at:w.stamp});s.stamp=w.stamp
  if(past.length>6)past.shift()
 }
 // Allow for 150 ms in transit and one full tick between reports.
 const t=w.time-.25
 let i=past.length-1
 while(i>1&&past[i-1].at>t)i--
 const b=past[i],a=past[i-1]||b,span=b.at-a.at
 blend(s,a,b,span?clamp((t-a.at)/span):1)
 const lean=span?max(-.76,min(.76,turn(a.yaw,b.yaw)*.36/span)):0
 s.bank+=(lean-s.bank)*(1-exp(-dt*9))
 s.lift=ease(clamp((w.time-s.start)/.38))
 if(s.lift<1&&travel)s.y=travel.y+(s.y-travel.y)*s.lift
 return s
}

// Tilt about the hips, keeping the head up and the hands clear of the face.
export function flying(o,q,t,sign){
 const b=o.bones,k=q.lift,fast=ease(clamp((q.speed-1)/10)),bank=k*fast*q.bank
 const sway=sin(t*2.6),lean=k*(fast*(1.48-q.pitch*.7)+.07)
 b.hips.position.y+=k*(.08*sway+.48*fast)
 b.hips.rotation.set(-lean,0,-bank,'ZXY')
 b.chest.rotation.x+=.07*k
 b.head.rotation.x+=k*(fast*.82+q.pitch*.65)
 for(const side of [-1,1]){
  const leg=b['thigh'+side],knee=b['calf'+side],arm=b['arm'+side]
  leg.rotation.x+=k*(1-fast)*(.24+side*.18+.07*sway)
  knee.rotation.x-=k*(1-fast)*(.5+side*.25+.09*sway)
  b['foot'+side].rotation.x-=k*.65
  if(sign)continue
  arm.rotation.x+=k*((side<0?3.02:-.28)*fast-arm.rotation.x)
  arm.rotation.z+=k*(side*(.55-.38*fast+.05*sway)-arm.rotation.z)
  b['elbow'+side].rotation.x*=1-.8*k
 }
}
