import {positionGeometry,varying,vec2,vec3,mix,smoothstep} from 'three/tsl'
import {noise} from './lightField.js'
import {anchored} from './land.js'
import {runoff} from './lakeRock.js'

// Feet polish the way up from the quay. The rougher stones along
// the sides keep a little moss and catch straw from passing carts.
export function cobbles({colour,at,normal,tracks,ground=anchored(at),street=varying(positionGeometry.x)}){
 const {uv}=ground
 const wear=noise.sample(uv(.073)),grit=noise.sample(uv(.51))
 const pass=smoothstep(.41,2.48,street.add(wear.r.sub(.5).mul(2.6),grit.g.mul(.21)).abs()).oneMinus()
 const up=smoothstep(.37,.89,normal.y)
 const path=pass.mul(up)
 // Wheel tracks wander together. Scour cuts through the polish on
 // the shoulders of each rut. The middle of a rut holds rain longer.
 const wheel=street.add(wear.r.sub(.5).mul(.68),grit.r.sub(.5).mul(.09)).abs().sub(.84).abs()
 const traffic=up.mul(smoothstep(.3,.59,wear.g.add(grit.g.mul(.18))))
 const rut=smoothstep(.046,.132,wheel).oneMinus().mul(traffic)
 if(tracks)tracks.assign(rut.mul(.61).add(path.mul(.16)))
 const lip=smoothstep(.08,.145,wheel).mul(smoothstep(.145,.24,wheel).oneMinus(),traffic)
 const gap=smoothstep(.14,.48,colour.g).oneMinus()
 const moss=smoothstep(.46,.69,wear.b.add(grit.g.sub(.5).mul(.53))).mul(gap.mul(.74).add(.26),path.mul(.94).oneMinus())
 const face=colour.mul(wear.r.mul(.69).add(.56,grit.r.sub(.5).mul(.48),path.mul(.14),rut.mul(-.43),lip.mul(.12)))
 const green=mix(face,face.mul(vec3(.38,.69,.22)).add(vec3(.008,.014,.004)),moss.mul(.97))
 // A straw is thinner than a pixel beyond the first few metres.
 const straw=noise.sample(uv(vec2(.132,2.05)).add(uv(vec2(-.61,.034)).yx))
 const chaff=smoothstep(.69,.84,straw.g).mul(smoothstep(.55,.68,wear.g),up,path.mul(.77).oneMinus())
 return mix(green,vec3(.56,.357,.122),chaff.mul(.67))
}
// The same wash reaches the pale bathing steps.
// Water soaks the porous courses above it in broken green-grey patches.
export function lakeFoot({colour,normal,at,ground=anchored(at)}){
 const {near,uv}=ground
 const broad=noise.sample(uv(.087)),fine=noise.sample(uv(.83,near.yy.mul(.45)))
 const height=near.y.add(broad.g.sub(.5).mul(.62),fine.r.sub(.5).mul(.17))
 const weed=smoothstep(.51,.78,fine.g.mul(.61).add(broad.r.mul(.39))).mul(smoothstep(.32,1.14,height).oneMinus())
 const wet=runoff(at,normal,broad,fine,smoothstep(.16,.65,height).oneMinus().mul(-.58))
 return mix(colour,colour.mul(vec3(.46,.63,.28)),weed).mul(wet.add(1))
}
// Foot traffic polishes the sawn planks. Keep their grain without
// turning every fibre away from the sun at a low angle.
export function landing({at,colour,normal,ground=anchored(at),street=varying(positionGeometry.x)}){
 const wear=noise.sample(ground.uv(.114))
 const pass=smoothstep(.32,2.58,street.add(wear.r.sub(.5)).abs()).oneMinus()
 const bleach=wear.g.mul(.25).add(.105,pass.mul(.14)).mul(normal.y.max(0))
 return mix(colour,vec3(.6,.61,.59),bleach)
}
export function trodden({rough,normal,street=varying(positionGeometry.x)}){
 const path=smoothstep(.4,2.3,street.abs()).oneMinus()
 return rough.mul(path.mul(normal.y.max(0),.39).oneMinus())
}
