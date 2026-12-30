import {MathUtils,Vector4} from 'three/webgpu'
import {If,cameraPosition,dot,fract,length,min,smoothstep,uniform,vec2} from 'three/tsl'

// The bank and its loose stones share the phase of the last breaker.
// Carry just two vectors into their materials, without another sampler.
const coast=uniform(new Vector4(0,0,0,0)),clock=uniform(new Vector4())
const {smoothstep:ramp}=MathUtils
const tau=2*Math.PI
export function rockWash(sea,u){
 const w=u.swash.value
 const force=Math.max(ramp(u.airflow?.value.w??u.storm.value,.25,.85),ramp(u.seaPower.value,.76,1))
 const wave=ramp(sea.height,.19,.61)*force*(1-ramp(u.iceLevel?.value||0,.02,.1))
 coast.value.set(-Math.sin(sea.direction),Math.cos(sea.direction),wave,u.sets.value)
 clock.value.copy(w)
}

export function runoff(at,normal,mid,needles,mark){
 const result=mark.toVar()
 If(coast.z.greaterThan(.01).and(at.y.lessThan(3.5)).and(at.y.greaterThan(0)),()=>{
  const p=at.xz.sub(cameraPosition.xz)
  const side=smoothstep(.02,.48,dot(normal.xz,coast.xy))
  const hit=coast.z.mul(side,smoothstep(21,33,length(p)).oneMinus())
  // At the waterline the swash reaches its peak at about 1.3 radians.
  // The foam climbs quickly, then gathers in the joints as it drains.
  const along=clock.z.add(dot(p,vec2(.13,.21)))
  const cross=clock.w.add(dot(p,vec2(.72,-.46)))
  const phase=clock.x.add(along,along.mul(2.4).sin().mul(.47),cross.sin().mul(.31)).sub(1.3)
  const age=fract(phase.div(tau)).mul(tau).div(clock.y.max(1)).toVar()
  const group=coast.w.add(along.mul(.4)).sin().mul(.28).add(.92)
  const crack=needles.g.sub(.5).mul(.51).add(mid.r.sub(.5).mul(.48))
  const reach=hit.mul(group,crack.add(1.96)).toVar()
  const head=reach.mul(smoothstep(0,.37,age),smoothstep(.36,2,age).oneMinus())
  const edge=at.y.add(crack,needles.r.sub(.5).mul(.21))
  const stream=smoothstep(-.14,.18,head.sub(edge)).mul(smoothstep(.28,.63,age))
  // Water leaves a dark stain even in the pause between sets.
  const stain=reach.mul(.36).add(hit.mul(1.04))
  const wet=smoothstep(-.25,.23,stain.sub(edge)).mul(hit)
  const gleam=stream.mul(smoothstep(.53,.78,needles.b.add(crack)),hit,.64)
  result.assign(min(mark,wet.mul(-.54)).add(gleam))
 })
 return result
}
