// Both sides see the point where the ball entered. Use that line rather
// than a line to the middle of a runner who has already taken another step.
export function ballImpact(e,from,at,n,part=at.part,gun){
 const dx=at.x-from.x,dz=at.z-from.z,d=Math.hypot(dx,dz)||1
 const a=e.angle??-(e.yaw||0),c=Math.cos(a),s=Math.sin(a)
 const across=(at.x-e.x)*c-(at.z-e.z)*s
 const side=Math.sign(across||dx*c-dz*s)||1
 // A single stray pellet just tugs the coat. A charge at close range
 // drives the whole shoulder back. Further damage never adds more throw.
 const ball=Math.min(1,Math.sqrt(n/130))*(n<12?.53:1)
 return {x:dx/d,z:dz/d,side,part,ball,gun,hard:n>=12||part==='head'}
}
