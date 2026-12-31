// One rule for where a ball goes, kept by both sides. Whoever fires sees it land
// on the frame the trigger is pulled, and the server comes to the same answer.
import {animalSpec} from './hunt.js'
import {guns,pellets} from './arms.js'
import {barrel,obstacle} from './cover.js'
const {hypot,abs,max,sqrt,sin,cos,round}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const parts=['arm','arm','leg','leg']
export function shape(row,e){
 const beast=e.beast&&animalSpec(e.kind),s=beast?e.scale||1:e.danger?e.size||1:1,width=e.danger?e.width||1:1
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
// Every pellet of one shot, each stopped by the first thing it meets: a body, a
// wall at the muzzle, a hull, or whatever stands between. loose finds a body by
// its outline when nobody has sent its bones, boatAt a hull; without them there
// are none.
export function volley(game,{gun,origin,yaw,pitch,steady,seed,skill,sighted},targets,{loose,boatAt,nodes=game.nodes}={}){
 const {range}=guns[gun],mark=q=>round(gap(origin,q)*10)/10
 return pellets(gun,seed,{steady,skill,sighted}).map(([across,over])=>{
  const h=yaw+across,v=pitch+over,d={x:sin(h)*cos(v),y:sin(v),z:-cos(h)*cos(v)}
  const end={x:origin.x+d.x*range,y:origin.y+d.y*range,z:origin.z+d.z*range}
  let best,e
  for(const {e:o,at,bones} of targets){
   if(o.hp<=0)continue
   const hit=bones?bodyHit(origin,end,bones):loose?.(origin,end,at)
   if(hit&&(!best||hit.u<best.u)){best=hit;e=o}
  }
  const cover=barrel(game,origin,d,steady,nodes,best?.u*range||undefined)
  if(cover)return {wall:cover,far:mark(cover),low:cover.y,what:cover.what||'g'}
  const boat=boatAt?.(best||end)
  if(boat&&boat.s.key!==e?.boat&&(!e||boat.u<.99)){
   const wall=obstacle(game,origin,boat,nodes)
   return wall?{wall,far:mark(wall),what:wall.what||'g'}:{boat,far:mark(boat),what:'w'}
  }
  const wall=obstacle(game,origin,e?best:end,nodes)
  if(wall)return {wall,far:mark(wall),what:wall.what||'g'}
  if(!e)return {far:0,what:'-'}
  return {e,hit:best,far:mark(best),what:e.wings&&!['head','chest'].includes(best.part)?'w':'b'}
 })
}
// How far each ball got and what stopped it: b a body, g the ground, w wood, s stone, - nothing.
export function tally(balls){
 const low=[]
 balls.forEach((b,i)=>{if(b.low!=null)low[i]=b.low})
 return {far:balls.map(b=>b.far),what:balls.map(b=>b.what).join(''),low:low.length?low:undefined}
}
