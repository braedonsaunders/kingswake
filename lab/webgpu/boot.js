// The smallest proof: one lit thing, drawn by WebGPU, with the time it took.
import * as T from 'three/webgpu'
import {boot} from '../../src/webgpu/boot.js'
try{
 const g=await boot({canvas:document.getElementById('view'),width:960,height:600,timed:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1.6,.1,100),sun=new T.DirectionalLight(0xfff0d0,3)
 camera.position.set(0,1,4);sun.position.set(3,4,5);scene.background=new T.Color(0x35506a)
 scene.add(sun,new T.HemisphereLight(0x9fc0ff,0x806040,1),new T.Mesh(new T.TorusKnotGeometry(.8,.26,180,24),new T.MeshStandardMaterial({color:0xb8743a,roughness:.5})))
 g.renderer.clear();g.renderer.render(scene,camera)
 await g.device.queue.onSubmittedWorkDone()
 const ms=g.has('timestamp-query')?await g.renderer.resolveTimestampsAsync('render'):null
 window.lab={ready:true,faults:g.faults,chip:g.chip,ms,buffers:g.device.limits.maxStorageBuffersPerShaderStage,features:[...g.device.features]}
}catch(e){window.lab={ready:true,error:e.message};console.error(e)}
