import * as T from 'three/webgpu'
import {hulls,liveries,sailing,wrap} from '../shared/navy.js'
import {visualTrim,sailPlan} from './navyLoft.js'
const {sin,cos}=Math
const {smoothstep}=T.MathUtils

// The water sees the same sail plan, trim, reefing and livery as the
// vessel. Send at most three projected cloth envelopes to the shader.
// Individual spars and ropes disappear into the moving facets.
function rig(u){
 const canvas=Array.from({length:3},()=>new T.Vector4())
 const spar=new T.Vector4(),cloth=new T.Color()
 Object.assign(u,{canvas:{value:canvas},spar:{value:spar},cloth:{value:cloth},rigCount:{value:0}})
 let paint,hull,rig,plan,late,angle=0,open=1,previous=-1
 return (t,h,s)=>{
  const spec=hulls[s?.hull]
  u.rigCount.value=0
  spar.w=spec?.H??1.6
  // For a forge boat canvas is the throttle. Her yards stay bare.
  if(!spec||spec.steam||spec.oared||!s.fit)return
  if(hull!==s.hull||rig!==s.fit.rig){
   hull=s.hull;rig=s.fit.rig
   plan=spec.masts.map((m,i)=>sailPlan(s,spec,i))
   // The shader has one angle for all yards. Follow the largest sail.
   late=['lateen','wing'].includes(plan.reduce((a,b)=>a.width>b.width?a:b).cut)
  }
  const yard=h.yard||s.yard
  const trim=yard?-.92:visualTrim(s,sailing(s,u.drift.value,spec))
  const target=-trim*(late?.41:.81)
  const dt=previous<0||t<previous?1:t-previous
  angle+=wrap(target-angle)*(1-Math.exp(-5.3*dt))
  previous=t
  spar.set(late?sin(angle):cos(angle),late?-cos(angle):sin(angle),Math.tan(s.heel??0),spec.H)
  if(paint!==s.fit.paint){
   paint=s.fit.paint
   cloth.set(liveries[paint]?.[3]??0xe9d6b9)
  }
  open=yard?T.MathUtils.damp(open,s.examine?.095:1,5.75,dt):.073+.927*(s.canvas??0)
  if(open<.101||h.ashore&&u.ship.value.lengthSq()>160**2)return
  // The foremast is first. Pack the surviving sails from slot zero.
  const first=s.mastAt==null?0:1
  for(let i=first;i<plan.length;i++){
   const {z,width,head,fall}=plan[i]
   if(width)canvas[u.rigCount.value++].set(-z,width*(late?.427:.481),head-fall*open,head)
  }
 }
}

// Keep the near hull for cutouts and reflections. Everybody, including
// the boat under the eye, leaves the same trail in the two wake maps.
export function sternWake(u,trails){
 const reflect=rig(u)
 const hull=new T.Vector4(),size=new T.Vector2(5.5,1.575),into=new T.Matrix4(),offset=new T.Vector3()
 const cut=new T.Vector3()
 Object.assign(u,{ship:{value:hull},size:{value:size},drive:{value:0},hollow:{value:0},intoBoat:{value:into},deckCut:{value:cut}})
 return function update(t,camera,h,vessel){
  if(vessel?.lift>1||vessel?.lost&&(h.ashore||!h.oars)){
   u.hollow.value=u.rigCount.value=u.drive.value=0
   hull.set(100000,100000,0,-1)
   trails.tracks.delete('s'+vessel.id)
   return
  }
  const skiff=h.oars?.skiff,aboard=!h.ashore&&!h.oars&&!h.gone&&h.aboardRoot
  u.hollow.value=skiff&&!h.oars.floats?1:aboard?2:0
  if(aboard){
   const spec=hulls[vessel.hull],c=spec.cut
   cut.set(c?.bow??2.12,c?.bluff??.71,c?.tail??(spec.tall?.27:.38))
   into.makeRotationFromQuaternion(aboard.quaternion).setPosition(offset.subVectors(aboard.position,camera.position)).invert()
  }
  if(h.oars)h={...h,...h.oars,ashore:false,yard:false}
  if(skiff){
   into.makeRotationFromQuaternion(skiff.quaternion).setPosition(offset.subVectors(skiff.position,camera.position)).invert()
   h.x=skiff.position.x;h.z=skiff.position.z
  }
  if(h.ashore){
   const spec=hulls[vessel?.hull]
   const {x,z}=camera.position
   if(spec&&Math.hypot(vessel.x-x,vessel.z-z)<900){
    hull.set(vessel.x-x,vessel.z-z,sin(vessel.yaw),-cos(vessel.yaw))
    size.set(spec.L*.5,spec.B*.5)
   }else hull.set(100000,100000,0,-1)
   reflect(t,h,vessel)
   u.drive.value=0
   return
  }
  const dx=sin(h.yaw),dz=-cos(h.yaw)
  hull.set(h.x-camera.position.x,h.z-camera.position.z,dx,dz)
  if(h.oars)u.rigCount.value=0;else reflect(t,h,vessel)
  // A ship that has gone down leaves the water flat over her.
  const up=1.001-(h.gone||0)
  size.set((h.length||11)*.5*up,(h.beam||3.15)*.5*up)
  // Past a brisk sail the lake is no longer parted but thrown.
  const v=Math.abs(h.speed??0)
  const brisk=h.oars?7.5:Math.sqrt(9.81*(h.length||11))*.73
  u.drive.value=h.yard?0:(smoothstep(v,.35,brisk)*.86+.8*smoothstep(v,10,29))*(h.oars?.5:1)
  if(!h.yard&&up>.5){
   const id=h.oars?'oars':'s'+(vessel?.id??0)
   trails.pass(id,h.x,h.z,h.yaw,v,h.length||11,h.beam||3.15)
  }
 }
}
