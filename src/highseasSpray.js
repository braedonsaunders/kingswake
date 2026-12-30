import * as T from 'three/webgpu'
import {seeded} from '../shared/rules.js'
import {cloud,bowMist,fallingRain,spindrift as crestMist,steam} from './webgpu/waterSpray.js'

// One draw for the bow and one instanced draw for a shower. Each
// particle has a stable trajectory on the GPU. No per-droplet CPU traffic.

function bowSpray(scene,u,quality){
 const count=quality==='low'?196:quality==='high'?1140:684,rand=seeded(5064)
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

export function spray(scene,u,quality,wave){
 const offset=new T.Vector3(),impact=new T.Vector3()
 u.rainOffset={value:offset};u.impact={value:impact}
 const bow=bowSpray(scene,u,quality),rain=squall(scene,u,quality)
 const mist=spindrift(scene,u,quality)
 if(mist)mist.onBeforeRender=bow.onBeforeRender
 let fall=0,east=0,south=0
 return function update(dt,camera,helm){
  bow.visible=!helm.ashore&&u.drive.value>.043
  if(mist)mist.visible=!u.submerged.value&&u.energy.value>1.21
  if(bow.visible){
   const {z:dx,w:dz}=u.ship.value
   const {x:length,y:beam}=u.size.value
   const x=helm.x+dx*length*.86,z=helm.z+dz*length*.86
   const a=wave(x+dz*beam*.58,z-dx*beam*.58)
   const b=wave(x-dz*beam*.58,z+dx*beam*.58)
   const hit=wave(x+dx,z+dz)-wave(x-dx,z-dz)
   impact.set(a,b,T.MathUtils.clamp(.5+hit*2,0,1))
  }
  rain.visible=!u.submerged.value&&u.rain.value>.002
  if(rain.visible){
   const speed=dt*14.8,wind=u.wind.value
   east+=wind.x*speed*u.energy.value*.34
   south+=wind.y*speed*u.energy.value*.34
   fall-=speed
   const {x,y,z}=camera.position
   offset.set(((east-x)/34)%1,((fall-y)/24)%1,((south-z)/34)%1)
  }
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
