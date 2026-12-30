import * as T from 'three/webgpu'
import {boot} from '../../src/webgpu/boot.js'
import {engineOptics} from '../../src/webgpu/engineOptics.js'

try{
 const gpu=await boot({canvas:document.querySelector('canvas'),timed:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.12,150)
 const sun=new T.DirectionalLight(0xffedc6,3.4)
 sun.position.set(-3,5,2)
 scene.background=new T.Color(0x92bcd9)
 scene.add(sun,new T.HemisphereLight(0xd4e9ff,0xa16f54,1.15))
 camera.position.set(3.2,2.2,5.3);camera.lookAt(0,.85,0)
 function put(g,colour,x,y,z){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:colour,roughness:.57}))
  m.position.set(x,y,z);scene.add(m);return m
 }
 put(new T.BoxGeometry(80,.2,80),0x3f7584,0,-.38,0)
 for(let i=0;i<10;i++)put(new T.BoxGeometry(.47,.16,3.5),i%2?0xac784d:0xba865b,i*.49-2.2,-.08,0)
 for(const x of [-2,2])for(const z of [-1.42,1.42])put(new T.CylinderGeometry(.14,.16,1.35,16),0x60412e,x,.27,z)
 for(const [x,y,z] of [[-.87,.46,.38],[-.68,1.38,.22],[-1.2,.46,-.61]]){
  put(new T.BoxGeometry(.92,.92,.92),0x996137,x,y,z)
  for(const v of [-.33,.33])put(new T.BoxGeometry(.95,.075,.95),0x44362e,x,y+v,z)
 }
 const wheel=put(new T.TorusGeometry(.58,.14,24,96),0xc53d1b,.83,.72,.38)
 const lamp=put(new T.SphereGeometry(.13,32,16),0xff9933,.83,.72,.38)
 lamp.material.emissive.setRGB(18,8,2)
 const develop=engineOptics(gpu,camera,{},'high')
 for(let i=0;i<48;i++){
  await new Promise(requestAnimationFrame)
  wheel.position.x=lamp.position.x=.82+.32*Math.sin(i*.13)
  develop(scene,.8)
 }
 await new Promise(requestAnimationFrame)
 window.lab={ready:true,faults:gpu.faults,times:develop.graph.times(),graph:develop.graph.describe()}
}catch(e){window.lab={ready:true,error:e.stack};console.error(e)}
