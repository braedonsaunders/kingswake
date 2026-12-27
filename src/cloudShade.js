import {Vector4} from 'three'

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
 const s=u.sunDir.value,k=1/(Math.max(0,s.y)+.109),at=cloudUniforms.cloudAt.value
 cloudUniforms.cloudMap.value=u.turbulence.value
 at.set((u.clouds.value.x+s.x*k*.164)%1,(u.clouds.value.y+s.z*k*.215)%1,.62*Math.min(1,u.day.value*1.4)*(1-.8*u.storm.value),1)
}
