import * as T from 'three'
import {seeded} from '../shared/rules.js'

export function suspendedSilt(uniforms,quality){
 // Silt wraps around the eye at the edges of the visibility range.
 const rand=seeded(103),vertices=new Float32Array(3*(quality==='low'?180:470))
 for(let i=0;i<vertices.length;i++)vertices[i]=rand()*11
 const cloud=new T.BufferGeometry()
 cloud.setAttribute('position',new T.BufferAttribute(vertices,3))
 const silt=new T.Points(cloud,new T.ShaderMaterial({
  name:'Silt',uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   varying float intensity;
   void main(){
    vec3 drift=vec3(.18*time,.072*time+.07*sin(position.x+time),.06*time);
    vec3 rel=mod(position+drift-cameraPosition,11.)-5.5;
    float dist=length(rel);
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+rel,1.);
    gl_PointSize=clamp((2.+position.z*.73)/max(.5,dist),1.,6.);
    intensity=(1.-smoothstep(2.,5.,dist))*smoothstep(.23,.85,dist);
   }`,
  fragmentShader:`
   uniform float day;
   varying float intensity;
   void main(){
    float weight=1.-smoothstep(.0,.48,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.29,.71,.57,weight*intensity*(.12+.41*day));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 silt.frustumCulled=false
 return silt
}
