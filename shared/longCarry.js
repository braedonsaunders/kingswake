import {dens} from './greatBeasts.js'
const {sin,cos,hypot,abs,max,min,sqrt}=Math
const home=dens.longcarry
// A shallow on either side of the little spit below the jack pines.
export const passage=[[-5,-6],[-7.7,-19],[-7.5,-22],[-13,-17.6],[-20,-17],[-27,-15],[-40,-16],[-53,-20],[-64,-25],[-66,-14]].map(([x,z])=>({x:home.x+x,z:home.z+z}))
export const carryId='den:longcarry/0'
export function shellTop(e,x,z){
 if(!e?.hp||abs(x-e.x)>6||abs(z-e.z)>6)return -Infinity
 const s=sin(e.yaw),c=cos(e.yaw),u=(x-e.x)*s-(z-e.z)*c,v=(x-e.x)*c+(z-e.z)*s
 const r=(v/2.05)**2+((u+.19)/2.66)**2
 // The tail slopes into the back. No step up the vertical skirt.
 const ramp=u< -1.45&&u> -5.45&&abs(v)<.34+.24*(u+5.45)?.16+.57*(u+5.45):-Infinity
 return e.y+max(ramp,r<=1?1.345+1.24*sqrt(1-r):-Infinity)+u*(e.slope||0)
}
export const onShell=(e,q)=>!q.swim&&q.y>e.y+1.12&&abs(q.y-shellTop(e,q.x,q.z))<.48
// Resolve a taut painter against the same line the hunter sees.
export function painterRoot(e){
 const side=e.crossing===7?-1:1
 return {x:e.x-1.6*side*cos(e.yaw),y:e.y+2.52,z:e.z-1.6*side*sin(e.yaw)}
}
export function lineGap(e,p){
 return gap(painterRoot(e),e.aim,p)
}
function gap(b,a,p){
 const x=a.x-b.x,z=a.z-b.z
 const k=min(1,max(0,((p.x-b.x)*x+(p.z-b.z)*z)/(x*x+z*z||1)))
 return hypot(b.x+k*x-p.x,b.z+k*z-p.z)
}
// Low, browsed growth along the drag marks and on their lake side.
export const nearCarry=(x,z,pad=0)=>abs(x-home.x+33)<42+pad&&abs(z-home.z+12)<22+pad
export function wornBank(x,z){
 const p={x,z}
 for(let i=0;i<passage.length;i++){
  const a=passage[i],b=passage[i-1]||home
  if(gap(b,a,p)<3.8)return true
  if(i>=4&&i<=8&&x<=b.x&&x>=a.x&&z>=min(a.z,b.z)&&z<=max(a.z,b.z)+10)return true
 }
 return false
}
