import {lotRooms} from '../shared/lotRules.js'
import {makeBird} from './wildfowl.js'
import {lanternLit} from '../shared/legendParts.js'
import {reek} from './reek.js'
import {seasonAt} from '../shared/season.js'
import {hasBasket,holdBasket} from './oarWork.js'
import {snowTracks} from './snowTracks.js'
import {burning} from './flames.js'
import {warmSkiff} from './runnerSkiff.js'
import {shop} from './carriages.js'
import {warmHut} from './iceHut.js'
import {makeManitou} from './manitou.js'
import {mistHookFogAt,mistHookCycle,MIST_X,MIST_Z} from '../shared/mistHook.js'
import {moving,movingEye} from './wonders/motion.js'
import {wonderSounds} from './wonders/sound.js'
import {castOther} from './spellPose.js'
import {magicView} from './magic.js'
import {answerFlag} from '../shared/officerTalk.js'
import {signal} from './shipSignals.js'
import {prepareTeams} from './workingBeasts.js'
import {finishHits} from './humanImpact.js'
import {roomForEyes} from './bodySpace.js'
import {rounds} from '../shared/galleys.js'
import {assemble,nextTask,atTitle} from './landing.js'
import {landingDraws} from './webgpu/landingDraws.js'
import {enqueue,PRI} from './streamQueue.js'
import {inDig} from '../shared/lakeside.js'
import {mineEye,overCut,mineView,mineWorks,shaftWorks} from './earthworks.js'
import {caveDeep} from '../shared/caves/ground.js'
import {hideStage,sceneStage} from './webgpu/stage.js'
import {lookUp} from './late.js'
import {caves} from '../shared/caves/index.js'
import {harbourWatch} from './harbourBattery.js'
import {privateIce} from './iceHulls.js'
import {leanIn} from './strikePoint.js'
import {seasonView} from './seasonView.js'
import {eyes} from '../shared/posture.js'
import {berthKey} from '../shared/flotilla.js'
import {flood} from './foundering.js'
import * as T from 'three'
import {stream} from './airCloth.js'
import {flightPath,flying} from './air.js'
import {tread} from './tread.js'
import {makeLampfield} from './lampfield.js'
import {burnLamps} from './lamplit.js'
import {diveSites} from './dives.js'
import {makeJustice} from './justice.js'
import {signals} from './anchorages.js'
import {road} from './road.js'
import {makeOutposts} from './outposts.js'
import {shelters} from './houseRooms.js'
import {makeSites} from './sites.js'
import {makeWayMarks} from './wayMarks.js'
import {makeArchery} from './archery.js'
import {makeFarms} from './farms.js'
import {makeWildlife,dressBeasts} from './wildlife.js'
import {bringRides,warmHarness} from './rides.js'
import {warmStandard} from './camps.js'
import {glowball} from './beacons.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {makeSkiffs} from './skiffs.js'
import {makeAlongside} from './alongside.js'
import {pose as piloted,canvasOf,berthed,loose} from '../shared/pilotage.js'
import {makeSplashes} from './splashes.js'
import {makeDragonflies} from './dragonflies.js'
import {makeDrift} from './drift.js'
import {makeWaterMeetings} from './waterMeetings.js'
import {makeBalloons} from './balloons.js'
import {makeAdmirers} from './admirer.js'
import {makeThieves} from './cutpurse.js'
import {makeRaces} from './races.js'
import {makeJobMarks} from './jobs.js'
import {makeQuayRooms} from './quayRooms.js'
import {makeGreatHalls} from './greatHalls.js'
import {makeNovember} from './november.js'
import {makeGalleys} from './galleys.js'
import {buildGalley,fleetSamples} from './galley.js'
import {makeWarren} from './bayWatch.js'
import {raidCamera} from './shantyRaid.js'
import {makeSkies} from './skies.js'
import {dens} from '../shared/greatBeasts.js'
import {fogAt,bank,lean} from '../shared/fog.js'
import {highSeas} from './highseas.js'
import {distantShore} from './webgpu/waterSky.js'
import {coasts} from './coast.js'
import {frameScale} from './viewport.js'
import {optics,owl} from './optics.js'
import {makeHerbs} from './herbs.js'
import {guarded} from '../shared/medicine.js'
import {daylight} from './light.js'
import {standAt,STAND_LIGHT} from '../shared/forestStand.js'
import {loadSurfaces} from './surfaces.js'
import {loadProps,detail} from './props.js'
import {dressFigures,watchFrom} from './figures.js'
import {loadPlants} from './foliage.js'
import {buildShip,yard} from './shipwright.js'
import {boatMaterials} from './portsFleet.js'
import {Mason} from './portsMason.js'
import {wreckField,sinkingHulls,fromShore} from './navyEffects.js'
import {fitKey,windAt,specs} from '../shared/navy.js'
import {woodland} from './woodland.js'
import {stillWater} from './stillwater.js'
import {whitewater} from './whitewater.js'
import {makeLots} from './lots/index.js'
import {streetWorks} from './lots/streetWorks.js'
import {country} from './lots/country.js'
import {makePorts} from './ports.js'
import {makeHolds} from './holdFolk.js'
import {dimPlans} from './foundation.js'
import {makeTraffic} from './traffic.js'
import {laneBoats} from '../shared/traffic.js'
import {makeEchoes} from './echoes.js'
import {angleRod} from './rodGrip.js'
import {given,warmMarket} from './throng.js'
import {errand} from './errands.js'
import {posture,placed} from './posture.js'
import {airborne,pivot,approachFriend} from './peerPose.js'
import {dressGuns} from './firearms.js'
import {makeOwnBody} from './ownBody.js'
import {dressed,same,eldest,ship as shipCompany} from './dress.js'

function carryParcel(o,active,t){
 if(active)o.parcel??=given(o.group,'crate')
 if(o.parcel)o.parcel.visible=active
 if(!active||!o.parcel)return
 o.habit??=errand(o.group)
 o.habit.do('bear',1,t,{})
 o.grasp(-1,.51);o.grasp(1,.51)
}
const landingCamera=()=>new T.PerspectiveCamera(68,innerWidth/innerHeight,.18,18000)
function lampsFor(scene){
 const lamp=new T.PointLight(0xffbb65,0,16);scene.add(lamp)
 // Keep Three's light count fixed from the first draw so lazy workshopArt does not recompile the scene.
 const roomLamp=new T.PointLight(0xffd6a2,0,5,2);roomLamp.name='Room lamp';scene.add(roomLamp);scene.userData.roomLamp=roomLamp
 return lamp
}

