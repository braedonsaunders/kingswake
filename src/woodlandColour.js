import {Vector3,Color} from 'three/webgpu'
import {uniformArray,uniform,int,vec3,mix,smoothstep} from 'three/tsl'
import {field} from '../shared/grove.js'

// Multipliers for the photographed sprays, in treeNames order. The blue in
// the needles is easily lost in the yellow light coming through a bough.
export const summer=[
 [1.04,.92,1.46],[1.13,.99,1.26],[1.07,.94,1.28],[.82,.83,1.48],
 [1.01,.91,1.38],[1.18,.97,1.19],[1.12,.93,1.23],[.88,.85,1.39],
 [.99,.91,1.29],[1.09,.97,1.33],[1.09,.92,1.21],[.94,.88,1.27],
 [1.05,.92,1.32],[1.36,.87,1.08],[1.06,.95,1.26],[1.03,.94,1.22]
]
// One slow change across a slope. The quicker one belongs to the individual
// stem and travels with its angle, even on the small islands in the skyline.
export function treeTone(n){
 const shade=field(n.x*.011+9,n.z*.013)
 return n.stand==='burn'&&n.form===13?.22+.1*shade:.78+.36*shade
}
const dyes=uniformArray(summer.map(rgb=>new Vector3(...rgb)))
export function treeDye(form,angle){
 return dyes.element(int(form.clamp(0,15))).mul(vec3(.21,.12,-.1).mul(angle.mul(4).sin()).add(1))
}
export const greenForm=form=>form.equal(5).or(form.equal(6)).select(form.sub(4),form)

// The last true boughs and the portraits of them share the same seasons.
export function winterDye(dye,hard,frost){
 return mix(dye,vec3(1.48,.83,.72),hard.select(frost.y,0))
}
export function distantDye(kind,hard,frost){
 const autumn=mix(vec3(1),kind.equal(1).select(vec3(4.3,1.15,.31),vec3(4.7,.47,.38)),frost.x)
 return hard.select(autumn.mul(vec3(.24,.4,0).mul(frost.w).add(1)),vec3(.5,.17,.72).mul(frost.z).add(1))
}
export function distantLeaf(rgb,frost){
 const c=rgb.add(vec3(-.88,.63,0).mul(rgb.r.sub(rgb.g.mul(.69)).max(0)))
 const light=c.dot(vec3(.38,.51,.11))
 return mix(mix(c,vec3(.84,1.48,.36).mul(light),frost.w.mul(2.7).min(1)),
  vec3(.64,1.08,.88).mul(light).add(smoothstep(.095,.32,light).mul(.24)),frost.z)
}

// The portraits are lit directly. Use the same lamps as nearby foliage.
function lamp(type,part){
 const value=new Color()
 return uniform(value).onRenderUpdate(({scene})=>{
  const light=scene.children.find(o=>o[type])
  return light?value.copy(light[part]).multiplyScalar(light.intensity):value.setScalar(0)
 })
}
export const sunlight=lamp('isDirectionalLight','color')
const soil=lamp('isHemisphereLight','groundColor'),sky=lamp('isHemisphereLight','color')
export const fill=t=>mix(soil,sky,t)
