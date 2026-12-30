import {Vector2} from 'three/webgpu'
import {Fn,float,uniform,vec2,vec3,mix,smoothstep,referenceAttribute,positionPrevious,screenCoordinate} from 'three/tsl'

export const live=source=>uniform(source.value).onFrameUpdate(()=>source.value)

// Shadow and colour draws share one pair of times. A clock can be written
// more than once between two renders.
const times=new WeakMap()
export function frames(source){
 if(!times.has(source)){
  const pair=new Vector2(source.value,source.value)
  times.set(source,uniform(pair).onFrameUpdate(()=>pair.set(source.value,pair.x)))
 }
 return times.get(source)
}

export function moving(clock,sample){
 const time=frames(clock)
 return Fn(builder=>{
  if(builder.needsPreviousData())positionPrevious.assign(sample(time.y))
  return sample(time.x)
 })()
}

// Crowded geometries keep the matrices in storage, just as three does for
// the actual instance transform. Wind and footfalls are in world space.
export const matrix=()=>referenceAttribute('instanceMatrix','mat4')
export function localDrift(m,d){
 const axis=i=>m.element(i).xyz
 const along=v=>d.dot(v).div(v.dot(v).max(1e-10))
 return vec3(along(axis(0)),along(axis(1)),along(axis(2)))
}
export const whim=p=>{
 const h=p.xyx.mul(.1031).fract(),q=h.add(h.dot(h.yzx.add(33.33)))
 return q.x.add(q.y).mul(q.z).fract()
}
export function gone(own,lo,hi,soft,range){
 const a=mix(lo,float(hi).sub(soft),own)
 return smoothstep(a,a.add(soft),range)
}
export function stipple(phase){
 const p=screenCoordinate.floor(),v=p.mul(.5).floor().xyx.mul(vec3(.1031,.103,.0973)).fract()
 const h=v.add(v.dot(v.yzx.add(33.33)))
 return phase.add(p.mod(2).dot(vec2(.5,.25)),h.x.add(h.y).mul(h.z)).fract()
}
export function surveyCut(point,survey,eye){
 const q=eye.xz.sub(survey.xy),p=point.sub(survey.xy),t=q.dot(p).div(q.dot(q).max(.0001)).clamp()
 return survey.z.lessThanEqual(0).select(0,smoothstep(survey.z.mul(.77),survey.z.add(1),p.sub(q.mul(t)).length()).oneMinus())
}
export function sway(p,height,time){
 return p.dot(vec2(.172,-.133)).sub(time.mul(1.27)).sin().mul(.46)
  .add(.38,p.dot(vec2(.28,.073)).sub(time.mul(2.03)).sin().mul(.19)).mul(height,height,.00076)
}
export function parted(point,height,eye,walk){
 const off=point.sub(eye.xz),cross=vec2(walk.y.negate(),walk.x),side=off.dot(cross)
 return cross.mul(side.sign(),smoothstep(0,.12,side.abs()),side.abs().oneMinus().add(.02).max(0),
  smoothstep(.25,1.45,off.length()).oneMinus(),smoothstep(.05,1.5,height))
}
