import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three/webgpu'
import {reek} from '../src/reek.js'

test('helm smoke covering cap thins dense forward plumes without thinning observers or other ships',()=>{
 const {site,habit,m,mesh,helm}=reek(96),camera=new PerspectiveCamera(62,16/9,.1,13000)
 camera.position.set(15000,20,-2700);camera.updateMatrixWorld()
 for(let i=0;i<96;i++){
  site.setXYZW(i,15000,20,-2720,4)
  habit.setXYZ(i,.5,.2,.6)
 }
 const draw=()=>{mesh.onBeforeRender(null,null,camera);return m.uniforms.helm.value.toArray()}
 // Shore observer or non-steering camera leaves smoke untouched.
 assert.deepEqual(draw(),[0,0,1])
 // Steering bounds only the active ship's puff span in the centre of view.
 helm(32,48)
 const [lo,hi,c]=draw()
 assert.equal(lo,32);assert.equal(hi,80)
 assert.ok(c<1&&c>0)
 const spread=1/(1+3*(4/20)**2)
 assert.ok(48*.6*spread*.26*c<=.420001)
 // Looking astern leaves the cap at 1.
 camera.rotateY(Math.PI);camera.updateMatrixWorld()
 assert.deepEqual(draw(),[32,80,1])
 // Leaving the helm restores full plume density.
 camera.rotateY(-Math.PI);camera.updateMatrixWorld()
 helm()
 assert.deepEqual(draw(),[0,0,1])
})
