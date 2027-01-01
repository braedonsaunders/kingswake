import {crossed,crossing} from '../shared/stillPool.js'
import {reflection} from './webgpu/stillReflection.js'
import {threshold} from './webgpu/spellMarks.js'
import {SMOKE,GLOW} from './vapour.js'

const {sin,cos,hypot,min,max}=Math
const pearly=[.58,.62,.67],flame=[4.8,2.4,.82]
let last=0
export function stillMist(g,eye,mist,t){
 const n=crossing(g.p),home=crossed(g.p)
 const near=hypot(eye.x+12071,eye.z+948)
 const seen=(home||n>0)&&near<80
 const dt=max(0,min(.1,g.clock-last))
 last=g.clock
 reflection.value=seen?min(1,reflection.value+dt*.85,(80-near)/25):0
 threshold.value.w=0
 if(n<0&&!home||near>160)return
 const wisp=(x,y,z,r,amp)=>mist.add(GLOW,x,y,z,r,0,0,amp,flame)
 if(n===0&&near<65){
  wisp(-12067,.14,-956,.83,.62)
  for(let i=0;i<32;i++){
   const a=i*2.4,r=.34+.15*cos(i*42+t)
   wisp(-12067+r*sin(a),.15+.05*sin(i+t),-956+r*cos(a),.035,.72)
  }
 }
 if(seen)for(let i=0;i<84;i++){
  const u=(i*.613+t*.024)%1,x=-12079+9*sin(i*38)+4*cos(i+t*.11),z=-948+24*sin(i*71)+u*6
  mist.add(SMOKE,x,.9+1.1*sin(i)+u,z,6+i%5,i*.227,.2+.27*u,.46*sin(u*3.14)*reflection.value,pearly,0,.42)
 }
 if(n===2&&near<60){
  const x=-12054,z=-929,y=g.shore.height(x,z)-.055
  threshold.value.set(x-eye.x,y-eye.y,z-eye.z,t)
  for(let i=0;i<36;i++){
   const u=(i*.383+t*.17)%1
   mist.add(SMOKE,x+.94*sin(i*17)+u*.34,y+.17+.26*u,z-u*1.98,.69+u,i*.71,u,.49*sin(u*3.14),pearly)
  }
 }
 if(home&&hypot(eye.x+12004,eye.z+916)<55){
  for(let i=0;i<28;i++){
   const u=(t*.17+i*.38)%1
   mist.add(SMOKE,-12004+1.6*cos(i),2.76+1.12*u,-916+1.5*sin(i),.7+.7*u,i*.712,u*.73,.16*sin(u*3.14),pearly)
  }
  for(const f of [-1,1])wisp(-12004+1.83*f,3.09,-917.66,.55,.28)
 }
}
