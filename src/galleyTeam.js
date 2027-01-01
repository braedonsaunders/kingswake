import * as T from 'three'
import {Mason,sides,tau} from './portsMason.js'
import {band,norm} from './timbers.js'
import {tread,Y0,Y2} from '../shared/galleyDeck.js'

// The walking surface is the inside of the drum. Its axle drives a small
// pinion in the trunk beside it, leaving the line of sight from the helm free.
const {sin,cos,sqrt,max,min,PI,abs}=Math,{w,r}=tread
const iron=0x403931,oak=0x93613c,horn=0xefdbab,hoof=0x2c211a
export function drum(near){
 const b=new Mason(),n=near?48:18
 for(let i=0;i<n;i++){
  const at=(x,r,j=i)=>[x,-r*cos(tau*j/n),r*sin(tau*j/n)]
  const tile=(x,R,t)=>at(x,R,i+t)
  for(const e of sides){
   const R=r+e*.078
   b.face('oak',i%3===0?0xa37345:oak,tile(-w,R,-.46*e),tile(w,R,-.46*e),tile(w,R,.46*e),tile(-w,R,.46*e))
   b.face('oak',0x724728,tile(-w,r+.078,.46*e),tile(w,r+.078,.46*e),tile(w,r-.078,.46*e),tile(-w,r-.078,.46*e))
  }
  for(const f of sides){
   const x=f*w
   b.beam('oak',0x573520,at(x,r),at(x,r,i+1),.16,.18)
   if(near)b.beam('oak',iron,at(x+f*.084,r),at(x+f*.084,r,i+1),.03,.09)
   if(i%(near?8:6)===0)b.beam('oak',oak,[x,0,0],at(x,r),.13,.16)
  }
  if(near){
   b.beam('oak',0x684328,at(-w,r-.086),at(w,r-.086),.045,.045)
   b.beam('oak',oak,at(w+.12,1),at(w+.12,1,i+1),.18,.19)
   if(i%2===0)b.beam('oak',0xd39850,at(w+.12,1),at(w+.12,1.19),.14,.12)
  }
 }
 b.tube('oak',0x583620,[[-w-.32,0,0],[w+.36,0,0]],.14,10)
 for(const f of sides){
  const x=f*w
  b.tube('oak',iron,[[x-.18,0,0],[x+.18,0,0]],.32,10)
  b.beam('oak',0xba833d,[x+f*.16,0,0],[x+f*.37,0,0],.23)
 }
 return b
}
// Four teeth on the follower, twenty-four on the rim. The lower gears
// are under the coaming, inside the casing through the saloon.
export function pinion(){
 const b=new Mason()
 b.tube('oak',iron,[[-.32,0,0],[.55,0,0]],.106,10)
 for(let i=0;i<4;i++){
  const a=(i+.5)*PI/2
  b.beam('oak',0xd2954a,[0,0,0],[0,.246*cos(a),.246*sin(a)],.16,.098)
 }
 b.tube('oak',oak,[[.23,0,0],[.46,0,0]],.37,12)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  b.beam('oak',iron,[.33,.36*cos(a),.36*sin(a)],[.33,.45*cos(a),.45*sin(a)],.19,.083)
 }
 return b
}
export function trestle(b,near){
 const a=b.at(tread.x,Y2,0)
 if(near){
  const v=a.at(w+.45,0,0)
  v.box('oak',0x6d4326,0,0,0,.48,1.49,1.1)
  for(const y of [.18,1.32])v.box('plain',iron,0,y,0,.54,.096,1.15)
  for(const z of [-.46,.46])v.box('oak',oak,.236,0,z,.092,1.54,.104)
 }else for(const f of sides){
  const v=a.at(f*.56,.31,.22)
  v.beam('oak',f<0?0x813b22:0x54372b,[0,1,.76],[0,1,-.76],.72,.93)
  v.beam('oak',0x69412b,[0,1.23,-.65],[0,1.08,-1.61],.48,.47)
  for(const z of [-.61,.61])for(const x of [-.23,.23])v.beam('oak',hoof,[x,.05,z],[x,.93,z],.15,.18)
 }
 for(const f of sides){
  const x=f*(w+.22)
  for(const e of sides)a.beam('oak',0x6d4528,[x,0,e*1.85],[x,3.1,0],.19)
  a.box('oak',oak,x,0,0,.26,.23,4.6)
  a.box('oak',0x482e20,x,2.67,0,.27,.29,.78)
  if(near){
   a.box('plain',iron,x,3.16,0,.31,.13,.68)
   for(const e of sides)a.box('brass',0xe1ad62,x,2.59,e*.27,.3,.72,.07)
  }
 }
}
// Sections down the spine, given as distance, height and two radii. The
// shoulder of a draught ox is high and broad, with a deep brisket below.
function beast(b,c,goat=false,mark=()=>{}){
 const n=goat?7:12,m='plain'
 const ring=(tone,rows,x=0)=>{
  for(let i=1;i<rows.length;i++)band(b,m,n,(j,k)=>{
   const a=j*tau/n,[z,y,w,h]=rows[i-1+k],q=rows[i-1],p=rows[i]
   return [[x+w*cos(a),y+h*sin(a),z],norm([cos(a),sin(a),((q[2]-p[2])*cos(a)**2+(q[3]-p[3])*sin(a)**2+(q[1]-p[1])*sin(a))/(p[0]-q[0])]),z,a,tone,.78+.21*sin(a)]
  })
 }
 const tube=(tone,p,t,s=7)=>b.tube(m,tone,p,t,s)
 const dark=goat?0x534337:0x513224
 ring(c,[[-1.03,1.19,.03,.11],[-.81,1.12,.28,.42],[-.59,1.09,.38,.55],[-.32,1.06,.36,.48],[.13,1,.41,.46],[.58,1.08,.39,.46],[.84,1.09,.31,.38],[.93,1.1,.04,.15]])
 tube(dark,[[0,1.36,.83],[0,1.1,.96],[.04,.58,1],[.09,.36,1.06]],t=>.039-.02*t)
 tube(hoof,[[.08,.45,1.04],[.13,.25,1.05],[.15,.18,1.04]],t=>.012+.053*sin(t*PI))
 ring(c,[[-1.3,1.32,.12,.16],[-1,1.3,.23,.31],[-.68,1.27,.27,.34]])
 ring(dark,[[-1.12,1.1,.025,.03],[-.9,.95,.12,.23],[-.65,.98,.14,.26]])
 if(!goat){
  ring(0x643618,[[-.86,1.17,.31,.39],[-.78,1.17,.34,.435]])
  b.box(m,0xbb8242,0,1.52,-.8,.96,.13,.19)
  for(const f of sides)b.box(m,iron,f*.34,1.04,-.8,.055,.64,.085)
 }
 mark('back')
 ring(goat?dark:c,[[-1.72,1.03,.09,.075],[-1.6,1.09,.15,.15],[-1.43,1.26,.19,.23],[-1.29,1.34,.235,.25],[-1.08,1.33,.13,.16]])
 ring(goat?0x795748:0x8c6657,[[-1.789,1.05,.001,.001],[-1.76,1.04,.155,.1],[-1.62,1.055,.17,.115]])
 for(const f of sides){
  const x=f*.2
  tube(dark,[[x*.64,1.38,-1.22],[x*1.64,1.35,-1.24],[x*2,1.42,-1.18]],t=>.014+.064*sin(t*PI))
  tube(horn,[[x*.55,1.5,-1.29],[x*1.45,1.57,-1.27],[x*2.1,1.67,goat?-1:-1.3],[x*2.42,goat?1.98:1.82,goat?-.78:-1.43]],t=>.105*(1-t)+.003)
  ring(0x1f1511,[[-1.497,1.345,.015,.02],[-1.46,1.345,.042,.03],[-1.4,1.345,.01,.02]],f*.157)
  b.round(m,0xffebc4,f*.194,1.354,-1.47,.008,.012,.009,5)
  if(!goat){
   tube(dark,[[x*.92,1.36,-1.53],[x,1.392,-1.46],[x,1.408,-1.37]],t=>.017+.016*sin(t*PI))
   tube(0x3a2416,[[0,1.27,-1.58],[x*.57,1.21,-1.58],[x*.86,1.11,-1.58],[x*.77,.975,-1.58],[0,.943,-1.58]],.026)
   tube(0x592816,[[x*.83,1.11,-1.58],[x*1.09,1.26,-1.36],[x*1.19,1.31,-1.22],[x*.81,1.562,-1.16]],.025)
   b.round(m,0xd6a05a,x*.86,1.09,-1.58,.026,.066,.023,7)
   if(c===0x994926){
    const blaze=[[.087,1.56,-1.364],[.053,1.46,-1.47],[.033,1.34,-1.534],[.059,1.224,-1.61],[.11,1.14,-1.655]]
    for(let i=1;i<blaze.length;i++){
     const [w,y,z]=blaze[i-1],[u,h,d]=blaze[i],a=[0,y,z-.018],l=[w*f,y,z],r=[u*f,h,d],q=[0,h,d-.018]
     b.face(m,0xd4b88e,...(f===1?[a,l,r,q]:[q,r,l,a]))
    }
   }
  }
  b.round(m,hoof,f*.09,1.043,-1.771,.035,.052,.024,8)
 }
 mark('head')
 ring(dark,[[-1.75,.946,.04,.01],[-1.68,.935,.138,.048],[-1.48,1,.13,.08],[-1.28,1.19,.14,.072]])
 if(goat)tube(0xd5c7ad,[[0,.958,-1.56],[0,.81,-1.54],[0,.71,-1.49]],t=>.09*(1-t)+.004)
 mark('jaw')
 for(const f of sides)for(const e of sides){
  const x=f*.245,z=e*.58
  ring(c,[[z-.24,1,.02,.11],[z-.13,.93,.135,.34],[z,.91,.159,.392],[z+.14,.94,.13,.35],[z+.21,1,.02,.1]],x)
  const p=e>0?.15:.035
  tube(c,[[x,.9,z],[x,.64,z-.035],[x,.44,z+p],[x,.26,z+.04],[x,.14,z]],t=>.125-.067*t)
  tube(0xd0b58d,[[x,.25,z+.04],[x,.125,z],[x,.09,z]],.067)
  tube(hoof,[[x,.17,z],[x,.1,z-.018],[x,.065,z-.045]],t=>.074+.023*t)
  b.box(m,hoof,x,.05,z-.045,.157,.034,.19)
  mark('leg',(e>0?0:1)+(f>0?2:0))
 }
}
export function goats(b){
 for(const [x,z,a,c] of [[5.36,8.61,.31,0xe3ccac],[6.3,8.78,-.6,0x766251]]){
  const from=b.batches.plain?.count||0
  beast(b.at(x,Y0,z,a),c,true)
  const {vertices:p,count}=b.batches.plain
  for(let i=from*11;i<count*11;i+=11){
   p[i]=x+(p[i]-x)*.52;p[i+1]=Y0+(p[i+1]-Y0)*.52;p[i+2]=z+(p[i+2]-z)*.52
  }
 }
}
// One draw for both teams of legs, heads and jaws. Only this close batch
// moves. Each ship has its own copy of the vertices, the rest pose is shared.
export function oxen(){
 const b=new Mason(),parts=[]
 let first=0
 for(const f of sides)beast(b.at(f*.56,0,.22),f<0?0x994926:0x745343,false,(kind,phase)=>{
  const end=b.batches.plain.count
  parts.push({first,end,kind,phase,offset:f*.85});first=end
 })
 return {parts,rest:b.batches.plain.geometry()}
}
export function team({parts,rest},material,shadow){
 const g=rest.clone(),o=new T.Mesh(g,material),p=g.attributes.position,src=rest.attributes.position
 o.position.set(tread.x,tread.y-r+.078,0)
 o.castShadow=shadow;o.receiveShadow=true
 p.data.setUsage(T.DynamicDrawUsage)
 o.walk=(turn,t,speed)=>{
  const k=min(1,abs(speed)*1.5)
  for(const {first,end,kind,phase,offset} of parts){
   const a=turn*2+offset,head=kind==='head'||kind==='jaw',leg=kind==='leg'
   const swing=leg?a+phase*PI/2:0,step=.31*k*sin(swing),lift=.15*k*max(0,-cos(swing)),chew=kind==='jaw'?.019*sin(t*5+offset):0
   const nod=head?.047*k*sin(a*2)+.021*sin(t*1.6+offset)+chew:0,bob=.019*k*sin(a*2+.7)
   for(let i=first;i<end;i++){
    const y=src.getY(i),v=src.getZ(i),foot=leg?max(0,1-y/.81):0,u=v+step*foot
    p.setXYZ(i,src.getX(i)+chew*.45,y+bob*(1-foot)+nod+foot*(lift+r-sqrt(r*r-u*u)),u)
   }
  }
  p.data.needsUpdate=true
 }
 return o
}
