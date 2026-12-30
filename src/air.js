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
export function flightPath(paths,p,w,dt){
 const {air,travel,id}=p
 let s=paths.get(id)
 if(!air&&!s)return
 if(!air){
  if(!travel||travel.ride||hypot(travel.x-s.x,travel.z-s.z)>620+.35*(s.down||s).speed){paths.delete(id);return}
  if(!s.down){
   s.down={x:s.x,y:s.y,z:s.z,yaw:s.yaw,pitch:s.pitch,speed:s.speed}
   s.duration=min(1.3,.68+Math.abs(s.y-travel.y)*.018);s.start=w.time
  }
  const k=clamp((w.time-s.start)/s.duration)
  if(k===1){paths.delete(id);return}
  // Boots touch first, then the knees take the weight before standing up.
  const fall=ease(clamp(k/.78))
  blend(s,s.down,{...travel,yaw:travel.yaw??s.down.yaw,pitch:0,speed:0},fall)
  s.pitch-=.72*sin(k*Math.PI);s.lift=1-fall;s.bank*=exp(-dt*8)
  s.bend=sin(Math.PI*clamp((k-.63)/.37))
  return s
 }
 if(!s||s.down||w.stamp<s.stamp||w.stamp-s.stamp>.7){
  const from=travel||p.ship
  const up=from&&hypot(from.x-air.x,from.z-air.z)<(travel?4:50)&&Math.abs((from.y||0)-air.y)<(travel?12:25)
  s={...air,stamp:w.stamp,past:[],bank:0,lift:up?0:1,start:up?w.time:-Infinity}
  paths.set(id,s)
 }
 const past=s.past
 if(!past.length||s.stamp!==w.stamp){
  // A report can just miss a tick. Interpolate through that gap instead
  // of stopping for a frame and then covering twice the distance.
  const last=past.at(-1)
  const repeat=last&&air.speed>0&&w.stamp-last.at<.15&&last.x===air.x&&last.y===air.y&&last.z===air.z&&last.yaw===air.yaw&&last.pitch===air.pitch&&last.speed===air.speed
  if(!repeat)past.push({...air,at:w.stamp})
  s.stamp=w.stamp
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
 if(s.lift<1){
  const from=travel||p.ship,y=travel?.y??2
  s.y=y+(s.y-y)*s.lift
  s.x=from.x+(s.x-from.x)*s.lift;s.z=from.z+(s.z-from.z)*s.lift
 }
 return s
}

// Tilt about the hips, keeping the head up and the hands clear of the face.
export function flying(o,q,t,sign){
 const b=o.bones,k=q.lift,fast=ease(clamp((q.speed-1)/10)),bank=k*fast*q.bank
 const sway=sin(t*2.6),bend=q.bend||0,lean=k*(fast*1.48-q.pitch*.45+.07)+.16*bend
 b.hips.position.y+=k*(.08*sway+.48*fast)-.09*bend
 b.hips.rotation.set(-lean,bank,0)
 b.chest.rotation.x+=.07*k
 b.head.rotation.x+=k*(fast*.82+q.pitch*.65)
 for(const side of [-1,1]){
  const leg=b['thigh'+side],knee=b['calf'+side],arm=b['arm'+side]
  leg.rotation.x+=k*(1-fast)*(.24+side*.18+.07*sway)+.62*bend
  knee.rotation.x-=k*(1-fast)*(.5+side*.25+.09*sway)+.94*bend
  b['foot'+side].rotation.x-=k*.65
  if(sign)continue
  arm.rotation.x+=k*((side<0?3.02:-.28)*fast-arm.rotation.x)
  arm.rotation.z+=k*(side*(.55-.38*fast+.05*sway)-arm.rotation.z)
  b['elbow'+side].rotation.x*=1-.8*k
 }
 return k*fast
}
