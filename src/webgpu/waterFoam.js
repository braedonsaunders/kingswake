import {DepthTexture,FloatType} from 'three/webgpu'
import {uniformTexture,Fn,float,Loop,If,Break,max,sub,smoothstep,length,mix,mul,clamp,vec4} from 'three/tsl'
import {echoTrace} from '../light.js'
import {inputs} from './water.js'

// Rapids and foam follow the same marks on a river as on the lake.
export function frothAt(u){
 const {chutes,foamMap}=inputs(u,'chutes foamMap')
 const whitewater=Fn(([p])=>{
  const f=float(0).toVar()
  Loop(8,({i})=>{
   const c=chutes.element(i).toVar()
   If(c.w.lessThanEqual(0),()=>{
    Break()
   })
   f.assign(max(f,c.w.mul(sub(1,smoothstep(c.z.mul(.3),c.z,length(p.sub(c.xy)))))))
  })
  return f
 })
 const suds=Fn(([uv,drift,froth])=>{
  const a=foamMap.sample(uv.div(4).add(drift)).rgb.toVar()
  const b=foamMap.sample(uv.yx.div(8).sub(drift.yx.mul(.5))).rgb.toVar()
  const thick=smoothstep(.35,1,froth).toVar()
  const web=mix(max(a.r.mul(.8),b.g),max(max(a.b,b.b.mul(.9)),a.r.mul(.7)),thick).toVar()
  const edge=sub(1.02,mul(1.12,clamp(froth,0,1))).toVar()
  return smoothstep(edge,edge.add(.42),web.add(.08)).mul(smoothstep(0,.1,froth))
 })
 return {whitewater,suds}
}

// A history texture can change on every frame and after resizing.
export function reflections(u,steps){
 if(!steps)return ()=>vec4(0)
 const echoDepth=uniformTexture(new DepthTexture(1,1,FloatType)).onRenderUpdate(()=>u.echoDepth.value)
 return echoTrace({...inputs(u,'echo echoFrom echoClip echoReady'),echoDepth},steps)
}
