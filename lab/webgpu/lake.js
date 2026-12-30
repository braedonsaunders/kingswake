import * as T from 'three/webgpu'
import {texture,uniform} from 'three/tsl'
import {boot} from '../../src/webgpu/boot.js'
import {transcoder} from '../../src/surfaces.js'
import {loadAtlas} from '../../src/atlas.js'
import {waveTrain} from '../../src/highseasFields.js'
import {weather} from '../../src/highseasSky.js'
import {daylight} from '../../src/webgpu/light.js'
import {seaField} from '../../src/webgpu/waterSea.js'
import {shore,strand} from '../../src/webgpu/lakeShore.js'
import {ferryRide,landing} from '../../src/webgpu/lakeHull.js'
import {ripples} from '../../src/webgpu/lakeSpectrum.js'
import {trainAt} from '../../src/webgpu/lakeTrain.js'
import {surface} from '../../src/webgpu/lakeSurface.js'

const params=new URLSearchParams(location.search)
const number=(key,value)=>params.has(key)?Number(params.get(key)):value
const wind=number('wind',10),hour=number('time',1220),height=number('height',1.7)
const quality=params.get('quality')||'high',place=params.get('place')||'open'
const beach=place==='beach',harbour=place==='harbour',hull=harbour||!beach&&params.has('hull')
const yaw=number('yaw',beach?3.42:harbour?.4:3.83)
const [x,z]=beach?[35572,-4100]:harbour?[-26897,967]:[22000,1000]
const helm={x,z,wind:number('direction',beach?1.3:1.92)}

async function lake(){
 const [gpu,chart]=await Promise.all([boot({canvas:document.querySelector('canvas'),timed:true}),loadAtlas(x,z)])
 const {renderer}=gpu,clock=uniform(0)
 const field=seaField()
 field.update(x,z,hour,{speed:wind,yaw:helm.wind})
 const sea=field.sample(x,z)
 sea.speed=wind;sea.depth=Math.max(.3,chart.sounding(beach?x-80:x,z)||-chart.height(beach?x-80:x,z))
 const ktx=transcoder(renderer)
 const [fft,foam,sprays]=await Promise.all([ripples(gpu,sea,quality),ktx.loadAsync('/effects/foam.ktx2'),
  beach||harbour?ktx.loadAsync('/forest/sprays.ktx2'):null])
 foam.wrapS=foam.wrapT=T.RepeatWrapping
 foam.colorSpace=T.NoColorSpace
 const sky=new T.Scene(),water=new T.Scene(),camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.06,50000)
 const mirror=new T.PerspectiveCamera(96,camera.aspect,.1,50000)
 const pitch=number('pitch',(beach?-.29:hull?-.19:-.15)-.32*T.MathUtils.smoothstep(height,3,220))
 camera.position.set(x,height+Math.max(0,chart.height(x,z)),z);camera.rotation.set(pitch,-yaw,0,'YXZ');camera.updateMatrixWorld()
 mirror.position.copy(camera.position);mirror.position.y*=-1;mirror.rotation.set(hull||beach?-pitch:.48,-yaw,0,'YXZ');mirror.updateMatrixWorld()
 const atmosphere=weather(sky,quality,renderer),u=atmosphere.uniforms,survey=waveTrain(chart,quality,u)
 const train=trainAt(sea,fft.shortHeight,quality,field,x,z)
 u.train={value:train.train}
 const w=640,h=Math.round(w/camera.aspect)
 const reflection=new T.RenderTarget(w,h,{type:T.HalfFloatType,depthTexture:hull||beach?new T.DepthTexture(w,h):null})
 // Above sixty metres no part of the surface needs a full-size target.
 const scale=height>=60?.5:1
 const frame=new T.RenderTarget(Math.ceil(innerWidth*scale),Math.ceil(innerHeight*scale),{type:T.HalfFloatType})
 const swash=strand(sea,clock)
 if(beach||harbour)shore(sky,chart,camera,u,swash,sprays)
 if(harbour)landing(sky,x,z,yaw)
 const boat=hull?ferryRide(sky,x,z,yaw,train,harbour):null
 const cast=(beach||hull)&&quality!=='low'?atmosphere.cast:null
 const lake=surface(u,sea,fft,reflection,quality,camera,yaw,{swash:beach?swash:null,boat,cast,field,clock,foam,mirrorCamera:mirror})
 water.add(lake.mesh);water.fog=sky.fog
 const film=new T.MeshBasicNodeMaterial({depthWrite:false,depthTest:false})
 film.colorNode=texture(frame.texture)
 const finish=new T.QuadMesh(film)
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 const timer=new T.GPUTimer(renderer),times={},descriptor={}
 function measure(name,draw){
  if(!gpu.has('timestamp-query')||frameNo>60)return draw()
  timer.begin()
  draw()
  timer.end().then(t=>{if(t?.delta&&frameNo>12)(times[name]??=[]).push(t.delta)})
 }
 const start=number('start',18)
 let frameNo=0,t=start,last=0
 function tick(ms){
  const dt=last?Math.min(.05,(ms-last)/1000):1/60
  last=ms;frameNo++
  t+=dt;clock.value=t
  atmosphere.update(dt,camera,hour+t*.12,helm,false)
  daylight(u,dt,t)
  survey.update(dt,camera,t,helm,1)
  train.update(t)
  boat?.update(t-start-1)
  renderer.shadowMap.needsUpdate=!!boat
  if(height<150&&frameNo%(boat?.speed?3:8)===1){
   const enabled=renderer.shadowMap.enabled
   renderer.shadowMap.enabled=false
   renderer.setRenderTarget(reflection);renderer.clear()
   measure('reflection',()=>renderer.render(sky,mirror))
   renderer.shadowMap.enabled=enabled
   lake.project.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  }
  renderer.setRenderTarget(frame);renderer.clear()
  measure('sky',()=>renderer.render(sky,camera))
  measure('fft',()=>{
   if(gpu.has('timestamp-query')&&frameNo<=60)renderer.backend.initTimestampQuery(fft,descriptor)
   else descriptor.timestampWrites=undefined
   fft.update(t,dt,descriptor.timestampWrites)
  })
  measure('lake',()=>renderer.render(water,camera))
  renderer.setRenderTarget(null)
  measure('display',()=>finish.render(renderer))
  if(frameNo===60){
   const gpuMs={}
   for(const [key,values] of Object.entries(times))gpuMs[key]=values.sort((a,b)=>a-b)[values.length>>1]
   window.lab={ready:true,quality,place,sea,shortHeight:fft.shortHeight,cascades:fft.count,gpuMs,faults:gpu.faults}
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
