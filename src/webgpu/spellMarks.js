import {Vector4} from 'three/webgpu'
import {uniform,If,smoothstep,vec3,mix} from 'three/tsl'

// Residual soot belongs to the surface it struck. No floating black
// sprite, lighting pass, or alteration to a player's property.
export const ashMark=uniform(new Vector4())
export const otherHour=uniform(0)
export const threshold=uniform(new Vector4())
export const heat=uniform(new Vector4())
export function singe(p,c){
 If(ashMark.w.greaterThan(0),()=>{
  const d=p.sub(ashMark.xyz),r=d.length()
  If(r.lessThan(.86),()=>{
   const grain=d.mul(vec3(37,57,39)).sin()
   const rough=r.add(grain.x.mul(.037),grain.y.mul(.027),grain.z.mul(.029))
   const stain=smoothstep(.12,.65,rough).oneMinus().mul(ashMark.w)
   c.assign(mix(c,c.mul(vec3(.14,.08,.06)),stain))
  })
 })
}
