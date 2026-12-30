import {Vector2} from 'three/webgpu'
import {cloudMap,cloudAt,cloudBand} from './webgpu/lightField.js'

// Stereographic projection. Its east-west and vertical scales agree
// even on the horizon, where a flat cloud deck would go edge-on.
const diameter=.445
export const projectCloud=d=>d.xz.mul(d.y.max(0).add(1).reciprocal().mul(diameter))
export const cloudProjection=`
 vec2 cloudPoint(vec3 d){
  return d.xz*(${diameter}/(1.+max(0.,d.y)));
 }
`
export function cloudPoint(d,out=new Vector2()){
 return out.set(d.x,d.z).multiplyScalar(diameter/(1+Math.max(0,d.y)))
}
const ray=new Vector2()

// The shadows of the same clouds that hang overhead, sliding over water,
// ground and trees alike. Points are measured from the eye, in metres.
export const cloudUniforms={cloudMap,cloudAt,cloudBand}
// Water takes the actual fraction of sunlight. The trees and shore already
// have the sun at the eye, so they take only the change from there.
export const cloudField=`
 uniform vec4 cloudAt;
 #ifdef USE_SHADOWMAP
  uniform vec4 cloudBand;
 #else
  // Low draws no shadow maps. Keep just its original distant cloud sample.
  const vec4 cloudBand=vec4(.54,0.,1.,0.);
 #endif
 float cloudSun(sampler2D field,vec2 p,float range,float strength){
  vec2 uv=p*vec2(.000164,.000215)+cloudAt.xy;
  float clear=cloudBand.y,farther=smoothstep(50.,390.,range);
  if(clear==0.)return 1.-strength*farther*smoothstep(.54,.69,texture2D(field,uv).r);
  // The second mip softens the edge over about the same width as shadeAt.
  float cloud=textureLod(field,uv,2.*clear).r;
  float away=mix(farther,max(cloudBand.w,smoothstep(8.,106.,range)),clear);
  float cover=smoothstep(cloudBand.x,cloudBand.x+mix(.15,.172,clear),cloud);
  return mix(1./cloudBand.z,1.-strength*cover,away);
 }
`
export const cloudGLSL=cloudField+`
 uniform sampler2D cloudMap;
 float cloudShade(vec2 p){
  return cloudSun(cloudMap,p,length(p),cloudAt.z)*cloudBand.z;
 }
`
export function castClouds(u){
 const p=cloudPoint(u.sunDir.value,ray),at=cloudUniforms.cloudAt.value
 cloudUniforms.cloudMap.value=u.turbulence.value
 at.set((u.clouds.value.x+p.x)%1,(u.clouds.value.y+p.y)%1,.62*Math.min(1,u.day.value*1.4)*(1-.8*u.storm.value),1)
 return p
}
