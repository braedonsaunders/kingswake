import {placesIn} from '../../shared/settle/interiors.js'
import {run,drift,rope,tar} from '../peoples/gralWreck.js'
import {sides,tau,iron} from '../portsMason.js'

const {sin,cos,PI,sqrt,max}=Math
const pitch=0x211e20

// Only the stern survives. Twelve clinker strakes on each side. The teeth
// go through the keel as well as the planking, leaving the end grain bare.
export function galleyShelter(m,b,p,parts){
 const {w,d,h,ridge,far}=p
 const at=(z,u,r=0)=>{
  const t=max(0,(.9-z)/(d*.5+.9)),a=u*PI*.5
  return [((1-.93*t**4)*w*.53+r)*sin(a),h+.37*t*t+(ridge+r)*cos(a),z]
 }
 const lip=u=>{
  const x=((u+1)*4.5)%1*2-1
  return d*.5+.43-.6*sqrt(max(0,1-x*x))
 }
 const n=far?18:144
 for(let i=0;i<n;i++){
  const u=i*2/n-1,v=(i+1)*2/n-1,c=Math.floor(i/6)%2?pitch:0x2b2625
  const point=(t,x,r)=>at(t===1?lip(x):t*d*.5,x,r)
  for(const [s,t] of [[-1,-.84],[-.84,-.68],[-.68,-.45],[-.45,0],[0,.84],[.84,1]]){
   if(t<1&&i%6&&!far)continue
   const a=t===1||far?v:u+12/n
   m.face('oak',c,point(s,u,0),point(t,u,0),point(t,a,0),point(s,a,0))
   if(!far)m.face('oak',tar,point(s,a,-.096),point(t,a,-.096),point(t,u,-.096),point(s,u,-.096))
  }
  m.face('oak',0xd7ae78,at(lip(u),u),at(lip(u),u,-.096),at(lip(v),v,-.096),at(lip(v),v))
 }
 for(let i=-12;i<=12;i++){
  const u=i/12
  if(far&&i)continue
  m.tube('oak',pitch,run(16,t=>at(-d*.5+t*(d*.5+lip(u)),u,i?.004:.061)),i?.024:.151,5)
 }
 for(const q of parts){
  const a=m.at(q.x,0,q.z)
  a.box('oak',q.stern?pitch:drift,0,0,0,q.w,q.h,q.d)
  if(far)continue
  if(q.stern){
   for(const y of [.27,1.07,1.94,2.17,4.52])a.box('plain',iron,0,y,0,.58,.085,.5)
   for(const [r,c,z] of [[.026,0xbe9258,.231],[.014,0x160f0d,.246]]){
    a.tube('oak',c,run(24,t=>[.172*sin(t*tau),1.52+.172*cos(t*tau),z]),r,5)
    if(c===0x160f0d)continue
    const dot=t=>[.048*sin(t*tau/12),1.52+.048*cos(t*tau/12),z+.006]
    for(let j=0;j<12;j++)a.face('oak',c,[0,1.52,z+.006],dot(j+1),dot(j))
   }
  }else{
   for(let i=0;i<6;i++)a.box('oak',rope,0,h-.28+i*.043,0,.28,.039,.28)
   a.beam('oak',drift,[0,1.4,0],[-q.x*.24,2.4,0],.13)
   if(q.x>0){
    m.tube('oak',drift,run(22,t=>at(q.z,t*2-1,-.18)),.14,5)
    m.box('oak',tar,0,h-.07,q.z,w+.37,.19,.18)
   }
  }
 }
 if(far)return
 for(const f of sides){
  // The rail and thole pins still point down towards the missing oars.
  m.tube('oak',tar,run(17,t=>at(-d*.5+t*(d*.5+lip(f)),f,.015)),.122,6)
  for(let j=0;j<9;j++){
   const [u,y,z]=at(j*.95-3.39,f)
   for(const k of sides)m.beam('oak',0x593e2b,[u,y,z+k*.085],[u+f*.036,y-.28,z+k*.099],.064)
   m.box('plain',0x645440,u,y-.05,z,.25,.14,.35)
  }
  const x=f*(w/2-1)
  m.box('oak',drift,x,.36,0,.63,.11,6.34)
  m.box('oak',tar,x+f*.31,.47,0,.115,.24,6.34)
  for(const z of [-3,-1,1,3])m.box('oak',tar,x,0,z,.53,.38,.18)
 }
 for(const q of placesIn(b,p).seats){
  m.seat(q.x,.47,q.z,q.a,.72,'bench')
  const a=m.at(q.x,.47,q.z,q.a)
  a.box('plain',iron,.48,.06,-.235,.15,.18,.06)
  a.tube('plain',0x706866,run(18,t=>[.48+.133*sin(.62+5*t),.159+.133*cos(.62+5*t),-.16]),.025,7)
  a.tube('plain',0x8b806b,run(10,t=>[.48,.07+.06*sin(tau*t),-.206+.08*cos(tau*t)]),.018,5)
 }
}

// Silver sides and dark backs. The bottom layers spill beyond the mat.
export function whitefish(m){
 m.put('netheap',0,0,0,0,1.3)
 for(let i=0;i<10;i++){
  const r=1-.096*i,n=Math.ceil(10.5*r)
  m.facets('plain',0x637070,0,.141*i,0,r,.143,max(.01,r-.1),12)
  for(let j=0;j<n;j++){
   const angle=tau*j/n+i*2.4
   const rad=r+.071*sin(i*4+j*13),tilt=.18*cos(i*9+j*3)
   const a=m.at(1.11*rad*sin(angle),.085+i*.141+.04*sin(j*37),rad*cos(angle),angle+.51*sin(7*j+i)+(j%3?0:PI))
   const skin=(i+j)%2?0xc5c5b5:0xe1dfc8
   const at=(x,h,k)=>[x,x*tilt+h*cos(k*tau/6),h*.9*sin(k*tau/6)]
   for(const [x,u,X,v] of [[-.33,.026,-.21,.081],[-.21,.081,.04,.106],[.04,.106,.24,.041]])
    for(let k=0;k<6;k++)a.face('plain',k===0||k===5?0x577076:k===1||k===4?0x9bacae:skin,at(x,u,k),at(x,u,k+1),at(X,v,k+1),at(X,v,k))
   for(const f of sides){
    const tail=[[.19,.19*tilt,0],[.38,.38*tilt+f*.113,0],[.32,.32*tilt,.025]]
    a.face('plain',0x52676c,...tail)
    a.face('plain',0x52676c,...tail.reverse())
    a.box('plain',0x192024,-.255,.006-.255*tilt,f*.062,.031,.03,.013)
   }
  }
 }
}
