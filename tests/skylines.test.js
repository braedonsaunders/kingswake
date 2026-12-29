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
