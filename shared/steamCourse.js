import {hull} from './steamers.js'
// Where a steamer has room to go: the water she needs under her, how far she
// keeps from a pier, and the arcs she can turn in. Her rounds are laid out with
// this, and the crew find the way back to them with it.
const {sin,cos,hypot,atan2,sqrt,max,abs,PI}=Math,tau=2*PI
const mod=(a,n)=>((a%n)+n)%n
export const wet=(chart,o)=>{for(const a of [-1,-.5,0,.5,1])for(const b of [-1,1]){const w=(abs(a)>.9?2.5:7)*b,d=a*(hull.L/2-1),x=o.x+d*sin(o.yaw)+w*cos(o.yaw),z=o.z-d*cos(o.yaw)+w*sin(o.yaw);if(chart.height(x,z)>-hull.deep)return false}return true}
// Two parts of a circle with a straight between them, in every hand there is.
export function* turns(p,q,R){
 const h=o=>PI/2-o.yaw,tp=h(p),tq=h(q),mid=(o,t,f)=>[o.x-f*R*sin(t),-o.z+f*R*cos(t)],up=a=>(a=mod(a,tau))>tau-1e-6?0:a
 for(const f of [1,-1])for(const e of [1,-1]){
  const a=mid(p,tp,f),b=mid(q,tq,e),dx=b[0]-a[0],dy=b[1]-a[1],D=hypot(dx,dy)
  if(f!==e&&D<2*R)continue
  const S=f===e?D:sqrt(D*D-4*R*R),t=atan2(dy,dx)+(f===e?0:f*atan2(2*R,S)),one=up(f*(t-tp)),two=up(e*(tq-t)),L=(one+two)*R+S
  yield {L,R,one:one*R,two:two*R,at(s){
   let x,y,k
   if(s<one*R){k=tp+f*s/R;x=a[0]+f*R*sin(k);y=a[1]-f*R*cos(k)}
   else if(s<one*R+S){k=t;const d=s-one*R;x=a[0]+f*R*sin(t)+d*cos(t);y=a[1]-f*R*cos(t)+d*sin(t)}
   else{k=tq-e*max(0,L-s)/R;x=b[0]+e*R*sin(k);y=b[1]-e*R*cos(k)}
   return {x,z:-y,yaw:PI/2-k}
  }}
 }
}
// Not over the piers, nor over the boats that are tied up to them.
export function clear(h,o){
 const l=h.D.local(o.x,o.z);if(hypot(l.x,l.z-h.front)>130)return true
 const yaw=o.yaw-h.D.yaw,u=sin(yaw),v=-cos(yaw)
 for(const a of [-1,-.5,0,.5,1])for(const b of [-1,0,1]){
  const d=a*hull.L/2,w=(abs(a)>.9?2.5:hull.W/2)*b,x=l.x+d*u-w*v,z=l.z+d*v+w*u
  if(z<10&&abs(x)<84)return false
  for(const p of h.D.piers)if(z<p.front+.6&&abs(x-(p.x||0))<p.w/2+3.4)return false
 }
 return true
}
