import test from 'node:test'
import assert from 'node:assert/strict'
import {cloudPoint,cloudUniforms,castClouds} from '../src/cloudShade.js'
const dir=(az,h)=>({x:Math.cos(h)*Math.sin(az),y:Math.sin(h),z:-Math.cos(h)*Math.cos(az)})
test('a round cloud keeps its aspect from the horizon to the zenith',()=>{
 const e=.00001
 for(const az of [-Math.PI,0,1.1,2.8])for(const h of [0,.05,.21,.73,1.45]){
  const p=cloudPoint(dir(az,h))
  const w=p.distanceTo(cloudPoint(dir(az+e/Math.cos(h),h))),v=p.distanceTo(cloudPoint(dir(az,h+e)))
  assert.ok(Math.abs(w/v-1)<.001)
 }
})
test('the cloud over the sun casts its shadow at the camera, even over the texture seam',()=>{
 for(const az of [-2,0,2])for(const h of [.04,.38,1.3]){
  const d=dir(az,h),a=cloudPoint(d)
  const u={clouds:{value:{x:.94,y:-.97}},sunDir:{value:d},day:{value:1},storm:{value:0},turbulence:{value:{}}}
  const key=castClouds(u),at=cloudUniforms.cloudAt.value
  assert.ok(key.equals(a))
  for(const k of ['x','y']){
   const diff=at[k]-u.clouds.value[k]-a[k]
   assert.ok(Math.abs(diff-Math.round(diff))<1e-6)
  }
 }
})

import {groveTops} from '../src/groveTops.js'
test('far crown patches have a solid centre, gaps, prefiltering and clear borders',()=>{
 const map=groveTops(),{width:n,data}=map.image,s=n/2
 assert.equal(map.generateMipmaps,true)
 for(let j=0;j<4;j++){
  let filled=0
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   const a=data[4*((y+(j>>1)*s)*n+x+(j%2)*s)+3]
   if(x===0||y===0||x===s-1||y===s-1)assert.equal(a,0)
   if(a)filled++
  }
  assert.ok(filled>s*s*.33&&filled<s*s*.7)
 }
 map.dispose()
})

import {Scene,PerspectiveCamera,WebGPURenderer,DataTexture} from 'three/webgpu'
import {weather} from '../src/highseasSky.js'

test('The sun crosses the south meridian at the top of its arc and leaves the arrival light in place',()=>{
 const renderer=new WebGPURenderer({canvas:{width:32,height:32}})
 const sky=weather(new Scene(),'high',renderer),camera=new PerspectiveCamera()
 const sun=(time,arrival=0)=>{
  sky.update(.016,camera,time,{x:0,z:0,morning:arrival})
  return sky.uniforms.sunDir.value.clone()
 }
 const east=sun(80),noon=sun(680),west=sun(1280)
 assert.ok(east.x>0&&west.x<0)
 assert.ok(Math.abs(noon.x)<1e-6&&noon.z>0&&noon.y>east.y&&noon.y>west.y)
 assert.ok(noon.distanceTo(sun(3080))<1e-6)
 assert.ok(sun(680,1).distanceTo(sun(0,1))<1e-6)
 assert.ok(Math.abs(Math.atan2(sun(0,1).x,-sun(0,1).z)-.151)<1e-6)
 sky.cast.dispose()
})

test('An opening in the cloud lets the full noon beam back onto the deck',()=>{
 for(const quality of ['low','high']){
  const renderer=new WebGPURenderer({canvas:{width:32,height:32}})
  renderer.gpu={quality}
  const sky=weather(new Scene(),quality,renderer),camera=new PerspectiveCamera()
  const {keyLight,fillLight,turbulence,lightLeak}=sky.uniforms
  const data=new Uint8Array(8*8*4).fill(128)
  turbulence.value=new DataTexture(data,8,8)
  const beam=(density,detail=128)=>{
   for(let i=0;i<data.length;i+=4){data[i]=density;data[i+1]=detail}
   sky.update(.016,camera,630,{x:0,z:0})
   return lightLeak.value
  }
  assert.ok(beam(0)>.99)
  const ratio=keyLight.intensity/fillLight.intensity
  assert.ok(ratio>=5&&ratio<=8)
  assert.ok(beam(255)<.22)
  // A gap in the fine cloud must be visible through the same broad bank.
  assert.ok(beam(140,255)<.24)
  assert.ok(beam(140,0)>.99)
  sky.cast.dispose()
 }
})
