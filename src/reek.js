import * as T from 'three/webgpu'
import {chimney,rememberPuffs} from './webgpu/waterSmoke.js'
// Smoke belongs to the air it was let go in. Every puff is where the funnel was
// when it came out, and has been with the wind since.
export function reek(u,n){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),habit=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('habit',habit);g.instanceCount=0
 const m=chimney(u),mesh=new T.Mesh(g,m)
 rememberPuffs(mesh,site)
 mesh.frustumCulled=false;mesh.renderOrder=7;mesh.name='Steamer smoke'
 return {mesh,site,habit,m}
}
