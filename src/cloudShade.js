import {Vector2,Vector4} from 'three'

// Stereographic projection. Its east-west and vertical scales agree
// even on the horizon, where a flat cloud deck would go edge-on.
const diameter=.445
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
export const cloudUniforms={cloudMap:{value:null},cloudAt:{value:new Vector4(0,0,0,1)}}
export const cloudGLSL=`
 uniform sampler2D cloudMap;
 uniform vec4 cloudAt;
 float cloudShade(vec2 p){
  float cloud=texture2D(cloudMap,p*vec2(.000164,.000215)+cloudAt.xy).r;
  return 1.-cloudAt.z*smoothstep(50.,390.,length(p))*smoothstep(.54,.69,cloud);
 }
`
export function castClouds(u){
 const p=cloudPoint(u.sunDir.value,ray),at=cloudUniforms.cloudAt.value
 cloudUniforms.cloudMap.value=u.turbulence.value
 at.set((u.clouds.value.x+p.x)%1,(u.clouds.value.y+p.y)%1,.62*Math.min(1,u.day.value*1.4)*(1-.8*u.storm.value),1)
 return p
}
