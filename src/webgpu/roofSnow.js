// How snow lies on a roof, a quay, a bridge or a stone. The season asks for
// one of these at a time, the shared program for whichever a thing needs.
import {Fn,If,float,vec2,vec3,mix,smoothstep,positionWorld} from 'three/tsl'
import {noise,shelter} from './lightField.js'
import {anchored} from './land.js'

// Cloth and flat boards share the shelter test used on rails and crates.
// Test at the surface, so a roof itself still takes snow.
const exposed=()=>shelter(positionWorld.add(vec3(0,.12,0))).x
// The sum goes in from outside, where the season check can follow it.
const sheltered=Fn(([fall])=>{
 const cover=fall.toVar()
 If(cover.greaterThan(0),()=>{cover.mulAssign(exposed())})
 return cover
})
export const slope=(face,snow)=>sheltered(smoothstep(.14,.66,face.y).mul(smoothstep(.015,.68,snow)))

// The two ends of an ice tooth meet at the eave until the first freeze.
export const tooth=coord=>coord.x.lessThan(-100)
export function slates({face,coord,cloth,snow}){
 const cool=smoothstep(.54,1.2,coord.length().add(coord.y.mul(6).sin().mul(.12)))
 const cover=smoothstep(.055,.43,face.y).mul(smoothstep(.015,.52,snow)).toVar()
 // A thin dusting stays in the joints after a sheet slides off.
 // Turn the larger patches across the courses of slate so the
 // texture's grid doesn't draw vertical stripes down every hip.
 If(snow.greaterThan(.02).and(face.y.greaterThan(.01)).and(face.y.lessThan(.43)),()=>{
  const p=cloth.mul(vec2(.58,.43))
  const q=vec2(p.x.mul(.8).add(p.y.mul(.6)),p.y.mul(.8).sub(p.x.mul(.6)))
  const bank=noise.sample(q.add(coord.yx.mul(.037),positionWorld.y.mul(.021))).level(1)
  const sheet=bank.r.mul(.6).add(bank.b.mul(.28),bank.g.mul(.12),face.y.mul(.24))
  const hold=smoothstep(.26,.76,sheet).mul(.73).add(.095).mul(smoothstep(.06,.88,snow))
  cover.assign(cover.max(hold))
 })
 return tooth(coord).select(1,cover.mul(cool))
}
export function trail(coord){
 const path=coord.x.add(coord.y.mul(.89).sin().mul(.13),coord.y.mul(4.6).sin().mul(.045))
 return smoothstep(.02,.51,path.abs().sub(.28).abs()).mul(.59).add(.41)
}
export const wheels=coord=>smoothstep(.1,.36,coord.x.abs().sub(.79).abs()).mul(.58).add(.42)

// A ragged edge below the crown of a stone or the round of a rail.
// A crate inside the shop is dry, even if it shares a batch with the quay.
export const ragged=(face,snow,stone,ground)=>Fn(()=>{
 const amount=float(0).toVar()
 If(snow.greaterThan(.005).and(face.y.greaterThan(-.15)),()=>{
  const {uv}=ground||anchored(positionWorld)
  const speck=noise.sample(uv(.34,positionWorld.y.mul(.51))).level(1).g.sub(.5)
  const open=exposed()
  const lip=smoothstep(.04,.45,face.y.add(speck.mul(.53)))
  const dry=stone?smoothstep(.02,.18,positionWorld.y):1
  amount.assign(lip.mul(open,dry,smoothstep(.01,.68,snow)))
 })
 return amount
})()
export const flakes=colour=>colour.g.mul(.7).min(.09).add(.94)
export const whiten=(colour,flake,dust)=>mix(colour,vec3(.96,.965,.97).mul(flake),dust.mul(.965))
