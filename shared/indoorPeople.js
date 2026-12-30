import {fittings} from './homes.js'
import {mattress} from './rooms.js'
const {PI}=Math
const spin=r=>[[1,0],[0,1],[-1,0],[0,-1]][r&3]
export const out=(b,x,z)=>{const [c,s]=spin(b.r);return [b.x+c*x+s*z,b.z-s*x+c*z]}
// Pillow ends, in the frame of the house: x, z of the pillow, height of the
// mattress. The upper two are there once a cabin has been done up.
const f=fittings.cabin,k=fittings.cottage.bed
const pillows={cabin:[[f.bed[0]-f.bed[2]/2,f.bed[1],.6],[f.bunk[0]-f.bunk[2]/2,f.bunk[1],.6],[f.bed[0]-f.bed[2]/2,f.bed[1],1.6],[f.bunk[0]-f.bunk[2]/2,f.bunk[1],1.6]],cottage:[[k[0]-k[2]/2,k[1],.6]]}
const inn=fittings.tavern,stools=['left','right'].flatMap(n=>[-1,1].map(s=>[inn[n][0]+s*.42,inn[n][1]+s*.62,s>0?0:PI]))

export function bedAt(q,b,folk){
  const beds=pillows[b.kind],mates=folk.filter(o=>o.h===b.id).sort((a,b)=>a.id-b.id),i=mates.indexOf(q),custom=i>=0&&b.bays&&mattress(b,i,q,mates),spot=custom?.spot||beds?.[i]
  if(custom)b=custom
  if(!spot||!custom&&i>1&&!(b.level>=i-1))return false
  const long=custom?1.55:1.7,a=(b.r&3)*PI/2,[x,z]=out(b,spot[0]+.2,spot[1]),[fx,fz]=out(b,spot[0]+.2+long,spot[1]),y=b.y+spot[2]
  return {b,spot,custom,a,x,z,fx,fz,y,i,mates}
}
export function drinkAt(q,b,folk){
  const all=folk.filter(o=>o.a==='sleep'&&o.in===b.id).sort((a,b)=>a.id-b.id),i=all.indexOf(q),s=stools[i];if(!s)return false
  const [x,z]=out(b,s[0],s[1]);return {x,z,y:b.y,a:s[2]+(b.r&3)*PI/2}
}
export function indoorsAt(q,b,folk){
 if(!b)return
 if(q.h!==b.id)return b.kind==='tavern'&&drinkAt(q,b,folk)
 const p=bedAt(q,b,folk)
 if(p)return {x:(p.fx+p.x)*.5,z:(p.fz+p.z)*.5,y:p.y-.25,a:p.a}
}
