// A block changes hands only when the replacement has finished uploading.
// A new survey or a player's claim can arrive during any of the steps.
import * as T from 'three'
import {seasonAt} from '../../shared/season.js'
import * as survey from '../../shared/lots.js'
import {lotPlan,lotWorld,lotBase} from '../../shared/lotPlan.js'
import * as kits from './kits/index.js'
import {backyard} from './backyards.js'
import {yardMap} from './yardSoil.js'
import {woodsmoke} from './smoke.js'
import {skyline} from './horizon.js'
import {newGround} from '../newGround.js'
import {Mason,pigments} from '../portsMason.js'
import {atmosphere} from '../portsAir.js'
import {sceneStage} from '../webgpu/stage.js'
import {solid,stageSet} from '../webgpu/stageGoods.js'

const side=40,half=side/2,key=(i,j)=>i+j*65536
const {floor,hypot,max}=Math
const extras=import.meta.env?import.meta.glob(['./streetWorks.js','./country.js'],{eager:true}):{}
const now=()=>performance.now()

// As in ports, keep the stock shelves alive for late arrivals from the
// prop library. Do not dispose a shared material or library geometry.
function finish(m,block,stage,quality,palette){
 const group=m.finish(palette)
 group.position.set(block.x,0,block.z)
 for(const fire of atmosphere(m.fx))group.add(fire)
 group.updateMatrixWorld(true)
 const walls=[],shelves=[]
 let triangles=0
 group.traverse(o=>{
  if(o.userData.goods)shelves.push(o)
  if(!o.isMesh||o.isGoods)return
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  if(solid(o))walls.push(o)
 })
 const set=stage&&stageSet(stage,quality,walls,shelves)
 set?.show(false)
 return {group,triangles,get ready(){return !set||set.ready},
  show(on){set?.show(on);group.visible=on},
  remove(){
   set?.remove();group.removeFromParent()
   group.traverse(o=>{
    if(o.isGoods)return
    if(o.release)o.release()
    else if(!o.geometry?.userData.shared)o.geometry?.dispose()
   })
  }}
}

