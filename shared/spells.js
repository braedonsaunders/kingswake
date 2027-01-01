// Seconds from first entering the narrows. All seats use the lake clock.
export const firstLight=18,awakening=24
export const wakeAge=(p,t)=>p?.waking==null?-1:t-p.waking
export const stillness=(p,t)=>{
 const age=wakeAge(p,t)
 return Math.max(0,Math.min(1,age/3,(awakening-age)/5))
}
// Distances along the surveyed cut and across it. This is a sight line,
// never a fairway or a change to the bed.
const length=Math.hypot(73,33),c=73/length,s=33/length
export const cutPoint=(u,v)=>({x:-35503+c*u-s*v,z:4879+s*u+c*v})
export function throughCut(q){
 const x=q.x+35503,z=q.z-4879,u=x*c+z*s
 return u>3&&u<73&&Math.abs(z*c-x*s-2)<6
}
