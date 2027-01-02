// A swept keel with rounded ends. We measure from the closest points
// of the two keels, so a bow can strike amidships or glance off a quarter.
const {cos,sin,abs,min,max,hypot,sqrt}=Math
const clamp=(x,r)=>max(-r,min(x,r))
function keel(q,h){
 const x=sin(q.yaw),z=-cos(q.yaw),r=h.B*.48,l=h.L*.5-r
 return {x,z,r,l,vx:x*q.speed-z*(q.sway||0),vz:z*q.speed+x*(q.sway||0),mass:h.mass*(q.mascot==='dominic'?1.45:1)}
}
export function collision(s,h,v,g){
 const x=v.x-s.x,z=v.z-s.z
 if(hypot(x,z)>(h.L+g.L)*.5)return
 const a=keel(s,h),b=keel(v,g),dot=a.x*b.x+a.z*b.z
 const u=x*a.x+z*a.z,w=x*b.x+z*b.z
 let A=clamp((u-dot*w)/max(1e-8,1-dot*dot),a.l)
 const B=clamp(A*dot-w,b.l)
 A=clamp(u+B*dot,a.l)
 const dx=x+b.x*B-a.x*A,dz=z+b.z*B-a.z*A,d=hypot(dx,dz),depth=a.r+b.r-d
 if(depth<=0)return
 const nx=d>1e-6?dx/d:-a.z*(x*-a.z+z*a.x<0?-1:1),nz=d>1e-6?dz/d:a.x*(x*-a.z+z*a.x<0?-1:1)
 const closing=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz
 const bow=(o,q,k,t)=>k*t>o.l-.28&&(nx*o.x+nz*o.z)*t>.63&&q.speed>2
 const prow=bow(a,s,A,1),other=bow(b,v,B,-1)
 const impulse=max(0,closing)*(prow&&other?1:1.17)/(1/a.mass+1/b.mass)
 function response(m,t,k,r,ram,braced){
  const scale=t*impulse/m.mass,side=nx*-m.z+nz*m.x
  return {dv:scale*(nx*m.x+nz*m.z),drift:scale*side,
   turn:clamp(scale*side*k/(m.l*m.l+1),.32),heel:clamp(-scale*side*.025,.26),
   shift:t*depth*r.mass/(m.mass+r.mass),
   damage:closing>3?min(190,.16*(closing-2)**2*min(2.25,sqrt(r.mass/m.mass))*(ram?3:1)*(braced?.55:1)):0}
 }
 const ram=prow&&(h.ram||h.tusk||s.fit?.frame==='beak'),counter=other&&(g.ram||g.tusk||v.fit?.frame==='beak')
 return {x:s.x+a.x*A+a.r*nx,z:s.z+a.z*A+a.r*nz,nx,nz,closing,prow,other,
  a:response(a,-1,A,b,counter,ram),b:response(b,1,B,a,ram,counter)}
}

// Sweep both keels, including the distance travelled by an end as she turns.
// Keep each sample closer than half the radius of the narrowest canoe.
export function swept(s,h,v,g,from=s,was=v){
 const dx=s.x-from.x,dz=s.z-from.z,ux=v.x-was.x,uz=v.z-was.z
 const length=hypot(dx-ux,dz-uz)
 if(hypot(from.x-was.x,from.z-was.z)>length+(h.L+g.L)*.5)return
 const angle=a=>Math.atan2(sin(a),cos(a)),a=angle(s.yaw-from.yaw),b=angle(v.yaw-was.yaw)
 const n=Math.ceil((length+abs(a)*h.L*.5+abs(b)*g.L*.5)/.25)
 if(!n)return collision(s,h,v,g)
 const p={...s},q={...v}
 for(let i=0;i<=n;i++){
  const t=i/n
  p.x=from.x+t*dx;p.z=from.z+t*dz;p.yaw=from.yaw+t*a
  q.x=was.x+t*ux;q.z=was.z+t*uz;q.yaw=was.yaw+t*b
  const c=collision(p,h,q,g)
  if(c&&(c.closing>0||i===n))return {...c,t,p,q}
 }
}
