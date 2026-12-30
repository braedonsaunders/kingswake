import {siteById,markAt} from '../../shared/sites.js'
import {spin,wonderHeight} from '../../shared/wonders.js'

const {sin,cos,PI,min,max}=Math
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)

// Both eyes follow the same horse, even when somebody joins halfway round.
// Feet stay at the mounting block. Stepping off cannot carry you through a wall.
export function moving(p,time){
 const track=p.doing?.track
 if(!track||!p.travel)return
 const {site,mark,start,until,slot}=track,s=siteById.get(site)
 const d=s?.marks.find(m=>m.id===mark)?.doing
 if(!d)return
 const o=d.centre||d,q=p.travel,t=time-start
 if(d.do==='board')return {...track.berth,k:1}
 const at=markAt(s,{...o,y:wonderHeight(s,o)})
 const k=ease(t/.85)*ease((until-time)/.85),a=(o.a||0)+s.yaw
 let angle=a,r=d.radius??1.2,y=0,turn=0
 if(d.do==='slide'){
  const u=min(1,max(0,(t-1)/2.8))**1.65
  r=.3+u*7.9
  y=5.84*(1-u)-.14
  turn=PI-a
 }else if(d.do==='ride'){
  angle+=spin(time)+slot*PI/4
  y=1.16
  turn=PI/2-angle
 }else{
  angle+=time*1.42+slot*PI/4
  y=.058*sin(t*5)
  turn=-angle
 }
 const mix=(x,v)=>x+(v-x)*k
 return {x:mix(q.x,at.x+r*sin(angle)),z:mix(q.z,at.z+r*cos(angle)),y:mix(q.y,at.y+y),yaw:turn,k}
}
export function movingEye(g,camera,q){
 const at=moving(g.p,g.w.time)
 if(!at)return
 const {x,y,z,k}=at,sit=g.p.doing.k==='sit'
 camera.position.set(x,y+1.6-(sit?.46:0)*k,z)
 const turn=g.p.doing.track.berth?0:at.yaw-q.yaw
 camera.rotation.set(q.pitch-.16*k,-q.yaw-k*Math.atan2(sin(turn),cos(turn)),0,'YXZ')
}
