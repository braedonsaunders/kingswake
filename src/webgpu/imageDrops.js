import * as T from 'three/webgpu'
import {Fn,vec4,vec2,attribute,varyingProperty,positionGeometry,positionPrevious,modelViewMatrix,modelWorldMatrixInverse,
 cameraWorldMatrix,cameraProjectionMatrix,screenSize,uv} from 'three/tsl'
import {frames} from './places.js'

// WebGPU points are one pixel wide. Give each drop a square of its own,
// sized in pixels, and follow its centre at both instants for motion.
export function drops(at,seed,width=4){
 const g=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(1,1)
 g.index=plane.index;Object.assign(g.attributes,plane.attributes)
 g.setAttribute('start',new T.InstancedBufferAttribute(at,3))
 g.setAttribute('seed',new T.InstancedBufferAttribute(seed,width))
 g.instanceCount=at.length/3
 return g
}

export function sprayMaterial(name,clock,flight,paint,{width=4,kind='float',blending=T.AdditiveBlending}={}){
 const m=new T.MeshBasicNodeMaterial({name,transparent:true,depthWrite:false,fog:false,blending})
 const time=frames(clock),start=attribute('start','vec3'),seed=attribute('seed','vec'+width),fade=varyingProperty(kind)
 m.positionNode=Fn(()=>{
  function pose(t,now){
   const {point,light}=flight(t,start,seed),range=modelViewMatrix.mul(vec4(point,1)).z.negate()
   const [size,value]=light(range)
   if(now)fade.assign(value)
   const scale=vec2(cameraProjectionMatrix[0].x,cameraProjectionMatrix[1].y)
   const offset=positionGeometry.xy.mul(size,range,2).div(screenSize.mul(scale))
   return point.add(modelWorldMatrixInverse.mul(cameraWorldMatrix.mul(vec4(offset,0,0))).xyz)
  }
  positionPrevious.assign(pose(time.y,false))
  return pose(time.x,true)
 })()
 m.outputNode=Fn(()=>paint(fade,uv().mul(2).sub(1)))()
 return m
}
