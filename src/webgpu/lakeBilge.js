import {PlaneGeometry,Vector4,DoubleSide} from 'three/webgpu'
import {Fn,attribute,positionGeometry,positionLocal,positionWorld,cameraPosition,modelWorldMatrix,uniform,vec2,vec3,vec4,float,mat3,smoothstep,mix,sin,cos,abs,normalize,dot,reflect,max,exp} from 'three/tsl'
import {inputs,painted} from './water.js'
import {skyLight} from './waterSky.js'

// The last strip on either side turns up against the planking. Follow
// the actual flare of the hull from the floor to the underside of the seat.
export function floorWater(o){
 const g=new PlaneGeometry(2,2,34,72),p=g.attributes.position,uv=g.attributes.uv
 for(let i=0;i<p.count;i++){
  const t=-p.getY(i)*.89,x=p.getX(i)*17/16,side=Math.max(-1,Math.min(1,x))
  const width=o.within(t,o.floor,-.021),high=o.within(t,o.floor+.22,-.021)
  uv.setXY(i,side,Math.max(0,Math.abs(x)-1)*16)
  p.setXYZ(i,side*width,side*(high-width)/.22,t*o.half)
 }
 return g
}
export function bilgeMaterial(u){
 const mat=painted('Water in the skiff',{transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true})
 const flow=uniform(new Vector4()).onObjectUpdate(({object})=>object.flow)
 const {day,lightDir,radiance,turbulence,storm}=inputs(u,'day lightDir radiance turbulence storm')
 const {vault}=skyLight(u)
 const t=flow.w,tilt=flow.yz,edge=attribute('uv','vec2')
 // Positive head is the low side. Short ripples travel into the low
 // ribs, then a weaker reflected train crosses them on the way back.
 const phase=p=>vec3(dot(p,vec2(18,7)).sub(t.mul(8)),dot(p,vec2(-24,11)).sub(t.mul(9)),dot(p,vec2(8,-33)).sub(t.mul(11)))
 mat.positionNode=Fn(()=>{
  const p=positionGeometry,h=flow.x.add(dot(tilt,p.xz))
  const a=sin(phase(p.xz)),wave=dot(a,vec3(.005,.004,.003)).add(sin(dot(p.xz,tilt).mul(53).sub(t.mul(4))).mul(.014))
  const rise=h.add(wave).add(edge.y.mul(.087)).clamp(-.045,.215)
  return vec3(p.x.add(p.y.mul(rise)),rise.add(.1),p.z)
 })()
 mat.outputNode=Fn(()=>{
  const p=positionLocal.xz,a=cos(phase(p)),k=tilt.mul(cos(dot(p,tilt).mul(53).sub(t.mul(4))).mul(.74))
  const r=turbulence.sample(p.mul(.92).add(vec2(.12,-.16).mul(t))).level(.3).rg.sub(.5)
  const slope=vec2(dot(a,vec3(.09,-.096,.024)),dot(a,vec3(.035,.044,-.099))).add(k,tilt,r.mul(.28))
  const n=normalize(mat3(modelWorldMatrix).mul(vec3(slope.x.negate(),1,slope.y.negate())))
  const eye=normalize(cameraPosition.sub(positionWorld)),ray=reflect(eye.negate(),n)
  const cloud=turbulence.sample(ray.xz.mul(.42).add(t.mul(.005))).level(1).b
  // Most of the reflected hemisphere is shaded by the high sides.
  // Only the broken strip over the gunwale catches the open sky.
  const vaultLight=vault(ray),grey=dot(vaultLight,vec3(.25,.61,.14))
  const silver=mix(grey.mul(vec3(.82,.94,1)),vaultLight,.19)
  const open=smoothstep(.21,.57,ray.y.sub(abs(ray.x).mul(.17)))
  const sky=silver.mul(mix(.15,.86,smoothstep(.34,.63,cloud)),open)
  const gleam=max(0,dot(lightDir,ray)).pow(145).mul(storm.oneMinus())
  const fresnel=dot(eye,n).saturate().oneMinus().pow(3)
  const rim=abs(edge.x),side=smoothstep(.91,1,rim)
  const rib=p.y.div(2.25).add(.86).mul(11/1.68).add(.5).fract().sub(.5).abs()
  const line=exp(rim.sub(1).mul(126)).add(exp(rib.mul(-23)).mul(side))
  const shine=day.mul(.4).add(.019).mul(smoothstep(.27,.67,cloud))
  // Bend the seams beneath the ripples on the same spacing as the boards.
  const depth=max(.001,positionLocal.y.sub(.1))
  const plank=p.x.add(slope.x.mul(depth,.74)).div(.155).fract()
  const seam=smoothstep(.012,.061,float(.5).sub(abs(plank.sub(.5))))
  const bottom=vec3(.057,.047,.03).mul(day,seam)
  const glint=smoothstep(.28,.45,abs(slope.x.add(slope.y))).mul(shine)
  const water=sky.mul(fresnel.mul(.82).add(.48)).add(bottom,radiance.mul(gleam),vec3(.78,.91,1).mul(shine.mul(line).add(glint)))
  const wet=smoothstep(0,.09,edge.y),dark=vec3(.009,.006,.002).mul(day)
  const opacity=mix(float(.73).add(fresnel.mul(.21)),float(.78).mul(edge.y.oneMinus()),wet)
  return vec4(mix(water,dark,wet),opacity)
 })()
 return mat
}
