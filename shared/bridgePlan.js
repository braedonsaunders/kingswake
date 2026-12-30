// Distances along a deck are measured from the first surveyed bank. The
// drawings and the collision shapes take their bearings from the same pegs.
const {hypot,atan2,cos,sin,min,max,ceil,abs}=Math
// Centre of the fairway along the survey, half span, and deck elevation.
// The northern cut runs close to the first bank. The southern road bends
// around a headland, well away from the midpoint of its chord.
const lifts={
 'bridge36.20':[48,20,7.4],
 'bridge35.217':[36,18,7.4],
 'bridge35.61':[20,16,7.25],
 'bridge63.451':[21,16,8],
 'bridge63.500':[22,16,8],
 'bridge72.0':[45,19,7.1]
}
// The other four lake channels carry boats on the existing soundings.
// Leave the surveyed road and the banks at their original elevations.
const channels={
 'bridge45.290':[20,11],
 'bridge52.48':[25,14],
 'bridge62.38':[31,18],
 'bridge64.648':[16.5,9.5]
}
// Carry the level deck out to the abutments. Let a 6% approach meet
// the surveyed grade where it is already high enough on either side.
export function liftApproach(n,S,y,spans){
 for(const [s,e] of spans||[]){
  const plan=lifts['bridge'+n+'.'+s]
  if(!plan)continue
  const top=plan[2]
  for(let i=s;i<=e;i++)y[i]=top
  for(const dir of [-1,1]){
   const at=dir<0?s:e
   for(let i=at+dir;i>=0&&i<S.length;i+=dir){
    const h=top-.06*abs(S[at]-S[i])
    if(y[i]>=h)break
    y[i]=h
   }
  }
 }
}
export function bridgePlan(o){
 const S=[0]
 for(let i=1;i<o.p.length;i++)S.push(S[i-1]+hypot(o.p[i][0]-o.p[i-1][0],o.p[i][2]-o.p[i-1][2]))
 const air=min(...o.p.map(p=>p[1]))-o.level
 const plan=lifts[o.id]||channels[o.id]
 if(plan){
  const [mid,r]=plan
  return {S,kind:'bascule',mid,piers:[mid-r,mid+r],depth:.68,approach:!!lifts[o.id]}
 }
 if(o.road===64&&o.long>100){
  const mid=o.long/2
  return {S,kind:'bascule',mid,piers:[9,mid-17,mid+17,o.long-9],depth:.68}
 }
 const kind=o.road===44&&o.long>19&&o.long<21?'covered'
  :o.road===39&&o.long>23&&o.long<25?'pony'
  :o.long>=40&&(air>=4||o.long>=48)?'through'
  :o.long>=15&&air>=3?'arch'
  :o.long>=10?'king':o.long<7.9?'culvert':'timber'
 const bays=ceil(o.long/(kind==='arch'?36:15))
 if(kind==='arch'||kind==='culvert'||kind==='king'||kind==='covered'||kind==='pony'){
  const piers=Array.from({length:bays-1},(_,i)=>(i+1)*o.long/bays)
  return {S,kind,piers,depth:kind==='arch'||kind==='culvert'?.62:.54,rise:min(air-.75,4.8)}
 }
 const inset=min(air>=7?14:9,o.long*.24)
 return {S,kind,piers:kind==='through'?[inset,...(o.long>85?[o.long/2]:[]),o.long-inset]:[],depth:kind==='through'?.68:.55}
}
export function bridgePoint(o,d,u=0,h=0){
 const {S}=o
 let i=1
 while(i<S.length-1&&S[i]<d)i++
 const p=o.p[i-1],q=o.p[i],t=(d-S[i-1])/(S[i]-S[i-1]),a=atan2(q[0]-p[0],q[2]-p[2])
 return {x:p[0]+(q[0]-p[0])*t+cos(a)*u,y:p[1]+(q[1]-p[1])*t+h,z:p[2]+(q[2]-p[2])*t-sin(a)*u,a}
}

