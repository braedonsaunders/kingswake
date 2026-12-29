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
