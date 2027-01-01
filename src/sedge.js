import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {makeBird} from './wildfowl.js'
import {streetRandom} from '../shared/streets.js'
const {sin,cos}=Math

// Rooted in the mat of peat above the shoulder blades. The bowed ribs
// and the shafts go with it, even when the back rolls under a boat.
let mat
export function reedIsland(){
 if(mat)return mat
 const b=new Mason(),r=streetRandom(1849)
 const wood=(p,w,c=0x57412c)=>b.tube('oak',c,p,t=>w*(1-.77*t),7)
 for(let i=0;i<13;i++){
  const u=6.28*r(),x=sin(u),z=cos(u)
  wood([[.14,2.54,.36],[x*.35,2.29,z*.52+.24],[x*.77,2.04,z*1.12+.21],[x*1.11,1.44,z*1.47+.23]],.089)
 }
 // A leaning alder, split by ice. Last year's dead fork above the crown.
 wood([[0,2,.32],[.22,2.59,.37],[.01,3.07,.73],[.33,3.56,.96],[.32,3.87,1.25],[.47,4.43,1.56]],.146)
 wood([[.06,2.89,.62],[-.24,3.27,.67],[-.46,3.64,.52],[-.71,3.88,.62]],.078)
 wood([[.32,3.87,1.25],[.54,4.15,1.21],[.55,4.34,1.09]],.039,0x918165)
 for(let i=0;i<16;i++){
  const a=i*2.4,x=.72*sin(a),z=.87*cos(a),h=2.63+i*.071
  const base=[i<6?.08:.23,h,.48+.04*i],tip=[base[0]+x,h+.45+r()*.34,base[2]+z]
  wood([base,[base[0]+x*.75,h+.21,base[2]+z*.64],tip],.047)
  for(let j=0;j<8;j++){
   const u=r()*6.28,f=sin(u),g=cos(u)
   b.spray(12,[tip[0]-x*.37,tip[1]-.2,tip[2]-z*.4],[tip[0]+f*.44,tip[1]+r()*.46,tip[2]+g*.44],[.63*g,.04,-.63*f],[f*.68,.73,g*.68],{bow:.12,color:i%3?0xb1ac71:0x838759})
  }
 }
 for(let i=0;i<124;i++){
  const a=i*2.4,k=Math.sqrt(r()),x=k*sin(a)*.99,z=.32+k*cos(a)*2.05,y=2.19-.45*k*k
  for(let j=0;j<6;j++){
   const u=r()*6.28,w=.019+.017*r(),v=sin(u),q=cos(u),h=.34+.71*r()
   const tip=[x+v*.28,y+h,z+q*.29+.14]
   const t=[x+v*.093,y+h*.72,z+q*.11]
   const c=[0x8e8b3d,0x667037,0xb59a4d,0x98a13d][j%4]
   b.face('oak',c,[x-q*w,y,z+v*w],[x+q*w,y,z-v*w],[t[0]+q*w,t[1],t[2]-v*w],t)
   b.face('oak',c,t,[t[0]+q*w,t[1],t[2]-v*w],tip)
   if(!j&&i%3===0)b.tube('oak',0x643823,[t,tip],.022,5)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const z=-.71+j*.466
   wood([[s*.77,.73,z],[s*1.23,1.3,z],[s*1.35,1.84,z+.07],[s*1.16,2.35+.21*cos(j*4),z+.17]],.128,0x917550)
  }
  for(let i=0;i<2;i++){
   const z=-1.45+2.39*i
   const point=t=>[s*(.85+.76*t),1.19+.88*t,z+.76*t]
   b.tube('oak',0x763c20,[point(0),point(1.38-i*.39)],.037,7)
   b.tube('gilt',0x515554,[point(0),point(.4)],.061,7)
   const [x,y,w]=point(.34)
   b.tube('gilt',0x696456,[point(.19),[x+.16*s,y+.17,w-.18]],t=>.052*(1-t),6)
   for(const h of [.43,.92])b.cord([point(h),point(h+.09)],.051,8)
   b.cord([point(.94),[x+.41*s,y+.18,w+.57],[x+.49*s,y-.48,w+.49],[x+.42*s,y-.64,w+.25]],.016)
  }
 }
 mat=b.finish(yard())
 mat.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return mat
}
export function roost(bones){
 const eye=stare()
 bones.head.add(eye)
 eye.position.copy(bones.hips.position).add(bones.chest.position).add(bones.neck.position).add(bones.head.position).negate()
 const back=reedIsland().clone(),bird=makeBird('heron')
 bones.chest.add(back)
 back.position.copy(bones.hips.position).add(bones.chest.position).negate()
 back.add(bird.group)
 let flight=0
 return {dispose:()=>bird.dispose(),update(t,dt,d,move){
  eye.visible=d<39
  back.visible=d<330
  if(move)flight+=dt
  else if(flight>6)flight=0
  else if(flight)flight+=dt
  bird.group.visible=flight<6&&d<120
  if(!bird.group.visible)return
  Object.assign(bird.pose,{turn:.6*sin(t),nod:.15+.11*sin(2*t),air:flight>0,power:.91})
  bird.group.position.set(-.3-flight*3,2.18+flight*2.35,-.91-flight*5)
  bird.group.rotation.y=.84
  bird.draw(dt,d)
 }}
}
// The left eye is milky all the way through. A narrow pupil and a
// polished cornea on the other catch the sun even above the water.
let eyes
function stare(){
 if(eyes)return eyes.clone()
 const b=new Mason()
 for(const s of [-1,1]){
  const point=(i,r)=>[s*(.85-.077*r*r),1.624+.163*sin(i*.19635)*r,-3.248+.168*cos(i*.19635)*r]
  for(let i=0;i<32;i++)for(let j=0;j<6;j++){
   const a=j/6,w=(j+1)/6
   const tint=j===5?0x221c14:s===-1?[0x939782,0xc7cfb9,0xa4b7af][j%3]:[0xbd8624,0xce952e,0xb77822][(i+3*j)%3]
   const quad=[point(i,a),point(i,w),point(i+1,w),point(i+1,a)]
   b.face('plain',tint,...(s===1?quad.reverse():quad))
  }
  if(s===1){
   for(let j=-6;j<6;j++){
    const line=(v,t)=>[.856-v*v*.0014,1.624+.017*v,-3.248+.033*(1-v*v/39)*t]
    b.face('plain',0x130d09,line(j,-1),line(j+1,-1),line(j+1,1),line(j,1))
   }
   b.tube('plain',0xfffee0,[[.854,1.66,-3.28],[.854,1.679,-3.26]],.013,7)
  }
 }
 eyes=b.finish(yard())
 eyes.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return eyes.clone()
}