// A single detached scene, owned by the next crossing. Buildings and
// trees can be made without a player or a running lake simulation.
export async function prepareScenery(renderer,chart,g,quality,{x,y,z,yaw}){
 const scene=new T.Scene(),camera=landingCamera()
 const ready={scene,camera,quality,chart,dispose(){
  ready.coast?.dispose?.()
  ready.lots?.dispose()
  ready.towns?.throng.dispose()
  ready.forests?.dispose()
  ready.stage?.dispose()
  ready.graph?.dispose()
 }}
 try{
  detail(quality)
  await nextTask()
  if(!atTitle())return ready
  const sea=ready.sea=await highSeas(scene,chart,quality,renderer)
  await nextTask()
  if(!atTitle())return ready
  // Each yield gives the film and the keyboard another turn. If
  // Start intervenes, province keeps the parts already installed.
  function* fixtures(){
   ready.coast=coasts(scene,chart,quality,sea.uniforms,renderer)
   yield
   ready.stage=sceneStage(scene,renderer)
   yield
   ready.lamp=lampsFor(scene)
   ready.towns=makePorts(scene,chart,quality,renderer)
   ready.lots=makeLots({scene,chart,renderer,quality,g,works:{streets:streetWorks,country},palette:ready.towns.palette})
   yield
   ready.compose=optics(renderer,camera,sea.uniforms,quality)
   ready.graph=renderer.graph
   yield
   // Three includes the lights in its program key even at zero
   // intensity. Keep their owners, but never tick them on the title.
   ready.sites=makeSites(scene,chart,g,quality,renderer)
   yield
   ready.battle=road(scene,chart,g)
   yield
   ready.beacons=signals(scene,chart,g)
   yield
   ready.holds=makeHolds(scene,chart,g,ready.towns.throng,quality)
   yield
   ready.inland=stillWater(scene,chart,sea.uniforms,quality)
   yield
   ready.rapids=whitewater(scene,chart,quality,sea.uniforms)
   yield
   ready.traffic=makeTraffic(scene,chart,g,ready.towns.throng,quality,sea.uniforms)
   yield
   ready.line=makeGalleys(scene,chart,g,ready.towns.throng,quality,renderer)
   yield
   // Ask for the ground underfoot now. The rest of the shoreline
   // can wait until the shared shaders are in flight.
   ready.coast(x,z)
  }
  const parts=fixtures()
  while(atTitle()&&!parts.next().done)await nextTask()
  if(!atTitle())return ready
  await nextTask()
  if(!atTitle())return ready
  // The tailor can work while the material graphs are being made.
  // The stage already knows the layouts of every harbour material.
  // Don't put the entire waterfront and its uploads ahead of the sun.
  const streets=ready.towns.prepare(x,z)
  const blocks=ready.lots.prepare({position:{x,y:y??chart.height(x,z),z}},g)
  function* alongside(work){
   for(;;){
    const step=work.next()
    if(step.done)return step.value
    yield step.value
    if(atTitle()&&!streets.next().done)yield
    if(atTitle()&&!blocks.next().done)yield
   }
  }
  ready.forests=await assemble(alongside(woodland(scene,chart,quality,renderer,sea.uniforms)))
  // Stream the stage buffers a slice at a time too. The culling pass
  // would otherwise inherit all the unfinished uploads on the click.
  async function upload(){
   do{
    await nextTask()
    if(!atTitle())return
    ready.stage.flush()
   }while(ready.stage.pending)
  }
  if(!atTitle())return ready
  ready.stage.flush()
  await nextTask()
  if(!atTitle())return ready
  const samples=fleetSamples(rounds)
  scene.add(samples)
  camera.position.set(x,(y??Math.max(1,chart.height(x,z)))+1.7,z)
  camera.rotation.y=-(yaw??chart.nearest(x,z)?.yaw??0)
  camera.updateMatrixWorld()
  sea.cast.follow(camera.position,new T.Vector3(.5,.7,.3).normalize())
  const late=renderer.late
  const draw=()=>{
   const all=late.all
   late.all=true
   try{ready.compose(scene,1,.016)}finally{late.all=all}
  }
  try{
   await nextTask()
   if(atTitle())await assemble(alongside(landingDraws(renderer,draw,null,true)))
  }finally{
   samples.removeFromParent()
   for(const mesh of samples.children)mesh.geometry.dispose()
  }
  while(atTitle()&&!streets.next().done)await nextTask()
  while(atTitle()&&!blocks.next().done)await nextTask()
  if(atTitle())await upload()
  while(atTitle()&&ready.coast.stats().pending){
   await nextTask()
   if(atTitle())ready.coast(x,z)
  }
  if(atTitle())await assemble(buildGalley())
  const trees=ready.forests.prepare(x,z)
  while(atTitle()&&!trees.next().done)await nextTask()
  if(atTitle())await upload()
  return ready
 }catch(e){ready.dispose();throw e}
}

