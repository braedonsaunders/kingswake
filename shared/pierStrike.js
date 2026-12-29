import {beamOf} from './navy.js'
import {district} from './streets.js'
import {sizeOf} from './works.js'

const {cos,sin,abs,min,max,hypot}=Math
const plans=new WeakMap()
function waterfront(d){
 let list=plans.get(d)
 if(list)return list
 list=d.decks.filter(b=>b.front>=-5&&max(b.y,b.end)>=0&&b.type!=='trail')
 plans.set(d,list)
 return list
}
// Positive intrusion along the shallowest separating axis. Also lets an
// old save touching a new obstruction back out without taking more damage.
function depth(x,z,yaw,h,walls){
 const c=cos(yaw),s=sin(yaw),u=beamOf(h)*.49,v=h.L*.47,r=u+v
 let deepest=0
 for(const b of walls){
  const dx=b.x-x,dz=b.z-z,W=b.w*.5,D=b.d*.5
  if(abs(dx)>W+D+r||abs(dz)>W+D+r)continue
  const a=abs(dx*c+dz*s),l=abs(dz*c-dx*s)
  if(b.round){deepest=max(deepest,W-hypot(max(0,a-u),max(0,l-v)));continue}
  const B=b.a||0,C=cos(B),S=sin(B),p=abs(c*C-s*S),q=abs(c*S+s*C)
  deepest=max(deepest,min(u+p*W+q*D-a,v+q*W+p*D-l,W+p*u+q*v-abs(dx*C-dz*S),D+q*u+p*v-abs(dx*S+dz*C)))
 }
 return deepest
}
const jetty=new WeakMap()
function sections(b){
 const t=jetty.get(b)
 if(t&&t.length===b.jetty&&t.finger===b.finger)return t.pieces
 const j=sizeOf(b),l=b.jetty||0,end=j.back+l
 const pieces=[{x:0,z:0,w:j.half*2,d:j.back*2},{x:0,z:j.back+l/2,w:j.w,d:l},{x:0,z:end+j.deep/2,w:j.head,d:j.deep}]
 jetty.set(b,{pieces,length:b.jetty,finger:b.finger})
 return pieces
}
export function pierDepth(chart,q,h,yaw=q.yaw,works){
 let d=0
 const port=chart.source&&chart.nearest?.(q.x,q.z)
 if(port&&abs(port.landX-q.x)<200&&abs(port.landZ-q.z)<200){
  const town=district(chart,port),at=town.local(q.x,q.z)
  d=depth(at.x,at.z,yaw-town.yaw,h,waterfront(town))
 }
 if(works)for(const b of works){
  if(!b.done||b.kind!=='wharf'&&b.kind!=='harbour')continue
  const x=q.x-b.x,z=q.z-b.z
  if(abs(x)>200||abs(z)>200)continue
  const a=(b.r&3)*Math.PI/2,c=cos(a),s=sin(a)
  d=max(d,depth(x*c-z*s,z*c+x*s,yaw+a,h,sections(b)))
 }
 return d
}
export function hitsPier(chart,from,q,h,yaw,prior,works){
 const d=pierDepth(chart,q,h,yaw,works)
 return d>0&&d>=pierDepth(chart,from,h,prior,works)-1e-6
}
