// Upright animals use the same packed skins and pose clock as the herd.
// Let the shoulder lead. The forearm, chain and knuckles arrive in turn.
import {Object3D} from 'three'

// Root the forest model a little way down the spine. It stays attached
// to the chest through each stride, the overhead swing and the final fall.
const tops={pineent:[4,1.2,.71,7.19],cedarent:[11,1.39,.68,8.22],birchent:[1,1.26,.68,7.48]}
export const shepherdForms=Object.values(tops).map(t=>t[0])
export function shepherd(kind,group,mesh,b,crowns){
 if(!crowns||!tops[kind])return
 const [form,width,height,y]=tops[kind],joint=new Object3D()
 joint.position.set(-.15,y-b.hips.position.y-b.chest.position.y,.39)
 joint.scale.set(width,height,width)
 joint.rotation.y=.91
 b.chest.add(joint)
 const n={group,mesh,form,joint,angle:.91,pose:joint.matrixWorld,shaking:false}
 crowns.add(n)
 return n
}

const {sin,cos,min,max,PI}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function upright(b,base,scale,seed){
 const tree=!b.chain,unit=tree?base.y/1.51:1
 let phase=seed,sit,pace=0
 return (t,dt,speed,w)=>{
  const {wind=0,swing=0,move,fall=0}=w
  sit??=+!!w.sit
  sit+=(+!!w.sit-sit)*(1-Math.exp(-dt*3.1))
  pace+=(min(1,speed/scale)-pace)*(1-Math.exp(-dt*6))
  phase+=dt*speed*PI/(1.19*scale*unit)
  const stride=sin(phase)*pace,breath=sin(t*1.34+seed)*(1-fall)
  const prepare=smooth(wind*1.34)*(1-smooth((wind-.81)/.19))
  const hit=smooth((wind-.82)/.18)+smooth(swing)
  const tip=fall*fall,maul=move==='maul'?2.24*prepare+.76*hit:0
  const toss=move==='heave',sweep=move==='scythe'||move==='swipe',stamp=move==='quake'||move==='stamp'
  const pull=toss?smooth(wind*4)*(1-smooth((wind-.27)*4)):0
  const release=toss?smooth((wind-.21)*4)*(1-smooth((wind-.52)*6)):0
  const lean=move==='rockfall'?smooth(wind*1.45)+smooth(swing):0
  const back=sweep?prepare:0,lash=sweep?hit:0
  b.hips.position.copy(base)
  b.hips.position.y-=unit*(sit*.94+pace*.116*stride**2+.115*hit+.88*fall)
  b.hips.rotation.set(-1.48*tip,.125*stride,.052*stride+.062*tip)
  b.chest.rotation.set(-.56*sit+.016*breath-.21*hit+.17*prepare-.41*lean-.24*fall*(1-tip),
   -.23*stride+back*.95-lash*1.24+pull*1.48,.09*stride-.19*lean)
  b.head.rotation.set(-.67*sit+.074*breath+.26*hit+.13*(w.flinch||0),-.4*b.chest.rotation.y,.055*breath)
  for(const s of [-1,1]){
   const lift=max(0,s*cos(phase))*pace+(s===1&&stamp?prepare:0)
   const knee=-.6*lift-1.86*sit
   b['hip'+s].rotation.set(.4*s*stride+.61*lift+1.28*sit,0,-s*.21*sit)
   b['knee'+s].rotation.x=knee
   b['foot'+s].rotation.x=-knee-b['hip'+s].rotation.x
   const arm=b['arm'+s],fore=b['fore'+s],active=s===-1
   arm.rotation.set(maul-.32*s*stride+.76*sit+.04*breath+.97*lean+.6*tip+(active?1.93*release+.98*pull+.68*back+.92*lash:0),
    active?-.62*back+.53*lash:0,s*(.22*prepare+.23*sit+(active?.98*back+.47*lash:0)))
   fore.rotation.x=.19*sit+.28*prepare+.16*hit+(active?.45*release:0)
   b['hand'+s].rotation.x=-.18*prepare
  }
  if(tree){
   b.head.rotation.x-=.145+.11*sin(t*.61+seed)
   b.chest.rotation.z+=.028*breath
   if(w.sit)b.head.rotation.x-=.43*sit
   if(unit<1)b.hips.position.y+=unit*pace*.42*Math.abs(sin(phase))
   return
  }
  b.eyes.scale.y=max(.008,smooth((.93-sit)*2.1)*(1-fall))
  if(scale<.8){
   b.chain.scale.setScalar(.001)
   b.cuff.scale.setScalar(.001)
  }
  b.chain.rotation.x=-b.arm1.rotation.x-b.fore1.rotation.x+.25*pace*cos(phase-.5)+.32*hit
  b.chain.rotation.z=-b.arm1.rotation.z+.09*breath
  for(let i=0;i<4;i++)b['plate'+i].scale.setScalar((w.plates||0)>i?.001:1)
 }
}

// Two sets of four feet. The low tips stay where they landed until
// their turn to step, even as the stump breathes or rocks backwards.
export function rootWalk(b,base,scale,seed){
 const legs=Array.from({length:8},(_,i)=>{
  const root=b['root'+i],shin=b['shin'+i],claw=b['claw'+i]
  const tip=base.clone().add(root.position).add(shin.position).add(claw.position)
  return {root,shin,claw,tip,axis:claw.position.clone().normalize(),sign:i<4?1:-1,row:i%4}
 })
 const aim=base.clone(),inverse=b.hips.quaternion.clone(),q=inverse.clone()
 let phase=seed
 return (t,dt,speed,w)=>{
  phase+=dt*speed*2.57/scale
  const beat=min(1,speed*.67),breath=sin(1.42*t+seed),up=w.rear||0,fall=w.fall||0
  b.hips.position.copy(base)
  b.hips.position.y+=.066*breath+.075*beat*cos(phase*2)+1.23*up-1.72*fall
  b.hips.rotation.set(.35*up-.13*fall+.057*sin(phase)*beat,.042*beat*sin(phase),.033*breath+.26*fall)
  b.head.rotation.set(-.061*breath-.54*up+.21*(w.flinch||0)-.68*fall,.11*sin(t*.49+seed),.091*sin(t*.76))
  b.iris.position.x+=((w.watch||0)*.139+.027*sin(t*1.31+seed)-b.iris.position.x)*min(1,dt*4)
  b.iris.scale.y=max(.02,(1-fall)*min(1,14*Math.abs(sin(.52*t+seed))))
  inverse.copy(b.hips.quaternion).invert()
  for(const {root,shin,claw,tip,axis,sign,row} of legs){
   const a=phase+row*2.74+(sign>0?PI:0),lift=beat*max(0,sin(a)),wave=beat*cos(a)
   const reach=row===0?up:row===1?.43*up:0
   root.rotation.set(.098*wave+.09*reach,-sign*(.115*wave+.31*reach),sign*(.19*lift+.36*reach-.53*up*(row>1?1:0)-.81*fall))
   aim.copy(tip)
   aim.z+=.73*wave
   aim.y+=lift*.61+reach*5.67
   aim.x+=sign*(.25*lift+fall*.66)
   aim.sub(b.hips.position).applyQuaternion(inverse).sub(root.position).applyQuaternion(q.copy(root.quaternion).invert()).sub(shin.position)
   claw.position.copy(aim).clampLength(1.36,4.35)
   shin.quaternion.setFromUnitVectors(axis,aim.normalize())
   claw.position.applyQuaternion(q.copy(shin.quaternion).invert())
   claw.quaternion.copy(q).multiply(q.copy(root.quaternion).invert()).multiply(inverse)
  }
 }
}
