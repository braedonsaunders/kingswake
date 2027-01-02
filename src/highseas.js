import {stillness} from '../shared/spells.js'
import {awake,dens} from '../shared/greatBeasts.js'
import {galeAt} from '../shared/winter.js'
import {weathering} from './seasonView.js'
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

import {surfaceGrid} from './webgpu/lakeGrid.js'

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
 u.airflow={value:new T.Vector4()}
 u.swimming={value:0}
 // Among reeds and up the rivers nothing breaks on the shore.
 u.calm={value:0}
 u.sounding={value:0}
 u.current={value:new T.Vector4()}
 u.back={value:new T.Vector4()}
 Object.assign(u,chuteUniforms)
 const land=(chart.source||chart).country
 const still_=land?quiet(land,chart):()=>0
 u.foamMap={value:plate('foam')}
 const fft=await ripples(renderer.gpu,{height:1.2,period:3.9,direction:0,depth:6,speed:16},quality)
 const field=waveTrain(chart,quality,u,fft)
 const banks=floodMask(chart,u)
 const cuts=excavations(chart,u)
 const landing=harbour(scene,chart,u,quality)
 const hits=strikes(u),trails=makeTrails(renderer,quality,u,field.worldWave)
 const trail=sternWake(u,trails),hold=holdMask(u)
 Object.assign(u,iceUniforms())
 const roofs=overhead(renderer,scene,u),drops=spray(scene,u,quality,field.wave,chart)
 const mist=lakeSteam(scene,u,quality)
 const shoals=openShoals(scene,chart,u,quality)
 const mirror=lakeMirror(renderer,sky,quality)
 const material=lakeMaterial(u,quality,sky.cast)
 const ice=iceSheet(scene,chart,renderer,{iceCamp:u.iceCamp,iceTiles:u.iceTiles,icePlate:u.icePlate,iceInto:u.iceInto,iceLevel:u.iceLevel,iceThaw:u.iceThaw},lightUniforms().kwGrain.value)
 const surface=new T.Mesh(surfaceGrid(quality),material)
 surface.name='Lake Nipissing';surface.userData.noShade='water is the floor boats stand in'
 surface.frustumCulled=false
 surface.receiveShadow=true
 surface.renderOrder=-10
 scene.add(surface)
 const rafts=iceRafts(scene,chart,quality,lightUniforms().kwGrain.value);let hulls,who,previous
 const lie=(hull,size,x,z)=>hulls(who,hull,size,x,z)
 function update(dt,camera,g,helm){
  who=helm;hulls??=makeIceHulls(g)
  const t=g.w?.time??g.clock,air=windAt(t)
  // A slow frame, a menu and a paused lake all have different frame
  // deltas. Only elapsed lake time moves a drop or ages a wake.
  const elapsed=t-previous,passed=dt
  previous=t
  dt=elapsed>=0&&elapsed<=2?elapsed:0
  rafts(camera,ice.update(dt,g.w,camera,air,lie),g.w.fleet?.enemies)
  material.remember(camera.position,dt)
  u.time.value=t%256
  const {x,y,z}=camera.position
  hold(g,helm,camera)
  const overboard=helm.ashore&&!g.walker?.deck&&!g.walker?.aboard&&!g.walker?.gang
  const wet=overboard&&(g.swimmer?.active?g.swimmer.submerged:y<0&&chart.water(x,z))
  u.submerged.value=wet?1:0
  u.swimming.value=overboard&&(wet||g.swim)?1:0
  mist.visible=!wet&&y<32
  if(wet)camera.layers.enable(1)
  else camera.layers.disable(1)
  helm.evening=g.jobs?.evening?.sun()||0
  helm.nightfall=helm.evening&&g.jobs.evening.night()
  helm.morning=g.opening?.morning?.()||0
  if(helm.morning)helm.dark=g.opening.night
  const energy=sky.update(dt,camera,t,helm,g.roofed||g.walker?.cave,g.p?.god&&g.p.testSky)
  // Drops follow the same gust as the trees and the canvas. The
  // waves underneath them take much longer to answer a wind shift.
  const force=Math.max(u.storm.value,T.MathUtils.smoothstep(air.speed,12,20))
  u.airflow.value.set(Math.sin(air.yaw),-Math.cos(air.yaw),Math.min(1,air.speed/8)+.83*force,force)
  drops.shower(passed,camera,weathering.snow,galeAt(g.w,g.walker))
  mirror(camera)
  shoals(camera.position,t)
  u.calm.value=still_(camera.position)
  const warden=g.w.province?.tracks?.['den:drowned/0'],jaw=g.w.province?.tracks?.['den:ironjaw/0']
  const q=g.walker||g.p?.ship
  u.sounding.value=g.p?.gifts?.mistmire?1:0
  const zone=u.current.value
  // Use the interpolated skin, including heave. A network sample can
  // already be a metre ahead of it by the time the wave is drawn.
  const fish=g.wild?.live.get('den:ironjaw/0')?.body
  const back=u.back.value
  if(jaw&&fish?.mesh.visible&&fish.group.visible&&Math.abs(fish.group.rotation.x)<.06){
   const {x,y,z}=fish.group.position
   back.set(x,y,z,-fish.group.rotation.y-fish.bones.hips.rotation.y)
  }else back.y=-100
  if(warden?.tide)zone.set(dens.drowned.x,dens.drowned.z,warden.tide,1)
  else if(q&&awake(g.p,'deepcurrent',g.w.time))zone.set(q.x,q.z,0,-1)
  else if(jaw?.wind||jaw?.open>t){
   // Centre at the bill. z is heading and w carries the crest height over 2.
   zone.set(jaw.x+5.65*Math.sin(jaw.yaw),jaw.z-5.65*Math.cos(jaw.yaw),jaw.yaw,jaw.wind?2.29:2.115)
  }
  else zone.w=0
  field.update(dt,camera,g.clock,helm,energy*(1-stillness(g.p,t))*(1-(g.flatWater||0)),t,!!g.p?.firstWatch)
  banks(camera)
  cuts(camera)
  landing(camera,g.w.province)
  hits(t,camera,g,helm)
  if(!helm.ashore&&!helm.yard)for(const q of (helm.ships||[]).slice(1))if(!(q.lift>1))trails.pass('s'+q.id,q.x,q.z,q.yaw,q.speed,q.length,q.beam)
  // The shipyard supplies the live draft. Ashore only the saved,
  // moored ship is present.
  trail(t,camera,helm,helm.ashore?g.p?.ship:helm.vessel??g.p?.ship)
  if(overboard&&g.walker&&g.swimmer?.active&&!g.swimmer.submerged&&!g.walker.pool&&!g.walker.cave)
   trails.swim(g.p.id,g.walker.x,g.walker.z,t)
  const passing=trails.update(t,camera.position)
  drops(dt,camera,helm,passing)
  roofs(dt,camera,!u.submerged.value&&u.snowfall.value>.002)
 }
 return {uniforms:u,update,trails,wave:field.wave,cast:sky.cast,ice}
}
