import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {cloud,silt as drifting} from './webgpu/waterSpray.js'

export function suspendedSilt(uniforms,quality){
 // Silt wraps around the eye at the edges of the visibility range.
 const rand=seeded(103),vertices=new Float32Array(3*(quality==='low'?180:470))
 for(let i=0;i<vertices.length;i++)vertices[i]=rand()*11
 const geo=cloud(vertices.length/3)
 geo.setAttribute('seed',new T.InstancedBufferAttribute(vertices,3))
 const silt=new T.Mesh(geo,drifting(uniforms))
 silt.frustumCulled=false
 return silt
}
