// How somebody flies who has been run down. The lake works out where they come
// to lie, and every machine throws the body so that it lands there.
const {min,hypot,abs,round,sin,cos,max}=Math
const G=13.5
export const flight=v=>{const s=min(17,v);return {along:.85*s,up:2.2+.12*s}}
export const reach=v=>{const {along,up}=flight(v);return along*(2*up/G+.1)*.92+.5}
// Heavier things are felt more. A horse goes round people if it can.
export const heft={wagon:1,carriage:1.1,buggy:.8,horse:.64}
export const blow=(kind,v)=>min(180,round((heft[kind]||0)*1.9*max(0,v-1.5)**2))
// Which way: along with what hit them, and out to the side they were on.
export function away(at,back,x,z){
 const s=sin(at.yaw)*back,c=cos(at.yaw)*back,rx=cos(at.yaw),rz=sin(at.yaw)
 const side=max(-1,min(1,((x-at.x)*rx+(z-at.z)*rz)/.9)),X=s+side*.5*rx,Z=-c+side*.5*rz,l=hypot(X,Z)||1
 return {x:X/l,z:Z/l,side:abs(side)>.05?Math.sign(side):1}
}
