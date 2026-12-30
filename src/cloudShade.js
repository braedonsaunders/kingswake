import {Vector2} from 'three/webgpu'
import {cloudMap,cloudAt,cloudBand} from './webgpu/lightField.js'

// Stereographic projection. Its east-west and vertical scales agree
// even on the horizon, where a flat cloud deck would go edge-on.
const diameter=.445
export const projectCloud=d=>d.xz.mul(d.y.max(0).add(1).reciprocal().mul(diameter))
export function cloudPoint(d,out=new Vector2()){
 return out.set(d.x,d.z).multiplyScalar(diameter/(1+Math.max(0,d.y)))
}
const ray=new Vector2()

// The shadows of the same clouds that hang overhead, sliding over water,
// ground and trees alike. Points are measured from the eye, in metres.
export const cloudUniforms={cloudMap,cloudAt,cloudBand}
export const cloudGLSL=''

export function castClouds(u){
 const p=cloudPoint(u.sunDir.value,ray),at=cloudUniforms.cloudAt.value
 cloudUniforms.cloudMap.value=u.turbulence.value
 at.set((u.clouds.value.x+p.x)%1,(u.clouds.value.y+p.y)%1,.62*Math.min(1,u.day.value*1.4)*(1-.8*u.storm.value),1)
 return p
}
