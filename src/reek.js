import * as T from 'three/webgpu'
import {chimney,rememberPuffs} from './webgpu/waterSmoke.js'
// Smoke belongs to the air it was let go in. Every puff is where the funnel was
// when it came out, and has been with the wind since.
export function reek(n){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),habit=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('habit',habit);g.instanceCount=0
 const m=chimney(),mesh=new T.Mesh(g,m)
 rememberPuffs(mesh,site)
 mesh.frustumCulled=false;mesh.renderOrder=7;mesh.name='Dwarven forge smoke'
 // The chase camera can look through the entire wake. Bound the optical
 // depth that can reach the middle of the view, even when the wind lines
 // both stacks up. Other ships in the batch keep their smoke.
 const limit=m.uniforms.helm.value,eye=new T.Vector3()
 mesh.onBeforeRender=(renderer,scene,camera)=>{
  if(limit.y<=limit.x)return
  const e=camera.projectionMatrix.elements
  let sum=0
  for(let i=limit.x;i<limit.y;i++){
   const a=habit.getZ(i)
   if(!a)continue
   eye.fromBufferAttribute(site,i).applyMatrix4(camera.matrixWorldInverse)
   if(eye.z>=0)continue
   const d=eye.length(),r=site.getW(i)
   const edge=Math.max(Math.abs(eye.x)+eye.z*.32/e[0],Math.abs(eye.y)+eye.z*.32/e[5])
   const near=T.MathUtils.smoothstep(d-r*.6,2,m.uniforms.nearFade.value)
   const spread=1/(1+3*(r/Math.max(.1,d))**2)
   sum+=a*near*spread*.26*(1-T.MathUtils.smoothstep(edge,r,r+2))
  }
  limit.z=.42/Math.max(.42,sum)
 }
 return {mesh,site,habit,m,helm(first=0,count=0){limit.set(first,first+count,1)}}
}
