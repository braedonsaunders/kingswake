import {actorDelay} from '../shared/citizens.js'
import {eyes} from '../shared/posture.js'
import {planeAt,outline} from './airmail.js'
import {quarry} from '../shared/hunt.js'
const {hypot,abs,min,max,sqrt}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const windowSize=.55
// History belongs to combat, never to the save. Contacts generated only on the
// tick of a shot are matched to the watch's stable person, not a temporary id.
export function remember(game){
 const {w,combat}=game,frames=combat.frames??=[]
 const points=new Map(game.world?.watch?.poses),note=e=>points.set(e.id,{x:e.x,y:e.y,z:e.z})
 for(const e of w.enemies)if(!e.contact)note(e)
 for(const e of Object.values(game.hunt?.animals||{}))note(e)
 for(const e of w.justice?.guards||[])note(e)
 for(const e of game.active.values())note(e)
 frames.push({time:w.time,points})
 if(frames.length>8)frames.shift()
}
export function cameraRay(p,s,now){
 const {eye,yaw,pitch,time,poses}=s||{}
 if(!eye||![eye.x,eye.y,eye.z,yaw,pitch,time].every(Number.isFinite)||time>now+.11||time<now-windowSize||
  hypot(eye.x-p.x,eye.z-p.z)>.85||abs(eye.y-p.y-eyes(p))>.65||
  Math.cos(yaw-p.yaw)<.91||abs(pitch-p.pitch)>.4||abs(pitch)>1.58)return
 return {origin:eye,yaw,pitch,smooth:s.smooth===1,time:max(now-.25,min(now,time)),poses:Array.isArray(poses)?poses.slice(0,8):[]}
}
function rewind(frames,id,time,e){
 let a,b
 for(const f of frames||[]){
  if(!f.points.has(id))continue
  if(f.time<=time)a=f
  if(f.time>=time){b=f;break}
 }
 if(!a||!b||a===b)return (a||b)?.points.get(id)||e
 const u=(time-a.time)/(b.time-a.time),v=a.points.get(id),w=b.points.get(id)
 if(gap(v,w)>3)return w
 return {x:v.x+(w.x-v.x)*u,y:v.y+(w.y-v.y)*u,z:v.z+(w.z-v.z)*u}
}
const parts=['arm','arm','leg','leg']
function shape(row,e){
 const beast=e.beast&&quarry[e.kind],s=beast?e.scale||1:e.danger?e.size||1:1,width=e.danger?e.width||1:1
 const pts=[]
 for(let i=5;i<50;i+=3){
  if(!row.slice(i,i+3).every(Number.isInteger))return
  const x=row[i]/100,y=row[i+1]/100,z=row[i+2]/100
  if(hypot(x,z)>(beast?2.4:1.45)*s*width||y<-.65*s||y>(beast?3:2.25)*s)return
  pts.push({x:row[2]+x,y:row[3]+y,z:row[4]+z})
 }
 const [head,hips,chest]=pts,r=beast?beast.body[0]*s:.2*s*width
 if(!beast&&(gap(head,hips)>1.04*s||gap(head,chest)>.89*s||gap(hips,chest)>.62*s))return
 const out=[[head,head,beast?beast.head[2]*s:.158*s*width,'head'],[hips,chest,r,'chest']]
 const neck=beast?chest:{x:(pts[3].x+pts[6].x)/2,y:(pts[3].y+pts[6].y)/2,z:(pts[3].z+pts[6].z)/2}
 out.push([chest,neck,r,'chest'])
 for(let i=3;i<15;i+=3){
  const part=beast?'leg':parts[i/3-1],w=beast?r*.34:(i<9?.087:.112)*s*width
  if(!beast&&(gap(pts[i],pts[i+1])>.65*s||gap(pts[i+1],pts[i+2])>.68*s||gap(pts[i],i<9?neck:hips)>.49*s*width))return
  out.push([pts[i],pts[i+1],w,part],[pts[i+1],pts[i+2],w*.84,part])
 }
 return out
}
export function targetsAt(game,targets,shot){
 const rows=shot.poses||[],used=new Set()
 return targets.map(e=>{
  // A plane goes by the clock, so she was exactly where they saw her.
  if(e.wings){const o=planeAt(game.world,e.id,shot.time==null?game.w.time:min(game.w.time+.25,max(game.w.time-.5,shot.time)));return o&&{e,bones:outline(o),at:e}}
  const t=e.contact&&game.world?.watch?.contacts.get(e.id)?.t,id=t?t.key??t.id:e.id
  // New sights timestamp the lake, including scheduled contacts on a
  // moving deck. Only snapshot-interpolated actors use the older pose.
  const delay=shot.smooth&&!t?.key&&!e.roadParty&&(!e.beast||game.w.tracks?.[id])?actorDelay:0
  const at=shot.time==null?e:rewind(game.combat.frames,id,max(game.w.time-.25,shot.time-delay),e)
  let best,near=0
  const street=typeof id==='string'&&id.startsWith('street.')
  for(const a of rows){
   if(used.has(a)||!Array.isArray(a)||a.length!==50||!!a[1]!==!!e.beast||a[0]!=null&&a[0]!==id||!a.slice(2,5).every(Number.isFinite))continue
   if(street&&a[0]!==id)continue
   const d=hypot(a[2]-at.x,a[3]-at.y,a[4]-at.z)
   const limit=t?.key ? .75+min(.25,max(0,game.w.time-shot.time))*3:e.deck?1.6:.92
   if(d<=limit&&(!best||a[0]===id&&best[0]!==id||a[0]===best[0]&&d<near)){best=a;near=d}
  }
  const bones=best&&shape(best,e)
  if(bones)used.add(best)
  // A reduced crowd omits walkers that still exist in the street plan.
  // They must not catch stray buckshot and appear for the first time as bodies.
  if(street&&shot.poses&&!best)return null
  return {e,bones,at:at===e?e:{...e,...at}}
 }).filter(Boolean)
}
// A capsule is a finite cylinder and the two rounded ends. Compare distances
// along the ray, including when the eye is inside a shape.
export function bodyHit(a,b,bones){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=hypot(dx,dy,dz),x=dx/len,y=dy/len,z=dz/len
 let best=len,part
 function ball(p,r,k){
  const X=p.x-a.x,Y=p.y-a.y,Z=p.z-a.z,d=x*X+y*Y+z*Z,h=r*r-X*X-Y*Y-Z*Z+d*d
  if(h<0||d+sqrt(h)<0)return
  const t=max(0,d-sqrt(h))
  if(t<best){best=t;part=k}
 }
 for(const [p,q,r,k] of bones){
  ball(p,r,k)
  // The shoulder and a raised forearm can overlap the face. A ball through
  // the middle of the skull still strikes it. Other people stop it as usual.
  if(p===q){
   if(part==='head')return {x:a.x+x*best,y:a.y+y*best,z:a.z+z*best,u:best/len,part,snout:true}
   continue
  }
  ball(q,r,k)
  const u=q.x-p.x,v=q.y-p.y,w=q.z-p.z,X=a.x-p.x,Y=a.y-p.y,Z=a.z-p.z
  const l=u*u+v*v+w*w,d=u*x+v*y+w*z,f=u*X+v*Y+w*Z
  const A=l-d*d,B=l*(X*x+Y*y+Z*z)-d*f,C=l*(X*X+Y*Y+Z*Z-r*r)-f*f,H=B*B-A*C
  if(A<1e-10||H<0)continue
  const t=max(0,(-B-sqrt(H))/A),s=f+t*d
  if(s>=0&&s<=l&&t<best&&(-B+sqrt(H))>=0){best=t;part=k}
 }
 if(part)return {x:a.x+x*best,y:a.y+y*best,z:a.z+z*best,u:best/len,part,snout:part==='head'}
}
