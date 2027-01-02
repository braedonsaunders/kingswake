// Positions in the rig's own metres. The game moves the fighter, the feet
// only move inside the reach of that root. Anchors live in ground or deck
// coordinates so a planted foot turns with a ship, never with the hips.
import {Vector3,Quaternion,Euler} from 'three'
import {curve} from './bladeMotion.js'
const {min,max,sin,cos,hypot,atan2,abs,sqrt,acos,PI}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
const wrap=a=>atan2(sin(a),cos(a))
// Span, fore/aft distance, knee bend, blading of the chest, transfer
// exponent, step, carriage of the supporting elbow. All land on .53.
const styles={
 human:[.192,.215,.10,.36,1,.225,0],
 dwarf:[.268,.19,.165,.23,.77,.175,-.085],
 gral:[.248,.204,.155,.19,.61,.208,-.145],
 orc:[.235,.222,.128,.27,.7,.235,-.104],
 elf:[.139,.263,.079,.55,1.4,.285,.07],
 vesk:[.198,.255,.154,.51,1.16,.237,-.045],
 krell:[.183,.198,.117,.44,1.55,.263,.135]
}
export const styleOf=people=>styles[people]||styles.human
const v=new Vector3(),q=new Quaternion(),inv=new Quaternion(),euler=new Euler()
const slope=new Vector3(),flex=new Quaternion(),X=new Vector3(1,0,0)
const angle=(a,b,c)=>q.setFromEuler(euler.set(a,b,c,'YXZ'))
function foot(s){return {s,x:0,z:0,a:0,progress:1,height:0,roll:0,pitch:0}}
export function fightingStep(){
 const feet=[foot(-1),foot(1)]
 let last=-5,prevX=0,prevZ=0,prevYaw=0,deckId,leader=1
 return function place(time,dt,group,mesh,bones,pose,terrain,actor,path){
  const {hips}=bones
  const {style,step,heel,trip,weight}=pose
  const deck=actor.deck||actor.travel?.deck,local=deck||group.position
  const x=deck?(path?.x??local.x):local.x,z=deck?(path?.z??local.z):local.z
  const yaw=deck?(deck.a??path?.angle??-(path?.yaw??deck.yaw??0)):group.rotation.y
  const C=cos(yaw),S=sin(yaw),sx=mesh.scale.x*group.scale.x,sy=mesh.scale.y*group.scale.y
  const fresh=time-last>.22||time<last||deckId!==deck?.id||hypot(x-prevX,z-prevZ)>1
  const vx=fresh?0:x-prevX,vz=fresh?0:z-prevZ,turn=fresh?0:wrap(yaw-prevYaw)
  last=time;prevX=x;prevZ=z;prevYaw=yaw;deckId=deck?.id
  const speed=dt?hypot(vx,vz)/dt:0
  const moving=speed>.08||abs(turn)>.003
  const span=style[0],stride=style[1]
  let far=.084,choose,free=true
  for(const f of feet){
   const s=f.s,dx=s*span*sx,dz=-s*stride*sx
   f.tx=x+C*dx+S*dz;f.tz=z+C*dz-S*dx;f.ta=yaw-s*(s>0?.08:.51)
   if(fresh||hypot(f.x-f.tx,f.z-f.tz)>1){
    f.x=f.tx;f.z=f.tz;f.a=f.ta;f.progress=1;f.sample=false
   }
   if(f.progress<1)free=false
   const distance=hypot(f.x-f.tx,f.z-f.tz)+.29*abs(wrap(f.a-f.ta))
   if(distance>far&&(!moving||s===leader||distance>.31)){far=distance;choose=f}
  }
  // Pass the weight to the other leg before lifting. Lead a moving
  // target by half a pace to leave time to plant and take the next step.
  if(free&&choose){
   const f=choose
   f.progress=0;f.duration=clamp(.31/(speed+.65),.085,.195)
   const lead=min(1.4*f.duration/max(.01,dt),.42/max(.01,hypot(vx,vz)))
   f.fromX=f.x;f.fromZ=f.z;f.fromA=f.a
   f.endX=f.tx+vx*lead;f.endZ=f.tz+vz*lead;f.endA=f.ta+clamp(turn*lead,-.31,.31)
   leader=-f.s
  }
  const deckSlope=deck&&terrain?.grade?.(deck,slope)
  let limit=hips.position.y
  for(const f of feet){
   const s=f.s,lead=s===1
   if(f.progress<1){
    f.progress=min(1,f.progress+dt/f.duration)
    const k=curve(f.progress,0,1)
    f.x=f.fromX+(f.endX-f.fromX)*k;f.z=f.fromZ+(f.endZ-f.fromZ)*k;f.a=f.fromA+wrap(f.endA-f.fromA)*k
   }
   const lift=sin(PI*f.progress),roll=lead?0:heel
   // A lunge lands on the leading heel. Once there its anchor stays
   // still until the point clears and the rear leg takes the load again.
   const advance=lead?step*style[5]:trip*.46
   const cross=lead?0:trip*.27
   const wx=f.x-S*advance*sx+C*cross*sx,wz=f.z-C*advance*sx-S*cross*sx
   const air=max(.106*lift,lead?.083*sin(PI*step):.13*trip)
   if(deckSlope){
    const {x:dx,z:dz}=deckSlope
    f.height=((wx-x)*dx+(wz-z)*dz)/sy
    f.pitch=atan2(-dx*sin(f.a)-dz*cos(f.a),1)
    f.roll=atan2(dx*cos(f.a)-dz*sin(f.a),1)
    f.sample=false
   }else if(terrain&&!deck&&!actor.boat&&!actor.travel?.aboard){
    if(!f.sample||hypot(wx-f.wx,wz-f.wz)>.028||abs(f.base-group.position.y)>.045){
     f.wx=wx;f.wz=wz;f.base=group.position.y;f.sample=true
     const h=terrain.height(wx,wz,group.position.y),diff=h-f.base
     const toe=terrain.height(wx-.16*sin(f.a),wz-.16*cos(f.a),group.position.y)-h
     const edge=terrain.height(wx+.12*cos(f.a),wz-.12*sin(f.a),group.position.y)-h
     f.level=abs(diff)<.43?h:f.base
     f.pitch=abs(toe)<.095?atan2(toe,.16):0
     f.roll=abs(edge)<.078?atan2(edge,.12):0
    }
    f.height=(f.level-group.position.y)/sy
   }else{f.height=f.pitch=f.roll=0;f.sample=false}
   const toeYaw=wrap(f.a-yaw),pitch=f.pitch-.63*roll-.19*lift
   // Pivot about the ball when the back heel rises.
   const back=.08*(sin(pitch)-sin(f.pitch))+.18*(cos(pitch)-cos(f.pitch))
   f.atX=((wx-x)*C-(wz-z)*S)/sx+back*sin(toeYaw)
   f.atZ=((wx-x)*S+(wz-z)*C)/sx+back*cos(toeYaw)
   f.atY=f.height+air+.08*cos(pitch)+.18*(sin(f.pitch)-sin(pitch))
   f.yaw=toeYaw;f.bend=pitch
   v.copy(bones['thigh'+s].position).applyQuaternion(hips.quaternion).add(hips.position)
   f.dx=f.atX-v.x;f.dz=f.atZ-v.z;f.rootY=v.y-hips.position.y
   limit=min(limit,f.atY-f.rootY+sqrt(max(.17,.855**2-f.dx**2-f.dz**2)))
  }
  hips.position.y+=weight*(max(.49,limit)-hips.position.y)
  // Solve after the mirror and the hip rotation. Knee poles face the
  // toes, while foot orientation cancels the entire parent rotation.
  for(const f of feet){
   const s=f.s,thigh=bones['thigh'+s],calf=bones['calf'+s],boot=bones['foot'+s]
   const down=max(.1,hips.position.y+f.rootY-f.atY),a=f.yaw*.75
   const forward=-f.dx*sin(a)-f.dz*cos(a),side=f.dx*cos(a)-f.dz*sin(a)
   const d=hypot(down,forward),bend=acos(min(1,hypot(d,side)/.86))
   inv.copy(hips.quaternion).invert()
   // Roll before flexion so the two shins remain in one plane.
   angle(atan2(forward,down),a,atan2(side,d)).multiply(flex.setFromAxisAngle(X,bend))
   thigh.quaternion.slerp(inv.multiply(q),weight)
   calf.quaternion.slerp(angle(-2*bend,0,0),weight)
   inv.copy(hips.quaternion).multiply(thigh.quaternion).multiply(calf.quaternion).invert()
   boot.quaternion.slerp(inv.multiply(angle(f.bend,f.yaw,f.roll)),weight)
  }
 }
}
