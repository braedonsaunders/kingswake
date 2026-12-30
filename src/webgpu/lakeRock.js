import {MathUtils,Vector4} from 'three/webgpu'
import {If,cameraPosition,dot,fract,length,min,smoothstep,uniform,vec2} from 'three/tsl'

// The bank and its loose stones share the phase of the last breaker.
// Carry just two vectors into their materials, without another sampler.
const coast=uniform(new Vector4(0,0,0,0)),clock=uniform(new Vector4())
const {smoothstep:ramp}=MathUtils
const tau=2*Math.PI
export function rockWash(sea,u,exposure){
 const w=u.swash.value
 const force=Math.max(ramp(u.airflow?.value.w??u.storm.value,.25,.85),ramp(u.seaPower.value,.76,1))
 // The spray needs a breaking sea. The rock below it gets wet even
 // in a few centimetres of chop, and a passing ripple runs up a ledge.
 const lap=.028*ramp(sea.speed,1,6)+Math.min(.38,sea.height*.93)*(.36+.64*exposure)
 const wave=(lap+(1-lap)*ramp(sea.height,.14,.66)*force*exposure)*(1-ramp(u.iceLevel?.value||0,.02,.1))
 coast.value.set(-Math.sin(sea.direction),Math.cos(sea.direction),wave,u.sets.value)
 clock.value.copy(w)
}

export function runoff(at,normal,mid,needles,mark){
 const result=mark.toVar()
 If(coast.z.greaterThan(.01).and(at.y.lessThan(coast.z.mul(3.2).add(.13))).and(at.y.greaterThan(0)),()=>{
  const p=at.xz.sub(cameraPosition.xz)
  const side=smoothstep(-.24,.55,dot(normal.xz,coast.xy)).mul(.81).add(.19)
  const hit=coast.z.mul(side,smoothstep(24,48,length(p)).oneMinus()).toVar()
  // Start lifting before the shore peak at 1.3 radians. The thin
  // leading edge climbs fast and splits into rivulets on the way down.
  const along=clock.z.add(dot(p,vec2(.13,.21)))
  const cross=clock.w.add(dot(p,vec2(.72,-.46)))
  const phase=clock.x.add(along,along.mul(2.4).sin().mul(.47),cross.sin().mul(.31)).sub(.62)
  const age=fract(phase.div(tau)).mul(tau).div(clock.y.max(1)).toVar()
  const group=coast.w.add(along.mul(.4)).sin().mul(.28).add(.92)
  const crack=needles.g.sub(.5).mul(.51).add(mid.r.sub(.5).mul(.48))
  const reach=hit.mul(group,crack.add(1.96)).toVar()
  const drain=smoothstep(.34,2.24,age.add(crack)).toVar()
  const head=reach.mul(smoothstep(0,.4,age),drain.oneMinus())
  const edge=at.y.add(crack.add(needles.r.sub(.5).mul(.21)).mul(hit.mul(.82).add(.18)))
  const width=hit.mul(.096).add(.018)
  const front=head.sub(edge).div(width).toVar()
  const film=smoothstep(-1,1,front).mul(smoothstep(.33,.72,needles.b.add(crack)),drain.oneMinus())
  const line=smoothstep(.2,1.42,front.abs()).oneMinus().mul(needles.r.mul(.56).add(.44))
  const shine=line.mul(.6).add(film.mul(.41)).mul(smoothstep(0,.14,age),smoothstep(1.22,2.26,age).oneMinus(),smoothstep(0,.17,hit).sqrt())
  // Water leaves a dark stain even in the pause between sets.
  const stain=reach.mul(.36).add(hit.mul(1.04))
  const wet=smoothstep(-.25,.23,stain.sub(edge)).mul(hit)
  result.assign(min(mark,wet.mul(-.54)).add(shine))
 })
 return result
}