// One command per change of direction, on the shared lake clock. The
// brakes hold the span when the keeper stops the motor. A late passenger
// sees the same position without a history of bell and gate messages.
const clocks=new WeakMap(),motors=new WeakMap()
export function bridgeClock(w,land=w?.province){
 if(!w||!land)return
 clocks.set(land,w)
 if(land.builds)clocks.set(land.builds,w)
}
export const bridgeTime=land=>clocks.get(land)||clocks.get(land?.builds)
export function bridgeStates(w){
 return w?.lifts||motors.get(w)
}
export function setBridges(w,lifts){
 motors.set(w,lifts)
}
export const raised=12,warning=2.5,leafAngle=Math.PI*.48
const ramp=(t,start,d)=>{
 const k=min(1,max(0,(t-start)/d))
 return k*k*(3-2*k)
}
export function position(m,time){
 return m?min(m.hold ? .95 : raised,max(0,m.at+(time-m.since)*m.rate)):0
}
const shut={gate:0,exit:0,lift:0,blocked:false,green:false,clear:0}
export function opening(w,o){
 const m=bridgeStates(w)?.[o.id]
 if(!m)return shut
 const t=position(m,w.time)
 const clear=m.hold?ramp(w.time,m.since+.35,6.4):1
 return {gate:ramp(t,.12,.8),exit:ramp(t,1,1.25),lift:ramp(t,warning,raised-warning),blocked:t>0||m.rate>0,green:t===raised&&m.rate>=0,clear}
}
export function liftRoom(o,d,dir,w){
 if(!opening(w,o).blocked)return Infinity
 const distance=dir*((dir>0?o.left:o.right)-d)
 // A wagon already past the arm waits short of the joint.
 return distance<0?Infinity:distance<5?distance:distance-5
}
// Coordinates along the deck and along the waterway respectively.
export function relative(o,q){
 const {x,z,a}=o.channel,dx=q.x-x,dz=q.z-z
 return {along:dx*sin(a)+dz*cos(a),across:dx*cos(a)-dz*sin(a)}
}
// Predict where the keel will cross, including leeway and going astern.
// A boat tied off beside the pier is harmless. A stopped boat under
// the span still owns it, even if the crew have gone ashore.
export function passage(o,q,h,air){
 if(air<=o.clearance||q.hp<=0)return Infinity
 const {along,across}=relative(o,q),a=q.yaw+o.channel.a
 const s=sin(a),c=cos(a),half=h.L/2,beam=h.B/2+(h.guard||0)
 const nose=abs(s)*half+abs(c)*beam+o.w/2+1
 const side=abs(c)*half+abs(s)*beam+o.radius
 if(abs(across)<=nose&&abs(along)<=side)return 0
 if(q.anchor||q.berth)return Infinity
 const speed=q.speed||0,sway=q.sway||0,v=(speed*s+sway*c)*(q.warp||1)
 if(abs(across)<=nose+10&&abs(along)<=side&&abs(speed)<.2)return 0
 if(v*across>=0)return Infinity
 const eta=abs(across/v)
 if(abs(along+eta*(sway*s-speed*c)*(q.warp||1))>side+min(45,abs(across)*.15))return Infinity
 return max(0,(abs(across)-nose)/abs(v))
}
// Vertical distance from the road surface to the curved underside.
export const archSoffit=(o,t)=>-o.depth-o.rise*(1-Math.sqrt(max(0,4*t*(1-t))))

// Each piece is an oriented box in the same convention as a town pier.
// Carry the underside as well. A low boat can pass where a mast cannot.
export function obstacles(o){
 const boxes=[]
 function piece(d,w,half,clearance){
  const {x,y,z,a}=bridgePoint(o,d)
  boxes.push({x,z,w,d:half,a:-a,material:'bridge',top:y-o.depth,clearance})
 }
 for(const d of o.piers){
  piece(d,o.w/2+.35,1.04)
  piece(d,o.w/2+1.03,.55)
 }
 if(o.channel){
  const q=o.booth
  boxes.push({x:q.x,z:q.z,top:q.y+3.2,w:1.29,d:1.51,a:-q.a,material:'bridge'})
 }
 // No half-box of fixed road may overhang a moving joint.
 const stops=o.channel?[0,o.left,o.mid,o.right,o.long]:[0,o.long]
 for(let j=1;j<stops.length;j++){
  const length=stops[j]-stops[j-1],count=ceil(length/2)
  for(let i=0;i<count;i++){
   const s=stops[j-1]+(i+.5)*length/count,at=bridgePoint(o,s)
   const t=s/o.long*(o.piers.length+1)%1
   const h=at.y-o.level+(o.kind==='arch'||o.kind==='culvert'?archSoffit(o,t):-o.depth)
   piece(s,o.w/2+.15,length/count/2,h)
   if(j===2||j===3)Object.assign(boxes.at(-1),{leaf:o.radius-abs(s-o.mid),side:s<o.mid?-1:1})
  }
 }
 return boxes
}
