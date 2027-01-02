import {newGround} from './newGround.js'
import {threadYaw} from '../shared/wingHunts.js'
import {summitWind} from '../shared/grove.js'
import {windAt} from '../shared/navy.js'
import {plumes} from './woodlandPorts.js'
import {swath} from './wildPlants.js'
import {trail} from './webgpu/landSnow.js'
import {weathering} from './seasonView.js'
import {sceneStage} from './webgpu/stage.js'
import {cards} from './woodlandCards.js'
import {grove} from './woodlandStage.js'
import * as T from 'three'
import {uniform} from 'three/tsl'
import {canopyLimits} from './canopy.js'
import {plate} from './foliage.js'
import {groveOrigin} from '../shared/grove.js'
import {district} from '../shared/streets.js'
import {square} from '../shared/lakeside.js'
import {inside,size} from '../shared/rules.js'
import {overBoards} from '../shared/works.js'
import {understory,chips} from './woodlandFloor.js'
import {cutTuft} from './undergrowth.js'
import {nearTrees} from './woodlandNear.js'
import {horizon} from './woodlandHorizon.js'
import {tread,isBare} from './trodden.js'
import {forestAloft,scrubland} from './woodlandAloft.js'
import {forestFeatures} from './forestFeatures.js'

// Each ring owns a small rolling cache. Resume from inside the current
// tile, including when an inlet is much more expensive than open water.
function ring(root,span,radius,create,patches,fillTime=900){
 const cache=new Map()
 let sx=Infinity,sz=Infinity,bx=0,bz=0,revision=0,changed=false,visible
 const pending=[]
 function scan(x,z,active=true,bow=null){
  if(!active){
   // A sprint can outpace the finest grass ring. Retain a short wake
   // of completed cells for a camera turn, without scheduling new ones.
   sx=Infinity;pending.length=0
   for(const [key,t] of cache){
    if((x-t.x)**2+(z-t.z)**2<(radius+span*1.7)**2)continue
    if(t.mesh){t.batch.remove();t.mesh.geometry.dispose()}
    cache.delete(key)
    revision++
   }
   return
  }
  const dx=bow?bow.x-x:0,dz=bow?bow.z-z:0
  if((x-sx)**2+(z-sz)**2+(dx-bx)**2+(dz-bz)**2<(.09*span)**2)return
  bx=dx;bz=dz
  sx=x;sz=z;changed=true
  pending.length=0
  // Extend just a narrow corridor of stands in the direction of
  // travel. A tack drops the old jobs on the very next scan.
  const limit=radius+span*.86,len=dx*dx+dz*dz
  const ahead=(u,v)=>{
   if(!len)return false
   const f=Math.min(1,(u*dx+v*dz)/len)
   return f>0&&(u-f*dx)**2+(v-f*dz)**2<(span*1.25)**2
  }
  for(let i=Math.floor((x+Math.min(0,dx)-limit)/span);i<=Math.floor((x+Math.max(0,dx)+limit)/span);i++){
   for(let j=Math.floor((z+Math.min(0,dz)-limit)/span);j<=Math.floor((z+Math.max(0,dz)+limit)/span);j++){
    const cx=(i+.5)*span,cz=(j+.5)*span
    const d2=(cx-x)**2+(cz-z)**2
    if(d2>limit*limit&&!ahead(cx-x,cz-z))continue
    const key=i+65536*j
    let tile=cache.get(key)
    if(!tile){
     tile={i,j,x:cx,z:cz,span}
     tile.work=create(tile)
     cache.set(key,tile)
    }
    if(tile.work){
     tile.distance=d2
     pending.push(tile)
    }else if(tile.mesh)tile.mesh.visible=true
   }
  }
  pending.sort((a,b)=>b.distance-a.distance)
  for(const [key,t] of cache){
   const d2=(x-t.x)**2+(z-t.z)**2
   if(d2<limit*limit||ahead(t.x-x,t.z-z))continue
   if(t.mesh)t.mesh.visible=false
   if(d2<(limit+span*.85)**2)continue
   if(t.mesh){t.batch.remove();t.mesh.geometry.dispose()}
   cache.delete(key)
   revision++
  }
 }
 function fill(until){
  while(pending.length&&performance.now()<until){
   const t=pending[pending.length-1],step=t.work.next()
   if(!step.done)continue
   pending.pop()
   t.work=null
   t.mesh=step.value
   if(t.mesh){
    t.batch=patches.add(t.mesh);changed=true
    // Tufts that were not ready in time come up one by one all over the tile.
    if(t.mesh.geometry.isInstancedBufferGeometry&&t.heights){t.all=t.mesh.geometry.instanceCount;t.since=performance.now();young.add(t)}
   }
   revision++
  }
 }
 const young=new Set()
 function grow(now){
  if(young.size)changed=true
  for(const t of young){
   const k=Math.min(1,(now-t.since)/fillTime)
   if(t.mesh.geometry.instanceCount!==undefined)t.mesh.geometry.instanceCount=Math.ceil(t.all*k*k*(3-2*k))
   if(k===1||cache.get(t.i+65536*t.j)!==t)young.delete(t)
  }
 }
 function sync(moved){
  if(!moved&&!changed&&visible===root.visible)return
  visible=root.visible;changed=false
  for(const t of cache.values())t.batch?.sync(visible)
 }
 function dispose(){for(const t of cache.values())t.batch?.remove()}
 function range(metres){
  if(metres===radius)return
  radius=metres;sx=Infinity
 }
 // New ground under finished tiles. Sow them again on the next scan.
 function renew(under){
  const r=span*.5
  for(const [key,t] of cache){
   if(!under(t.x-r,t.z-r,span))continue
   if(t.mesh){t.batch.remove();t.mesh.geometry.dispose()}
   cache.delete(key)
   sx=Infinity;revision++;changed=true
  }
 }
 return {scan,range,fill,grow,renew,cache,pending,sync,dispose,get revision(){return revision}}
}

