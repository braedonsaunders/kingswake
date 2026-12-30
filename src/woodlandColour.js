import {crownWidth} from './crowns.js'
import {Vector3,Color} from 'three/webgpu'
import {uniformArray,uniform,int,vec3,mix,smoothstep} from 'three/tsl'
import {field} from '../shared/grove.js'

// A measured crown includes its outer sprays. Fit the occupied span
// of the sheet and keep the same width down to the individual boughs.
export function spread(n){
 // Young open-grown pines keep broad skirts almost to the ground.
 if(n.young)return 1.65
 return n.diameter?Math.min(1.38,Math.max(.54,n.diameter/(1.82*crownWidth[n.form]*n.s))):1
}

// lakeEdge stops at 36 m. Sample the next bank of cells for the
// second rank of shore trees, keeping the inland forest at one card.
export function shoreLeaders(c,n){
 if(!n.diameter||n.height<6||n.form%4!==0)return false
 const {x,z}=n
 if(!c.nearLake(x,z))return false
 const edge=c.lakeEdge
 return edge(x,z)<36||edge(x-32,z)<32||edge(x+32,z)<32||edge(x,z-32)<32||edge(x,z+32)<32
}

// Multipliers for the photographed sprays, in treeNames order. The old white
// pine and the younger red pine have the same olive cast in the sun.
export const summer=[
 [1.29,1.16,.84],[1.42,1.38,.69],[1.4,1.36,.7],[.82,.83,1.48],
 [1.21,1.12,.91],[1.18,.97,1.19],[1.12,.93,1.23],[.88,.85,1.39],
 [1.24,.97,.92],[1.09,.97,1.33],[1.09,.92,1.21],[.94,.88,1.27],
 [1.25,1.09,.8],[1.36,.87,1.08],[1.06,.95,1.26],[1.03,.94,1.22]
]
// One slow change across a slope. The quicker one belongs to the individual
// stem and travels with its angle, even on the small islands in the skyline.
export function treeTone(n){
 const shade=field(n.x*.011+9,n.z*.013)
 return n.stand==='burn'&&n.form===13?.22+.1*shade:.69+.48*shade
}
export const rustAngle=2*2*Math.PI/255
const dyes=uniformArray(summer.map(rgb=>new Vector3(...rgb)))
// A stem keeps a share of the colour of its neighbours. The stand's
// light level is already in the portrait, including on small islands.
export function treeDye(form,angle,tone){
 const amber=angle.mul(4).sin().mul(.74).add(tone.sub(.93).mul(2.35))
 // Orientation survives every level, even the byte in the aerial view.
 // Use it to keep a few rusty crowns on the same pines at any distance.
 const pine=form.mod(4).equal(0)
 const live=dyes.element(int(form.clamp(0,15))).mul(vec3(.29,.11,-.21).mul(amber,pine.select(.44,.56)).add(1))
 return pine.and(angle.lessThan(rustAngle)).select(vec3(1.58,.9,.68),live)
}
export const greenForm=form=>form.equal(5).or(form.equal(6)).select(form.sub(4),form)

// The last true boughs and the portraits of them share the same seasons.
export function winterDye(dye,hard,frost){
 return mix(dye,vec3(1.48,.83,.72),hard.select(frost.y,0))
}
// Multipliers on the summer sheets. The stronger the red in the
// sugar bush, the less green survives in its autumn orange.
export const autumn={
 1:[4.4,1.33,.34],2:[5.32,.59,.28],5:[4.24,1.21,.25],6:[5.57,.22,.33],
 9:[4.18,1.52,.38],10:[3.63,.54,.41],14:[3.67,.93,.37],15:[4.63,1.48,.36]
}
const fall=uniformArray(summer.map((_,i)=>new Vector3(...(autumn[i]||[1,1,1]))))
export function distantDye(form,hard,frost,tone){
 const maple=form.equal(2).select(tone.sub(.93).mul(1.92),0)
 const hue=fall.element(int(form)).add(vec3(0,maple,0))
 const late=form.equal(15).select(smoothstep(.74,1,frost.x),frost.x)
 const dye=mix(vec3(1),hue,late)
 return dye.mul(hard.select(vec3(.33,.45,.08).mul(frost.w).add(1),vec3(.5,.17,.72).mul(frost.z).add(1)))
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
