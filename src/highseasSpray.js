import * as T from 'three/webgpu'
import {swellAt} from '../shared/ice.js'
import {seeded} from '../shared/rules.js'
import {cloud,bowMist,fallingRain,spindrift as crestMist,steam} from './webgpu/waterSpray.js'

// One draw for the bow and one instanced draw for a shower. Each
// particle has a stable trajectory on the GPU. No per-droplet CPU traffic.

function bowSpray(scene,u,quality){
 const count=u.plumeSize*u.plumes.value.length,rand=seeded(5064)
 u.pointScale={value:1}
 const geo=cloud(count)
 geo.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*3},rand),3))
 geo.setAttribute('jet',new T.InstancedBufferAttribute(Float32Array.from({length:count*2},rand),2))
 const spray=new T.Mesh(geo,bowMist(u))
 const viewport=new T.Vector4()
 spray.onBeforeRender=(renderer,scene,camera)=>{
  renderer.getCurrentViewport(viewport)
  u.pointScale.value=T.MathUtils.clamp(viewport.w*camera.projectionMatrix.elements[5]/904,.58,3)
 }
 spray.frustumCulled=false
 spray.name='Bow spray'
 spray.renderOrder=-7
 scene.add(spray)
 return spray
}

function squall(scene,u,quality){
 const count=quality==='low'?1000:quality==='high'?5100:2900,rand=seeded(6801)
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},rand),4))
 geo.instanceCount=count
 const drops=new T.Mesh(geo,fallingRain(u))
 drops.name='Rain'
 drops.frustumCulled=false
 drops.renderOrder=14
 scene.add(drops)
 return drops
}

// Wind shears mist off the leading edge of the steepest waves in a
// squall. Evaluate each wave back at the particle's launch time so the
// mist leaves the advancing crest, then travels independently of it.
function spindrift(scene,u,quality){
 if(quality==='low')return null
 const count=quality==='high'?8600:4600,rand=seeded(5192)
 const geometry=cloud(count)
 geometry.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:3*count},rand),3))
 geometry.setAttribute('life',new T.InstancedBufferAttribute(Float32Array.from({length:count},rand),1))
 const mist=new T.Mesh(geometry,crestMist(u))
 mist.renderOrder=-6
 mist.frustumCulled=false
 mist.name='Mist off the crests'
 scene.add(mist)
 return mist
}

export function spray(scene,u,quality,wave,chart){
 const offset=new T.Vector3(),eye=new T.Vector3(),limit=quality==='low'?3:7
 const slots=()=>({value:Array.from({length:limit},()=>new T.Vector4())})
 u.flurry={value:0};u.snowfall={value:0}
 u.rainOffset={value:offset};u.sprayEye={value:eye}
 u.plumeSize=quality==='low'?144:quality==='high'?768:384
 u.plumes=slots();u.jets=slots();u.breaks=slots()
 const bow=bowSpray(scene,u,quality),rain=squall(scene,u,quality)
 const mist=spindrift(scene,u,quality)
 if(mist)mist.onBeforeRender=bow.onBeforeRender
 let fall=0,east=0,south=0,delay=0,reach=0
 // Rain falls by the frame, whatever the lake's clock or its boats are doing.
 function shower(dt,camera,snow,gust){
  u.flurry.value=snow
  u.snowfall.value=Math.max(u.rain.value,snow*u.storm.value,gust)
  const wind=u.airflow.value
  rain.visible=!u.submerged.value&&u.snowfall.value>.002
  if(!rain.visible)return
  const speed=Math.min(.1,dt)*14.8
  east=(east+wind.x*speed*wind.z*.34)%34
  south=(south+wind.y*speed*wind.z*.34)%34
  fall=(fall-speed*(1-.87*snow))%24
  const {x,y,z}=camera.position
  offset.set(((east-x)/34)%1,((fall-y)/24)%1,((south-z)/34)%1)
 }
 update.shower=shower
 return update
 function update(dt,camera,helm,tracks){
  const wind=u.airflow.value
  if(mist)mist.visible=!u.submerged.value&&(wind.w>.25||u.seaPower.value>.76)
  let count=0
  const here=camera.position,onDeck=helm.oars?'oars':!helm.ashore?'s'+helm.vessel?.id:null
  if(!u.submerged.value)for(const q of tracks){
   if(q.d>125)break
   if(q.swimmer||q.v<.7)continue
   const {dx,dz,slam}=q,L=q.length*.5,B=q.beam*.5
   const x=q.x+dx*L*.86,z=q.z+dz*L*.86
   if(swellAt(chart,x,z)<.12)continue
   const a=wave(x+dz*B*.58,z-dx*B*.58),b=wave(x-dz*B*.58,z+dx*B*.58)
   const power=T.MathUtils.smoothstep(q.v,.66,8)*Math.min(1,B*.7)
   u.plumes.value[count].set(q.x-here.x,q.z-here.z,dx,dz)
   u.jets.value[count].set(L,B,power,q.v)
   u.breaks.value[count].set(a,b,slam,Math.max(0,-dx*wind.x-dz*wind.y))
   // A gust carries the sheet aft. A few drops arrive after the bow
   // has already fallen back into the trough.
   if(q.id===onDeck&&q.d<L+3&&here.y<8&&slam>.48&&u.seaPower.value>.52&&eye.x<.04&&!reach){
    const head=u.breaks.value[count].w
    reach=slam*head*power
    delay=Math.min(.94,Math.hypot(x-here.x,z-here.z)/(q.v+9))
   }
   if(++count===limit)break
  }
  bow.visible=count>0;bow.geometry.instanceCount=count*u.plumeSize
  eye.x*=Math.exp(-dt*2.3);eye.y+=dt
  if(!onDeck||u.submerged.value){reach=0;eye.x=0}
  if(reach&&(delay-=dt)<=0){eye.set(reach,0,(eye.z+13.37)%63);reach=0}
 }
}

// World-anchored veils of steam at the waterline. Two repeat distances
// avoid a visible moving wall at the edge of the box. Both layers advect
// with the same wind history as the clouds, even on a long passage.
export function lakeSteam(scene,u,quality){
 const rand=seeded(730),count=quality==='low'?50:112
 const seed=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  seed[4*i]=rand()
  seed[4*i+1]=rand()
  seed[4*i+2]=rand()
  seed[4*i+3]=rand()
 }
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,4))
 geo.instanceCount=count
 const clouds=new T.Mesh(geo,steam(u))
 clouds.name='Windblown lake mist'
 clouds.renderOrder=-5
 clouds.frustumCulled=false
 scene.add(clouds)
 return clouds
}
