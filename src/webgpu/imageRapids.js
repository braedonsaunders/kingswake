import {DoubleSide,NormalBlending} from 'three/webgpu'
import {Fn,vec2,vec3,vec4,mix,smoothstep,dot,normalize,cross,max,attribute,positionView,
 cameraViewMatrix,positionPrevious,positionGeometry,uv} from 'three/tsl'
import {painted,inputs} from './water.js'
import {frothAt} from './waterFoam.js'
import {frames} from './places.js'
import {sprayMaterial} from './imageDrops.js'

export function current(u){
 const m=painted('Chaudière • standing waves',{transparent:true,side:DoubleSide,forceSinglePass:true,depthWrite:false})
 const {day,storm,air,lightDir,turbulence}=inputs(u,'day storm air lightDir turbulence'),{suds}=frothAt(u)
 const rush=attribute('rush','vec3'),clock=frames(u.time),place=uv()
 function rise(t){
  const phase=place.x.mul(3.91).add(place.y.mul(2.37).sin()).sub(t.mul(9.817477))
  const wind=phase.sin().mul(.57).add(phase.mul(1.5).add(place.y.mul(5)).sin().mul(.35),place.x.mul(13.3).add(place.y).sub(t.mul(24.543693)).sin().mul(.22))
  return positionGeometry.add(vec3(0,rush.z.mul(rush.y.mul(.116).add(.041),wind),0))
 }
 m.positionNode=Fn(()=>{positionPrevious.assign(rise(clock.y));return rise(clock.x)})()
 m.outputNode=Fn(()=>{
  const q=place.mul(vec2(.57,1.03)),drift=k=>vec2(clock.x.mul(k),0)
  const warp=turbulence.sample(q.mul(.128).sub(drift(.1640625))).rg.sub(.5)
  const eddy=turbulence.sample(q.mul(.35).add(warp.mul(.26)).sub(drift(.46875))).rg.sub(.5)
  const ribbons=turbulence.sample(q.mul(vec2(.084,.61)).add(warp.mul(.28)).sub(drift(.109375))).b
  const amount=rush.y.mul(ribbons.mul(.53).add(.66)).add(warp.x.mul(.92),eddy.y.mul(.76))
  const bubbles=suds(q.add(warp.mul(.67),eddy.mul(.25)),drift(-.375),amount)
  // Each standing wave spills into the darker trough downstream.
  // Keep fine threads running on after the dense white lip breaks up.
  const cords=turbulence.sample(q.mul(vec2(.23,1.91)).sub(drift(.34375)).add(warp.mul(.34))).g
  const lip=smoothstep(.04,.33,rush.x).mul(smoothstep(.23,.75,rush.y))
  const froth=bubbles.mul(.56).add(smoothstep(.4,1.25,amount).mul(.51),lip.mul(.25),smoothstep(.41,.84,cords).mul(rush.y,.38)).saturate()
  const flat=normalize(cross(positionView.dFdx(),positionView.dFdy())),eye=normalize(positionView.negate())
  const n=normalize(dot(eye,flat).lessThan(0).select(flat.negate(),flat).add(vec3(warp.x.add(eddy.x),eddy.y,warp.y).mul(.56)))
  const light=cameraViewMatrix.mul(vec4(lightDir,0)).xyz,shine=dot(eye.negate().reflect(n),light).saturate().pow(42)
  const fresnel=max(0,dot(eye,n)).oneMinus().pow(3)
  const water=mix(vec3(.011,.026,.023),vec3(.074,.124,.08),amount.mul(.85).add(warp.y).saturate()).add(vec3(.32,.41,.47).mul(fresnel),shine.mul(.7))
  const foam=vec3(.76,.8,.77).mul(dot(n,light).mul(.26).add(.81,eddy.x.mul(.4),cords.sub(.5).mul(.34)))
  const col=mix(water,foam,froth).mul(mix(vec3(.066,.107,.173),vec3(1),day),storm.mul(.36).oneMinus())
  const alpha=rush.z.mul(froth.mul(.72).add(.36,rush.x.mul(1.65)).saturate())
  alpha.lessThan(.025).discard()
  return vec4(mix(col,air,smoothstep(140,690,positionView.length())),alpha)
 })()
 return m
}

export function spindrift(u){
 const {day}=inputs(u,'day')
 return sprayMaterial('Rapids spray',u.time,(time,at,launch)=>{
  const t=time.mul(launch.x.mul(48).floor().div(64).add(1.25)).add(launch.z).fract()
  const point=at.add(vec3(launch.x.sub(1.5),launch.y.mul(2.78,t.oneMinus()),launch.x.add(.55)).mul(t))
  return {point,light(range){
   const fade=t.mul(3.14159).sin().mul(smoothstep(35,115,range).oneMinus())
   return [launch.z.mul(launch.z,61).add(11).mul(fade).div(max(.75,range)).clamp(1,9),fade]
  }}
 },(fade,q)=>vec4(vec3(.83,.92,.97).mul(day.mul(.94).add(.06)),smoothstep(.04,1,q.mul(vec2(2.6,1)).length()).oneMinus().mul(fade,.35)),{width:3,blending:NormalBlending})
}

export function pot(sea){
 const {time,day,turbulence,horizon}=inputs(sea,'time day turbulence horizon'),p=uv().sub(.5)
 const waves=turbulence.sample(p.mul(.5).add(time.mul(vec2(.01953125,-.0234375)))).r.sub(.5)
 const n=turbulence.sample(p.mul(1.8).add(waves.mul(.07)).sub(time.mul(vec2(.0625,.0234375)))).gb.sub(.5)
 const glint=smoothstep(.24,.57,n.y.sub(n.x.mul(.41)).add(waves.mul(.5))),edge=smoothstep(.37,.52,p.length()).oneMinus()
 const pool=vec3(.018,.052,.044).mul(waves.add(.6),day.add(.17))
 const m=painted('Kettle pools')
 m.outputNode=vec4(pool.add(horizon.mul(n.x.mul(.022).add(.053,glint.mul(.14),waves.mul(.074)))).mul(edge.mul(.73).add(.27)),1)
 return m
}
