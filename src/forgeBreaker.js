// Brass Tooth's sounding horns. Short overlapping courses of copper boiler
// plate turn out from two valve chests bolted through the ice bow.
import {Mason,sides,tau} from './portsMason.js'
import {add,band,cross,lathe,norm} from './timbers.js'
import {burning} from './flames.js'
import {wrought} from './shipIron.js'
import {apparentWind,windAt} from '../shared/navy.js'

const {cos,sin,min,PI}=Math
const soot=0x211c20,iron=0x464147,rust=0x85432c,bronze=0xbc6b32,bright=0xf2bd69
const red=0x9b2416,tar=0x432920,patina=0x437165
const sweep=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n))
const neck=(e,t)=>[e*(1.72+2.73*sin(t*2.37)),2.38+12.15*t,-17.9-4.6*sin(2.1*t)]
const radius=t=>.81+.88*t**7
// Each rib, patch and its fastenings follow the same curved mandrel.
function course(e,t){
 const p=neck(e,t),axis=norm(add(neck(e,t+.001),neck(e,t-.001),-1))
 const u=norm(cross(axis,[0,0,1])),v=cross(u,axis)
 const normal=a=>add(u.map(k=>k*sin(a)),v,cos(a))
 const point=(a,h=0)=>add(p,normal(a),radius(t)+h)
 return {point,normal,axis}
}
function bell(b,d,e){
 const steps=24,n=24
 const shell=(m,a,z,r,R,c,back=false)=>{
  const rings=[course(e,a),course(e,z)]
  band(m,'iron',n,(i,j)=>{
   const angle=i*tau/n,q=rings[j]
   const slope=(radius(z)+R-radius(a)-r)/(12.15*(z-a)||.001)
   const normal=norm(add(q.normal(angle),q.axis,-slope))
   return [q.point(angle,j?R:r),back?normal.map(v=>-v):normal,angle*1.26,(j?z:a)*13,c,j?.95:.76]
  })
 }
 const plates=[0xb77445,0xa75a2b,0x9a522e,0xb16b3d,0xb27138,0x99532d]
 for(let j=0;j<steps;j++){
  const t=j/steps,to=(j+1)/steps
  shell(b,t,to,0,0,plates[Math.floor(j/4)])
  if(j>=18)shell(b,t,to,-.126,-.126,j>21?rust:soot,true)
 }
 // Rolled lip and the dark throat behind the sound reeds.
 shell(b,.961,.987,-.004,.118,bright)
 shell(b,.987,1,.118,.077,bronze)
 shell(b,1,1.004,.077,-.102,bright)
 shell(b,1.004,1,-.102,-.126,bronze,true)
 shell(b,.75,.749,-radius(.75),-.126,soot)
 for(let j=0;j<6;j++){
  const t=.064+j*.172
  const q=course(e,t)
  shell(b,t-.013,t-.009,-.005,.076,bronze)
  shell(b,t-.009,t+.009,.076,.076,j===1||j===4?red:iron)
  shell(d,t+.009,t+.013,.076,-.005,bright)
  for(let i=0;i<16;i++){
   const a=i*tau/16
   d.tube('iron',i%5?bright:bronze,[q.point(a,.061),q.point(a,.142)],u=>.06-u*.022,6)
   if(i%4===0)d.tube('iron',i===4?patina:rust,sweep(6,u=>course(e,t-.009-u*min(.145,t-.01)).point(a+.2*u,.009)),u=>.047*(1-u*.9),5)
  }
  // Staggered lap joints. A burst seam on the starboard horn was
  // stitched with a green patch and two rows of new bright rivets.
  const angle=e*(1.57+(j%2?-.42:.42)),patch=e>0&&j===2
  const at=(u,w,h)=>course(e,t+min(.172,1-t)*u).point(angle+w,h)
  for(const w of patch?[-.34,.34]:[0]){
   d.tube('iron',patch?bronze:rust,sweep(6,u=>at(u,w,.009)),.055,6)
   for(let i=1;i<7;i++)d.tube('brass',bright,[at(i/7,w,.053),at(i/7,w,.092)],.038,6)
  }
  if(patch)for(let i=0;i<6;i++){
   const p=(u,j)=>at(u,j*.113-.34,.035)
   for(let j=0;j<6;j++)d.face('iron',patina,p(i/6,j),p(i/6,j+1),p((i+1)/6,j+1),p((i+1)/6,j))
  }
 }
 for(let j=0;j<12;j++){
  const a=j*tau/12
  d.tube('iron',j%2?bronze:bright,sweep(8,u=>course(e,.75+.248*u).point(a,-.134)),.043,5)
 }
}

