import {iceSheet,iceUniforms} from './ice.js'
import {iceRafts} from './iceRafts.js'
import {makeIceHulls} from './iceHulls.js'
import {windAt} from '../shared/navy.js'
// Native-scale water for the open chart. The waterline remains at y=0.
// This scene never recursively renders terrain, ships or the local bay.
import * as T from 'three/webgpu'
import {waveTrain,excavations} from './highseasFields.js'
import {weather} from './highseasSky.js'
import {ripples} from './webgpu/lakeSpectrum.js'
import {holdMask} from './webgpu/lakeHold.js'
import {lakeMirror} from './webgpu/lakeMirror.js'
import {lakeMaterial} from './webgpu/waterLake.js'
import {floodMask} from './flood.js'
import {strikes} from './highseasFleet.js'
import {makeTrails} from './trails.js'
import {harbour} from './highseasHarbour.js'
import {spray,lakeSteam} from './highseasSpray.js'
import {openShoals} from './submerged.js'
import {sternWake} from './highseasWake.js'
import {lightUniforms} from './light.js'
import {overhead} from './overhead.js'
import {plate} from './foliage.js'
import {chuteUniforms} from './whitewater.js'

// The grid stretches smoothly away from the eye. The first ~15 m have
// enough vertices for an actual curling bow wave. At long range the rough
// surface becomes a filtered distribution of normals on a single plane.
function surfaceGrid(quality){
 const half=quality==='low'?48:quality==='high'?144:108
 const n=half*2+1,mesh=new T.BufferGeometry()
 const Index=n*n>65535?Uint32Array:Uint16Array
 const p=new Float32Array(n*n*3),index=new Index((n-1)*(n-1)*6)
 // Separable spacing. Evaluate the stretch only once per row and
 // upload positions alone, since all normals and UVs are procedural.
 const line=Float32Array.from({length:n},(_,i)=>{
  const a=(i-half)/half
  return a*(24+21*a*a+253*a**10+18700*a**38)
 })
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){
  const v=j*n+i
  p[3*v]=line[i]
  p[3*v+2]=line[j]
  if(i===n-1||j===n-1)continue
  index[k++]=v;index[k++]=v+n;index[k++]=v+1
  index[k++]=v+1;index[k++]=v+n;index[k++]=v+n+1
 }
 mesh.setIndex(new T.BufferAttribute(index,1))
 mesh.setAttribute('position',new T.BufferAttribute(p,3))
 return mesh
}

// How much of the ground about here is reed bed, looked up every few metres.
function quiet(land,chart){
 let px=Infinity,pz=Infinity,goal=0,now=null
 return ({x,z})=>{
  if((x-px)**2+(z-pz)**2>36){
   px=x;pz=z;let sum=0
   for(let i=0;i<17;i++){
    const a=i*2.4,r=i*4.2,m=land.mix(x+r*Math.sin(a),z+r*Math.cos(a))
    sum+=m[1]+m[3]+m[4]+m[2]
   }
   // A river has no fetch: look how far the water runs each way.
   let run=0
   for(let i=0;i<12;i++){
    const a=i*.5236,dx=Math.sin(a),dz=Math.cos(a)
    let r=12;while(r<620&&chart.fast(x+r*dx,z+r*dz)<.2)r=r*1.3+8
    run+=Math.min(r,620)
   }
   goal=Math.max(Math.min(.94,sum/17*1.9),.82*(1-T.MathUtils.smoothstep(run/12,110,360)))
   now??=goal
  }
  return now+=(goal-now)*.04
 }
}

export async function highSeas(scene,chart,quality='balanced',renderer){
 const sky=weather(scene,quality,renderer)
 const u=sky.uniforms
 u.time={value:0}
 u.swimming={value:0}
 // Among reeds and up the rivers nothing breaks on the shore.
 u.calm={value:0}
 Object.assign(u,chuteUniforms)
 const land=(chart.source||chart).country
 const still_=land?quiet(land,chart):()=>0
 u.foamMap={value:plate('foam')}
 // The short tail is common to the lake. Local wave age and depth
 // determine the long band, direction and gain in lakeMotion.
 const fft=await ripples(renderer.gpu,{height:1.2,period:3.9,direction:0,depth:6,speed:16},quality)
 const field=waveTrain(chart,quality,u,fft)
 const banks=floodMask(chart,u)
 const cuts=excavations(chart,u)
 const landing=harbour(scene,chart,u,quality)
 const hits=strikes(u),trails=makeTrails(renderer,quality,u,field.wave)
 const trail=sternWake(u,trails),hold=holdMask(u)
 Object.assign(u,iceUniforms())
 const roofs=overhead(renderer,scene,u),drops=spray(scene,u,quality,field.wave,chart)
 const mist=lakeSteam(scene,u,quality)
 const shoals=openShoals(scene,chart,u,quality)
 const mirror=lakeMirror(renderer,sky,quality)
 const material=lakeMaterial(u,quality,sky.cast)
 const ice=iceSheet(scene,chart,renderer,{iceTiles:u.iceTiles,icePlate:u.icePlate,iceInto:u.iceInto,iceLevel:u.iceLevel,iceThaw:u.iceThaw},lightUniforms().kwGrain.value)
 const surface=new T.Mesh(surfaceGrid(quality),material)
 surface.name='Lake Nipissing'
 surface.frustumCulled=false
 surface.receiveShadow=true
 surface.renderOrder=-10
 scene.add(surface)
 const rafts=iceRafts(scene,chart,quality,lightUniforms().kwGrain.value);let hulls,who
 const lie=(hull,size,x,z)=>hulls(who,hull,size,x,z)
 function update(dt,camera,g,helm){
  who=helm;hulls??=makeIceHulls(g)
  rafts(camera,ice.update(dt,g.w,camera,windAt(g.w?.time??0),lie))
  const t=g.clock
  material.remember(camera.position,dt)
  u.time.value=t%256
  const {x,y,z}=camera.position
  hold(g,helm,camera)
  const overboard=helm.ashore&&!g.walker?.deck
  const wet=overboard&&(g.swimmer?.active?g.swimmer.submerged:y<0&&chart.water(x,z))
  u.submerged.value=wet?1:0
  u.swimming.value=overboard&&(wet||g.swim)?1:0
  mist.visible=!wet
  if(wet)camera.layers.enable(1)
  else camera.layers.disable(1)
  const energy=sky.update(dt,camera,g.w?.time??t,helm,g.roofed||g.walker?.cave)
  mirror(camera)
  shoals(camera.position,t)
  u.calm.value=still_(camera.position)
  field.update(dt,camera,t,helm,energy,g.w?.time??t,!!g.p?.firstWatch)
  banks(camera)
  cuts(camera)
  landing(camera)
  hits(t,camera,g,helm)
  if(!helm.ashore&&!helm.yard)for(const q of (helm.ships||[]).slice(1))trails.pass('s'+q.id,q.x,q.z,q.yaw,q.speed,q.length,q.beam)
  // The shipyard supplies the live draft. Ashore only the saved,
  // moored ship is present.
  trail(t,camera,helm,helm.ashore?g.p?.ship:helm.vessel??g.p?.ship)
  const passing=trails.update(t,camera.position)
  drops(dt,camera,helm,passing)
  roofs(dt,camera,!u.submerged.value&&u.rain.value>.002)
 }
 return {uniforms:u,update,trails,wave:field.wave,cast:sky.cast,ice}
}
