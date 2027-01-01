import * as T from 'three/webgpu'
import {Mason} from './portsMason.js'
import {openBoat} from './boatwright.js'
import {packedIce} from './iceRafts.js'
import {lightUniforms} from './light.js'

const {PI,sin,cos,abs,min,max}=Math
const tau=2*PI
let surface
export const pressureIce=()=>surface??=packedIce(lightUniforms().kwGrain.value)
// One indexed skin for the whole shove, including the snow blown over it.
// Bands run all the way round a plate. The dark green layer is usually only
// visible through the broken ends under a much whiter crust.
function shove(near){
 const b=new Mason(),index=[],v=new T.Vector3(),q=new T.Quaternion(),up=[0,1,0]
 const vertex=(x,y,z,c,k=1,s=x,t=z)=>{
  v.set(x,y,z).applyQuaternion(q)
  return b.vertex('ice',c,[v.x+cx,v.y+cy,v.z+cz],up,s+cx,t+cz,k)
 }
 let cx,cy,cz,seed=73
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 const origin=(x,y,z,tip,yaw,roll)=>{
  cx=x;cy=y;cz=z
  q.setFromEuler(new T.Euler(tip,yaw,roll,'YXZ'))
 }
 function join(a,b){
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   index.push(a[i],b[i],b[j],a[i],b[j],a[j])
  }
 }
 function cap(r,m,top){
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length]
   if(top)index.push(m,a,b)
   else index.push(m,b,a)
  }
 }
 function plate(x,y,z,w,d,h,tip,yaw,roll,detail){
  origin(x,y,z,tip,yaw,roll)
  const corners=Array.from({length:5+Math.floor(rand()*3)},()=>[rand()*.29,.42+.24*rand()])
  const outline=[],steps=detail?5:1
  for(let i=0;i<corners.length;i++){
   const pt=j=>{
    const [off,r]=corners[j%corners.length],a=tau*(j+off)/corners.length
    return [w*r*sin(a),d*r*cos(a)]
   }
   const a=pt(i),b=pt(i+1)
   for(let j=0;j<steps;j++){
    const t=j/steps,u=1-t,chip=rand(),k=1-.047*chip-(detail&&j?.14*chip**8:0)
    outline.push([(a[0]*u+b[0]*t)*k,(a[1]*u+b[1]*t)*k,rand()*.09,chip])
   }
  }
  // Scallops take a crescent out of the fracture face. Closely spaced
  // rings on either lip keep a hard glint against the hollow of the break.
  const band=(u,r,c)=>outline.map(([x,z,b,chip],i)=>{
   const nick=detail&&r>.85?chip**3:0,t=(u+.5)*PI
   const scoop=sin(t)*(.024+nick*.093)*(.6+.4*cos(i*1.8+t))
   const lip=r-(r>.85?scoop:0)
   const vein=detail&&u>.49?sin(x*r*3+z*2+cz)+.71*cos(z*r*5+cx)+.21*sin(i*3+r*31):1
   const clear=vein<.12
   const tone=clear?(vein<-.39?0x4899a2:0x91c9ce):c
   // Unfold the broken side out from the crust. A planar projection
   // stretches every bubble into a stripe along a steep break.
   const reach=r+h*max(0,.5-u)/Math.hypot(x,z)
   return vertex(x*lip,h*(u+b-.23*nick*u),z*lip,tone,.73+.4*rand(),x*reach,z*reach)
  })
  let ring=band(-.5,.98,0x35637a)
  cap(ring,vertex(0,-.5*h,0,0x254d62),false)
  for(const [u,r,c] of detail?[
   [-.48,1,0x82bbc9],[-.38,.998,0x204f67],[-.03,1,0x176a76],[.29,1,0x56a4ac],
   [.46,1,0xe8fbff],[.48,.993,0xfdffff],[.5,.96,0xe7effa],
   [.51,.71,0xc8e5ed],[.53,.38,0xe9f2fa]
  ]:[[-.4,1,0x397985],[.33,1,0x56a1b1],[.46,.993,0xd8f5fd],[.48,.88,0xeff7ff]]){
   const next=band(u,r,c)
   join(next,ring);ring=next
  }
  cap(ring,vertex(0,.56*h,0,0x98c6ce),true)
 }
 // Chipped corners scattered ahead of the shove in short runs. Two
 // bevels, rough white lips, dark at the waterline.
 function rubble(x,z,side){
  origin(x,.022,z,0,.11*sin(x),0)
  const slush=(r,y,c)=>Array.from({length:31},(_,j)=>{
   const a=tau*j/31,s=r*(1+.1*cos(a*7+x)+.09*sin(j*12+z))
   return vertex(1.34*s*sin(a),y,.74*s*cos(a),c,.85+.23*sin(14*j))
  })
  const fringe=slush(1,-.027,0xd6e4ef),wet=slush(.61,0,0x8caeba)
  join(wet,fringe);cap(wet,vertex(0,.017,0,0xb2cddd),true)
  for(let i=0;i<24;i++){
   const a=rand()*tau,w=.05+.37*rand()**2
   const l=1.16*rand(),h=w*(.19+.34*rand())
   origin(x+l*sin(a),.017,z+side*l*.71*cos(a),rand()-.5,a,rand()-.5)
   const ring=(r,y,c)=>[0,1,2,3,4].map(j=>{
    const b=j*tau/5,d=w*r*(.78+.27*sin(i*6+j*41))
    return vertex(d*sin(b),y*h,d*cos(b)*.52,c,.68+.39*rand())
   })
   const foot=ring(.85,-.57,0x203e52),lip=ring(1,.38,0x68aebb),top=ring(.91,.51,0xe5faff)
   join(lip,foot);join(top,lip);cap(top,vertex(0,.69*h,0,0xaecacf),true)
  }
 }
 function drift(x,y,z,w,h,d,yaw=0){
  origin(x,y,z,0,yaw,0)
  let last
  for(let j=0;j<7;j+=near?1:3){
   const a=j*PI/14,r=cos(a)
   const ring=Array.from({length:near?26:10},(_,i)=>{
    const u=tau*i/(near?26:10),b=r*(1+.07*cos(5*u)+.04*sin(8*u))
    return vertex(w*b*sin(u),h*(sin(a)+.042*r*sin(u*4+a*3))-.15*r,d*b*cos(u),j<2?0x99b6cb:0xe4eefa)
   })
   if(last)join(ring,last)
   last=ring
  }
  cap(last,vertex(0,h,0,0xe9f3ff),true)
 }
 function finish(){
  // Same vertex layout and opaque shadow passes as the timbers.
  const geo=b.batches.ice.geometry()
  geo.setIndex(index);geo.computeVertexNormals()
  const m=new T.Mesh(geo,pressureIce())
  m.castShadow=m.receiveShadow=true
  return m
 }
 return {plate,drift,rubble,finish}
}
function* ridge(near){
 const {plate,drift,rubble,finish}=shove(near)
 for(const k of [-1,1]){
  for(let i=-4;i<=4;i++){
   const x=i*2.91,z=k*(3.86-.086*i*i)-.21*x,f=.5+.5*cos(i*34+k)
   const h=.73+1.25*f
   drift(x,-.03,z,4.35,h,3.1,-.18)
   for(let j=0;j<(near?4:2);j++){
    const a=.3+.52*f+.15*cos(i*28+j)
    plate(x+j*.37,h+.16-j*.24,z+k*(.56+j*.57),4.2+.59*cos(i-j),3.5,.32+.076*sin(i+j),k*a,-.19+.17*sin(i*27),-.14+.22*sin(i),near)
   }
   if(!near)continue
   yield
   rubble(x+1,z+k*4.19,k)
   drift(x+1,0,z+k*2.4,3.27,.46+.26*f,2.04,-.21)
   for(let j=0;j<20;j++){
    const w=.17+1.65*(.5+.5*cos(j*59+i))**4
    plate(x+1.87*sin(j*32),.01+.044*w,z+k*(2.4+1.1*sin(47*j+i)+.87*cos(i+j)),w,w*.67,min(w*.31,.16),k*(.5+.68*sin(j*14)),j*7,.73*sin(i+j*2),false)
   }
  }
 }
 // The last thrust from the lake slid almost flat under the older shove.
 if(near)for(const [x,z,k] of [[-5.7,7.05,1],[4.4,5.81,1],[.6,-6.38,-1]]){
  drift(x,0,z-.6*k,2.87,.68,1.57)
  for(let j=0;j<4;j++){
   plate(x-.12*j+.33*sin(j*7+x),.28+j*.269,z-j*k*.14,3.8-j*.16,1.87,.29,-k*(.17+.075*sin(j*4+x)),.16+.19*sin(j+x),.16+.08*cos(j*4),true)
  }
  rubble(x+.53,z+1.04*k,k)
  drift(x-1.31,-.02,z+.44*k,1.62,.46,1.07)
 }
 return finish()
}
function wreck(palette,near){
 const b=new Mason(),wood=0x4f3126,red=0x88291c
 const {at}=openBoat(b,{L:24,B:6.7,D:1.3,F:2.27,rise:2.38,head:1.4,strakes:near?12:4,ribs:near?.73:5,paint:red,trim:0xc18b44,inside:0x69462b,floor:.15})
 const rope=(a,c,sag=.42,r=.042)=>{
  const path=[]
  for(let i=0;i<=8;i++){
   const t=i/8
   path.push(a.map((v,j)=>v+(c[j]-v)*t-(j===1?4*t*(1-t)*sag:0)))
  }
  b.tube('plain',0x43332a,path,r,5)
 }
 for(const side of [-1,1]){
  const rail=[]
  for(let i=-14;i<=14;i++){
   const t=i/14,[x,y,z]=at(side,t,1)
   rail.push([x,y+.09,z])
   if(!near)continue
   const d=.42+.29*sin(i*7+side)+.16*cos(i*95)
   b.tube('oak',wood,[at(side,t,.56,.06),at(side,t,.85,.09),[x+side*.08,y+d,z]],.11,7)
   for(let j=0;j<4;j++){
    if(abs(t)>.98||sin(i*92+j*2)<-.33)continue
    const [u,v,w]=at(side,t-j*.015,1,.1)
    b.tube('plain',0xb2d7e4,[[u,v,w],[u+.07,v-.31-.24*sin(i+j*37),w+.05]],t=>(.039+.018*cos(i*63+j))*(1-t)+.003,5)
   }
  }
  b.tube('oak',wood,rail,.13,8)
  b.tube('plain',0xe5f0fa,rail.map(([x,y,z])=>[x,y+.07,z]),.104,7)
  const end=at(1,side,1)
  b.tube('oak',wood,[at(1,side,.3),end,[0,end[1]+1.36,side*12.34],[0,end[1]+2.1,side*12.93]],t=>.34-.16*t,8)
  rope([0,14.5,0],[0,end[1]+1.43,side*12.4])
  for(let j=0;j<(near?5:2);j++)rope([0,12.4,0],at(side,j*.074-.05,1),.14,.034)
 }
 b.tube('oak',wood,[[0,0,0],[0,13.7,0],[0,16.3,0]],t=>.36-.22*t,10)
 b.tube('oak',wood,[[.38,9.3,-7.9],[.38,11.6,0],[.38,13.9,7.9]],.167,9)
 for(const k of [-1,1]){
  rope([0,15.9,0],[.38,11.6+k*2.2,k*7.6],.24)
  rope([.38,11.6+k*2.2,k*7.6],at(-1,k*.72,1),.8)
 }
 // Strips still sewn together at the head, torn along the seams below.
 // Gravity pulls across the list of the ship and a last belly holds the wind.
 const n=near?112:28,rows=near?10:5
 // Only a few seams gave way. Patches between them hang together.
 const seams=[0,1,5,7,8,14,16,18,19,22,23,27,28]
 for(let i=0;i<n;i++){
  const strip=Math.floor(i*28/n),panel=seams.findIndex(s=>s>strip)
  const colour=strip%9===0?0xd9aa66:strip%3?red:0x621f20
  const cloth=(u,v)=>{
   const t=u/n,z=(t-.5)*14.9
   const length=4.18+1.53*cos(t*9)+.89*sin(panel*17)+.65*sin(t*51)+.29*cos(t*379)
   const drop=v*(1.28+max(0,length-1.28)*v*v)
   const twist=sin(panel*26+v*2)*v**3
   return [.4+.32*drop+sin(v*2.6)*(1.27+.19*cos(t*113+v))+.08*cos(t*182)+.42*twist,
    11.56+z*.29-drop-.24*sin(t*PI),z+.17*drop+.52*v*sin(v*2+t*6)+.64*twist]
  }
  for(let j=0;j<rows;j++){
   if(strip===7&&j>rows*.48||strip===18&&j>rows*.23||strip===23&&j>rows*.7)continue
   if(near&&j===rows-1&&sin(i*14)>.79)continue
   const a=cloth(i,j/rows),c=cloth(i+1,j/rows),d=cloth(i+1,(j+1)/rows),e=cloth(i,(j+1)/rows)
   b.face('canvas',colour,a,c,d,e);b.face('canvas',colour,e,d,c,a)
  }
 }
 const o=b.finish({...palette,hull:palette.oak,deck:palette.oak})
 o.rotation.set(.116,-1.36,-.31,'YXZ')
 o.position.y=1.46
 return o
}
export function* barrow(palette,near){
 const root=new T.Group()
 root.add(wreck(palette,near))
 yield
 root.add(yield* ridge(near))
 return root
}

