// A stage has one small boat. Only the launch point and the time it
// left are saved. The person, the hull and the catch share this clock.
import {bearingIce} from './ice.js'
const {sin,cos,PI,max,min}=Math
export const duration=46
const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))

export function castOff(stage,H,clear){
 const [x,z,a,l]=stage,u=sin(a),v=cos(a)
 // Come alongside the outer end. Allow room for the stern on the
 // shallow side and for the whole boat to swing while lifting the line.
 for(const run of [18,16,14,12,10])for(const side of [-1,1]){
  const X=x+u*(l+.9)+side*v*1.62,Z=z+v*(l+.9)-side*u*1.62
  let free=true
  for(let i=-2;i<=run+3&&free;i++)for(const j of [-1,0,1]){
   const off=j*(i>run-4||i<=6&&i>=1?2.35:1),px=X+u*i+v*off,pz=Z+v*i-u*off
   if(H.height(px,pz)>-.42||bearingIce(H,px,pz)||!clear(px,pz)){free=false;break}
  }
  if(free)return {x:X,z:Z,a,run}
 }
 return null
}
export function fishingTrip(q,time,out={}){
 const {x,z,a,run}=q.cast,t=time-q.at
 const approach=min(4,run*.28)
 const distance=run*ease((t-1.4)/11)-(run-approach)*ease((t-33.6)/5.9)-approach*ease((t-42.35)/2.35)
 const turn=ease((t-29)/4)+ease((t-39.5)/2.85)
 // She turns off the bank with the catch. Back near the stage, turn
 // alongside again, keeping the blades shipped for the last few feet.
 const heading=a+PI*turn,s=sin(heading),c=cos(heading)
 const angling=t>=12.4&&t<29
 const row=t>1.5&&t<12.4||t>33.6&&t<39.5
 const sit=ease(t/1.3)*ease((duration-t)/1.3)
 const X=x+sin(a)*distance,Z=z+cos(a)*distance
 const seat=.55+.93*(ease((t-12.4)/1.2)-ease((t-27.8)/1.2))
 return Object.assign(out,{x:q.x+(X-s*seat-q.x)*sit,z:q.z+(Z-c*seat-q.z)*sit,
  a:heading,walking:false,run:t,bx:X,bz:Z,angling,row,sit})
}
