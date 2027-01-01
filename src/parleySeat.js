// A close shot may have room for the lens but no clear way from the
// player's eye to it. Check the travel as well as the final position.
const {cos,sin,atan2,hypot,min,max}=Math
const short=a=>atan2(sin(a),cos(a))
// A thin hanging rope can miss the ray to the nose and still cover an
// eye. Keep the width of the face clear, tapering to the drifting lens.
export function acrossFace(head,angle,far,point){
 const x=point.x-head.x,z=point.z-head.z,X=sin(angle),Z=cos(angle)
 const along=x*X+z*Z
 return along>0&&along<far+.07&&Math.abs(x*Z-z*X)<.22-.13*along/far
}

export function seatAt(head,eye,front,side,solid,visible){
 const x=eye.x-head.x,z=eye.z-head.z,from=atan2(x,z),radius=hypot(x,z)
 const a=front==null?from:front+max(-.75,min(.75,short(from-front)))
 const free=(a,r)=>!solid?.(head.x+sin(a)*r,head.z+cos(a)*r)
 const room=(angle,r)=>{
  if(!solid)return 2
  let space=2
  const X=sin(angle),Z=cos(angle)
  for(let d=.7;d<=r+.001;d+=.2){
   const x=head.x+X*d,z=head.z+Z*d
   if(solid(x,z))return 0
   if(solid(x+Z*.17,z-X*.17)||solid(x-Z*.17,z+X*.17))space=1
  }
  return space
 }
 const path=(angle,r)=>{
  const turn=short(angle-from),steps=Math.ceil((Math.abs(turn)*max(r,radius)+Math.abs(r-radius))/.13)
  for(let i=1;i<steps;i++)if(!free(from+turn*i/steps,max(.56,radius+(r-radius)*i/steps)))return false
  return true
 }
 const offsets=[.34*side,-.34*side,.15*side,0,.9*side,-.9*side,from-a]
 const lengths=[1.86,1.48,1.12,.86]
 // Try shots with room on both sides before the ones with a post at the edge.
 for(const space of [2,1])for(const r of lengths)for(const swing of offsets){
  const angle=a+swing
  if(!free(angle,r)||room(angle,r)!==space)continue
  if(solid&&!path(angle,r)||!visible(angle,r))continue
  return {a:angle,far:r}
 }
 // The eye already sees the speaker. A crowded room is no reason to
 // force the lens through a post to frame them from the other side.
 return {a:from,far:max(.56,radius)}
}

export function approach(point,head,eye,goal,k){
 const x=eye.x-head.x,z=eye.z-head.z,from=atan2(x,z),r=hypot(x,z)
 const dx=goal.x-head.x,dz=goal.z-head.z
 const angle=from+short(atan2(dx,dz)-from)*k
 const distance=max(.56,r+(hypot(dx,dz)-r)*k)
 point.set(head.x+sin(angle)*distance,eye.y+(goal.y-eye.y)*k,head.z+cos(angle)*distance)
}
