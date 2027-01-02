// A block changes hands only when the replacement has finished uploading.
// A new survey or a player's claim can arrive during any of the steps.
import * as T from 'three'
import * as survey from '../../shared/lots.js'
import {lotPlan,lotWorld,lotBase} from '../../shared/lotPlan.js'
import * as kits from './kits/index.js'
import {skyline} from './horizon.js'
import {newGround} from '../newGround.js'
import {Mason,pigments} from '../portsMason.js'
import {atmosphere} from '../portsAir.js'
import {sceneStage} from '../webgpu/stage.js'
import {solid,stageSet} from '../webgpu/stageGoods.js'

const side=40,half=side/2,key=(i,j)=>i+j*65536
const {floor,hypot,max,abs}=Math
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
 root.name='Wards';root.add(lamp);scene.add(root)
 const streets=extras['./streetWorks.js']?.streetWorks({scene,chart,renderer,quality,g})
 const country=extras['./country.js']?.country({scene,chart,renderer,quality,g})
 const land=chart.source||chart,came=newGround(land.country,200,1200)
 const far=skyline(stage,palette,kit.profile)
 const blocks=new Map(),close=new Set(),uploading=new Set(),queues=Array.from({length:24},()=>[])
 let revision=-1,scan,work,eye,lastX=Infinity,lastZ=Infinity,lastY=Infinity
 let ms=0,peak=0,built=0
 function attach(piece){
  if(piece.group)root.add(piece.group)
  piece.show(true)
 }
 function release(view){
  if(!view)return
  view.body.remove()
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
  const level=kit.shell&&d<(was==='shell'?92:77)?'shell':d<(was==='light'?566:515)?'light':'far'
  if(level===b.want)return
  cancel(b);b.want=level
  if(level===was&&!b.dirty)return
  const rank=Math.min(queues.length-1,floor(d/100))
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
  fn(a,lot,{lights,inside,height(x,z){
   const p=lotWorld(lot,x,z)
   return land.height(p.x,p.z)-y
  }})
 }
 function* build(b){
  const level=b.want,rows=[],lights=[],doors=[]
  let body,complete=false
  try{
   const m=level==='far'?null:new Mason()
   for(const lot of b.lots){
    const y=lotBase(chart,lot),row={lot,y}
    rows.push(row)
    if(level==='shell'){
     draw(m,b,row,kit.shell,lights)
     if(lotPlan(lot).enter&&kit.cap&&kit.room){
      const cap=new Mason()
      draw(cap,b,row,kit.cap,lights)
      doors.push({row,cap:finish(cap,b,stage,quality,palette),...lotWorld(lot,0,lot.d/2)})
     }
    }else if(level==='light'){
     draw(m,b,row,kit.light,lights)
     if(lot.seed%11===0){
      const c=kit.profile(lot).chimney
      if(c)m.at(lot.x-b.x,y,lot.z-b.z,lot.yaw).effect('smoke',c.x,c.y,c.z,.42,0)
     }
    }
    yield
   }
   b.y=rows[0].y
   body=m?finish(m,b,stage,quality,palette):far.build(rows)
   body.show(false)
   b.next={body,level,rows,doors,lights};uploading.add(b);complete=true
  }finally{
   if(!complete){
    body?.remove()
    for(const d of doors)d.cap.remove()
   }
  }
 }
 function install(){
  for(const b of uploading){
   const v=b.next
   if(!v.body.ready||v.doors.some(d=>!d.cap.ready))continue
   release(b.view);b.view=v;b.dirty=false;b.next=null;uploading.delete(b)
   if(v.level==='shell')close.add(b)
   else close.delete(b)
   attach(v.body)
   for(const d of v.doors)attach(d.cap)
   built++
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
      d.room?.remove();d.pending?.remove();d.room=d.pending=null;d.cap.show(true)
     }
    }else if(d.room)lit(d.lights)
    else if(near&&!d.pending&&(!open||open.r>r))open={b,d,r}
   }
  }
  if(target){
   lamp.position.set(target.x,target.l.y,target.z);lamp.color.set(target.l.colour)
   lamp.intensity=target.power*(1-T.MathUtils.smoothstep(best,6,11))
  }else lamp.intensity=0
  if(open){
   const {b,d}=open,m=new Mason()
   draw(m,b,d.row,kit.room,d.lights=[],true)
   d.pending=finish(m,b,stage,quality,palette)
  }
 }
 function rooms(eye){
  const list=[]
  for(const b of close)for(const {row:{lot:q,y}} of b.view.doors){
   if(abs(eye.x-q.x)>48||abs(eye.z-q.z)>48)continue
   const p=kit.profile(q)
   list.push({x:q.x,z:q.z,a:-q.yaw,w:q.w/2-.16,d:q.d/2-.16,y0:y-.3,y1:y+p.eave,gable:p.ridge-p.eave,near:true})
  }
  return list
 }
 function advance(){
  if(!work){
   next:for(const q of queues)while(q.length){
    const entry=q.pop(),b=entry.block
    if(entry!==b.ticket)continue
    b.ticket=null;work={block:b,steps:build(b)};break next
   }
  }
  if(!work)return false
  if(work.steps.next().done)work=null
  return true
 }
 function update(camera,g,dt){
  const start=now(),end=start+(g.shadowDue?1.1:2.2)
  eye=camera.position
  const {x,y,z}=eye
  if(revision!==source.lotRevision){
   revision=source.lotRevision;scan=index()
  }
  const changed=came()
  if(changed)for(const b of blocks.values())if(changed(b.x-half,b.z-half,side)){
   cancel(b);b.dirty=true;b.want=null;request(b)
  }
  if(hypot(lastX-x,lastZ-z,lastY-y)>6){
   for(const b of blocks.values())if(b.want!=='far'||abs(x-b.x)<530&&abs(z-b.z)<530)request(b)
   lastX=x;lastY=y;lastZ=z
  }
  install();visit(g)
  while(scan&&now()<end)if(scan.next().done)scan=null
  while(now()<end&&advance()){}
  ms=now()-start;peak=max(ms,peak)
  streets?.update(camera,g,dt)
  country?.update(camera,g,dt)
 }
 function stats(){
  let shell=0,light=0,far=0,rooms=0,triangles=0
  for(const {view:v} of blocks.values())if(v){
   if(v.level==='shell')shell+=v.rows.length
   else if(v.level==='light')light+=v.rows.length
   else far+=v.rows.length
   triangles+=v.body.triangles
   for(const d of v.doors){if(d.room)rooms++;triangles+=(d.room||d.cap).triangles}
  }
  return {shell,light,far,rooms,triangles,ms,peak,built,blocks:blocks.size,indexing:!!scan,pending:uploading.size+Number(!!work)+queues.reduce((n,q)=>n+q.length,0)}
 }
 function dispose(){
  for(const b of blocks.values()){cancel(b);release(b.view)}
  blocks.clear();close.clear();root.removeFromParent();far.dispose()
  streets?.dispose();country?.dispose()
 }
 return {update,dispose,rooms,stats}
}
