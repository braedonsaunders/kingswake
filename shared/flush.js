import {dayOfYear,lakeDay} from './season.js'

// Positions are authoritative, including the underwater part of a dive.
// Never transfer a scared bird straight from its escape path to its old
// feeding position. Finish at the place the feeding path will reach.
const {sin,cos,atan2,PI,max,min}=Math
export const floats=k=>k==='swan'||k==='muskrat'||k==='loon'||k==='mallard'||k==='merganser'||k==='beaver'||k==='otter'
export const flies=k=>k==='swan'||k==='heron'||k==='mallard'||k==='merganser'||k==='grouse'||k==='chickadee'||k==='woodpecker'
const ease=x=>x*x*(3-2*x)
export function flush(chart,e,foe,now,seed){
 const yaw=atan2(e.x-foe.x,foe.z-e.z)
 const dive=!flies(e.kind),wet=floats(e.kind)
 const start={x:e.x,z:e.z,y:wet?0:e.y}
 // Seek a corridor of open water. In a landlocked pool stay in the pool.
 let best=0,course=yaw
 for(let i=0;i<21;i++){
  const a=yaw+(i%2?-1:1)*Math.ceil(i/2)*.3
  const r=dive?15.5+22*seed:11
  let l=0
  for(let j=1;j<=20;j++){
   const x=e.x+sin(a)*r*j/20,z=e.z-cos(a)*r*j/20
   if(wet&&chart.height(x,z)>(e.kind==='loon'?-.78:-.13))break
   l=r*j/20
  }
  if(l>best){best=l;course=a}
  if(best>=r-.01||!wet)break
 }
 const span=dive?11+27*seed:wet?38+11*seed:e.kind==='heron'?43:10+7*seed
 return {start,yaw:course,at:now,span,run:best,dive,wet}
}
export function flight(chart,f,now,home){
 const {start,yaw,span,run,dive,wet}=f,t=max(0,now-f.at)
 const sx=sin(yaw),sz=-cos(yaw)
 let x=start.x,y=start.y,z=start.z,phase,beat=0
 if(f.paddle){
  const d=run*(1-(1-min(1,t/span))**2)
  x+=sx*d;z+=sz*d;y=0;phase='swim'
 }else if(dive){
  const m=ease(min(1,t/span)),depth=ease(min(1,t/.82,max(0,(span-t)/1.1)))
  x+=sx*run*m;z+=sz*run*m;y=-depth*1.14
  phase=t<.82?'dive':t<span-1.1?'below':'rise'
 }else if(wet&&t<3.3){
  const u=t/3.3,d=run*(.41*u+.59*u*u*u*u)
  x+=sx*d;z+=sz*d
  phase=t<1.85?'swim':'dash'
  beat=max(0,(t-1.85)/1.45)
  y=beat*(.09+.054*sin(27*t))
 }else{
  const u=min(1,wet?(t-3.3)/(span-3.3):t/span)
  const turn=u*PI*2,R=wet?span*1.94:span*(span>30?1.44:.89)
  const along=R*sin(turn),side=R*(1-cos(turn))
  x+=sx*(wet?run*(1-u):0)+sx*along-sz*side+(home.x-start.x)*u
  z+=sz*(wet?run*(1-u):0)+sz*along+sx*side+(home.z-start.z)*u
  const wing=sin(PI*u)
  y=(wet?.09:start.y)*(1-u)+home.y*u+(wet||span>30?19:5.8)*wing
  y=max(y,chart.height(x,z)+min(1,wing*9)*1.8)
  phase=u>.88?'land':'fly'
  beat=.76+.24*cos(t*1.45)
 }
 return {x,y,z,phase,beat}
}

// Spring and the end of a hunting absence have the same approach. The
// flock crosses the outer viewing distance before its address expires.
export function passing(w,taken){
 const d=dayOfYear(w)
 if(d>=46&&d<=120&&min(d-46,120-d)*lakeDay<47)return true
 for(const id in taken)if(taken[id]<=w.time+.8&&taken[id]+47>w.time)return true
 return false
}
export function passage(chart,h,k,at,w,back){
 if(!floats(h.kind))return
 const day=dayOfYear(w),migrant=h.kind==='loon'||flies(h.kind)
 const inTime=min(migrant?(day-46)*lakeDay:Infinity,back==null?Infinity:w.time-back)
 const outTime=migrant?(120-day)*lakeDay:Infinity,t=min(inTime,outTime)
 if(t<0||t>46)return
 const since=46-t
 if(!flies(h.kind)){
  const depth=ease(min(1,since/1.4))
  return {...at,y:-1.14*depth,phase:since>1.4?'below':t===inTime?'rise':'dive',passage:true}
 }
 const yaw=(h.seed+.037*k)*PI*2,r=18.5*since*min(1,since/3)
 const x=at.x+r*sin(yaw),z=at.z-r*cos(yaw)
 const y=max(0,chart.height(x,z)+1.4)*min(1,since)+min(38,since*2.7)
 return {x,y,z,yaw:t===inTime?yaw+PI:yaw,speed:18.5,phase:t===inTime?'land':'fly',beat:min(1,since),passage:true}
}
