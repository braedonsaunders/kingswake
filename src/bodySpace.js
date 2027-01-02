// Read only rigs which have been posed. The crowd atlas supplies the other
// feet. An unmounted rig leaves the set on the next draw.
import {Vector3} from 'three'
import {cylinder} from '../shared/combat.js'
const posed=new Set(),near=[],point=new Vector3()
const {hypot,abs,max,sqrt}=Math
export const bodyRadius=.72
const eyeGap=.48
export function posedBody(group){if(group.parent)posed.add(group)}
const crowd=new Set(),aim=new Vector3(),feet=new Vector3()
export function crowdBody(q){crowd.add(q)}
// Use the poses we already collect for the eye, including the distant atlas.
export function friendlySight(scene,camera,w){
 const eye=camera.position
 camera.getWorldDirection(aim).multiplyScalar(46).add(eye)
 let first=Infinity,who
 function check(v,id){
  if(!id||abs(v.x-eye.x)>47||abs(v.z-eye.z)>47)return
  const hit=cylinder(eye,aim,v,.385,.385,.08,1.9,0)
  if(hit&&hit.u<first){first=hit.u;who=id}
 }
 for(const group of posed){
  if(!group.shotId||!inScene(group,scene))continue
  check(feet.setFromMatrixPosition(group.matrixWorld),group.shotId)
 }
 for(const q of crowd)check(q,q.shotId)
 if(typeof who==='string')return !who.startsWith('crew.-')
 return who!=null&&!!(w.justice?.guards?.some(g=>g.id===who&&!g.target&&g.hp>0)||w.traffic?.some(v=>v.id===who))
}
export function closeBodies(){return near}

function inScene(o,scene){
 while(o&&o.visible){
  if(o===scene)return true
  if(o.isCamera)return false
  o=o.parent
 }
 return false
}
function joint(bone,v,h){
 const a=bone.matrixWorld.elements
 v.x=a[12]+a[4]*h;v.y=a[13]+a[5]*h;v.z=a[14]+a[6]*h
}
// Sweep the whole intended stride, even at low frame rates. Keep the
// tangent and only remove the part which would cross the body.
export function slide(q,vx,vz,dt,b,r=bodyRadius){
 const dx=q.x-b.x,dz=q.z-b.z,d=hypot(dx,dz)
 if(!dt||d>=r+hypot(vx,vz)*dt+.001)return [vx,vz]
 const x=d>.001?dx/d:-Math.sin(q.yaw),z=d>.001?dz/d:Math.cos(q.yaw)
 const into=-(vx*x+vz*z),limit=max(-2.4,(d-r)/dt)
 if(into<=limit)return [vx,vz]
 const push=into-limit
 return [vx+x*push,vz+z*push]
}
function outside(p,o){
 const dy=p.y-o.y
 if(abs(dy)>=eyeGap)return
 const x=p.x-o.x,z=p.z-o.z,d=hypot(x,z),r=sqrt(eyeGap*eyeGap-dy*dy)
 if(d>=r)return
 p.x=o.x+(d>.0001?x/d:1)*r;p.z=o.z+(d>.0001?z/d:0)*r
 return true
}
// Between two heads on the same line the two pushes can undo one another.
// Look for the nearest open spot to either side of the original eye.
function clear(p){
 for(const b of near)if(p.distanceToSquared(b.head)<.45**2||p.distanceToSquared(b.chest)<.45**2)return false
 return true
}
function gap(eye){
 for(let r=.04;r<5;r+=.04)for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  eye.set(point.x+Math.sin(a)*r,point.y,point.z+Math.cos(a)*r)
  if(clear(eye))return
 }
}
export function roomForEyes(scene,camera,q){
 crowd.clear();near.length=0
 if(!q){posed.clear();return}
 const eye=camera.position
 for(const group of posed){
  if(!group.visible||group.name==='player'&&group.shotId==null||!group.parent)continue
  const {head,chest}=group.clearanceBones||group.shotBones||{}
  if(!head||!chest)continue
  const m=group.matrixWorld.elements
  if((m[12]||m[14])&&(abs(eye.x-m[12])>6||abs(eye.z-m[14])>6))continue
  if(!inScene(group,scene))continue
  head.updateWorldMatrix(true,false)
  const body=group.clearance??={head:{},chest:{}}
  joint(head,body.head,.115);joint(chest,body.chest,0)
  const h=body.head,c=body.chest
  body.x=(h.x+c.x)*.5;body.z=(h.z+c.z)*.5;body.y=c.y
  if(abs(body.x-eye.x)>4||abs(body.z-eye.z)>4)continue
  body.id=group.populationKey??group.shotId
  near.push(body)
 }
 posed.clear()
 if(!near.length)return
 point.copy(eye)
 // A bending or crouching person can put their head outside their footprint.
 // Check the actual joints after those poses and the last deck roll.
 for(let i=0;i<5;i++){
  let moved=false
  for(const b of near){
   if(outside(eye,b.head))moved=true
   if(outside(eye,b.chest))moved=true
  }
  if(!moved)break
 }
 if(!point.equals(eye)){
  if(!clear(eye))gap(eye)
  camera.updateMatrixWorld()
 }
}