// Stop wheel faces the gunner across the deck. The second wheel on
// the outer spindle can be worked from a boat alongside.
function chest(b,d,k,e,signal,chains){
 const x=e*(k.width(-.815)+.61),z=-k.half*.815
 const a=b.at(x,0,z),m=d.at(x,0,z)
 const heel=neck(e,0),head=neck(e,.408)
 const knee=[x,1.47,z],toe=[e*k.width(-.68),1.29,-k.half*.68]
 for(const h of [-.27,.27]){
  const off=[0,h,0]
  b.beam('oak',h>0?0x744324:tar,add(heel,off),add(knee,off),.53,.54)
  b.beam('iron',iron,add(knee,off),add(toe,off),.44,.39)
 }
 b.beam('iron',iron,heel,[0,.91,-k.half+.63],.63)
 b.beam('iron',rust,knee,head,.36)
 for(const t of [.26,.73]){
  const p=neck(e,t),q=[e*(k.width(-.659)+.1),2.9,-k.half*.659]
  b.cord([p,q],.064,0x5e4633,6)
  const stop=add(q,add(p,q,-1),.11)
  d.tube('iron',iron,[q,stop],.113,8)
  d.tube('iron',bronze,[stop,add(stop,add(p,q,-1),.02)],.149,8)
 }
 lathe(a,'iron',iron,0,0,0,[[0,1.04],[.62,1.19],[.82,1.81],[.81,4.67],[.64,4.99],[.31,5.13],[0,5.19]],16)
 for(const y of [1.79,3.22,4.61]){
  lathe(m,'iron',y===3.22?rust:bronze,0,y,0,[[.8,-.11],[.88,-.078],[.87,.09],[.79,.12]],18)
  for(let j=0;j<12;j++)m.at(0,y,0,tau*j/12).box('brass',bright,0,-.04,.885,.09,.08,.058)
 }
 for(const side of sides){
  const h=4.02,u=side*1.084
  m.tube('iron',bronze,[[0,h,0],[u*1.15,h,0]],.161,12)
  a.tube('iron',red,sweep(20,t=>[u,h+.53*sin(t*tau),.53*cos(t*tau)]),.068,7)
  for(let j=0;j<6;j++){
   const t=j*tau/6
   m.beam('iron',bronze,[u,h,0],[u,h+.53*sin(t),.53*cos(t)],.086)
  }
  m.tube('brass',bright,[[u*1.15,h,0],[u*1.19,h,0]],.124,6)
 }
 const turn=sweep(9,t=>[x,5.04+.89*sin(t*PI/2),z-.89*(1-cos(t*PI/2))])
 b.tube('iron',bronze,[...turn,neck(e,.293)],.227,11)
 for(const z0 of [-1.14,-1.48])m.tube('iron',iron,[[0,5.92,z0],[0,5.92,z0-.14]],.304,12)
 // A short chain hangs from the bleed lever. Both pivot on the same axle.
 a.beam('iron',iron,[0,5.86,-.92],[1.38*e,5.86,-.92],.113)
 const chain=chains.at(x+e*1.34,0,0)
 for(let i=0;i<12;i++){
  const link=chain.at(0,-.139*i,0,i%2?.24:1.81)
  link.tube('iron',i%3?iron:bronze,sweep(8,t=>[.059*sin(t*tau),.099*cos(t*tau),0]),.018,4)
 }
 chain.round('iron',bronze,0,-1.87,0,.084,.27,.116,9)
 for(const side of sides)signal.push(['halo',x+side*1.32,4.02,z,2.35],['wick',x+side*1.32,3.96,z,.24,.31])
}