export function* woodland(scene,chart,quality='balanced',renderer,water){
 const gpu=sceneStage(scene,renderer),stage=grove(gpu,quality),patches=cards(gpu,18432)
 const root=new T.Group()
 root.name='Nipissing • mixed forest'
 scene.add(root)
 // A cold district survey can traverse thousands of shoreline samples.
 // Do the bounded set of 18 during scene loading, never on a sailing frame.
 const source=chart.source||chart
 for(const p of source.ports){district(source,p);yield}
 const map=plate('portraits')
 const reach=quality==='low'?66:quality==='high'?165:128
 const tracks=trail()
 const clock={time:{value:0},flight:uniform(0),contact:{value:new T.Vector3()},grassRange:{value:new T.Vector3(0,0,quality==='low'?0:quality==='high'?15:12.5)}}
 clock.swath=swath()
 clock.paws={value:Array.from({length:4},()=>new T.Vector3())}
 clock.bend={value:new T.Vector2(1,0)}
 clock.heading={value:new T.Vector2(1,0)}
 // Which way whoever is walking is going, for what has to make room.
 clock.walk={value:new T.Vector2(0,-1)}
 clock.survey={value:new T.Vector3()};clock.hush={value:new T.Vector4()}
 const forest=horizon(source,map,reach,quality,clock,patches)
 const smoke=quality!=='low'&&plumes(source,clock)
 if(smoke)root.add(smoke)
 yield
 const low=new T.Group(),pictures=new T.Group(),close=new T.Group()
 root.add(low,pictures,close)
 const above=forestAloft(root,chart,quality,reach,forest.mid,gpu)
 yield
 const near=yield* nearTrees(close,chart,plate('sprays'),clock,quality,reach,stage)
 yield
 const plants=understory(chart,quality,clock,near.copse,patches)
 yield
 const scrub=scrubland(root,chart,quality,plants.band,above.parts,gpu)
 // At road speed 900 ms puts unfinished tufts fifteen metres
 // inside the fine ring, well past the start of the fade.
 const ground=ring(low,plants.span,plants.reach,plants.seed,patches,240)
 const brush=ring(low,60,plants.band,plants.thickets,patches),sward=ring(low,plants.wide,plants.out,plants.meadow,patches)
 yield
 const scatter=chips(stage,chart,quality,near.stone,clock,water)
 yield
 const banks=grove(gpu,quality)
 const features=forestFeatures(stage,chart,quality,near.stone,banks,gpu)
 const ridge=ring(root,forest.farSpan,forest.far,forest.skyline,patches)
 const stands=ring(pictures,forest.midSpan,forest.range,forest.woodlot,patches)
 const rings=[stands,ridge,brush,ground,sward]
 const came=newGround(source.country,250,1500)
 let distance=1,loaded=1
 // Fade the far end of each band before dropping its outer tiles.
 // Keep nearby trees, cover, and the transition to distant grass intact.
 function shorten(dt){
  const goal=renderer?.gpu?.detailStep>=2?.74:1
  if(distance===goal)return
  distance+=T.MathUtils.clamp(goal-distance,-dt*.15,dt*.15)
  forest.limits.z=forest.far*distance
  plants.shrubRange.x=plants.band*distance
  plants.meadowRange.x=plants.out*distance
  if(loaded===goal||distance!==goal&&goal<loaded)return
  loaded=goal
  ridge.range(forest.far*goal)
  brush.range(plants.band*goal)
  sward.range(plants.out*goal)
 }
 let stamp=0,revision=0,lastEarth=-1,lastPlot=0,plots=[],felled=[]
 // A snapshot can replace every building without moving one wall.
 // Compare the fields that clear the ground without printing the entire
 // settlement into a new string on each frame.
 let paths=-1,footprints=[]
 function movedPlots(){
  if(paths!==tread.revision||plots.length!==footprints.length)return true
  for(let i=0;i<plots.length;i++){
   const p=plots[i],q=footprints[i]
   if(p.kind!==q.kind||p.x!==q.x||p.z!==q.z||p.r!==q.r||p.stage!==q.stage||p.jetty!==q.jetty||
    (p.stage||p.jetty)&&p.done!==q.done)return true
  }
  return false
 }
 let lastX=Infinity,lastZ=Infinity,lastCover=-1
 let cut={}
 const cell=(x,z)=>Math.floor(x/32)+8192*Math.floor(z/32)
 const estate=new Map(),harvested=new Map(),skyline=new Map()
 function indexPlots(){
  lastPlot++
  paths=tread.revision
  footprints=plots.map(({kind,x,z,r,stage,jetty,done})=>({kind,x,z,r,stage,jetty,done}))
  estate.clear()
  for(const k of tread.cells)estate.set(k,[])
  skyline.clear()
  for(const p of plots){
   const span=forest.farSpan
   for(let i=Math.floor((p.x-40)/span);i<=Math.floor((p.x+40)/span);i++){
    for(let j=Math.floor((p.z-40)/span);j<=Math.floor((p.z+40)/span);j++){
     const k=i+65536*j
     if(!skyline.has(k))skyline.set(k,[])
     skyline.get(k).push(p)
    }
   }
   const far=16+(p.jetty||(p.stage?22:0))
   for(let i=Math.floor((p.x-far)/32);i<=Math.floor((p.x+far)/32);i++){
    for(let j=Math.floor((p.z-far)/32);j<=Math.floor((p.z+far)/32);j++){
     const k=i+8192*j
     if(!estate.has(k))estate.set(k,[])
     estate.get(k).push(p)
    }
   }
  }
 }
 // A distant stand can span several lots. Keep clearings visible even
 // before the individual trunks come into range.
 let skylineRevision=-1
 function clearRidge(){
  if(skylineRevision===ridge.revision)return
  skylineRevision=ridge.revision
  for(const [key,t] of ridge.cache){
   if(!t.mesh||t.plot===lastPlot&&(!t.ids||t.cuts===stamp))continue
   t.plot=lastPlot
   t.cuts=stamp
   const sites=skyline.get(key)
   if(!sites&&!t.heights&&(!t.ids||!harvested.size))continue
   const a=t.mesh.geometry.attributes.stand
   t.heights??=Float32Array.from({length:a.count},(_,i)=>a.getW(i))
   for(let i=0;i<a.count;i++){
    let h=t.heights[i]
    if(i<(t.ids?.length??0)){
     if(cut[t.ids[i]]||excluded({x:a.getX(i),z:a.getZ(i)}))h=0
    }else if(sites)for(const p of sites){
     if((p.x-a.getX(i))**2+(p.z-a.getZ(i))**2<24**2){h=0;break}
    }
    if(h!==a.getW(i)){a.setW(i,h);a.needsUpdate=true}
   }
  }
 }
 function excluded(n){
  if(!plots.length)return false
  const local=estate.get(cell(n.x,n.z))
  if(local)for(const p of local)if(inside(p,n,.38)||overBoards(p,n.x,n.z))return true
  return false
 }
 const bare=n=>excluded(n)||isBare(n.x,n.z)
 function overlaps(t,index,span,stride){
  if(!index?.size)return false
  const r=t.span*.5
  for(let i=Math.floor((t.x-r)/span);i<=Math.floor((t.x+r)/span);i++){
   for(let j=Math.floor((t.z-r)/span);j<=Math.floor((t.z+r)/span);j++)
    if(index.has(i+stride*j))return true
  }
  return false
 }
 // Each dig appends to a handful of 16 m columns. The global version
 // delta bounds how far back any one of their histories can have changed.
 function affected(x,z,since,pad=0){
  const list=chart.map?.get(square(x,z))
  if(!list)return false
  if(since===undefined)return true
  const first=Math.max(0,list.length-(lastEarth-since))
  for(let i=list.length-1;i>=first;i--){
   const e=list[i]
   if((x-e.x)**2+(z-e.z)**2<=(e.r+pad)**2)return true
  }
  return false
 }
 // A bush can start below solid granite and poke out halfway up its
 // side. Resolve the footprint once from the already streamed outcrops.
 // The bare patch remains after the rock is quarried.
 function stoneBed(t){
  const r=t.span*.5+4,span=forest.midSpan
  const {stem,spray}=t.mesh.geometry.attributes
  const minX=Math.floor((t.x-r)/span),maxX=Math.floor((t.x+r)/span)
  const minZ=Math.floor((t.z-r)/span),maxZ=Math.floor((t.z+r)/span)
  for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
   if(!stands.cache.get(i+j*65536)?.nodes)return
  }
  for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++){
   for(const n of stands.cache.get(i+j*65536).nodes){
    if(n.type!=='rock'||Math.abs(n.x-t.x)>r||Math.abs(n.z-t.z)>r)continue
    const radius=.86*n.s
    for(let k=0;k<stem.count;k++){
     const dx=n.x-stem.getX(k)
     if(Math.abs(dx)>radius+.64)continue
     const edge=spray.getZ(k)>=8?Math.min(.64,.28*t.heights[k]):.05
     if(dx*dx+(n.z-stem.getZ(k))**2>(radius+edge)**2)continue
     t.heights[k]=0
     stem.setW(k,0);stem.needsUpdate=true
    }
   }
  }
  t.bedded=true
 }
 function clearPlants(tiles,x,z){
  const point={x:0,z:0}
  for(const t of tiles.cache.values()){
   if(!t.mesh)continue
   if(!t.bedded)stoneBed(t)
   t.mesh.castShadow=quality!=='low'&&(t.x-x)**2+(t.z-z)**2<21*21
   if(t.earth===lastEarth&&t.plot===lastPlot)continue
   const plot=t.plot!==lastPlot&&(t.cleared||overlaps(t,estate,32,8192))
   if(plot||t.earth!==lastEarth&&overlaps(t,chart.map,16,16384)){
    const {stem:a,spray}=t.mesh.geometry.attributes
    t.cleared=false
    for(let i=0;i<a.count;i++){
     point.x=a.getX(i);point.z=a.getZ(i)
     if(!plot&&!affected(point.x,point.z,t.earth,2)){
      if(a.getW(i)===0)t.cleared=true
      continue
     }
     const edits=chart.map?.get(square(point.x,point.z))
     const hide=bare(point)||edits&&cutTuft(chart,edits,point.x,a.getY(i),point.z,spray.getZ(i),Math.hypot(spray.getX(i),spray.getY(i)))
     if(hide)t.cleared=true
     const h=hide?0:t.heights[i]
     if(a.getW(i)!==h){a.setW(i,h);a.needsUpdate=true}
    }
   }
   t.earth=lastEarth;t.plot=lastPlot
  }
 }
 function clearTrees(){
  for(const t of stands.cache.values()){
   if(!t.nodes||t.revision===revision)continue
   t.revision=revision
   const local=harvested.get(t.i+65536*t.j)
   if(t.earth===lastEarth&&t.plot===lastPlot&&t.cuts===local)continue
   const since=t.earth
   const earth=since!==lastEarth&&overlaps(t,chart.map,16,16384)
   const plotsChanged=t.plot!==lastPlot&&(t.cleared||overlaps(t,estate,32,8192))
   const cutsChanged=local!==t.cuts
   t.earth=lastEarth;t.plot=lastPlot;t.cuts=local
   if(!plotsChanged&&!earth&&!cutsChanged)continue
   const a=t.mesh?.geometry.attributes.stand
   t.cleared=false
   for(const n of t.nodes){
    if(plotsChanged&&n.type==='tree')n.prune=canopyLimits(n,estate.get(cell(n.x,n.z)))
    const hide=cut[n.id]||excluded(n)
    if(earth&&affected(n.x,n.z,since)){
     n.original??=n.y
     n.y=chart.height(n.x,n.z)
     n.buried=n.y<-.3||Math.abs(n.y-n.original)>1.31
    }
    if(hide||n.buried)t.cleared=true
    if(n.type==='rock')continue
    const h=hide||n.buried?0:n.height*1.14
    if(Math.abs(a.getW(n.slot)-h)>.001||Math.abs(a.getY(n.slot)-n.y)>.001){
     a.setW(n.slot,h);a.setY(n.slot,n.y);a.needsUpdate=true
    }
   }
  }
 }
 function update(dt,camera,g,helm,sky){
  const {x,z}=camera.position,province=g.w?.province
  clock.time.value=g.clock%3600
  clock.contact.value.copy(camera.position)
  // A few nearby bodies lay the grass over as they pass.
  let count=0
  if(g.players?.length>1)for(const other of g.players){
   const p=other.travel
   if(!p||other.id===g.p.id||p.swim||p.deck||other.flight)continue
   const d=(x-p.x)**2+(z-p.z)**2
   if(d>=144)continue
   clock.paws.value[count++].set(p.x,p.z,1-T.MathUtils.smoothstep(d,81,144))
   if(count===4)break
  }
  if(count<4&&g.wild)for(const a of g.wild.live.values()){
   const p=a.at
   if(!p||p.d>12||p.hidden||a.body.loon||a.h.kind==='eagle')continue
   clock.paws.value[count++].set(p.x,p.z,1-T.MathUtils.smoothstep(p.d,9,12))
   if(count===4)break
  }
  while(count<4)clock.paws.value[count++].z=0
  const gust=summitWind(province,chart,camera.position,g.w.time,true)
  const hatch=province?.tracks?.['den:lasthatch/0'],a=hatch?.aim
  const silk=hatch?.stage&&a&&Math.hypot(a.x-camera.position.x,a.z-camera.position.z)<45
  const direction=gust?Math.atan2(gust.x,-gust.z):silk?threadYaw(a,g.w.time):helm?.wind??1.87
  clock.heading.value.set(Math.sin(direction),-Math.cos(direction))
  // The sail wind stays fairly steady as a front passes. On shore
  // the squall puts a sustained load on the crowns between gusts.
  const speed=gust?gust.warning?17:24:windAt(g.w.time).speed
  const force=Math.max(sky.storm.value,T.MathUtils.smoothstep(speed,12,20))
  clock.bend.value.copy(clock.heading.value).multiplyScalar(Math.min(1,speed/8)+force*5.6)
  const site=g.mode==='survey'&&g.survey?.ghost
  if(site){
   const clearance=Math.hypot(...size(site))*.61+3.14
   clock.survey.value.set(site.x,site.z,clearance+g.survey.zoom*.057)
  }
  else clock.survey.value.z=0
  cut=province?.felled??{}
  plots=province?.builds??[]
  const plot=movedPlots(),ids=Object.keys(cut)
  const felling=ids.length!==felled.length||ids.some((id,i)=>id!==felled[i])
  const version=chart.version??0
  if(plot||version!==lastEarth||felling){
   if(plot){indexPlots();skylineRevision=-1}
   if(felling){
    stamp++;felled=ids;skylineRevision=-1
    harvested.clear()
    for(const id of ids){
     const p=groveOrigin(id)
     const key=Math.floor(p.x/forest.midSpan)+65536*Math.floor(p.z/forest.midSpan)
     harvested.set(key,(harvested.get(key)||'')+id+'/')
    }
   }
   lastEarth=version;revision++
  }
  const under=came()
  if(under){
   for(const set of [...rings,above,scrub,features])set.renew(under)
   skylineRevision=-1;revision++
  }
  const flying=!!g.soar?.on
  above.update(dt,camera,felled,lastPlot,excluded,!!g.balloons?.riding,flying)
  above.light(sky.keyLight,null,sky.fillLight)
  forest.aloft.set(above.air,Math.max(forest.mid,above.reach),0)
  // From a hill or a balloon the bushes below stay, for as long as they can be made out.
  low.visible=camera.position.y-Math.max(0,chart.fast(x,z))<plants.band
  pictures.visible=close.visible=above.air<1
  stage.show(close.visible)
  const start=performance.now()
  const delta=(x-lastX)**2+(z-lastZ)**2
  // A flight can cross a whole bough between pictures. Let the fine
  // needles return gradually as the camera comes to rest.
  const travel=flying&&delta<Infinity?T.MathUtils.smoothstep(Math.sqrt(delta),.12,1.9):0
  clock.flight.value=Math.max(travel,clock.flight.value-dt*5)
  if(delta>1e-5&&delta<4){const w=clock.walk.value,l=Math.sqrt(delta),k=Math.min(1,l*2.2);w.set(w.x+((x-lastX)/l-w.x)*k,w.y+((z-lastZ)/l-w.y)*k);const n=w.length();n>.01?w.divideScalar(n):w.set((x-lastX)/l,(z-lastZ)/l)}
  const sprint=!helm?.ashore&&delta>6.25&&delta<1600
  lastX=x;lastZ=z
  shorten(dt)
  for(const stream of rings)stream.scan(x,z,stream!==ground||!sprint,stream===stands?helm?.bowAhead:null)
  stands.fill(start+.83)
  ridge.fill(start+1.17)
  brush.fill(start+1.48)
  // At 32x sail the eye crosses a 15 m tuft tile in under two frames.
  // Spend that time on the bank instead. Grass resumes on the first
  // walking frame, even after a large instantaneous relocation.
  if(!sprint)ground.fill(start+1.94)
  sward.fill(start+2.2)
  scrub.update(camera,excluded,lastPlot,start+(stands.pending.length||brush.pending.length?2.4:3.1),flying)
  for(const stream of [ground,sward,brush])stream.grow(start)
  // Island chains need more skyline work than mainland. Return the
  // unused portion of the ground budget after the near rings are ready.
  if(ridge.pending.length)ridge.fill(start+1.94)
  // A turn in place changes neither the plant masks nor the shadow range.
  // A new stand can hide grass under a rock in an already finished tile.
  const cover=revision+stands.revision+ground.revision+brush.revision+sward.revision
  const moved=delta>0||cover!==lastCover
  if(moved){
   lastCover=cover
   clearPlants(ground,x,z)
   clearPlants(brush,x,z)
   clearPlants(sward,x,z)
   clearTrees()
  }
  clearRidge()
  for(const stream of rings)stream.sync(moved)
  tracks.update(g,x,z,weathering.snow,stands,excluded,revision)
  features(camera,bare,revision,close.visible)
  if(!close.visible)return
  clock.swath.update(g,x,z)
  near.update(camera,g,stands,excluded,revision,brush,ground)
  scatter(x,z,ground,bare,revision)
 }
 update.above=above;update.scrub=scrub
 // The same caches are scanned again on entry. The first live update
 // applies the lake's felling, building and earth masks before drawing.
 update.prepare=function*(x,z){
  for(const stream of rings){stream.scan(x,z);yield}
  for(const stream of rings){
   while(stream.pending.length){stream.fill(performance.now()+1);yield}
   stream.sync(true)
   yield
  }
 }
 if(import.meta.env?.VITE_DIAG)update.woodlot=(x,z)=>{
  const n=forest.midSpan,t=stands.cache.get(Math.floor(x/n)+65536*Math.floor(z/n))
  return !!t&&!t.work
 }
 update.stats=()=>({
  stands:stands.pending.length,ridge:ridge.pending.length,
  pending:rings.reduce((s,r)=>s+r.pending.length,0),
  tiles:rings.reduce((s,r)=>s+r.cache.size,0)
 })
 update.hush=clock.hush.value
 update.dispose=()=>{
  clock.swath.dispose()
  if(smoke){smoke.removeFromParent();smoke.geometry.dispose();smoke.material.dispose()}
  tracks.clear()
  for(const stream of rings)stream.dispose()
  above.dispose();scrub.dispose();patches.dispose();features.dispose();stage.dispose();banks.dispose()
 }
 return update
}