export async function province(renderer,chart,g,api,ready){
 const scene=ready?.scene||new T.Scene(),culled=new Map()
 let cavern,loadingCave,lastMistSmell=-999,lastMistFarBell=-999
 let deepNow=false
 const peeks=lookUp()
 const camera=ready?.camera||landingCamera()
 if(import.meta.env?.VITE_DIAG)window.kwCam=()=>camera
 const quality=g.options.quality
 detail(quality)
 dressFigures(renderer)
 // Pipeline surfaces, props, foliage and owned guns while scene construction runs in parallel.
 const surfacesReady=loadSurfaces(renderer)
 const propsReady=loadProps(renderer)
 const plantsReady=loadPlants(renderer)
 const carried=dressGuns(renderer,Object.keys(g.p?.gear||{}).filter(k=>g.p.gear[k]))
 g.scene=scene
 await nextTask()
 const sea=ready?.sea||await highSeas(scene,chart,quality,renderer)
 await nextTask()
 const enclosed=mineView(chart)
 let sump,ladders
 const coast=ready?.coast||coasts(scene,chart,quality,sea.uniforms,renderer)
 await nextTask()
 const inland=ready?.inland||stillWater(scene,chart,sea.uniforms,quality),rapids=ready?.rapids||whitewater(scene,chart,quality,sea.uniforms)
 const outposts=makeOutposts(scene,chart),battle=ready?.battle||road(scene,chart,g),watch=makeJustice(scene,g)
 const dives=diveSites(scene,chart)
 g.ports=chart.ports
 await nextTask()
 const hearWonders=wonderSounds(g)
 const sites=g.sites=ready?.sites||makeSites(scene,chart,g,quality,renderer),marks=makeWayMarks(scene,chart,sites.palette,sceneStage(scene,renderer))
 await nextTask()
 dressBeasts(renderer,quality);bringRides(renderer);prepareTeams()
 warmHarness(scene);warmStandard(scene)
 warmSkiff(scene,shop);warmHut(scene)
 const stack=reek(1).mesh
 stack.geometry.instanceCount=1
 stack.userData.approach=true
 warmLayout(scene,stack)
 // A winter start in the open can be a long way from the first lamp.
 const tracksSample=snowTracks(scene,false,1).mesh
 tracksSample.name='Runner marks sample'
 warmLayout(scene,tracksSample)
 warmLayout(scene,burning([['wick',0,0,0,.05,.1]]))
 // The first approach sees the landing from the water, before the
 // walker belongs to a district. Prepare the market layouts there too.
 if(g.p?.travel&&(g.p.district||!g.p.look))warmMarket(scene,!g.p.look)
 // The race and galley lights use a single card. Distant beacons
 // use an instanced layout, even when there is only one in view.
 warmLayout(scene,glowball(0xffffff))
 // The camps, punts and wrecks use the shipyard palette. Unlike oars
 // and staged port buildings they arrive as ordinary meshes.
 const afloat=g.p?.ship?.active&&!g.p.travel
 const furniture=new Mason()
 for(const key of ['plain','oak','brick','print','flag','hemp','deck','hull','gilt'])furniture.box(key,0xffffff,0,0,0,1,1,1)
 if(afloat)furniture.box('slate',0xffffff,0,0,0,1,1,1)
 const palette=yard()
 // The small ducks use the plain vertex colours without receiving
 // the sun map. This is a separate layout from the ship's timbers.
 if(afloat){
  const feathers=new T.Mesh(furniture.batches.oak.geometry(),palette.plain)
  feathers.userData.approach=true
  warmLayout(scene,feathers)
 }
 if(renderer.late)renderer.late.atSea=!!g.p?.ship?.active
 for(const mesh of [...furniture.finish(palette).children]){
  if(mesh.material===palette.plain)mesh.userData.approach=true
  if(g.p?.ship?.active&&(mesh.material===palette.hull||mesh.material===palette.flag||mesh.material===palette.slate))mesh.userData.approach=true
  warmLayout(scene,mesh)
 }
 const splashes=makeSplashes(scene,sea.wave,quality),flies=makeDragonflies(scene,chart,g,quality)
 g.ripple=(x,z,size,o)=>splashes.at(x,z,size,o)
  await nextTask()
 const skiffs=g.skiffs=makeSkiffs(scene,chart,g,{wave:sea.wave,send:api.send,sky:sea.uniforms})
 const fast=makeAlongside(scene,chart,g),self=makeOwnBody(scene,g)
 const herbs=g.herbs=makeHerbs(scene,chart,g,quality)
 await nextTask()
 const wildlife=g.wild=makeWildlife(scene,chart,g,quality,sites.palette)
 const isle=g.isle=makeManitou(scene,chart,g,sites.palette)
 const drift=g.drift=makeDrift(scene,chart,g,sites.palette)
 const meetings=g.meetings=makeWaterMeetings(scene,chart,g,sites.palette,api.send)
 const balloons=g.balloons=makeBalloons(scene,chart,g,sites.palette)
 const archery=g.butts=makeArchery(scene,g)
 const buoys=g.races=makeRaces(scene,chart,g,sites.palette),jobMarks=g.jobMarks=makeJobMarks(scene,chart,g,sites.palette),rooms=g.halls=makeQuayRooms(scene,chart,g),civic=g.great=makeGreatHalls(scene,chart,g)
 const bayWatch=g.warren=makeWarren(scene,chart,g,sites.palette)
 const november=g.november=makeNovember(scene,chart,g,sites.palette),skies=g.skies=makeSkies(g,sea.uniforms,api)
 const fans=g.fans=makeAdmirers(scene,chart,g,sites.palette,api)
 const thieves=g.thief=makeThieves(scene,chart,g,sites.palette,api)
 const lamp=ready?.lamp||lampsFor(scene);let shade=1
 await nextTask()
 const forests=ready?.forests||await assemble(woodland(scene,chart,quality,renderer,sea.uniforms))
 const towns=ready?.towns||makePorts(scene,chart,quality,renderer);g.towns=towns
 const lots=g.lots=ready?.lots||makeLots({scene,chart,renderer,quality,g,works:{streets:streetWorks,country},palette:towns.palette})
 if(ready)ready.lots=lots
 // Doors and inn windows arrive together on the last stretch into
 // town, even from inland. Keep their layouts between towns. Moored
 // hulls and flags need the moving instance layout only at sea.
 const wood=boatMaterials(towns.palette)
 for(const key of afloat?['hull','flag','oak']:['oak']){
  const mesh=new T.InstancedMesh(furniture.batches[key].geometry(),wood[key],1)
  if(key==='oak')mesh.setColorAt(0,new T.Color())
  else mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.castShadow=mesh.receiveShadow=true
  if(afloat)mesh.userData.approach=true
  warmLayout(scene,mesh)
 }
 const pane=new Mason()
 pane.box('clearPane',0xffffff,0,0,0,1,1,1)
 if(afloat)pane.box('glass',0xffffff,0,0,0,1,1,1)
 for(const glass of [...pane.finish(wood).children]){
  if(afloat)glass.userData.approach=true
  warmLayout(scene,glass)
 }
 if(import.meta.env?.VITE_DIAG)g.streaming=p=>({
  ...p&&{landing:towns.landingState(p.id),woodlot:forests.woodlot(p.landX,p.landZ),grid:coast.resolution(p.landX,p.landZ)},
  ground:Math.max(0,chart.height(camera.position.x,camera.position.z)),coast:coast.stats(),forest:forests.stats(),town:towns.pending()})
 await nextTask()
 const holds=g.holds=ready?.holds||makeHolds(scene,chart,g,towns.throng,quality),farms=g.farms=makeFarms(scene,chart,g,sites.palette,quality,towns.throng);g.seaWave=sea.wave;g.shore=chart
 const traffic=g.traffic=ready?.traffic||makeTraffic(scene,chart,g,towns.throng,quality,sea.uniforms)
 traffic.ferries.call=(...a)=>g.ferry?.call(...a)
 g.trails=sea.trails
 await nextTask()
 const beacons=ready?.beacons||signals(scene,chart,g),batteries=harbourWatch(scene,chart,g,towns.throng)
 await nextTask()
 const line=g.galleys=ready?.line||makeGalleys(scene,chart,g,towns.throng,quality,renderer)
 const indoors=eye=>[...(towns.rooms?.(eye)||[]),...sites.rooms(eye),...farms.rooms(eye),...lotRooms(chart,eye),...line.rooms(eye),...shelters(g,eye)]
 const dusk=sea.uniforms.dusk={value:0},echoes=g.echoes=makeEchoes(scene,chart,g,sites.palette,quality,{...api,wave:sea.wave,dusk,hush:forests.hush})
 await nextTask()
 const adapt=frameScale(quality,g.view)
 const compose=ready?.compose||optics(renderer,camera,sea.uniforms,quality)
 const lamps=g.lamps=makeLampfield(g),magic=magicView(scene,g)
 let anglingLoad
 const models=new Map(),crew=new Map()
 g.crewFigures=crew
 // Going over the rail changes the camera, not the ship. Take ownership
 // of the models already in the scene until they leave the normal view.
 function keepHull(id,m,s){
  if(!s?.active||s.lost||s.id!==id)return false
  const key=id+fitKey(s)+(s.mascot||'')
  if(models.has(key))return false
  m.veil(0);m.shipId=s.id
  models.set(key,m)
  return true
 }
 const flotsam=wreckField(scene,sea.wave,id=>g.p.ship?.id===id?g.p.ship:g.players.find(p=>p.ship?.id===id)?.ship,sea.trails.wreck)
 g.drawnHull=id=>{
  const own=g.hullOf?.(id)||g.boarders?.hullOf?.(id)
  if(own)return own
  const s=g.players.find(o=>o.ship?.id===id)?.ship
  const hit=s&&models.get(id+fitKey(s)+(s.mascot||''))?.root
  if(hit)return hit
  for(const m of models.values())if(m.shipId===id)return m.root
  return null
 }
 let plain=0,shadowAt=0,shadowGap=0,shadowFrom=new T.Vector3(1e5,0,1e5)
 const mood={sun:1,sky:1,r:1,g:1,b:1,ar:.42,ag:.416,ab:.306,mist:0,tint:[1,1,1]}
 // Somebody else's ship runs on between one word of her and the next.
 function glide(m,s,dt){
  const plan=s.harbourPlan||s.pilotage
  if(plan){const now=g.w.time,q=piloted(plan,now);m.at={x:q.x,z:q.z,yaw:q.yaw};return {...s,...m.at,speed:q.speed,turn:q.turn,sway:q.sway,canvas:canvasOf(plan,now,q),heel:0}}
  const at=m.at??={x:s.x,z:s.z,yaw:s.yaw},way=(s.active||s.eta||s.id<0)&&!s.board?s.speed*(s.warp||1):0,u=Math.sin(s.yaw),v=-Math.cos(s.yaw),late=g.line?.lag?.()||0
  const x=s.x+u*way*late,z=s.z+v*way*late,line=g.galley?.berthOf(s)
  if(line){Object.assign(at,line);return {...s,...at}}
  if(Math.hypot(x-at.x,z-at.z)>Math.max(50,way*3)||!way&&!s.active&&!(s.id<0))Object.assign(at,{x,z,yaw:s.yaw})
  else{const k=1-Math.exp(-dt*5.5),turn=s.yaw-at.yaw;at.x+=u*way*dt;at.z+=v*way*dt;at.x+=(x-at.x)*k;at.z+=(z-at.z)*k;at.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*k}
  return {...s,...at,steady:!s.active&&!s.eta&&!(s.id<0)}
 }
 const paths=new Map()
 function leaveCrew(id){
  const o=crew.get(id)
  o.cradle?.traverse(m=>m.geometry?.dispose())
  o.loose?.cloth?.dispose();o.hat?.release?.();o.glasses?.release?.()
  scene.remove(o.group);crew.delete(id)
 }
 function moorings(dt,helm,mine=false){
  const active=new Set(),visible=new Set(),moored=new Set()
  // A berth has one visible slip. Keep the local ship in it until
  // another ship casts off, avoiding two hulls flickering in place.
  if(!mine)fast.begin()
  const crewAtPier=mine?g.players:helm.ashore?[g.p,...g.players.filter(p=>p.id!==g.p.id)]:[...g.players]
  const now=g.w.time,fleet=!mine&&!helm.yard&&!privateIce(g)&&g.w.fleet
  flotsam(fleet,helm,now,g.clock)
  if(!mine)for(const ship of bayWatch.ships)crewAtPier.push({ship,berthed:true})
  if(fleet&&helm.ashore){
   fromShore(scene,g,helm,dt,camera)
   for(const ship of [...fleet.enemies,...g.w.province.breakers||[]])if(ship.hp>0&&Math.hypot(ship.x-helm.x,ship.z-helm.z)<900)crewAtPier.push({ship,berthed:true})
   if(fleet.foundering?.length)sinkingHulls(fleet,helm,now,crewAtPier.map(p=>p.ship).filter(s=>s?.active),ship=>crewAtPier.push({ship,berthed:true}))
  }
  if(!mine)for(const ship of g.w.province.berths||[])if(Math.hypot(ship.x-helm.x,ship.z-helm.z)<900)crewAtPier.push({ship,berthed:true})
  for(const p of crewAtPier){
   if(mine&&(!inDig(chart,p.travel)||Math.hypot(p.travel.x-helm.x,p.travel.y-camera.position.y,p.travel.z-helm.z)>36))continue
   const s=mine?null:p.ship
   // The one under the helm is drawn there, and two friends aboard are one ship.
   if(s?.active&&s.id!==g.p.ship?.id&&privateIce(g))continue
   if(s&&!g.boarders?.holds(s.id)&&(p.berthed||helm.ashore||!s.active&&s.id!==g.p.ship?.id)&&(s.active||!moored.has(berthKey(s)))&&Math.hypot(helm.x-s.x,helm.z-s.z)<900){
    if(!s.active)moored.add(berthKey(s))
    // An early rescue can put her back at her berth while the old hull is still going down.
    const rescued=s.lost&&p.berthed&&crewAtPier.some(o=>o.ship?.id===s.id&&!o.ship.active)
    const id=s.id+fitKey(s)+(s.mascot||'')+(rescued?' wreck':'')
    const drawn=active.has(id)
    active.add(id)
    if(!models.has(id)){
     const m=buildShip(s,false);m.shipId=s.id
     if(quality==='low')m.root.cullRadius=56
     scene.add(m.root);models.set(id,m)
    }
    if(!drawn){
     const q=s.lost?s:glide(models.get(id),s,dt)
     models.get(id).update(q,g.clock,dt,sea.wave,null,false,g.day,s.lost||s.mastAt!=null?now:g.w.time,shipCompany(g,s),g.w.province.skiffs)
     if(s.escort&&now<s.flagAt+1)answerFlag(models.get(id),q,g)
     if(s.escort&&now<s.flagAt+7||models.get(id).signal?.g.visible)signal(models.get(id),q,now)
     if(!s.lost&&(helm.ashore||s.escort&&!s.anchor)&&(Math.abs(q.speed||0)>.3||Math.hypot(q.x-helm.x,q.z-helm.z)<90)){
      const h=specs(s);sea.trails.pass('s'+s.id,q.x,q.z,q.yaw,q.speed,h.L,h.B)
     }
    }
    if(!drawn&&!s.active){
     const hull=models.get(id).root,d=g.w.province.damageAtSea?.['m'+s.id]
     flood(hull,d,g.w.time,10)
     if(d?.sunk==null&&!s.eta)fast.tie(id,s,hull)
    }
   }
   const air=paths.get(p.id),here=air||p.travel
   if(p.id===g.p.id||!here||here.ride||p.flight||Math.hypot(helm.x-here.x,helm.z-here.z,air?camera.position.y-here.y:0)>(air?300:150))continue
   visible.add(p.id)
   const deck=here.deck,aboard=!air&&!p.doing?.track&&skiffs.seatOf(p)
   const ride=!air&&!aboard&&moving(p,g.w.time,g.w)
   // Sample the walk in deck coordinates before the ship adds this
   // frame's roll and heave. Nobody marches to keep up with the hull.
   let q=air||aboard||ride
   const spot=deck&&(crew.get(p.id)?.spot||{})
   if(!q&&deck){
    const step=tread(spot,deck,g.w,3,deck.lift),on=g.galley.stand(deck,step.x,step.y+step.lift,step.z)
    q=placed(p,{...p.travel,x:on.x,y:on.y,z:on.z,yaw:g.galley.poseOf(deck.id).yaw+step.yaw})
   }
   q??=placed(p,p.travel)
   const first=eldest(g.players,p),winter=seasonAt(g.w).snow>.35;if(crew.has(p.id)&&!same(crew.get(p.id),p,first,winter))leaveCrew(p.id)
   if(!crew.has(p.id)){
    const other=dressed(p,first,null,winter)
    other.group.position.set(q.x,q.y,q.z);other.group.userData.caveKeep=true
    scene.add(other.group);crew.set(p.id,other)
   }
   const other=crew.get(p.id)
   const way=air||ride||deck||aboard?null:tread(other,q,g.w,3,p.jump)
   other.spot=spot
   const path=way||spot?.tread
   other.pace=(other.pace||0)+(Math.min(1,(path?.v||0)*.19)-(other.pace||0))*(1-Math.exp(-9*dt))
   const stride=other.pace<.02?0:other.pace
   if(!way)other.tread=null
   // Keep fast passes on the flight clock and moving decks on their hull.
   const at=other.group.position
   if(air?air.speed<=6:way&&!p.travel.swim)approachFriend(at,way||q,way?.lift)
   else{at.copy(way||q);if(way)at.y+=way.lift}
   if(p.travel.hung&&p.travel.bound>g.w.time)other.group.position.y=q.y+Math.min(1.58,(g.w.time-p.travel.hung)*3.4)
   if(!air&&p.travel.swim&&!p.travel.cave&&!p.travel.pool){
    other.group.position.y+=sea.wave(q.x,q.z,g.clock)*Math.max(0,1-(p.travel.depth||0)*.39)
    if(!(p.travel.depth>.2)){
     const {x,z}=other.group.position
     sea.trails.swim(p.id,x,z,now)
     if(stride>.1&&g.clock>(other.stroke||0)){
      g.ripple(x,z,.57,{wet:.16});other.stroke=g.clock+.62
     }
    }
   }
   if(aboard)other.group.quaternion.copy(aboard.q);else other.group.rotation.set(0,-(way?.yaw??q.yaw),0)
   other.aboard=aboard
   const meAt=g.walker
   // A companion leaning in must not cover the speaker's face. Use the
   // same sight line as the street crowd, on the reader's screen only.
   other.group.visible=!p.resting&&!(g.parley?.on&&g.parley.apart(at.x,at.z))&&(g.mode==='survey'||!meAt||Math.abs(q.y-meAt.y)>1.75||
    Math.hypot(meAt.x-other.group.position.x,meAt.z-other.group.position.z)>.51)
   const swing=g.swings?.[p.id]!=null?Math.max(0,1-(g.clock-g.swings[p.id])*2):0
   other.time=g.w.time
   const busy=air||p.doing||p.down||p.lifting||aboard
   const cradle=!air&&hasBasket(p,p.travel)
   const parcel=!cradle&&!busy&&!p.fishing&&!p.sign&&!p.travel.swim&&!p.travel.rung&&p.bale&&p.tool==='hands'
   const actor=cradle||p.cast||p.waking!=null?{...p,tool:'hands'}:air?{...p,travel:air,tool:'hands',doing:null,tuneEnd:0}:busy||p.fishing||p.tuneEnd>g.w.time?{...p,tool:'hands'}:p
   other.update(g.clock,busy?0:stride,air?0:swing,!air&&!!p.guard,actor,g.w.time,g.fightFloor,path)
   posture(other,actor,g.clock,here,g.thief,g.w)
   castOther(other,p,g.w.time)
   if(air)stream(other,g.clock,flying(other,air,g.clock,p.sign))
   else if(other.loose){other.loose.cloth?.dispose();other.loose=null}
   if(!other.group.userData.fencing&&!busy&&path&&!p.travel.swim&&!p.travel.rung)pivot(other,path,dt)
   else if(path)path.heading=path.yaw
   if(here.fall?.wings>g.w.time)flying(other,{lift:1,speed:6,bank:0,pitch:here.pitch||0},g.clock,p.sign)
   else if(!busy&&path?.lift)airborne(other,path.lift)
   if(!air&&p.fishing)angleRod(other,p.fishing,g.clock,g.w.time)
   if(parcel||other.parcel)carryParcel(other,!!parcel,g.clock)
   if(cradle||other.cradle)holdBasket(other,!!cradle,sites.palette,g.clock)
  }
  for(const key of crew.keys())if(!visible.has(key))leaveCrew(key)
  if(mine)return
  // Anybody just leaving or just coming in, and what is still between her and the pier.
  const leaving=new Set([helm.ashore?null:g.p.ship,...crewAtPier.map(p=>p.ship)])
  for(const s of leaving){
   const plan=s?.harbourPlan||s?.pilotage
   if(!plan||Math.hypot(helm.x-s.x,helm.z-s.z)>400)continue
   const root=(!helm.ashore&&s.id===g.p.ship.id?g.hullOf?.(s.id):null)||models.get(s.id+fitKey(s)+(s.mascot||''))?.root,off=loose(plan,g.w.time),at=berthed(plan)
   if(root&&at.side&&off.lines<.999)fast.tie(s.id,{...s,active:false,x:at.x,z:at.z,yaw:at.yaw,port:plan.port||s.port},root,off)
  }
  fast.end()
  for(const [key,m] of models)if(!active.has(key)){m.dispose();models.delete(key)}
 }
 // On foot, let the two sets of surrounding scenery take turns on
 // Low. Keep elapsed time and update both on a turn or a change of place.
 const lastPlace=new T.Vector3(Infinity,0,0),lastLook=new T.Quaternion()
 let placeTime=0,wildTime=0,nextPlace=true
 // Keep the same error boundary as a normal frame across yields.
 function* steps(name,job){
  while(g.safe(name,()=>job.next())?.done===false)yield
 }
 function render(dt,helm){
  // Only the first landing has unfinished work between turns. During
  // play the entire view stays in one call, including the sun and lake.
  const landing=helm.firstLanding&&renderer.late?.people
  const frame=picture(dt,helm,landing)
  if(landing)return nextTask().then(()=>assemble(frame))
  frame.next()
 }
 function* picture(dt,helm,landing){
  seasonView(g.w)
  renderer.info.reset()
  // Before anyone takes a figure off the stage, see who has just fallen.
  g.safe('the fallen',()=>g.drawLoot?.notice())
  const under=caveDeep(g.walker),mine=helm.mine&&enclosed(camera),deep=!!(under?.deep||mine),peek=deep&&peeks(renderer.late,camera.position),isDeep=deep&&!peek
  if(mine){
   g.safe('coast',()=>coast(camera.position.x,camera.position.z,false,camera.position.y,true,null,true))
   g.safe('outposts',()=>{outposts.update(g,camera,true);outposts.inspect(g,camera)})
  }
  if(cavern)cavern(camera,sea.uniforms)
  else if(!loadingCave&&caves.some(c=>Math.abs(c.x-camera.position.x)<520&&Math.abs(c.z-camera.position.z)<640)){
   loadingCave=enqueue({priority:PRI.NEAR,run:()=>import('./caves/view.js')})
   loadingCave.then(({underground})=>cavern=underground(scene,chart,g),e=>{
    loadingCave=null
    console.warn('Loading cave',e)
   })
  }
  if(camera.aspect!==innerWidth/innerHeight){
   camera.aspect=innerWidth/innerHeight
   camera.updateProjectionMatrix()
  }
  if(landing)yield
  owl.value=T.MathUtils.damp(owl.value,guarded(g.p,'night')?1:0,1.6,dt)
  g.safe('splashes',()=>splashes.update(g.w.time))
  if(!isDeep){
   if(!helm.ashore)g.transport.draw(scene,chart,dt,camera.position)
   const alternate=(g.view.budget||quality)==='low'
   const both=!alternate||!helm.ashore||helm.firstLanding||g.fight||renderer.late?.all||
    lastPlace.distanceToSquared(camera.position)>1||Math.abs(lastLook.dot(camera.quaternion))<.999
   placeTime+=dt;wildTime+=dt
   if(both||nextPlace){
    const elapsed=placeTime;placeTime=0
    if(landing)yield
    g.safe('outposts',()=>outposts.inspect(g,camera))
    g.safe('wonder sounds',hearWonders)
    g.safe('lookouts',()=>beacons(elapsed,camera))
    g.safe('battery',()=>batteries(camera))
    g.safe('outposts',()=>outposts.update(g,camera))
    if(landing)yield
    if(landing)yield* steps('sites',sites.landing(elapsed,camera))
    else g.safe('sites',()=>sites.update(elapsed,camera))
    g.safe('way marks',()=>marks.update(camera.position,g.w,g.population))
    if(landing)yield
    if(landing&&farms.landing)yield* steps('farms',farms.landing(elapsed,camera))
    else g.safe('farms',()=>farms.update(elapsed,camera))
    g.safe('drift',()=>drift.update(elapsed,camera));g.safe('islands',()=>isle.update(elapsed,camera));g.safe('quay rooms',()=>rooms.update(elapsed,camera,g.night?.dark||0));g.safe('great halls',()=>civic.update(elapsed,camera,g.night?.dark||0))
   }
   if(both||!nextPlace){
    const elapsed=wildTime;wildTime=0
    if(landing)yield
    if(landing&&!g.stilled)yield* steps('wildlife',wildlife.survey(camera.position))
    if(!g.stilled)g.safe('wildlife',()=>wildlife.update(elapsed,camera))
    g.safe('herbs',()=>herbs.update(camera))
    g.safe('dragonflies',()=>flies.update(elapsed,camera,sea.uniforms.day.value>.55&&sea.uniforms.rain.value<.05&&!sea.uniforms.submerged.value))
   }
   if(landing)yield
   g.safe('job marks',()=>jobMarks.update(dt,camera));g.safe('balloons',()=>balloons.update(dt,camera));g.safe('fan',()=>fans.update(dt,camera));g.safe('thieves',()=>thieves.update(dt,camera));g.safe('buoys',()=>buoys.update(dt,camera,sea.wave));g.safe('archery',()=>archery.update(dt,camera));g.safe('november',()=>november.update(dt,camera,sea.wave))
   if(alternate){
    nextPlace=!nextPlace
    lastPlace.copy(camera.position);lastLook.copy(camera.quaternion)
   }
    g.safe('water meetings',()=>meetings.update(dt,camera,sea.wave))
  }
  // One lamp for the lantern in the hand, or for the light that got out of the jar.
  const diving=g.swimmer?.submerged&&g.p?.tool==='lantern'
  // The lantern on the belt stays lit whatever is in the hands: a sword drawn
  // or a hammer taken up in a mine used to put the light out.
  const belt=!g.swim&&g.p?.belt?.includes('lantern')&&g.p.tool!=='lantern'
  const mining=helm.mine||helm.ashore&&(belt||g.p?.tool==='lantern')&&overCut(chart,g.walker)
  const working=mining&&belt
  const star=g.p?.keeps?.includes('star'),held=helm.ashore&&(working||g.p?.tool==='lantern')&&(!g.swim||diving),full=star||g.p.lamp>g.w.time
  const key=g.parley?.k>.01&&g.keyLight
  const wisp=g.p?.wisp
  const mage=mining&&wisp?.until>g.w.time&&!(wisp.tucked>g.w.time)
  const other=g.handLight|| (mage?{at:wisp.at||camera.position,colour:0xffedb1,power:42,reach:17}:key?{at:key,colour:0xeaf2ff,power:key.k*(1.9+1.15*(1-(g.day??1))),reach:5}:balloons.shine()||!held&&drift.shine())
  if(other){lamp.position.copy(other.at);lamp.color.setHex(other.colour);lamp.intensity=other.power;lamp.distance=other.reach}
  else if(mining&&held&&!diving){
   lamp.position.set(.12,-.12,0).applyQuaternion(camera.quaternion).add(camera.position)
   lamp.color.setHex(0xffd59f)
   lamp.intensity=(star?64:full?42:27)*(g.p.gear?.glass?1.35:1)*(g.p.mineAir?.63+.22*Math.sin(g.clock*13)+.13*Math.sin(g.clock*23):1)
   lamp.distance=18
  }else if(diving){
   // The glass is close to the diver. Let the stonework and fish
   // catch its light and cast shadows just as they do on land.
   lamp.position.set(.4,-.17,-.34).applyQuaternion(camera.quaternion).add(camera.position)
   lamp.color.setHex(0xffcf8d)
   lamp.distance=10.5
   lamp.intensity=(full?215:170)*(1-.8*(g.day??1))
  }else{
   // Held out to the right and a little low, so that things have a dark side,
   // and never so far out that it ends up behind the wall one is standing at.
   lamp.position.set(.3,-.28,-.06).applyQuaternion(camera.quaternion).add(camera.position);lamp.color.setHex(0xffb35a)
   const f=1+.05*Math.sin((g.w?.time||0)*11)+.03*Math.sin((g.w?.time||0)*27.3)
   // Nobody holds a lantern right up to somebody's face.
   const d=held?g.crowd?.face?.()??9:9;shade+=(Math.min(1,Math.max(.4,(d/2.7)**.8))-shade)*(1-Math.exp(-.1))
   lamp.intensity=held?(star?230:full?150:95)*(g.p.gear?.glass?1.35:1)*f*isle.flame*shade:0;lamp.distance=(star?52:full?42:32)*(g.p.gear?.glass?1.5:1)
  }
  const wick=(g.w.province.shafts||g.w.province.mineProps||g.w.province.mineRails||g.trackPlan||g.roofDust||ladders)&&(ladders??=shaftWorks(scene))(g.w.province,camera.position,g)
  const underground=mining?coast.light(lamp,g.w.province.builds,camera.position,g.clock,wick,g.w.time):0
  sea.uniforms.underground=underground
  sea.uniforms.beltLight=underground&&lamp.intensity>0
  if(g.w.province.mine||sump)(sump??=mineWorks(scene,chart))(g.w.province.mine,camera.position,g.clock,lamp)
  if(landing)yield
  g.safe('skiffs',()=>skiffs.update(dt,camera))
  camera.updateMatrixWorld(true)
  for(const id of paths.keys())if(!g.players.some(o=>o.id===id))paths.delete(id)
  for(const o of g.players)if(o.id!==g.p.id)flightPath(paths,o,g.w,dt)
  g.safe('company',()=>g.company?.draw(camera));g.soar?.draw(camera)
  camera.userData.hairWind=g.roofed?null:sea.uniforms.wind.value
  watchFrom(camera,quality)
  g.safe('dives',()=>dives(g,camera))
  g.safe('watch',()=>watch(dt,camera,helm))
  const fog=g.fog=fogAt(g.w?.time||0,camera.position.x,camera.position.z)
  const fell=g.w?.province?.taken?.['den:hollowking/0']-12
  if(fell>0&&g.w.time-fell<12){
   const lift=T.MathUtils.smoothstep(g.w.time-fell,0,3)*(1-T.MathUtils.smoothstep(g.w.time-fell,9,12))
   const d=Math.hypot(camera.position.x-dens.hollowking.x,camera.position.z-dens.hollowking.z)
   const left=1-lift*(1-T.MathUtils.smoothstep(d,65,130))
   fog.inside*=left;fog.k*=left
  }
  sea.uniforms.wall.value.set(fog.back-lean(camera.position.z+3100)-camera.position.x,fog.front-lean(camera.position.z)-camera.position.x,bank.top,fog.k);sea.uniforms.wander.value=1;sea.uniforms.inside.value=fog.inside*(1-T.MathUtils.smoothstep(camera.position.y,bank.top*.6,bank.top*1.1))
  if(landing)yield
  for(const f of g.w.province.fields||[]){
   if(!f.mist||g.w.time>=f.until)continue
   const p=camera.position,d=Math.hypot(p.x-f.x,p.z-f.z)
   const veil=(1-T.MathUtils.smoothstep(d,f.mist-4,f.mist))*(1-T.MathUtils.smoothstep(p.y-f.y,2,4))
   sea.uniforms.inside.value=Math.max(sea.uniforms.inside.value,veil*Math.min(1,(f.until-g.w.time)*2))
  }
  const mistNow=g.w?.time||0,mistDist=Math.hypot(camera.position.x-MIST_X,camera.position.z-MIST_Z)
  if(mistDist<4600){
   const localMist=Math.max(isle.mist,mistHookFogAt(mistNow,camera.position.x,camera.position.z,g.w?.province?.sites?.state))
   sea.uniforms.inside.value=Math.max(sea.uniforms.inside.value,localMist*(1-T.MathUtils.smoothstep(camera.position.y,bank.top*.6,bank.top*1.1)))
   if(localMist>.01&&fog.inside<.3){
    sea.uniforms.wall.value.set(-300,300,bank.top*.6,localMist)
    sea.uniforms.wander.value=0
   }
   const mc=mistHookCycle(mistNow,g.w?.province?.sites?.state)
   if(mc.smell>.18&&!mc.active&&mistNow-lastMistSmell>75){
    lastMistSmell=mistNow
    g.sound?.spelled?.cue('A cold drift of pine-pitch, wet wool, and burnt lamp-oil blows over the water',{x:MIST_X,y:2,z:MIST_Z},{secs:5.2})
   }else if(mc.active&&mistDist>560&&mistDist<2200&&mistNow-lastMistFarBell>14){
    lastMistFarBell=mistNow
    const v=Math.max(.12,1-mistDist/2300)*.55
    g.sound?.emit('bell',{at:{x:MIST_X,y:4,z:MIST_Z},v})
    g.sound?.spelled?.cue('A slow bronze fog-bell tolls far out over the water',{x:MIST_X,y:4,z:MIST_Z},{suppress:['bell'],secs:5.0})
   }
  }
  g.safe('sea',()=>sea.update(dt,camera,g,helm))
  // The camera can be below the lake and still have a dry roof.
  if(helm.mine&&!g.swimmer?.submerged){
   camera.layers.disable(1)
   sea.uniforms.submerged.value=sea.uniforms.swimming.value=0
  }
  g.day=sea.uniforms.day.value
  let inside=indoors(camera.position)
  // A house across the green does not make it dark out here.
  const within=(q,m)=>{const c=Math.cos(q.a),n=Math.sin(q.a),x=camera.position.x-q.x,z=camera.position.z-q.z,y=camera.position.y;return Math.abs(c*x-n*z)<q.w+m&&Math.abs(n*x+c*z)<q.d+m&&y>q.y0-m&&y<q.y1+(q.gable||0)+m},covered=()=>inside.some(q=>!q.near||within(q,2.4))
  g.safe('Warren Bay',()=>bayWatch.update(dt,camera.position))
  g.safe('skies',()=>skies.update(dt,camera,chart,helm.ashore&&covered()))
  g.safe('echoes',()=>echoes.update(dt,camera))
  const {rain,storm,flash,visibility}=sea.uniforms
   // Subtle stand-specific light and damp mist when walking through the bush.
   // A skiff still uses the walking camera. The forest survey extends
   // out into the lake, but its swamp mist must stop at the bank.
   const inBush=helm.ashore&&!deep&&!g.swimmer?.active&&g.mode==='play'&&!covered()
   const bankHeight=inBush?chart.fast(camera.position.x,camera.position.z):0
   const coverAtEye=bankHeight>0?T.MathUtils.smoothstep(bankHeight,0,1.4)*(1-T.MathUtils.smoothstep(camera.position.y-bankHeight,14,22)):0
   const st=coverAtEye&&chart.country?standAt(chart.country,camera.position.x,camera.position.z,camera.position.y):null
   const L=st?.strength>.1?STAND_LIGHT[st.kind]:STAND_LIGHT.mixed,sw=(st?.strength||0)*coverAtEye
   const trSun=1+(L.sun-1)*sw,trSky=1+(L.sky-1)*sw,trR=1+(L.tint[0]-1)*sw,trG=1+(L.tint[1]-1)*sw,trB=1+(L.tint[2]-1)*sw
   const ar=(L.albedo>>16&255)/255,ag=(L.albedo>>8&255)/255,ab=(L.albedo&255)/255
   mood.sun=T.MathUtils.damp(mood.sun,trSun,2.2,dt);mood.sky=T.MathUtils.damp(mood.sky,trSky,2.2,dt)
   mood.r=T.MathUtils.damp(mood.r,trR,2.2,dt);mood.g=T.MathUtils.damp(mood.g,trG,2.2,dt);mood.b=T.MathUtils.damp(mood.b,trB,2.2,dt)
   mood.ar=T.MathUtils.damp(mood.ar,.42*(1-sw)+ar*sw,2.2,dt);mood.ag=T.MathUtils.damp(mood.ag,.416*(1-sw)+ag*sw,2.2,dt);mood.ab=T.MathUtils.damp(mood.ab,.306*(1-sw)+ab*sw,2.2,dt)
   mood.mist=T.MathUtils.damp(mood.mist,L.mist*sw,1.8,dt);mood.tint[0]=mood.r;mood.tint[1]=mood.g;mood.tint[2]=mood.b
   if(mood.mist>.0001)scene.fog.density=visibility.value+=mood.mist
  if(g.scope.k&&!g.swimmer?.active)scene.fog.density=visibility.value*=1-.66*g.scope.k
  // Weather makes way for another year.
  // And for whoever is drawing a town: a plan is read on a clear day.
  plain=T.MathUtils.damp(plain,g.mode==='survey'?1:g.night?.aloft?.8:0,7,dt);const clear=Math.max(dusk.value,plain,lanternLit(g.p)?.65:0)
  if(clear>.01){const q=1-.8*clear;scene.fog.density=visibility.value*=q;sea.uniforms.inside.value*=1-clear;sea.uniforms.wall.value.w*=1-clear}
  // Prepare the aerial view during landing. Send compact rings, not a
  // separate structured clone of every point of the shore.
  if(!sea.distance){
   const worker=new Worker(new URL('./airSurveyWorker.js',import.meta.url),{type:'module'})
   const {cover,canopy,waters}=chart.country.snapshot()
   const ponds=waters.filter(w=>!w.gone&&w.area>=10000).map(w=>w.rings)
   const coast=chart.coast.map(r=>{
    const line=new Float32Array(r.length*2)
    for(let i=0;i<r.length;i++){line[i*2]=r[i][0];line[i*2+1]=r[i][1]}
    return line
   })
   const map=new T.Texture()
   map.flipY=false
   const band=sea.distance=new T.Mesh(new T.CylinderGeometry(1,1,1,80,1,true),distantShore(sea.uniforms,map))
   band.name='Distant shores'
   band.frustumCulled=false
   band.renderOrder=1
   scene.add(band)
   worker.onmessage=({data})=>{
    worker.terminate()
    map.image=data;map.needsUpdate=true
    band.ready=true
    renderer.initTexture(map)
   }
   worker.onerror=()=>worker.terminate()
   map.addEventListener('dispose',()=>{worker.terminate();map.image?.close()})
   worker.postMessage({cover,canopy,ponds,coast},coast.map(r=>r.buffer))
  }
  const above=sea.distance.material.clear.value=camera.position.y>60?T.MathUtils.smoothstep(camera.position.y-Math.max(0,chart.fast(camera.position.x,camera.position.z)),24,60):0
  sea.distance.visible=above>0&&!!sea.distance.ready
  g.weather={rain:rain.value,storm:storm.value,flash:flash.value}
  // Predict whether this frame will refresh the near shadow map so traffic, towns
  // and throng avoid stacking streaming, rigging or clip baking onto a shadow frame.
  const sailing=g.walker?.row||g.walker?.deck&&Math.abs(g.galley.poseOf(g.walker.deck.id).speed||0)>.15||!helm.ashore&&!helm.yard&&(!helm.vessel?.anchor||Math.abs(helm.speed)>.15)||!!g.transport?.moving
  const moved0=shadowFrom.distanceToSquared(camera.position)
  const gap=sailing?(dt>.024?2:1):renderer.gpu.detailStep>=1?6:dt>.024?4:1
  const needsSun=(moved,frames)=>moved>64||frames>=gap&&(sailing||g.clock>=shadowAt||moved>16)
  const shadowDue=g.shadowDue=renderer.shadowMap.enabled&&needsSun(moved0,shadowGap+1)
  if(!isDeep){
   if(landing)yield
   if(!deep)g.safe('coast',()=>coast(camera.position.x,camera.position.z,false,camera.position.y,g.p?.tool==='shovel'||g.p?.tool==='drill',g.soar?.approach,false,helm.bowAhead))
   g.safe('inland',()=>inland(camera))
   g.safe('rapids',()=>rapids(camera))
   if(landing)yield
   g.safe('forests',()=>forests(dt,camera,g,helm,sea.uniforms))
   // Before the towns: the crowd they share is drawn at the end of theirs.
   dimPlans(g.day??1);g.safe('holds',()=>holds.update(dt,camera,g.clock))
   if(landing){
    // The lake-wide shipping lanes and the local boats each survey
    // the bottom. Keep their first passes in separate tasks.
    yield
    g.safe('traffic',()=>laneBoats(chart))
    yield
   }
   g.safe('traffic',()=>traffic.update(dt,camera,g.clock,g.w.time,helm))
   if(landing){
    yield
    yield* steps('galleys',buildGalley())
   }
   g.safe('galleys',()=>line.update(dt,camera,helm))
   g.safe('boarders',()=>g.boarders?.update(dt,camera))
   g.safe('moorings',()=>moorings(dt,helm,mine))
   if(landing)yield* steps('lots',lots.prepare(camera,g))
   g.safe('lots',()=>lots.update(camera,g,dt))
   towns.defer=shadowDue
   if(landing){
    yield* steps('towns',towns.landing(dt,camera,g,helm))
    // Call for the nearest clothes while the first picture is building.
    towns.arrived(g.walker,camera,true)
   }else g.safe('towns',()=>towns(dt,camera,g,helm))
   if(landing)yield
  }else if(mine)g.safe('moorings',()=>moorings(dt,helm,mine))
  g.safe('tags',()=>g.tags?.update(dt,camera,paths,crew))
  // When deep underground, hide outside scene roots so a cave is cheaper than the surface.
  if(isDeep!==deepNow)hideStage(scene,isDeep)
  if(isDeep){
   // Towns have stopped updating, but the people underground still move.
   towns.throng.pose?.()
   deepNow=true
   for(const o of scene.children){
    const keep=o.isLight||mine&&o.userData.mineKeep||o.userData?.caveKeep||o.shotId||o.name==='Blade wake'||o.name==='Glint'||(o.name==='Open sky'&&under?.hasSky)||o===sea.uniforms.keyLight?.target
    if(!keep&&o.visible){culled.set(o,true);o.visible=false}
   }
  }else if(deepNow){
   deepNow=false
   for(const [o] of culled)o.visible=true
   culled.clear()
  }
  const walker=g.walker,d=walker?.deck
  if(d&&helm.ashore&&!g.vault&&!g.climb&&!g.galley.beyond()&&!g.parley?.busy){
   g.galley.stand(d,d.x,d.y+eyes(walker,g.p?.look)+(walker.lift||0)+.029*Math.sin(walker.steps*2.02),d.z,camera.position)
   if(d.visitor){
    const root=g.drawnHull(d.visitor)
    if(root)camera.rotation.y=root.rotation.y-d.yaw
   }
   if(!d.hull&&!g.options.steadyDeck){
    const r=g.galleys.list.find(l=>l.s.id===d.id)?.near?.rotation
    if(r){
     const c=Math.cos(d.yaw),s=Math.sin(d.yaw)
     camera.rotation.z+=(r.z*c-r.x*s)*.28
     camera.rotation.x+=(r.x*c+r.z*s)*.18
    }
   }
   camera.updateMatrixWorld()
   inside=indoors(camera.position)
  }
  if(landing)yield
  g.safe('battle',()=>battle.update(dt,camera))
  g.safe('loot',()=>g.drawLoot?.())
  g.safe('magic',()=>magic(camera,crew))
  g.safe('self',()=>self.update(g.p.waking!=null||g.conjuring&&!g.conjuring.rowing?null:helm.rower??(helm.ashore&&g.walker?.row?skiffs.seatOf({travel:g.walker}):self.seated()?self.sit(camera):self.strumming()?self.stand(camera):null)))
  roomForEyes(scene,camera,walker&&helm.ashore&&!walker.ride&&!g.parley?.busy&&!g.soar?.on?walker:null)
  // A moving hull can travel many shadow texels in a single frame.
  // Keep the deck and water in sync with the current rig and hull pose.
  shadowGap++
  const moved=shadowFrom.distanceToSquared(camera.position)
  // Under load, skip a frame or three so shadow passes cannot lock in a slow-frame spiral.
  const wantShadow=needsSun(moved,shadowGap)
  g.shadowRan=renderer.shadowMap.enabled&&wantShadow
  if(g.shadowRan){
   renderer.shadowMap.needsUpdate=true
   shadowAt=g.clock+.09
   shadowGap=0
   shadowFrom.copy(camera.position)
  }
  g.renderScale=adapt(dt,g.mode)
  // Low has no temporal reconstruction. Use the full Low canvas for
  // a conversation so a one-pixel eyelid survives the final filter.
  if(quality==='low'&&g.mode==='dialog'&&(g.talking||g.parley?.busy)&&!g.view.chosen())g.renderScale=1
  g.workshop?.draw(scene,camera)
  if(g.angling&&!g.angling.ready&&g.players.some(p=>p.fishing&&p.id!==g.p.id)){
   anglingLoad??=g.angling.fetch().catch(()=>{anglingLoad=null})
  }
  g.angling?.draw(scene,camera,sea.wave)
  if(landing)yield
  g.safe('lamps',()=>{g.roofed=inside.some(q=>within(q,-.05));const under=covered()||(g.fog?.inside||0)>.25;burnLamps(g.day,under);lamps.update(camera.position,g.day,under,underground)})
  const standAlbedo=((Math.round(mood.ar*255)&255)<<16)|((Math.round(mood.ag*255)&255)<<8)|(Math.round(mood.ab*255)&255)
  if(underground){
   sea.uniforms.keyLight.intensity*=1-underground
   sea.uniforms.fillLight.intensity*=1-underground
  }
  g.safe('daylight',()=>daylight(sea.uniforms,dt,g.clock,{albedo:standAlbedo,indoor:inside,sun:mood.sun,sky:mood.sky,tint:mood.tint,arc:g.arc}))
  // The final image adds shafts of sunlight to the air, even in a
  // room with no sky. The next sky update restores the outdoor values.
  if(mine){
   sea.uniforms.radiance.value.multiplyScalar(0)
   sea.uniforms.sheltered.value=true
   sea.uniforms.clearDay.value=sea.uniforms.wall.value.w=0
  }
  finishHits(scene,g.w.time)
  compose.lens=g.parley?.lens
  const warm=renderer.late?.all&&g.mode==='nav'&&!helm.ashore
  const draw=()=>compose(scene,g.renderScale,dt,warm||g.angling?.rail||g.conjuring||g.mode==='nav'&&g.monsters?.ready()||g.p.waking==null&&helm.ashore&&!helm.arrival&&!helm.tender&&g.mode==='play'&&!g.night?.aloft&&!g.parley?.busy&&!g.wounds?.busy()&&!g.party?.helping&&g.scope.k<.3&&!balloons.riding&&!g.sitting?.busy&&!g.galley?.beyond()&&!g.walker?.rung&&!g.thief?.pinned()&&!(g.vault?.t<.5)&&dusk.value<.4?g.hold?.(dt,camera,sea.uniforms,warm):null)
  if(landing){
   yield
   yield* landingDraws(renderer,draw,camera)
  }else g.safe('compose',draw)
  g.scope.draw(camera)
 }
 let eye=-1000,landingAt=0
 let falling=0,wasX=0,wasZ=0
 function onFoot(dt,q,firstLanding=false){
  const floor=q.y
  const swim=g.swimmer?.active?g.swimmer:null
  const h=swim?swim.eye:floor+eyes(q,g.p?.look)+(q.lift||0)
  // In the water the plunge has its own weight; out of it one stands up, and is not put up.
  // Over an edge the eyes fall as fast as the rest of them.
  // Down a shaft as well, however deep: only somebody put down elsewhere is simply there.
  const near=Math.hypot(q.x-wasX,q.z-wasZ)<3;wasX=q.x;wasZ=q.z
  if(eye>-900&&h<eye-.3&&eye-h<(near?400:12)&&g.mode!=='fly'&&!g.soar?.on&&!g.haul&&!g.climb){falling=Math.min(38,falling+18*dt);eye=Math.max(h,eye-falling*dt)}
  else{if(falling>9&&!swim)g.sound?.play?.(q.y<.6?'gravel':'step',1);falling=0;eye=swim?.active&&eye>-900&&Math.abs(h-eye)<12?h:Math.abs(h-eye)>2||g.mode==='fly'||g.soar?.on?h:T.MathUtils.damp(eye,h,g.clock-(g.wetAt??-9)<.7?6.5:24,dt)}
  g.viewEye=eye;g.plunge=falling?eye-h:0
  camera.near=swim?.04:q.posture?.08:q.row?.07:q.cave?.1:g.soar?.on?T.MathUtils.clamp((h-chart.height(q.x,q.z))*.02,.18,14):.18
  camera.position.set(q.x,swim?eye:eye+.029*Math.sin(q.steps*2.02),q.z)
  camera.rotation.set(q.pitch,-q.yaw,swim?.roll||0,'YXZ')
  if(g.haul){
   // Lift the head past the lip before transferring weight onto the deck.
   const {x,z,t}=g.haul,s=T.MathUtils.smoothstep(t,.41,.96)
   const rise=T.MathUtils.smoothstep(t,.09,.81)
   eye=.42+(h-.42)*rise+.13*Math.sin(Math.PI*s)
   camera.position.set(T.MathUtils.lerp(x,q.x,s),eye,T.MathUtils.lerp(z,q.z,s))
   camera.rotation.x+=.21*Math.sin(Math.PI*2*t)-.21*Math.sin(Math.PI*t)
   camera.rotation.z+=.047*Math.sin(2*Math.PI*t)
  }
  if(q.floatPost)g.postLean(camera,q)
  if(q.row)g.skiffs.pose(camera,q,dt)
  g.footsteps?.ease(camera)
  // A hand on each stile: the weight goes from one side to the other.
  if(g.p.travel?.hung&&g.p.travel.bound>g.w.time)camera.position.y+=Math.min(1.58,(g.w.time-g.p.travel.hung)*3.4)
  if(q.rung){const s=Math.sin(q.y*5.2);camera.rotation.z+=.016*s;camera.position.y+=.02*Math.abs(s)}
  if(g.grip){const t=(g.clock-g.grip.at)/g.grip.secs;if(t>=0&&t<1){const s=1-t*t*(3-2*t),p=g.grip.from;camera.position.x+=(p.x-camera.position.x)*s;camera.position.y+=(p.y-camera.position.y)*s;camera.position.z+=(p.z-camera.position.z)*s}else if(!q.rung)g.grip=null}
  // The lines are fast. Down from the air to where one is standing, by the wheel.
  if(g.docked){
   const t=(g.clock-g.docked.at)/g.docked.secs
   if(t>=1||t<0)g.docked=null
   else{const k=1-t*t*(3-2*t);camera.position.lerp(g.docked.from,k);camera.quaternion.slerp(g.docked.turn,k)}
  }
  // Up first and then across, as anybody gets over a ship's rail.
  if(g.climb){
   const t=(g.clock-g.climb.at)/g.climb.secs,{from,turn}=g.climb
   if(t>=1||t<0)g.climb=null
   else{
    const up=T.MathUtils.smootherstep(t,0,.72),over=T.MathUtils.smootherstep(t,.3,1),{x,y,z}=camera.position,rise=y>from.y+.4
    camera.position.set(T.MathUtils.lerp(from.x,x,over),T.MathUtils.lerp(from.y,y,rise?up:over)+.16*Math.sin(Math.PI*over),T.MathUtils.lerp(from.z,z,over))
    camera.quaternion.slerp(turn,1-over)
   }
  }
  if(g.p.doing?.track)movingEye(g,camera,q)
  else if(g.sitting?.busy)g.sitting.pose(camera,q,dt)
  g.thief?.pose(camera,q)
  g.dogs?.lean(camera,dt);g.cats?.lean(camera,dt)
  leanIn(g,camera,q,dt)
  if(g.wounds?.on)g.wounds.pose(camera,floor)
  camera.fov=g.scope.lens(dt,g.options.fov+(q.row&&!q.seat?7:0))-7*(g.sitting?.seat?.k||0)
  if(g.parley?.busy)g.parley.pose(camera,dt,q)
  isle.pose(camera,dt);if(q.deck?.hull&&!g.options.steadyDeck)g.boarders.lean(camera);g.boarders?.pose(camera)
  if(g.night?.pose(camera))eye=-1000
  g.transport.draw(scene,chart,dt,q)
  if(q.ride)g.transport.camera(camera,chart)
  if(q.deck)g.galley?.camera(camera,chart,dt)
  const rowing=g.tender?.pose(camera,dt)
  // The opening flies away from the pier. Keep the player's own view
  // until the neighbours have passed through it with their pipelines ready.
  const late=renderer.late
  const arrival=rowing||late?.people?0:g.opening?.camera(camera,makeBird)||raidCamera(g,camera)||0
  const mine=!arrival&&!g.soar?.on&&!q.deck&&!q.row&&(g.mode!=='survey'||g.survey.first)&&mineEye(chart,camera,q)
  camera.updateProjectionMatrix()
  const starting=render(dt,{mine,arrival,tender:!!rowing,rower:rowing?.seat,dark:g.opening?.night,x:q.x,z:q.z,yaw:q.yaw,wind:windAt(g.w.time).yaw,speed:0,ashore:true,firstLanding,oars:rowing||(q.row?g.skiffs.under():null)})
  if(starting)return starting
  if(late?.people){
   if(late.nextGroup){late.nextGroup();return}
   const waiting=performance.now()-(landingAt||=performance.now())<12000
   if((deepNow||towns.arrived(q,camera,waiting)&&!coast.waitingForBanks)&&(!late.pending||!late.curtain.holds(performance.now()))){
    late.people=false
    landingAt=0
   }
  }
 }
 await Promise.all([surfacesReady,propsReady,plantsReady,carried])
 return {scene,camera,render,onFoot,sea,coast,battle,keepHull}
}
export {T as engine}
