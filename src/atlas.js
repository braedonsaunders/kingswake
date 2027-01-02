import {groundCame} from './newGround.js'
import {startFrame} from '../shared/start.js'
import {loadSolids} from '../shared/solid.js'
import {surveySheets} from './surveySheets.js'
import {chartPaper} from './chartPaper.js'
import {assemble} from './landing.js'
import {decodeAtlas,tiledSurvey} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
import {asset,checkStale} from './asset.js'
import {bump,enqueue,PRI,withUrgent} from './streamQueue.js'

const TX=8,TZ=4,NX=5120,NZ=2304,STEP=20,TW=NX/TX,TH=NZ/TZ,HX=NX*STEP/2,HZ=NZ*STEP/2
let atlas

function tilesFor(x,z,margin=1800){
 const gx0=Math.max(0,Math.floor(((x-margin)+HX)/STEP/TW))
 const gx1=Math.min(TX-1,Math.floor(((x+margin)+HX)/STEP/TW))
 const gy0=Math.max(0,Math.floor(((z-margin)+HZ)/STEP/TH))
 const gy1=Math.min(TZ-1,Math.floor(((z+margin)+HZ)/STEP/TH))
 const out=[]
 for(let ty=gy0;ty<=gy1;ty++)for(let tx=gx0;tx<=gx1;tx++)out.push([tx,ty])
 return out
}

// A run of cached downloads can finish in one turn. Give all the
// incoming settlements a single allowance, with landings first.
export function surveyQueue(){
 const pending=[]
 function advance(){
  const end=performance.now()+1.5
  do{
   const task=pending[0]
   try{
    const step=task.parts.next()
    if(step.done){pending.shift();task.resolve(step.value)}
   }catch(error){pending.shift();task.reject(error)}
  }while(pending.length&&performance.now()<end)
  if(pending.length)requestAnimationFrame(advance)
 }
 return (parts,priority)=>new Promise((resolve,reject)=>{
  pending.push({parts,priority,resolve,reject})
  if(pending.length===1)requestAnimationFrame(advance)
  else pending.sort((a,b)=>a.priority-b.priority)
 })
}

async function readGzip(name){
 const r=checkStale(await fetch(asset('/lake/'+name)))
 if(!r.ok)throw Error('The coastal chart failed to load')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}

async function readBin(path){
 const r=checkStale(await fetch(asset(path)))
 if(!r.ok)throw Error('The coastal chart tile failed to load: '+path)
 return r.arrayBuffer()
}

// Loads either the spatially tiled survey (built game) or falls back to
// the original survey files (dev server / tests). When tiled, the starting square(s)
// around (startX, startZ) are fetched in parallel with lake/base.bin so physics
// and heights are 100% identical to the server before the curtain lifts.
export function loadAtlas(startX,startZ){
 if(startX==null||startZ==null){
  const origin=startFrame().at(0,0)
  startX=origin.x;startZ=origin.z
 }
 return atlas??=(async()=>{
  const hasTiled=asset('/lake/base.bin').startsWith('/v/')
  if(!hasTiled){
   const [lake,land,laser]=await Promise.all([readGzip('shore.bin'),readGzip('land.bin'),readGzip('narrows.bin')])
   const chart=decodeAtlas(lake,decodeCountry(land,null,laser))
   // A dev server has no list of solid things yet. Draw each place as one comes to it.
   if(import.meta.env?.DEV)await (await import('../tools/solidBake.mjs')).bakeLazily(chart)
   return surveySheets(Object.assign(chart,{
    paper:chartPaper({files:['/lake/shore.bin','/lake/land.bin','/lake/narrows.bin','/lake/crags/-16_2.bin']}),
    hasAt:()=>true,
    ensureAt:()=>Promise.resolve(),
    prefetchNear:()=>{},
    streamAround:()=>{}
   }),startX,startZ,readGzip)
  }

  const initial=tilesFor(startX,startZ,2000)
  const [solid,baseBuf,...tileBufs]=await withUrgent(()=>Promise.all([
   enqueue({key:'solids',priority:PRI.URGENT,run:()=>readBin('/solids.bin')}),
   enqueue({key:'lake:base',priority:PRI.URGENT,run:()=>readBin('/lake/base.bin')}),
   ...initial.map(([tx,ty])=>enqueue({
    key:`lake:t_${tx}_${ty}`,priority:PRI.URGENT,
    run:()=>readBin(`/lake/t_${tx}_${ty}.bin`)
   }))
  ]))

  loadSolids(solid)
  const chart=await assemble(tiledSurvey(baseBuf,tileBufs))
  // Pass the survey on after decoding. The worker needs no second
  // download, and the client need not keep the encoded tiles.
  const paper=chartPaper({base:baseBuf})
  chart.paper=paper
  for(const tb of tileBufs)paper?.tile(tb)

  const seat=surveyQueue(),tilePromises=new Map()
  for(const [tx,ty] of initial)tilePromises.set(`${tx}_${ty}`,Promise.resolve())

  function fetchTile(tx,ty,priority=PRI.TOWN,afterCurtain=false,urgent=false){
   const id=`${tx}_${ty}`
   if(chart.tileLoaded[ty*TX+tx])return Promise.resolve()
   if(tilePromises.has(id)){
    if(priority<=PRI.NEAR){
     // Promote queued tile if player moved/teleported toward it
     bump('lake:t_'+id,priority)
    }
    return tilePromises.get(id)
   }
   const load=()=>enqueue({
    key:'lake:t_'+id,priority,afterCurtain,track:afterCurtain,
    run:()=>readBin(`/lake/t_${id}.bin`)
   })
   const p=(urgent?withUrgent(load):load()).then(async buf=>{
    if(!chart.tileLoaded[ty*TX+tx]){
     await seat(chart.tileSteps(buf),priority)
     groundCame(chart.country,tx*TW*STEP-HX,ty*TH*STEP-HZ,TW*STEP,TH*STEP)
     paper?.tile(buf)
    }
   }).catch(e=>{
    tilePromises.delete(id)
    throw e
   })
   tilePromises.set(id,p)
   return p
  }

  function ensureAt(x,z,margin=1500){
   const need=chart.tilesFor(x,z,margin).filter(([tx,ty])=>!chart.tileLoaded[ty*TX+tx])
   if(!need.length)return Promise.resolve()
   return Promise.all(need.map(([tx,ty])=>fetchTile(tx,ty,PRI.URGENT,false,true))).then(()=>{})
  }

  function prefetchNear(x,z,margin=3600){
   for(const [tx,ty] of chart.tilesFor(x,z,margin)){
    if(!chart.tileLoaded[ty*TX+tx])fetchTile(tx,ty,PRI.NEAR,false,false).catch(()=>{})
   }
  }

  function streamAround(x,z){
   const all=[]
   for(let ty=0;ty<TZ;ty++){
    for(let tx=0;tx<TX;tx++){
     if(chart.tileLoaded[ty*TX+tx])continue
     const cx=(tx+.5)*TW*STEP-HX,cz=(ty+.5)*TH*STEP-HZ
     all.push({tx,ty,d:Math.hypot(cx-x,cz-z)})
    }
   }
   all.sort((a,b)=>a.d-b.d)
   for(const t of all){
    const pri=t.d<24000?PRI.TOWN:PRI.BG
    fetchTile(t.tx,t.ty,pri,true,false).catch(()=>{})
   }
  }

  return surveySheets(Object.assign(chart,{ensureAt,prefetchNear,streamAround}),startX,startZ,readGzip,seat)
 })().catch(e=>{atlas=undefined;throw e})
}
