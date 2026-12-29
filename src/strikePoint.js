import {MathUtils,Vector3} from 'three'
import {edgeOf,impactTime,swingTime} from '../shared/reach.js'
import {size} from '../shared/rules.js'

// Where a tool comes down on the thing it works. The rules pick the nearest
// tree, rock, trunk or frame before one; the crosshair may well be a hand's
// breadth off it. The blow goes to the thing, not to the crosshair.
const {clamp,smoothstep}=MathUtils
export const kit={axe:1,pick:1,hammer:1}
export function strikePoint(out,q,eye,{node,log,plan}){
 const s=Math.sin(q.yaw),c=-Math.cos(q.yaw)
 if(log){
  // The nearest of the bole to a point a good step ahead.
  const x=q.x+1.5*s-log.x,z=q.z+1.5*c-log.z,k=clamp(x*log.dx+z*log.dz,-1.9,1.9)
  return out.set(log.x+k*log.dx,log.y+.42,log.z+k*log.dz)
 }
 if(node){
  const {x,z,radius:r}=node,dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz)||1
  if(node.type==='rock'){const k=Math.min(.45*r,d)/d;return out.set(x+dx*k,node.y+node.height*.86,z+dz*k)}
  // On the bark, in the cut that is already there, on the side one looks at.
  const side=clamp((q.x-x)*c-(q.z-z)*s,-.5*r,.5*r)
  return out.set(x+dx/d*r*.9-c*side,node.y+.74*node.s+.03,z+dz/d*r*.9+s*side)
 }
 const [w,d]=size(plan),pad=.12
 const x=clamp(q.x+1.4*s,plan.x-w/2+pad,plan.x+w/2-pad),z=clamp(q.z+1.4*c,plan.z-d/2+pad,plan.z+d/2-pad)
 // Frames stand at every height, and a mallet has something to knock at on all of them.
 return out.set(x,eye-.5,z)
}
// How much of a blow has gone home, 0 to 1 and back.
export function landing(key,heavy,s){
 const t=s*swingTime(key,heavy),at=impactTime(key,heavy),span=Math.min(.135,at*.77)
 return t>at-span&&t<at+.19?smoothstep(t,at-span,at-.02)*(1-smoothstep(t,at+.064,at+.19)):0
}
// One puts one's back into it: what the arms are short of, the body leans.
const point=new Vector3()
export const stretch=1.17
let sway=0,nod=0,worked=-9
export function leanIn(g,camera,q,dt){
 const w=g.work,key=g.p.tool
 let want=0,look=0
 if(w&&kit[key]){
  strikePoint(point,q,camera.position.y,w).sub(camera.position)
  const near=point.length()<2.75
  if(near&&g.swing>0){
   worked=g.clock
   if(!g.reduceCombat)want=clamp(point.length()-edgeOf(key,g.p)*1.1,0,.85)*landing(key,false,g.swing)
  }
  // And one looks at what one is hitting: with the thing below the picture, the
  // head goes down for as long as the work goes on.
  if(near&&g.clock-worked<.5)look=clamp(camera.rotation.x-Math.atan2(point.y,Math.hypot(point.x,point.z))-.3,0,.6)
 }
 nod=MathUtils.damp(nod,look,6,dt)
 if(nod>.001)camera.rotation.x-=nod
 sway=MathUtils.damp(sway,want,34,dt)
 if(sway<.002)return
 point.set(Math.sin(q.yaw),-.42,-Math.cos(q.yaw)).normalize()
 camera.position.addScaledVector(point,sway)
}
// The same point as the hands see it, through their own lens and in their units.
export function inHand(out,g,q,eye,own){
 const w=g.work
 if(!w||!kit[g.p.tool]||!q)return null
 eye.updateMatrixWorld()
 strikePoint(out,q,g.viewEye??eye.position.y,w).applyMatrix4(eye.matrixWorldInverse)
 if(out.z>-.2||out.length()>2.8)return null
 const k=Math.tan(own.fov*Math.PI/360)/Math.tan(eye.fov*Math.PI/360)
 out.x*=k;out.y*=k
 return out.multiplyScalar(10)
}
