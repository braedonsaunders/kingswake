import {DepthTexture,FloatType,DataTexture} from 'three/webgpu'
import {uniformTexture,Fn,float,Loop,If,Break,max,sub,smoothstep,length,vec4} from 'three/tsl'
import {suds as bubbles} from '../foliage.js'
import {echoTrace} from '../light.js'
import {inputs} from './water.js'

// Rapids and foam follow the same marks on a river as on the lake.
export function frothAt(u){
 const {chutes}=inputs(u,'chutes')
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
 const suds=(uv,drift,froth)=>bubbles(u.foamMap.value,uv,drift,froth)
 return {whitewater,suds}
}

// The graph swaps the two targets before drawing the world. Write straight
// to the sampled nodes, even when the lake was culled on the previous draw.
export function reflections(u,steps){
 if(!steps)return ()=>vec4(0)
 if(!u.echoDepth.isNode){
  u.echoDepth=uniformTexture(new DepthTexture(1,1,FloatType))
  u.echo=uniformTexture(new DataTexture(new Uint8Array(4),1,1))
 }
 return echoTrace({...inputs(u,'echoFrom echoClip echoReady'),echo:u.echo,echoDepth:u.echoDepth},steps)
}
