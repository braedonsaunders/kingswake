import {Vector3} from 'three/webgpu'
import {Fn,If,Loop,Break,uniformArray,uniform,renderGroup,float} from 'three/tsl'
import {roundOf,elapsed,wick,morning,limit} from '../shared/lamplighter.js'
export const lamplit={value:1}
export function burnLamps(day,indoors){lamplit.value=indoors?1:1-Math.min(1,Math.max(0,day-.3)/.55)}
// The same world coordinates for the wick, the halo, the glass and the pool
// on the paving. A ship alongside has her own lanterns.
const street={value:Array.from({length:limit},()=>new Vector3())},reach=uniform(0).setGroup(renderGroup)
export const kindled={street,reach}
export function lightStreet(d,time){
 reach.value=0;if(!d)return
 const h=(time%2400+2400)%2400,q=roundOf(d),t=elapsed(q,h)
 for(const l of q.legs)street.value[reach.value++].set(l.glass.x,l.glass.z,wick(t-l.at,morning(h)))
}
export function burning(x,z){
 for(let i=0;i<reach.value;i++){
  const v=street.value[i];if((x-v.x)**2+(z-v.y)**2<.12)return v.z
 }
 return 1
}
const lamps=uniformArray(street.value,'vec3').setGroup(renderGroup)
export const lampBurns=Fn(([w])=>{
 const lit=float(1).toVar()
 Loop(limit,({i})=>{
  If(float(i).greaterThanEqual(reach),()=>{Break()})
  const lamp=lamps.element(i),d=w.xz.sub(lamp.xy)
  If(d.dot(d).lessThan(.12),()=>{lit.assign(lamp.z);Break()})
 })
 return lit
})
export const lampGLSL=`uniform vec3 lampStreet[${limit}];
 uniform int lampReach;
 float lampBurns(vec3 w){
  for(int i=0;i<lampReach;i++){
   vec2 q=w.xz-lampStreet[i].xy;
   if(dot(q,q)<.12)return lampStreet[i].z;
  }
  return 1.;
 }
`
