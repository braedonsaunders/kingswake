import {siteById,markAt,toWorld,toLocal,floatHeightAt} from '../../shared/sites.js'
import {spin,wonderHeight} from '../../shared/wonders.js'
import {handcarRiderLocal,sawRiderLocal,diveRiderLocal} from '../../shared/pair.js'

const {sin,cos,PI,min,max}=Math
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)

// Shared waltz spacing (0.75 m centre-to-centre) and 3/4 rise-and-fall beat.
export const WALTZ_SPAN=.75
export const WALTZ_BEAT=1.95
export function waltzRise(time){
 const w3=((time*WALTZ_BEAT)%3+3)%3
 return Math.pow(max(0,sin(PI*w3/3)),1.35)
}

// The lake chart gives the bed here. Keep the floating deck and every
// passenger on the same crest, including a reader seen from another boat.
const heave=new WeakMap()
export function liftDeck(kit,dt){
 const {site:s,g,root}=kit,{x,z,yaw}=s.drift(g.w.time,g.w)
 const dx=1.65*sin(yaw),dz=1.65*cos(yaw),wave=g.seaWave
 const y=(wave(x+dx,z+dz)+2*wave(x,z)+wave(x-dx,z-dz))*.25
 const lift=y+((heave.get(s)??y)-y)*Math.exp(-dt*9)
 heave.set(s,lift)
 root.position.y=lift
 root.updateMatrix()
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

// Both eyes follow the same horse, even when somebody joins halfway round.
// Feet stay at the mounting block. Stepping off cannot carry you through a wall.
export function moving(p,time,w){
 const track=p.doing?.track
 if(!track||!p.travel)return
 const {site,mark,start,until,slot}=track,s=siteById.get(site)
 const d=s?.marks.find(m=>m.id===mark)?.doing
 if(!d||p.doing.k==='witness'||p.doing.k==='duet'||p.doing.k==='signal')return
 const o=d.centre||d,q=p.travel,t=time-start
 if(d.do==='board')return {...track.berth,y:track.berth.y+(heave.get(s)||0),k:1}
 if(d.do==='dive'){
  const st=w?.province?.sites?.state?.[site+'.dive']
  const role=track.role?1:0
  const loc=diveRiderLocal(st,time,role)
  const wp=toWorld(s,loc.x,loc.z)
  const fy=s.settle?.floating?floatHeightAt(s,loc.x,loc.z,time):0
  const baseY=s.y+fy
  const k=ease(t/.7)*ease((until-time)/.7)
  const mix=(a,b)=>a+(b-a)*k
  const yaw=role?-(s.yaw||0):-(s.yaw||0)+PI
  return {
   x:mix(q.x,wp.x),z:mix(q.z,wp.z),y:mix(q.y,baseY+loc.y),
   eyeY:mix(q.y+1.6,baseY+loc.eyeY),yaw,k,dive:true,
   insideBell:loc.insideBell,drop:loc.drop,air:loc.air,remaining:loc.remaining,role
  }
 }
 if(d.do==='saw'){
  const st=w?.province?.sites?.state?.[site+'.saw']
  const role=track.role?1:0
  const loc=sawRiderLocal(st,time,role)
  const wp=toWorld(s,loc.x,loc.z)
  const baseY=s.y+(wonderHeight(s,{x:0,z:0})||0)
  const k=ease(t/.55)*ease((until-time)/.55)
  const mix=(a,b)=>a+(b-a)*k
  const yaw=role?-PI/2-(s.yaw||0):PI/2-(s.yaw||0)
  return {x:mix(q.x,wp.x),z:mix(q.z,wp.z),y:mix(q.y,baseY+loc.y),yaw,k,saw:true,sawX:loc.sawX,cut:loc.cut,handleY:loc.handleY,role}
 }
  if(d.do==='handcar'){
  const car=w?.province?.sites?.state?.[site+'.car']
  const role=track.role?1:0
  const loc=handcarRiderLocal(car,time,role)
  const wp=toWorld(s,loc.x,loc.z)
  const baseY=s.y+(wonderHeight(s,{x:0,z:0})||0)
  const k=ease(t/.65)*ease((until-time)/.65)
  const mix=(a,b)=>a+(b-a)*k
  const yaw=role?-(s.yaw||0):-(s.yaw||0)-PI
  return {x:mix(q.x,wp.x),z:mix(q.z,wp.z),y:mix(q.y,baseY+loc.y),yaw,k,handcar:true,beam:loc.beam,brake:loc.brake,role}
 }
 if(d.do==='dance'&&(track.pair!=null||track.solo)){
  const wPos=waltzPose(s,d,track,time,track.role||0)
  const mix=(x,v)=>x+(v-x)*wPos.k
  return {x:mix(q.x,wPos.x),z:mix(q.z,wPos.z),y:mix(q.y,wPos.y),yaw:wPos.yaw,k:wPos.k}
 }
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
  y=1.49+(d.bob?d.bob*sin(time*2.1+(slot&1)*PI):0)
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
 const at=moving(g.p,g.w.time,g.w)
 if(!at)return
 const {x,y,z,k}=at,sit=g.p.doing.k==='sit',waltz=g.p.doing.k==='dance'&&(g.p.doing.track?.pair!=null||!!g.p.doing.track?.solo)
 if(at.dive){
  // Role 0 sits dry inside the copper diving bell aligned with the brass viewing portholes;
  // full 360-degree head-look lets the diver inspect the sunken paddle-tug and circling sturgeon!
  camera.position.set(x,at.eyeY,z)
  camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
  return
 }
 if(at.saw){
  // Step eye just forward of our own collar so shoulder cloth never clips the bottom corners.
  const dip=max(0,(1.15-at.handleY)*.35)*k,fwd=.16*k
  camera.position.set(x+sin(at.yaw)*fwd,y+1.58-dip,z-cos(at.yaw)*fwd)
  camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
  return
 }
 if(at.handcar){
  // Subtle crouch bob with our own end of the walking beam, plus full free head look
  // so riders can watch their partner pumping opposite them OR gaze out over Lake Nipissing.
  const myDip=at.role?-at.beam:at.beam
  const dip=max(0,myDip)*.14*k,fwd=.08*k
  camera.position.set(x+sin(at.yaw)*fwd,y+1.58-dip,z-cos(at.yaw)*fwd)
  camera.rotation.set(q.pitch,-q.yaw,0,'YXZ')
  return
 }
 let cx=x,cy=y+(waltz?1.56:1.6)-(sit?.46:0)*k,cz=z,wantYaw=at.yaw
 if(waltz){
  // Offset slightly to the closed side and just forward of our own collar so
  // the partner's face, shoulders and our own joined hand sit cleanly in view
  // without clipping our own torso.
  const s=g.p.doing.track.role?-1:1,v=-at.yaw,c=cos(v),n=sin(v)
  const side=s*.18*k,fwd=.06*k
  cx+=side*c-fwd*n;cz+=-side*n-fwd*c
  wantYaw=at.yaw-s*.34*k
 }
 camera.position.set(cx,cy,cz)
 const turn=g.p.doing.track.berth?0:wantYaw-q.yaw
 const pitch=waltz?q.pitch*(1-.75*k)-.14*k:q.pitch-.16*k
 camera.rotation.set(pitch,-q.yaw-k*Math.atan2(sin(turn),cos(turn)),0,'YXZ')
}
