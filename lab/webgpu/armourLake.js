// The same water, horizon and sun as the lake lab. Freeze the wave train
// at noon for comparisons, and stand the subject at the end of a pine jetty.
import * as T from 'three/webgpu'
import {uniform} from 'three/tsl'
import {loadAtlas} from '../../src/atlas.js'
import {transcoder} from '../../src/surfaces.js'
import {daylight} from '../../src/webgpu/light.js'
import {weather} from '../../src/highseasSky.js'
import {waveTrain} from '../../src/highseasFields.js'
import {seaField} from '../../src/webgpu/waterSea.js'
import {ripples} from '../../src/webgpu/lakeSpectrum.js'
import {trainAt} from '../../src/webgpu/lakeTrain.js'
import {surface} from '../../src/webgpu/lakeSurface.js'
import {landing} from '../../src/webgpu/lakeHull.js'

export async function lakeNoon(r,scene){
 const x=22000,z=1000,hour=680,helm={x,z,wind:1.92,arrival:1,dark:true}
 const quality='balanced',speed=7,field=seaField(),clock=uniform(18)
 field.update(x,z,hour,{speed,yaw:helm.wind})
 const sea=field.sample(x,z),chart=await loadAtlas(x,z)
 sea.speed=speed;sea.depth=Math.max(.3,chart.sounding(x,z)||-chart.height(x,z))
 const [fft,foam]=await Promise.all([ripples(r.gpu,sea,quality),transcoder(r).loadAsync('/effects/foam.ktx2')])
 foam.wrapS=foam.wrapT=T.RepeatWrapping;foam.colorSpace=T.NoColorSpace
 const sky=new T.Scene(),water=new T.Scene(),camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.05,50000)
 camera.position.set(x,2.05,z);camera.rotation.x=-.074;camera.updateMatrixWorld()
 const mirror=new T.PerspectiveCamera(96,camera.aspect,.1,50000)
 mirror.position.set(x,-2.05,z);mirror.rotation.x=.48;mirror.updateMatrixWorld()
 const atmosphere=weather(sky,quality,r),u=atmosphere.uniforms
 const survey=waveTrain(chart,quality,u),train=trainAt(sea,fft.shortHeight,quality,field,x,z)
 u.train={value:train.train}
 const reflection=new T.RenderTarget(512,Math.round(512/camera.aspect),{type:T.HalfFloatType})
 const lake=surface(u,sea,fft,reflection,quality,camera,0,{field,clock,foam,mirrorCamera:mirror})
 water.add(lake.mesh);water.fog=sky.fog
 atmosphere.update(1/60,camera,hour,helm,false)
 survey.update(1/60,camera,18,helm,1)
 train.update(18);fft.update(18,1/60)
 const dock=new T.Group()
 landing(dock,-4.6,2,0)
 dock.position.set(0,-.71,0);dock.rotation.y=Math.PI;scene.add(dock)
 return {
  light(wet,fp){
   dock.visible=!fp
   // A rain front passes this point at noon on the following day.
   helm.arrival=wet?0:1
   atmosphere.update(1/60,camera,hour+(wet?2400:0),helm,false)
   daylight(u,100,18)
  },
  draw(screen){
   r.setRenderTarget(reflection);r.clear();r.render(sky,mirror)
   lake.project.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   r.setRenderTarget(screen);r.clear()
   r.render(sky,camera);r.render(water,camera);r.clear(false,true,false)
  }
 }
}