// Four pairs of safety vents step down the after rail. The cowls face
// outboard so that they can blow off without scalding the cabin hands.
function stack(b,d,k,i,e,plumes){
 const t=.32+i*.16,z=k.half*t,h=8-i*1.39,y=k.sheer(t)
 const x=e*(k.width(t)+.71),a=b.at(x,y,z),m=d.at(x,y,z)
 const foot=-.94
 a.beam('iron',iron,[-e*1.06,foot,0],[0,foot,0],.45,.47)
 a.beam('iron',iron,[-e,foot-.74,0],[0,foot,0],.26)
 lathe(a,'iron',i%2?0x534546:iron,0,0,0,[[.001,foot-.13],[.58,foot],[.62,.51],[.41,.89],[.406,h-.87]],12)
 for(let j=0;j<4;j++){
  const y=.79+j*(h-1.67)/3
  lathe(m,'iron',j===3?red:rust,0,y,0,[[.406,-.084],[.477,-.064],[.479,.068],[.402,.09]],14)
  for(let l=0;l<8;l++)m.at(0,y,0,tau*l/8).box('brass',bronze,0,-.03,.473,.073,.065,.071)
 }
 const pipe=u=>[e*.84*(1-cos(u)),h-.88+.84*sin(u),0]
 a.tube('iron',bronze,sweep(8,u=>pipe(1.38*u)),u=>.408+.21*u**4,12)
 const end=pipe(1.38),tip=add(end,[.14*e,.03,0])
 a.tube('iron',iron,[end,tip],.66,16)
 a.tube('iron',rust,[tip,add(tip,[.028*e,0,0])],u=>.66-.125*u,16)
 a.tube('iron',soot,[add(tip,[.015*e,0,0]),add(tip,[.032*e,0,0])],u=>.56*(1-u),16)
 for(let j=-2;j<=2;j++){
  const w=j*.191,r=Math.sqrt(.32-w*w)
  m.beam('iron',iron,add(tip,[e*.044,r,w]),add(tip,[e*.044,-r,w]),.047)
 }
 m.tube('iron',i===2&&e<0?patina:bronze,[[0,.45,0],[e*.57,.68,.11],[e*.56,h-.99,.11],[0,h-.86,.11]],.081,7)
 plumes.push(['smoke',x+tip[0],y+tip[1],z,1.02,.16])
}

export function forgeBreaker(b,d,k,root,palette){
 wrought(palette)
 const chains=new Mason(),lamps=[],plumes=[]
 for(const e of sides){
  chest(b,d,k,e,lamps,chains)
  bell(b,d,e)
  const [x,y,z]=neck(e,1)
  lamps.push(['halo',x,y,z,5.6],['spark',x,y-.52,z,1.43,2.4])
  for(let i=0;i<4;i++)stack(b,d,k,i,e,plumes)
 }
 const gear=chains.finish(palette),pressure=burning(lamps),steam=burning(plumes)
 gear.position.set(0,5.86,-k.half*.815-.92)
 const all=steam.geometry.instanceCount
 root.add(gear,pressure,steam)
 return (s,t,far)=>{
  const stage=s.ruse?.stage||0,hot=!s.lost&&!s.ruse?.broken
  pressure.visible=hot&&!stage
  steam.visible=hot
  steam.geometry.instanceCount=stage<2?all:all/2
  gear.visible=far<110
  if(gear.visible){
   const w=apparentWind(s,windAt(t))
   gear.rotation.x=.032*sin(1.86*t)+.004*min(w.speed,8)*cos(w.rel)-.38*root.rotation.x
  }
 }
}
