// One strip of ground at a time. Reserve the fixed posts first. Keep only
// numbers here since actors and errand routes both reuse their positions.
const {sin,cos,hypot,atan2,abs,floor,PI,max,sqrt}=Math
export function footRoom(clear){
 const strips=new Map(),visitors=[]
 // A passer-by can make a walker take the other side of a path. Nobody
 // moves a fixed seat or a shop counter out from under its occupant.
 function visitor(x,z){visitors.push({x,z})}
 function guest(x,z){
  for(const p of visitors)if(abs(p.x-x)<.86&&hypot(p.x-x,p.z-z)<.86)return p
 }
 function reserve(x,z){
  const k=floor(x),row=strips.get(k)
  if(row)row.push(x,z)
  else strips.set(k,[x,z])
 }
 function neighbour(x,z,gap){
  for(let k=floor(x-gap);k<=floor(x+gap);k++){
   const row=strips.get(k)
   if(row)for(let i=0;i<row.length;i+=2){
    if(abs(z-row[i+1])<gap&&hypot(x-row[i],z-row[i+1])<gap)return {x:row[i],z:row[i+1]}
   }
  }
 }
 function place(p,walking=false,seat=false){
  const {x,z}=p,other=neighbour(x,z,seat?.61:.81)||(walking&&!p.covered&&guest(x,z))
  if(!other){reserve(x,z);return true}
  // A full awning means going through the door, like the other
  // townspeople taking shelter. Don't spread them back into the rain.
  if(p.covered)return false
  const dx=x-other.x,dz=z-other.z,a=walking?p.a+PI/2:atan2(dx,dz)
  const side=dx*sin(a)+dz*cos(a),d=hypot(dx,dz)
  const step=walking?sqrt(max(0,.82**2-d*d+side*side))-abs(side):.82-d
  for(let r=max(.03,step);r<2.6;r+=.21){
   for(let i=0;i<16;i++){
    const b=a+(side<0?PI:0)+(i%2?1:-1)*Math.ceil(i/2)*PI/8
    const u=x+sin(b)*r,v=z+cos(b)*r
    if(neighbour(u,v,.81)||walking&&guest(u,v)||!clear(x,z,u,v))continue
    p.x=u;p.z=v;reserve(u,v)
    return true
   }
  }
  reserve(x,z)
  return true
 }
 return {place,reserve,visitor}
}