export function makeLots({scene,chart,renderer,quality,g,source=survey,kit=kits,
 stage=renderer?.gpu?sceneStage(scene,renderer):null,palette=pigments().palette}){
 const root=new T.Group(),lamp=new T.PointLight(0xffb562,0,10)
 root.name='Wards';scene.add(root,lamp)
 const soil=source===survey?yardMap(chart):null
 const streets=extras['./streetWorks.js']?.streetWorks({scene,chart,renderer,quality,g})
 const country=extras['./country.js']?.country({scene,chart,renderer,quality,g})
 const land=chart.source||chart,came=newGround(land.country,200,1200)
 // The distant plaster sees the sky from all sides. As dusk falls,
 // return the shade under the missing jetties. Only the glass glows.
 const plaster=palette.plain.clone(),distancePalette=Object.create(palette)
 distancePalette.plain=plaster
 const far=skyline(stage,distancePalette,kit.profile),smoke=woodsmoke(root,kit.profile)
 const blocks=new Map(),changes=[],close=new Set(),uploading=new Set(),queues=Array.from({length:24},()=>[])
 let yardsVisible=true,winter=false,revision=-1,scan,work,eye,lastX=Infinity,lastZ=Infinity,lastY=Infinity
 let ms=0,peak=0,built=0,peakPart
 const counts={far:0,light:0,shell:0,triangles:0}
 function count(v,sign){
  smoke.change(v,sign)
  counts[v.level]+=sign*v.rows.length
  counts.triangles+=sign*(v.body.triangles+(v.yards?.triangles||0))
 }
 function attach(piece){
  if(piece.group)root.add(piece.group)
  piece.show(root.visible)
 }
 function release(view){
  if(!view)return
  if(view.live)count(view,-1)
  view.body.remove();view.yards?.remove()
  for(const door of view.doors){
   door.cap.remove();door.room?.remove();door.pending?.remove()
  }
 }
 function cancel(b){
  if(work?.block===b){work.steps.return();work=null}
  if(uploading.delete(b)){release(b.next);b.next=null}
  b.ticket=null
 }
 function distance(b){
  return hypot(eye.x-b.x,eye.z-b.z,max(0,eye.y-(b.y??eye.y)-16))
 }
 function request(b){
  const d=distance(b),was=b.view?.level
  const level=d<(was==='shell'?92:77)?'shell':d<(was==='light'?566:515)?'light':'far'
  if(level===b.want)return
  cancel(b);b.want=level
  if(level===was&&!b.dirty)return
  const rank=Math.min(queues.length-1,d<45?0:1+floor(d/100))
  queues[rank].push(b.ticket={block:b})
 }
 // Read each immutable lot once per sheet change. Reuse every unaffected
 // block and spread a whole city's indexing over several frames.
 function* index(){
  const fresh=new Map()
  let n=0
  for(const lot of source.loadedLots()){
   const i=floor(lot.x/side),j=floor(lot.z/side),k=key(i,j)
   let b=fresh.get(k)
   if(!b)fresh.set(k,b={x:i*side+half,z:j*side+half,lots:[]})
   b.lots.push(lot)
   if(++n%192===0)yield
  }
  for(const [k,b] of blocks){
   const next=fresh.get(k)
   if(!next){
    cancel(b);release(b.view);close.delete(b);blocks.delete(k)
   }else if(next.lots.length===b.lots.length&&next.lots.every((q,i)=>q===b.lots[i]))fresh.delete(k)
   if(++n%48===0)yield
  }
  for(const [k,next] of fresh){
   let b=blocks.get(k)
   if(!b)blocks.set(k,b=next)
   else{cancel(b);b.lots=next.lots;b.dirty=true;b.want=null}
   request(b)
   if(++n%96===0)yield
  }
 }
 function draw(m,b,row,fn,lights,inside=false){
  const {lot,y}=row,a=m.at(lot.x-b.x,y,lot.z-b.z,lot.yaw)
  fn(a,lot,{lights,inside,winter,rich:true,height(x,z){
   const p=lotWorld(lot,x,z)
   return land.height(p.x,p.z)-y
  }})
 }
 function* build(b){
  const first=lotBase(chart,b.lots[0])
  b.y=first
  // A high flight may be the first sight of this block.
  if(b.want==='shell'&&distance(b)>92)b.want='light'
  if(distance(b)>566)b.want='far'
  const level=b.want,rows=[],lights=[],doors=[]
  let body,yards,complete=false
  try{
   const m=level==='far'?null:new Mason(),garden=m&&soil?new Mason():null
   for(const lot of b.lots){
    const y=rows.length?lotBase(chart,lot):first,row={lot,y}
    rows.push(row)
    if(level==='shell'){
     draw(m,b,row,kit.shell,lights)
     if(lotPlan(lot).enter){
      const cap=new Mason()
      draw(cap,b,row,kit.cap,lights)
      doors.push({row,cap:finish(cap,b,stage,quality,palette),...lotWorld(lot,0,lot.d/2)})
     }
    }else if(level==='light'){
     draw(m,b,row,kit.light,lights)
    }
    if(garden)backyard(garden.at(lot.x-b.x,0,lot.z-b.z,lot.yaw),lot,chart,level==='shell',winter)
    yield
   }
   if(garden&&Object.keys(garden.batches).length)yards=finish(garden,b,stage,quality,level==='light'?distancePalette:palette)
   body=m?finish(m,b,stage,quality,level==='light'?distancePalette:palette):far.build(rows)
   const next={body,yards,level,rows,doors,lights}
   if(!b.view&&level==='far'){
    // No hand-off to wait for. The stage shows these instances as
    // soon as their shared model becomes resident.
    if(body.group)root.add(body.group)
    if(!root.visible)body.show(false)
    b.view=next;b.dirty=false;next.live=true;count(next,1);built++
   }else{
    body.show(false)
    b.next=next;uploading.add(b)
   }
   complete=true
  }finally{
   if(!complete){
    body?.remove();yards?.remove()
    for(const d of doors)d.cap.remove()
   }
  }
 }
 function install(){
  for(const b of uploading){
   const v=b.next
   if(!v.body.ready||v.yards&&!v.yards.ready||v.doors.some(d=>!d.cap.ready))continue
   release(b.view);b.view=v;b.dirty=false;b.next=null;uploading.delete(b)
   if(v.level==='shell')close.add(b)
   else close.delete(b)
   attach(v.body)
   if(v.yards){attach(v.yards);if(!yardsVisible)v.yards.show(false)}
   for(const d of v.doors)attach(d.cap)
   v.live=true;count(v,1);built++
  }
 }
 function visit(g){
  let target,best=11,open
  for(const b of close){
   const lit=lights=>{
    for(const l of lights){
     const x=l.x+b.x,z=l.z+b.z,r=hypot(eye.x-x,eye.z-z,eye.y-l.y)
     if(r<best){
      const power=l.power*(l.on?.(g)??1)
      if(power>0){best=r;target={x,z,l,power}}
     }
    }
   }
   lit(b.view.lights)
   for(const d of b.view.doors){
    const {lot,y}=d.row,r=hypot(d.x-eye.x,d.z-eye.z,max(0,eye.y-y-lot.floors*3.3))
    const near=r<12||source.lotDistance2(lot,eye.x,eye.z)<9&&eye.y<y+lot.floors*3.3+3
    if(d.pending?.ready){d.room=d.pending;d.pending=null;d.cap.show(false);attach(d.room)}
    if(!near&&r>19){
     if(d.room||d.pending){
      d.room?.remove();d.pending?.remove();d.room=d.pending=null;d.cap.show(root.visible)
     }
    }else if(d.room)lit(d.lights)
    else if(near&&!d.pending&&(!open||open.r>r))open={b,d,r}
   }
  }
  if(target&&root.visible){
   lamp.position.set(target.x,target.l.y,target.z);lamp.color.set(target.l.colour)
   lamp.intensity=target.power*(1-T.MathUtils.smoothstep(best,6,11))
  }else lamp.intensity=0
  if(open){
   const {b,d}=open,m=new Mason()
   draw(m,b,d.row,kit.room,d.lights=[],true)
   d.pending=finish(m,b,stage,quality,palette)
  }
 }
 // Survey notifications cover entire 2304 m sheets, often several at
 // once. Spread the comparisons out too. A sheet that merely confirms
 // the same floor should not rebuild thousands of distant houses.
 function* reseat(changed){
  let n=0
  for(const b of blocks.values()){
   if(++n%64===0)yield
   if(!changed(b.x-half,b.z-half,side)||b.ticket)continue
   const v=b.next||b.view
   if(work?.block!==b&&(!v||v.level!=='shell'&&!v.yards&&v.rows.every(r=>lotBase(chart,r.lot)===r.y))){
    if(n%8===0)yield
    continue
   }
   cancel(b);b.dirty=true;b.want=null;request(b)
  }
 }
 function around(x,z){
  const a=floor(x/side),c=floor(z/side)
  for(let j=c-14;j<=c+14;j++)for(let i=a-14;i<=a+14;i++){
   const b=blocks.get(key(i,j))
   if(b)request(b)
  }
 }
 function advance(){
  if(!work){
   next:for(const q of queues)while(q.length){
    const entry=q.pop(),b=entry.block
    if(entry!==b.ticket)return true
    b.ticket=null;work={block:b,steps:build(b)};break next
   }
  }
  if(!work)return false
  if(work.steps.next().done)work=null
  return true
 }
 function stream(camera,g,preparing=false){
  const start=now(),end=start+(g.shadowDue?1.1:2.2)
  eye=camera.position
  const {x,y,z}=eye
  if(revision!==source.lotRevision){
   revision=source.lotRevision;scan=index()
  }
  const snow=!!g.w&&seasonAt(g.w).snow>.1
  if(snow!==winter){
   winter=snow
   // The middle cut includes washing and fruit only in courts.
   // Queued jobs read the new season when they reach the mason.
   for(const b of blocks.values()){
    if(b.ticket||b.want==='far')continue
    if(b.want==='light'&&!b.view?.yards&&!b.next?.yards&&!b.lots.some(q=>q.court))continue
    cancel(b);b.dirty=true;b.want=null;request(b)
   }
  }
  const changed=came()
  if(changed)changes.push(reseat(changed))
  if(hypot(lastX-x,lastZ-z,lastY-y)>6){
   if(Number.isFinite(lastX))around(lastX,lastZ)
   around(x,z)
   lastX=x;lastY=y;lastZ=z
  }
  const moved=now()
  if(!preparing){
   plaster.color.setScalar(.32+.68*T.MathUtils.smoothstep(g.day??1,.08,.64))
   install();visit(g);smoke.update(eye)
  }
  const installed=now()
  soil?.update(x,z,installed+(preparing?4:.85))
  while(scan&&now()<end)if(scan.next().done)scan=null
  while(changes.length&&now()<(start+end)/2)if(changes[0].next().done)changes.shift()
  const surveyed=now()
  while(now()<end&&advance()){}
  const done=now()
  ms=done-start
  if(ms>peak){
   peak=ms;peakPart={move:moved-start,install:installed-moved,survey:surveyed-installed,build:done-surveyed}
  }
 }
 // Work alongside the existing loading picture while there is no
 // frame to hold up. Never wait for a GPU fence in a loading task.
 function* prepare(camera,g){
  do{
   stream(camera,g,true)
   yield
  }while(soil?.pending||scan||work||queues.some(q=>q.length)||revision!==source.lotRevision)
 }
 function update(camera,g,dt){
  if(root.visible)stream(camera,g)
  else ms=lamp.intensity=0
  streets?.update(camera,g,dt)
  country?.update(camera,g,dt)
 }
 function stats(){
  let rooms=0,triangles=counts.triangles
  for(const b of close)for(const d of b.view.doors){
   if(d.room)rooms++
   triangles+=(d.room||d.cap).triangles
  }
  return {...counts,rooms,triangles,ms,peak,peakPart,built,blocks:blocks.size,indexing:!!scan,
   pending:Number(!!soil?.pending)+changes.length+uploading.size+Number(!!work)+queues.reduce((n,q)=>n+q.length,0)}
 }
 function dispose(){
  for(const b of blocks.values()){cancel(b);release(b.view)}
  blocks.clear();close.clear();root.removeFromParent();far.dispose()
  smoke.dispose();plaster.dispose();lamp.removeFromParent()
  soil?.dispose()
  streets?.dispose();country?.dispose()
 }
 const api={update,prepare,dispose,stats}
 // The frame harness alternates the same camera path with the lots
 // hidden. Keep all stock, survey, street and weather state resident.
 if(import.meta.env?.VITE_DIAG)api.yards=on=>{
  yardsVisible=on;soil?.draw(on)
  for(const b of blocks.values())b.view?.yards?.show(on&&root.visible)
 }
 if(import.meta.env?.VITE_DIAG)api.drawing=on=>{
  root.visible=on
  for(const {view:v} of blocks.values())if(v){
   v.body.show(on);v.yards?.show(on&&yardsVisible)
   for(const d of v.doors)(d.room||d.cap).show(on)
  }
 }
 return api
}
