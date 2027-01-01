import {markAt,toLocal,floatHeightAt} from './sites.js'
import {wonderHeight} from './wonders.js'
const {sin,cos,PI,max}=Math
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
// Shared waltz spacing (0.75 m centre-to-centre) and 3/4 rise-and-fall beat.
export const WALTZ_SPAN=.75
export const WALTZ_BEAT=1.95
export function waltzRise(time){
 const w3=((time*WALTZ_BEAT)%3+3)%3
 return Math.pow(max(0,sin(PI*w3/3)),1.35)
}

// A partnered waltz orbits inside the ballroom ring at a true closed-hold span
// (0.75 m) with a 3/4 rise and fall, turning smoothly about each other.
export function waltzPose(s,d,track,time,role=track.role||0){
 const o=d.centre||d
 const at=markAt(s,{...o,y:wonderHeight(s,o)},time)
 const a=(o.a||0)+(s.yaw||0),t=time-track.start
 const orb=a+time*.34+((track.slot||0)>>1)*PI/2
 const v=orb+time*.88+(role?PI:0)
 const R=d.radius??1.95,h=WALTZ_SPAN/2
 const wx=at.x+R*sin(orb)+h*sin(v),wz=at.z+R*cos(orb)+h*cos(v)
 let y=at.y+.055*waltzRise(time)
 if(s.settle?.floating){
  const loc=toLocal(s,wx,wz)
  y=s.y+floatHeightAt(s,loc.x,loc.z,time)+(wonderHeight(s,o)||0)+.055*waltzRise(time)
 }
 return {
  x:wx,
  z:wz,
  y,
  yaw:-v,
  k:ease(t/.85)*ease((track.until-time)/.85)
 }
}
