// At the start of each leg the animal is at the last grazing spot. The
// remainder of the leg is spent there, so no simulation is needed off screen.
const {sin,cos,atan2,hypot,floor,min}=Math
export function grazeAt(o,seed,time,speed,radius=o.r,rest=9){
 if(!radius)return {x:o.x,z:o.z,a:o.a||0,v:0}
 const span=2*radius/speed+rest,t=time+seed*31.7,n=floor(t/span)
 function spot(i){
  const a=i*2.4+seed*41,r=radius*(.57+.39*sin(i*4.3+seed*13))
  return [o.x+sin(a)*r,o.z+cos(a)*r]
 }
 const [x,z]=spot(n-1),[u,w]=spot(n),dx=u-x,dz=w-z
 const k=min(1,(t-n*span)*speed/(hypot(dx,dz)||1))
 return {x:x+dx*k,z:z+dz*k,a:atan2(-dx,-dz),v:k<1?speed:0}
}
