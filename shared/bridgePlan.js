// Distances along a deck are measured from the first surveyed bank. The
// drawings and the collision shapes take their bearings from the same pegs.
const {hypot,atan2,cos,sin,min,max}=Math
export function bridgePlan(o){
 const S=[0]
 for(let i=1;i<o.p.length;i++)S.push(S[i-1]+hypot(o.p[i][0]-o.p[i-1][0],o.p[i][2]-o.p[i-1][2]))
 const air=min(...o.p.map(p=>p[1]))-o.level
 const kind=o.long>=40&&air>=4?'through':'timber'
 const inset=min(9,o.long*.14)
 return {S,kind,piers:kind==='through'?[inset,o.long-inset]:[],depth:kind==='through'?.68:.55}
}
export function bridgePoint(o,d,u=0,h=0){
 const {S}=o
 let i=1
 while(i<S.length-1&&S[i]<d)i++
 const p=o.p[i-1],q=o.p[i],t=(d-S[i-1])/(S[i]-S[i-1]),a=atan2(q[0]-p[0],q[2]-p[2])
 return {x:p[0]+(q[0]-p[0])*t+cos(a)*u,y:p[1]+(q[1]-p[1])*t+h,z:p[2]+(q[2]-p[2])*t-sin(a)*u,a}
}
