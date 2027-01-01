import * as T from 'three'
import {Mason,pigments,sides,tau} from './portsMason.js'
import {bump,PRI} from './streamQueue.js'
import {makeBeast} from './beasts.js'
import {band,norm} from './timbers.js'
import {tread,Y0,Y2} from '../shared/galleyDeck.js'

// The walking surface is the inside of the drum. Its axle drives a small
// pinion in the trunk beside it, leaving the line of sight from the helm free.
const {sin,cos,PI,abs}=Math,{w,r}=tread
const iron=0x403931,oak=0x93613c,horn=0xefdbab,hoof=0x2c211a
export function drum(near){
 const b=new Mason(),n=near?36:18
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
   if(i%6===0)b.beam('oak',oak,[x,0,0],at(x,r),.13,.16)
  }
  if(near){
   b.beam('oak',0x684328,at(-w,r-.086),at(w,r-.086),.045,.045)
   b.beam('oak',oak,at(w+.12,1),at(w+.12,1,i+1),.18,.19)
   if(i<24)b.beam('oak',0xd39850,at(w+.12,1,i*1.5),at(w+.12,1.19,i*1.5),.14,.12)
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
function goat(b,c){
 const n=7,m='plain'
 const ring=(tone,rows,x=0)=>{
  for(let i=1;i<rows.length;i++)band(b,m,n,(j,k)=>{
   const a=j*tau/n,[z,y,w,h]=rows[i-1+k],q=rows[i-1],p=rows[i]
   return [[x+w*cos(a),y+h*sin(a),z],norm([cos(a),sin(a),((q[2]-p[2])*cos(a)**2+(q[3]-p[3])*sin(a)**2+(q[1]-p[1])*sin(a))/(p[0]-q[0])]),z,a,tone,.78+.21*sin(a)]
  })
 }
 const tube=(tone,p,t,s=7)=>b.tube(m,tone,p,t,s)
 const dark=0x534337
 ring(c,[[-1.03,1.19,.03,.11],[-.81,1.12,.28,.42],[-.59,1.09,.38,.55],[-.32,1.06,.36,.48],[.13,1,.41,.46],[.58,1.08,.39,.46],[.84,1.09,.31,.38],[.93,1.1,.04,.15]])
 tube(dark,[[0,1.36,.83],[0,1.1,.96],[.04,.58,1],[.09,.36,1.06]],t=>.039-.02*t)
 tube(hoof,[[.08,.45,1.04],[.13,.25,1.05],[.15,.18,1.04]],t=>.012+.053*sin(t*PI))
 ring(c,[[-1.3,1.32,.12,.16],[-1,1.3,.23,.31],[-.68,1.27,.27,.34]])
 ring(dark,[[-1.12,1.1,.025,.03],[-.9,.95,.12,.23],[-.65,.98,.14,.26]])
 ring(dark,[[-1.72,1.03,.09,.075],[-1.6,1.09,.15,.15],[-1.43,1.26,.19,.23],[-1.29,1.34,.235,.25],[-1.08,1.33,.13,.16]])
 ring(0x795748,[[-1.789,1.05,.001,.001],[-1.76,1.04,.155,.1],[-1.62,1.055,.17,.115]])
 for(const f of sides){
  const x=f*.2
  tube(dark,[[x*.64,1.38,-1.22],[x*1.64,1.35,-1.24],[x*2,1.42,-1.18]],t=>.014+.064*sin(t*PI))
  tube(horn,[[x*.55,1.5,-1.29],[x*1.45,1.57,-1.27],[x*2.1,1.67,-1],[x*2.42,1.98,-.78]],t=>.105*(1-t)+.003)
  ring(0x1f1511,[[-1.497,1.345,.015,.02],[-1.46,1.345,.042,.03],[-1.4,1.345,.01,.02]],f*.157)
  b.round(m,0xffebc4,f*.194,1.354,-1.47,.008,.012,.009,5)
  b.round(m,hoof,f*.09,1.043,-1.771,.035,.052,.024,8)
 }
 ring(dark,[[-1.75,.946,.04,.01],[-1.68,.935,.138,.048],[-1.48,1,.13,.08],[-1.28,1.19,.14,.072]])
 tube(0xd5c7ad,[[0,.958,-1.56],[0,.81,-1.54],[0,.71,-1.49]],t=>.09*(1-t)+.004)
 for(const f of sides)for(const e of sides){
  const x=f*.245,z=e*.58
  ring(c,[[z-.24,1,.02,.11],[z-.13,.93,.135,.34],[z,.91,.159,.392],[z+.14,.94,.13,.35],[z+.21,1,.02,.1]],x)
  const p=e>0?.15:.035
  tube(c,[[x,.9,z],[x,.64,z-.035],[x,.44,z+p],[x,.26,z+.04],[x,.14,z]],t=>.125-.067*t)
  tube(0xd0b58d,[[x,.25,z+.04],[x,.125,z],[x,.09,z]],.067)
  tube(hoof,[[x,.17,z],[x,.1,z-.018],[x,.065,z-.045]],t=>.074+.023*t)
  b.box(m,hoof,x,.05,z-.045,.157,.034,.19)
 }
}
export function goats(b){
 for(const [x,z,a,c] of [[5.36,8.61,.31,0xe3ccac],[6.3,8.78,-.6,0x766251]]){
  const from=b.batches.plain?.count||0
  goat(b.at(x,Y0,z,a),c)
  const {vertices:p,count}=b.batches.plain
  for(let i=from*11;i<count*11;i+=11){
   p[i]=x+(p[i]-x)*.52;p[i+1]=Y0+(p[i+1]-Y0)*.52;p[i+2]=z+(p[i+2]-z)*.52
  }
 }
}
// Six turns of the paddle shaft turn the drum once. The oxen walk
// against its inside face at that speed, with their steps out of time.
export function team(shadow){
 const o=new T.Group(),scale=.94,radius=r-.078,rise=.09,offset=-.26
 const want={tread:{radius:radius/scale,rise:rise/scale,offset:offset/scale}}
 o.position.set(tread.x,tread.y-radius+rise,offset)
 const pair=sides.map(f=>{
  const ox=makeBeast('ox',{scale,seed:f<0?.17:.58})
  ox.group.position.x=f*.56-.083
  ox.mesh.castShadow=shadow
  ox.mesh.isGoods=false
  o.add(ox.group)
  return ox
 })
 // The bows pass through the beam and are pegged above it. Leave
 // enough play below the throat for the two different strides.
 const b=new Mason(),z=-.706
 b.box('oak',0x956340,0,1.463,z,2.03,.137,.158)
 for(const f of sides){
  const x=.56*f-.026
  const bow=[[.3,1.69],[.313,1.07],[.275,.787],[.17,.667],[0,.604]]
  const around=[...bow,...bow.slice(0,-1).reverse().map(([a,h])=>[-a,h])]
  b.tube('oak',0x5b311c,around.map(([a,h])=>[x+a,h,z]),.035,7)
  for(const a of [-.3,.3]){
   b.box('oak',iron,x+a,1.545,z,.096,.036,.164)
   b.beam('oak',0xd39f5e,[x+a-.08,1.587,z-.058],[x+a+.08,1.587,z+.058],.021)
  }
 }
 for(let i=-2;i<=2;i++)b.box('oak',i%2?0x52301a:0x704125,.027*i,1.455,z,.023,.165,.182)
 const yoke=b.finish(pigments().palette)
 o.add(yoke);yoke.visible=false
 o.dispose=()=>{for(const ox of pair)ox.dispose();for(const m of yoke.children)m.geometry.dispose()}
 bump('beast:ox',PRI.FIRST)
 o.walk=(time,dt,speed,d)=>{
  const pace=abs(speed||0)*radius/(6*3.35)
  for(const ox of pair)ox.update(time,dt,pace,want,d)
  yoke.visible=d<48&&pair[0].mesh.visible
  yoke.position.y=pair[0].bones.chest.rotation.x*-.21
 }
 return o
}
