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
// How each people swings. Every blow lands on the same beat (.53 of the
// stroke); what differs is how the body gets there. wind and blow are the
// sword hand's shift at the top of the draw and at contact, aim the same for
// the point. lean and sink are the trunk and the hips at those two moments,
// turn the shoulders, tilt the side bend. slow holds back the start, stop how
// long the weight stays in the blow. off is where the free hand goes: with one,
// an overhead is struck one handed.
const manner={wind:[0,0,0],blow:[0,0,0],aimWind:[0,0,0],aimBlow:[0,0,0],lean:[0,0],sink:[0,0],turn:1,tilt:[0,0],upright:0,slow:1,stop:1,off:null}
const manners={
 human:manner,
 // The whole trunk: reared right back, then folded over the blow and held.
 gral:{...manner,wind:[-.03,.13,.27],blow:[0,-.3,-.14],aimWind:[0,-.45,.5],aimBlow:[0,-.5,0],
  lean:[.42,-.62],sink:[.06,-.2],slow:1.6,stop:2.5},
 // Wound out wide behind the shoulder and heaved across, free arm thrown out.
 orc:{...manner,wind:[-.34,-.12,.3],blow:[.18,-.2,0],aimWind:[-.7,-.2,.3],aimBlow:[.3,-.25,0],
  lean:[-.06,-.46],sink:[-.1,-.13],turn:1.9,tilt:[-.18,.12],slow:1.35,stop:2,off:[.6,1.25,-.46]},
 // From under: sunk deep on both legs, hands close, and up into a short chop.
 dwarf:{...manner,wind:[.06,-.46,.2],blow:[.02,-.08,.2],aimWind:[0,-.35,.55],aimBlow:[0,.25,0],
  lean:[-.24,.04],sink:[-.22,.04],turn:.7},
 // Tall and still: a turn of the wrist, a long straight arm, and back.
 elf:{...manner,wind:[.1,-.14,.12],blow:[.04,-.13,-.36],aimWind:[0,-.2,.85],aimBlow:[0,-.15,-.3],
  lean:[0,0],sink:[.05,.08],turn:.45,upright:1,slow:.9,stop:.5,off:[.1,1.02,.24]},
 // Upright with both arms spread, the cut flicked in from far out.
 krell:{...manner,wind:[-.4,-.04,.05],blow:[-.1,.06,-.16],aimWind:[-.75,-.1,.2],aimBlow:[0,-.75,0],
  lean:[.1,.02],sink:[.03,.05],turn:1.25,upright:.9,stop:.55,off:[.92,1.48,.03]},
 // Coiled low to one side, then long and flat from the waist.
 vesk:{...manner,wind:[-.28,-.34,.2],blow:[.05,-.24,-.24],aimWind:[-.55,-.4,.4],aimBlow:[0,-.2,0],
  lean:[-.3,-.34],sink:[-.17,-.2],tilt:[.42,-.24],slow:1.15,stop:.85,off:[.8,.78,-.24]}
}
export const mannerOf=people=>manners[people]||manner
// The same ends and the same contact frame, with the weight moved between them.
export const tempoOf=(a,m)=>a<=.53?.53*(a/.53)**m.slow:.53+.47*((a-.53)/.47)**m.stop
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
