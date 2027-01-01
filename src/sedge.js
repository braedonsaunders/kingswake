import {warmLayout} from "./webgpu/warmLayout.js"
import {bough} from './foliage.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {makeBird} from './wildfowl.js'
import {streetRandom} from '../shared/streets.js'
const {sin,cos}=Math

// Rooted in the mat of peat above the shoulder blades. The bowed ribs
// and the shafts go with it, even when the back rolls under a boat.
let mat
function reedIsland(){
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
 for(let i=0;i<11;i++){
  const a=i*2.4,x=.91*sin(a),z=.85*cos(a),h=2.73+i*.107
  const base=[i<4?.08:.23,h,.48+.068*i],tip=[base[0]+x,h+.12+r()*.41,base[2]+z+h*.23-.3]
  wood([base,[base[0]+x*.75,h+.21,(base[2]+tip[2])*.5],tip],.046)
  for(let j=0;j<5;j++){
   const u=r()*6.28,f=sin(u),g=cos(u),w=.43+r()*.36
   let last
   for(let n=0;n<3;n++){
    const t=n*.5,line=[-1,1].map(k=>{
     const p=[tip[0]+f*.41*t+g*k*w*.46,tip[1]+.48*t-.29*t*t+k*.083,tip[2]+g*.44*t-f*k*w*.49+.26*t]
     return b.vertex('bough',0xd6ce91,p,[f*.68,.73,g*.68],...bough(6,k*.5+.5,t),.69+t*.48)
    })
    if(last)b.link('bough',last[0],last[1],line[1],last[0],line[1],line[0])
    last=line
   }
  }
 }
 for(let i=0;i<82;i++){
  const a=i*.36,k=1+.064*sin(i*4),x=k*sin(a),z=.31+1.7*k*cos(a),h=1.83+r()*.26
  const end=h-.27-r()*.61
  wood([[x*.62,2.03,z*.83],[x,h,z],[x*1.14,h-.2,z+.077],[x*1.16,end,z+.16]],.028+r()*.031,i%2?0x433322:0x66502e)
 }
 for(let i=0;i<87;i++){
  const a=i*2.4,k=Math.sqrt(r()),x=k*sin(a)*.99,z=.32+k*cos(a)*2.05,y=2.19-.45*k*k
  const stand=.46+.59*Math.abs(sin(a*3+z))
  for(let j=0;j<9;j++){
   const u=r()*6.28,w=.019+.017*r(),v=sin(u),q=cos(u),h=stand*(.35+.87*r())*(r()<.21?.43:1)
   const tip=[x+v*.28,y+h,z+q*.29+.14]
   const t=[x+v*.093,y+h*.72,z+q*.11]
   const c=[0x8e8b3d,0x667037,0xb59a4d,0x98a13d][j%4]
   b.face('oak',c,[x-q*w,y,z+v*w],[x+q*w,y,z-v*w],[t[0]+q*w,t[1],t[2]-v*w],t)
   b.face('oak',c,t,[t[0]+q*w,t[1],t[2]-v*w],tip)
   if(!j&&i%3===0)b.tube('oak',0x643823,[t,tip],.022,5)
  }
 }
 for(const s of [-1,1]){
  const ribs=[-.67,-.15,.27,.72]
  for(const [j,z] of ribs.entries()){
   const broken=s===1?j===0:j===2,tip=broken?1.94:2.26+.26*sin(j*3.5+s)
   const X=s*(1.27+j*.031),Z=z+.04*j
   b.tube('oak',0x948879,[[s*.89,.94,z],[s*1.24,1.28,z],[X,1.85,Z],[X*.87,tip,Z+.1*j]],t=>.086-.032*t,5)
   if(broken)for(let k=0;k<4;k++)wood([[X*.915,tip-.057,Z+.09*j],[X*.9+r()*.067,tip+r()*.21,Z+.104*j]],.023,0xb5a484)
  }
  if(s===1)for(let i=0;i<2;i++){
   const y=1.34+.19*i
   b.tube('oak',0x7e7563,[[1.27,y,-.44],[1.37,y+.05,.22],[1.45,y+.16,1.14-i*.23]],.108,4)
   for(let j=1;j<4;j++)b.tube('oak',0x70371e,[[1.3,y+.04*j,ribs[j]],[1.43+j*.026,y+.04*j,ribs[j]]],.032,6)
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
  const point=(i,r)=>[s*(.698-.044*r*r),1.627+.072*sin(i*.19635)*r,-3.248+.084*cos(i*.19635)*r]
  for(let i=0;i<32;i++)for(let j=0;j<6;j++){
   const a=j/6,w=(j+1)/6
   const tint=j===5?0x221c14:s===-1?[0x8d9992,0xbec9bb,0xa4b7af][j%3]:[0x926825,0xa87836,0x855622][(i+3*j)%3]
   const quad=[point(i,a),point(i,w),point(i+1,w),point(i+1,a)]
   b.face('plain',tint,...(s===1?quad.reverse():quad))
  }
  if(s===1){
   for(let j=-6;j<6;j++){
    const line=(v,t)=>[.702-v*v*.00065,1.627+.008*v,-3.248+.013*(1-v*v/39)*t]
    b.face('plain',0x130d09,line(j,-1),line(j+1,-1),line(j+1,1),line(j,1))
   }
   b.tube('plain',0xfffee0,[[.7,1.644,-3.26],[.7,1.651,-3.254]],.006,7)
  }
 }
 eyes=b.finish(yard())
 eyes.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return eyes.clone()
}
export function prepareIsland(root){
 for(const group of [reedIsland(),stare()])for(const o of group.children){
  const sample=o.clone()
  sample.geometry=o.geometry.clone()
  warmLayout(root,sample)
 }
}
