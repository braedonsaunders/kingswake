import * as T from 'three/webgpu'
import {texture} from 'three/tsl'
import {boot} from '../../src/webgpu/boot.js'
import {loadAtlas} from '../../src/atlas.js'
import {waveTrain} from '../../src/highseasFields.js'
import {weather} from '../../src/highseasSky.js'
import {daylight} from '../../src/webgpu/light.js'
import {windSea,ripples} from '../../src/webgpu/lakeSpectrum.js'
import {trainAt} from '../../src/webgpu/lakeTrain.js'
import {surface} from '../../src/webgpu/lakeSurface.js'

const params=new URLSearchParams(location.search)
const number=(key,value)=>params.has(key)?Number(params.get(key)):value
const wind=number('wind',10),hour=number('time',1220),height=number('height',1.7)
const quality=params.get('quality')||'high',yaw=number('yaw',3.83)
const x=22000,z=1000,helm={x,z,wind:1.92}

async function lake(){
 const [gpu,chart]=await Promise.all([boot({canvas:document.querySelector('canvas'),timed:true}),loadAtlas(x,z)])
 const {renderer}=gpu,sea=windSea(chart,x,z,helm.wind,wind)
 const fft=await ripples(gpu,sea,quality)
 const sky=new T.Scene(),water=new T.Scene(),camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.06,50000)
 const mirror=new T.PerspectiveCamera(96,camera.aspect,.1,50000)
 const pitch=number('pitch',-.15-.32*T.MathUtils.smoothstep(height,3,220))
 camera.position.set(x,height,z);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld()
 mirror.position.copy(camera.position);mirror.rotation.set(.48,-yaw,0,'YXZ');mirror.updateMatrixWorld()
 const atmosphere=weather(sky,quality,renderer),u=atmosphere.uniforms,survey=waveTrain(chart,quality,u)
 const train=trainAt(sea,fft.shortHeight,quality)
 u.train={value:train.train}
 const reflection=new T.RenderTarget(640,Math.round(640/camera.aspect),{type:T.HalfFloatType})
 const frame=new T.RenderTarget(innerWidth,innerHeight,{type:T.HalfFloatType})
 const lake=surface(u,sea,fft,reflection,quality,camera,yaw)
 water.add(lake.mesh);water.fog=sky.fog
 const film=new T.MeshBasicNodeMaterial({depthWrite:false,depthTest:false})
 film.colorNode=texture(frame.texture)
 const finish=new T.QuadMesh(film)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 const timer=new T.GPUTimer(renderer),times={},descriptor={}
 function measure(name,draw){
  if(!gpu.has('timestamp-query'))return draw()
  timer.begin()
  draw()
  timer.end().then(t=>{if(t?.delta&&frameNo>12)(times[name]??=[]).push(t.delta)})
 }
 let frameNo=0,t=number('start',18),last=0
 function tick(ms){
  const dt=last?Math.min(.05,(ms-last)/1000):1/60
  last=ms;frameNo++
  t+=dt
  atmosphere.update(dt,camera,hour+t*.12,helm,false)
  daylight(u,dt,t)
  survey.update(dt,camera,t,helm,1)
  train.update(t)
  if(frameNo%8===1){
   renderer.setRenderTarget(reflection);renderer.clear()
   measure('reflection',()=>renderer.render(sky,mirror))
   lake.project.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  }
  renderer.setRenderTarget(frame);renderer.clear()
  measure('sky',()=>renderer.render(sky,camera))
  measure('fft',()=>{
   if(gpu.has('timestamp-query'))renderer.backend.initTimestampQuery(fft,descriptor)
   fft.update(t,dt,descriptor.timestampWrites)
  })
  measure('lake',()=>renderer.render(water,camera))
  renderer.setRenderTarget(null)
  measure('display',()=>finish.render(renderer))
  if(frameNo===60){
   const gpuMs={}
   for(const [key,values] of Object.entries(times))gpuMs[key]=values.sort((a,b)=>a-b)[values.length>>1]
   window.lab={ready:true,quality,sea,shortHeight:fft.shortHeight,cascades:fft.count,gpuMs,faults:gpu.faults}
  }
  requestAnimationFrame(draw)
 }
 function draw(ms){
  try{tick(ms)}catch(error){failed(error)}
 }
 requestAnimationFrame(draw)
}
function failed(e){console.error(e);window.lab={ready:true,error:e.stack}}
lake().catch(failed)
