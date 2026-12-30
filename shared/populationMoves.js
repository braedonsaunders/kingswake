// Local bearings face +Z at zero. Only worldPose converts to the rig's -Z.
const {sin,cos,atan2,hypot,PI}=Math
export function stand(p,t,o){
 o.x=p.x;o.z=p.z;o.y=p.y;o.a=p.a||0;o.clip=p.clip||'idle';o.run=t;o.prop=p.prop||null
 return true
}
export function seat(p,t,o){stand(p,t,o);o.clip='sit';return true}
export function queue(p,t,o){
 stand(p,t,o)
 const d=(p.slot||0)*(p.spacing||1.1)
 o.x-=sin(o.a)*d;o.z-=cos(o.a)*d
 return true
}
export function route(points,speed=1.2,direction=1){
 let length=0
 const edges=[]
 for(const [i,[x,z]] of points.entries()){
  const [u,v]=points[(i+1)%points.length],dx=u-x,dz=v-z,d=hypot(dx,dz)
  if(!d)continue
  edges.push({x,z,dx:dx/d,dz:dz/d,a:atan2(dx*direction,dz*direction),start:length,end:length+=d})
 }
 if(!length)throw Error('Empty walking route')
 const pose=(p,t,o)=>{
  const run=t*speed,at=((run*direction+(p.phase??0))%length+length)%length
  let i=0
  while(i<edges.length-1&&at>=edges[i].end)i++
  const e=edges[i]
  o.x=e.x+(at-e.start)*e.dx;o.z=e.z+(at-e.start)*e.dz;o.a=e.a
  o.clip=p.walkClip||'walk';o.run=run;o.prop=p.prop||null
  return true
 }
 pose.distance=length
 return pose
}
export function orbit(p,t,o){
 const a=(p.ph||0)+t*p.spd
 o.x=p.cx+sin(a)*p.r;o.z=p.cz+cos(a)*p.r
 o.a=a+Math.sign(p.spd)*PI/2;o.run=Math.abs(t*p.spd*p.r);o.clip=p.clip||'run'
 return true
}
export function dancePair(p,t,o){
 orbit(p,t,o);o.a=atan2(p.cx-o.x,p.cz-o.z);o.clip='dance';o.cycles=t*.36;o.run=o.cycles*4.654
 return true
}
export function workCycle(...steps){
 const period=steps.reduce((n,[d])=>n+d,0)
 return (p,t,o)=>{
  let u=(t+(p.offset||0))%period
  for(const [d,clip,prop] of steps){
   if(u<d){stand(p,t,o);o.clip=clip;o.prop=prop||null;o.run=u;return true}
   u-=d
  }
  return false
 }
}
export function stepAside(o,player,seed=1,r=1.3){
 if(!player)return
 const dx=o.x-player.x,dz=o.z-player.z,d=hypot(dx,dz)
 if(d>=r)return
 o.x=player.x+r*(d>.04?dx/d:cos(seed*2.39996))
 o.z=player.z+r*(d>.04?dz/d:sin(seed*2.39996))
}
