import {PlaneGeometry,Vector4,DoubleSide} from 'three/webgpu'
import {Fn,attribute,positionGeometry,positionLocal,positionWorld,cameraPosition,modelWorldMatrix,uniform,texture,uniformArray,vec2,vec3,vec4,float,mat3,smoothstep,mix,sin,cos,abs,normalize,dot,reflect,refract,max,min,floor} from 'three/tsl'
import {inputs,painted} from './water.js'
import {yard,hash} from '../shipwright.js'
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
 // Use the same boards, grain offsets and seams as openBoat. Looking
 // through the actual deck as well would leave a second, straight seam.
 const deck=yard().deck.map,wood=texture(deck)
 const boards=uniformArray(Array.from({length:12},(_,i)=>{
  const k=i-6
  return new Vector4(hash(k),Math.floor(hash(k,5)*13),.68+.3*hash(k,2),0)
 }))
 const t=flow.w,tilt=flow.yz,edge=attribute('uv','vec2')
 // Positive head is the low side. Short ripples travel into the low
 // ribs, then a weaker reflected train crosses them on the way back.
 const phase=p=>vec3(dot(p,vec2(18,7)).sub(t.mul(8)),dot(p,vec2(-24,11)).sub(t.mul(9)),dot(p,vec2(8,-33)).sub(t.mul(11)))
 mat.positionNode=Fn(()=>{
  const p=positionGeometry,h=flow.x.add(dot(tilt,p.xz))
  const a=sin(phase(p.xz)),wave=dot(a,vec3(.005,.004,.003)).add(sin(dot(p.xz,tilt).mul(53).sub(t.mul(4))).mul(.014))
  const rise=h.add(wave).clamp(-.045,.218).add(edge.y.mul(.053))
  return vec3(p.x.add(p.y.mul(rise)),rise.add(.1),p.z)
 })()
 mat.outputNode=Fn(()=>{
  const p=positionLocal.xz,a=cos(phase(p)),k=tilt.mul(cos(dot(p,tilt).mul(53).sub(t.mul(4))).mul(.83))
  const r=turbulence.sample(p.mul(.92).add(vec2(.12,-.16).mul(t))).level(.3).rg.sub(.5)
  const slope=vec2(dot(a,vec3(.09,-.096,.024)),dot(a,vec3(.035,.044,-.099))).add(k,tilt,r.mul(.4))
  const level=normalize(vec3(slope.x.negate(),1,slope.y.negate())).toVar()
  const turn=mat3(modelWorldMatrix),eye=normalize(cameraPosition.sub(positionWorld)).mul(turn)
  const bounced=reflect(eye.negate(),level).toVar(),ray=turn.mul(bounced)
  const depth=max(.001,positionLocal.y.sub(.1))
  const down=refract(eye.negate(),level,.75)
  const bed=p.add(down.xz.mul(depth.div(max(.25,down.y.negate()))))
  const board=bed.x.div(.155),f=board.fract(),row=boards.element(floor(board).add(6).clamp(0,11).toInt())
  const uv=vec2(bed.y.div(1.8).add(row.x),row.y.add(.07,f.mul(.86)).div(13))
  const grain=wood.sample(uv.mul(vec2(deck.repeat.x,deck.repeat.y))).rgb
  const seam=smoothstep(.02,.057,min(f,f.oneMinus()))
  const deep=smoothstep(.003,.155,depth).sqrt()
  const floorLight=mix(vec3(.46,.37,.255),vec3(.055,.078,.062),deep)
  const bottom=grain.mul(floorLight,day,row.z,seam.mul(.94).add(.06))
  // Where the ray clears the side or the next thwart it returns a
  // patch of moving sky. The high side and the rower cut dark furrows.
  const rise=max(.08,bounced.y)
  const over=p.add(bounced.xz.mul(float(.52).sub(positionLocal.y).div(rise)))
  const side=smoothstep(.59,.79,abs(over.x)).oneMinus()
  const seat=min(abs(over.y.add(.97)),min(abs(over.y.sub(.55)),abs(over.y.sub(1.48))))
  const open=side.mul(smoothstep(.092,.18,seat),smoothstep(.1,.38,bounced.y))
  const cloud=turbulence.sample(ray.xz.mul(.65).add(t.mul(.005))).level(1).b
  const vaultLight=vault(ray),grey=dot(vaultLight,vec3(.25,.61,.14))
  const silver=mix(grey.mul(vec3(.73,.9,1.04)),vaultLight,.46)
  const sky=silver.mul(mix(.33,1.69,smoothstep(.35,.65,cloud)))
  const facing=dot(eye,level).saturate().oneMinus()
  const bow=smoothstep(.03,.66,eye.z)
  const shine=facing.pow(2).mul(.87).add(bow.mul(.45),.108).mul(deep.mul(.44).add(.56)).saturate()
  const rim=abs(edge.x),wet=smoothstep(0,.1,edge.y)
  const gleam=max(0,dot(lightDir,ray)).pow(145).mul(storm.oneMinus())
  const glint=smoothstep(.33,.51,abs(slope.x.add(slope.y))).mul(smoothstep(.5,.69,cloud),day)
  const reflected=sky.mul(shine).add(radiance.mul(gleam),vec3(.61,.74,.81).mul(glint))
  const dark=vec3(.008,.006,.003).mul(day)
  const water=bottom.add(reflected.mul(open),dark).mul(smoothstep(.916,1,rim).mul(-.54).add(1))
  const opacity=mix(mix(.88,1,deep),edge.y.oneMinus().mul(.81),wet)
  return vec4(mix(water,dark,wet),opacity)
 })()
 return mat
}
