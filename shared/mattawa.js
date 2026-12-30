// The valley runs through linked channels and lakes along a fault.
// https://www.ontarioparks.ca/park/mattawariver
// https://chrs.ca/en/rivers/mattawa-river
// Survey sources and licence in docs/geography.md and tools/mattawa.py.
import {relief,reaches} from './mattawaData.js'

const {min,max,abs,floor}=Math
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const ramp=z=>ease((z+14000)/4400)*ease((1050-z)/5200)
export const easternLimit=(z,base)=>base+(53500-base)*ramp(z)
export const horizon=(x,z)=>x>39000?51200+11200*ramp(z)*ease((x-39000)/9000)-x:51200-abs(x)

let terrain
export function valley(x,z,ground){
 const f=ease((x-50600)/570)*ramp(z)
 if(!f)return ground
 terrain??=relief instanceof Uint8Array?relief:Uint8Array.from(atob(relief),c=>c.charCodeAt(0))
 const u=min(170.999,(x-49960)/80),v=(z+14760)/80
 const a=floor(u),b=floor(v),i=172*b+a,k=u-a,l=v-b
 const h=(terrain[i]*(1-k)+terrain[i+1]*k)*(1-l)+(terrain[i+172]*(1-k)+terrain[i+173]*k)*l
 return ground+f*(max(.7,h)-ground)
}
export function addReaches(waters){
 const pool=waters.find(w=>w.name==='Trout Lake'&&w.box[0]>0)
 for(const [name,area,paths] of reaches){
  const rings=paths.map(p=>Float32Array.from(p)),box=[Infinity,Infinity,-Infinity,-Infinity],p=rings[0]
  for(let i=0;i<p.length;i+=2){
   box[0]=min(box[0],p[i]);box[1]=min(box[1],p[i+1])
   box[2]=max(box[2],p[i]);box[3]=max(box[3],p[i+1])
  }
  const river=name==='Mattawa River'
  waters.push({name,id:waters.length,area,box,rings,kind:river?'River':'Lake',
   level:name==='Long Lake'?16.5:pool.level,deep:river?3.4:7,levels:null,fish:pool.fish})
 }
}
// The survey splits waterbodies at these two lines. They change the
// name found by the winding test, but must never raise a bank.
export const waterJoin=(x,z,u,v)=>x>50000&&(
 min(x,u)===50009.5&&max(x,u)===50013.25&&min(z,v)===-8479.25&&max(z,v)===-8321.75||
 min(x,u)===52012.5&&max(x,u)===52022.25&&min(z,v)===-7604.25&&max(z,v)===-7583.5)
