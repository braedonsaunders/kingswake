import {crossed,crossing,ironBank,crossingLight} from '../shared/stillPool.js'
import {reflection} from './webgpu/stillReflection.js'
import {threshold,otherHour} from './webgpu/spellMarks.js'
import {SMOKE,GLOW} from './vapour.js'

const {sin,cos,hypot,min,max}=Math
const pearly=[.58,.62,.67],flame=[4.8,2.4,.82]
let last=0
export function stillMist(g,eye,mist,t){
 const n=crossing(g.p),home=crossed(g.p)
 const {x:X,y:Y,z:Z}=ironBank
 const near=hypot(eye.x-X+67,eye.z-Z+32)
 const seen=(home||n>0)&&near<80
 const dt=max(0,min(.1,g.clock-last))
 last=g.clock
 reflection.value=seen?min(1,reflection.value+dt*.85,(80-near)/25):0
 threshold.value.w=0
 if(n<0&&!home||near>160)return
 const wisp=(x,y,z,r,amp)=>mist.add(GLOW,x,y,z,r,0,0,amp,flame)
 if(n===0&&near<65){
  wisp(crossingLight.x,.14,crossingLight.z,.83,.62)
  for(let i=0;i<32;i++){
   const a=i*2.4,r=.34+.15*cos(i*42+t)
   wisp(crossingLight.x+r*sin(a),.15+.05*sin(i+t),crossingLight.z+r*cos(a),.035,.72)
  }
 }
 if(seen)for(let i=0;i<84;i++){
  const u=(i*.613+t*.024)%1,x=X-75+9*sin(i*38)+4*cos(i+t*.11),z=Z-32+24*sin(i*71)+u*6
  mist.add(SMOKE,x,.9+1.1*sin(i)+u,z,6+i%5,i*.227,.2+.27*u,.46*sin(u*3.14)*reflection.value,pearly,0,.42)
 }
 if(n===2&&near<60){
  const x=X-50,z=Z-13,y=g.shore.height(x,z)-.055
  const hour=(g.w.time+620)%2400
  otherHour.value=hour<550?1:min(1,max(0,(hour-2085)/28))
  threshold.value.set(x-eye.x,y-eye.y,z-eye.z,t)
  for(let i=0;i<36;i++){
   const u=(i*.383+t*.17)%1
   mist.add(SMOKE,x+.94*sin(i*17)+u*.34,y+.17+.26*u,z-u*2.8,.84+u,i*.71,u,.58*sin(u*3.14),pearly)
  }
 }
 if(home&&hypot(eye.x-X,eye.z-Z)<55){
  const fall=g.clock%6-4.81
  if(fall>0){
   const q={x:X-1.16,y:Y+7.57-4.9*fall*fall,z:Z+.38}
   mist.line(q,{...q,y:q.y+.04+.081*fall},.011,[.78,1.1,1.43],.85)
  }
  for(let i=0;i<28;i++){
   const u=(t*.17+i*.38)%1
   mist.add(SMOKE,X+1.6*cos(i),Y+.68+1.12*u,Z+1.5*sin(i),.7+.7*u,i*.712,u*.73,.16*sin(u*3.14),pearly)
  }
  for(const f of [-1,1])wisp(X+1.83*f,Y+1.01,Z-1.66,.55,.28)
 }
}
