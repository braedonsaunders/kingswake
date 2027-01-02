const {abs,sin,cos,max}=Math
// draft: how deep her bark is drawn. needs: the least water she slides over, sitting light.
export const hull={L:4.5,B:1.72,draft:.3,needs:.16}

// Room for a swimmer’s shoulders at the waterline. A boat may have
// drifted over a diver, so always let somebody already inside swim out.
const bow=hull.L/2+.23,beam=hull.B/2+.12
function gap(dx,dz,s,c){
 const u=(dx*s-dz*c)/bow,v=(dx*c+dz*s)/beam
 return u*u+v*v
}
export function swimsIntoSkiff(land,p,x,z,head){
 for(const id in land.skiffs){
  const b=land.skiffs[id]
  if(!b||abs(b.x-x)>bow||abs(b.z-z)>bow)continue
  const y=head-(b.y||0)
  if(y< -hull.draft-.08||y>1.4||land.damageAtSea?.['r'+id]?.sunk!=null)continue
  const s=sin(b.yaw),c=cos(b.yaw),d=gap(x-b.x,z-b.z,s,c)
  if(d<1&&d<gap(p.x-b.x,p.z-b.z,s,c))return true
 }
 return false
}
// Within a step of her side, from a pier, a beach or the water.
export function reachable(s,q){
 const dx=q.x-s.x,dz=q.z-s.z,a=sin(s.yaw),b=-cos(s.yaw),u=dx*a+dz*b,v=dz*a-dx*b,y=q.y-(s.y||0)
 return max(0,abs(u)-hull.L/2)+max(0,abs(v)-hull.B/2)<1.9&&y<2.6&&y>-1.4
}