// The first row is cut out of the bank. The last courses lean in over
// the digger's head. Leave three blocks out at the mouth and two above.
export function hollow(palette,near){
 const b=new Mason(),snow=shove(near)
 const mouth=[.51,.51,.49,.41,.27,0,0,0],high=[-.17,.32,.71,1.09,1.38,1.66,1.94,2.06]
 const radius=[1.84,1.85,1.83,1.76,1.65,1.51,1.21,.74]
 const block=(row,col,n)=>{
  const seed=col*15+row*26
  const at=(u,v,r)=>{
   const t=(col+u)/n,j=row
   const gap=mouth[j]+(mouth[j+1]-mouth[j])*v
   const a=gap+t*(tau-gap)
   const y=high[j]+(high[j+1]-high[j])*v+.034*sin(a*3+j+v)+.024*cos(11*a)
   const l=radius[j]+(radius[j+1]-radius[j])*v+.036*cos(5*a)+r
   return [sin(a)*l,y,cos(a)*l]
  }
  // Both beds are bevelled so joints stay in shadow in the low sun.
  const ring=(e,r)=>[[e,e],[.5,e],[1-e,e],[1-e,1-e],[.5,1-e],[e,1-e]].map(([u,v])=>at(u,v,r))
  const front=ring(.073,.055+.019*sin(seed)),back=ring(-.008,0),inside=ring(-.008,-.32)
  for(let i=0;i<6;i++){
   const j=(i+1)%6
   b.face('plain',0xe8f3fa,front[i],back[i],back[j],front[j])
   b.face('plain',0x859cb2,back[i],inside[i],inside[j],back[j])
   b.face('plain',0x233146,inside[j],inside[i],at(.5,.5,-.32))
   b.face('plain',0xdbe6ef,front[i],front[j],at(.5,.5,.081),null,.95+.05*sin(seed))
  }
  if(!near||sin(seed)<.25)return
  // A short scallop and several parallel scrapes from the shovel lip.
  const x=.32+.14*cos(seed)
  for(let k=0;k<3;k++){
   const u=x+k*.079,lean=.21*cos(seed*24)
   const path=[at(u,.68,.078),at(u+lean*.5,.38,.081),at(u+lean,.23,.072)]
   b.tube('plain',0x9aaec1,path,.0033,4)
  }
 }
 for(let j=0;j<7;j++){
  const n=[19,21,18,17,16,17,12][j]
  for(let i=0;i<n;i++)block(j,i,n)
 }
 snow.drift(2.3,-.06,-.31,2.16,.62,1.44,-.8)
 snow.drift(.03,1.94,0,1.24,.26,1.17)
 for(let i=0;i<13;i++){
  const a=1.04+i*.35,r=2.01+.27*sin(a)+.1*sin(i*45)
  const lee=.5+.5*sin(a-.55)
  snow.drift(r*sin(a),-.01,r*cos(a),.65+.64*lee,.22+.86*lee+.14*cos(i*13),1.06,a-PI/2)
 }
 for(const k of [-1,1])snow.drift(k*1.12,-.05,1.54,.53,.47,.89,.24*k)
 for(let i=0;i<16;i++){
  const rim=j=>[.93*sin(j*PI/8),1.984,.93*cos(j*PI/8)]
  b.face('plain',0x233146,[0,2,0],rim(i+1),rim(i))
 }
 const o=b.finish(palette)
 o.add(snow.finish())
 return o
}
