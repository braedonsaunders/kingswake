import * as T from 'three'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import book from './materials.js'
import {asset} from './asset.js'
import {loadKtx2Progressive,needKtx2} from './ktxStream.js'
import {PRI,delayDetail,isCurtain} from './streamQueue.js'
import {atTitle,nextTask} from './landing.js'

// Photo-scanned surfaces. Every use gets its own pair of textures, because
// three keeps the tiling on the texture, but they all share one upload. Until
// a file arrives the pair holds the surface's mean colour, so nothing waits.
let gpu
const sets=new Map()
const urgentUploads=[]
const uploadQueue=[]
const BUDGET_MS=3.5
let uploadScheduled=false,slicing=false,resumeAt=0
const uploadStats={slices:0,jobs:0,maxMs:0,maxLabel:'',over8ms:0,lastMs:0}
if(typeof window!=='undefined')window.__kwUploads=()=>({...uploadStats,queued:urgentUploads.length+uploadQueue.length})
// Once the player is walking, budget arriving GPU texture uploads per frame
// (tiny low-res textures share a 3.5 ms budget; heavy hi-res uploads get a
// dedicated frame) so a burst of decoded KTX2 surfaces never hitches (> 8 ms).
export function sliceUploads(on=true){slicing=on}
// The chart covers the lake. Give a moving chart the frame, then let
// the texture queue wake on its own, even if the book has since closed.
export function pauseUploads(){resumeAt=performance.now()+120}
// Behind the curtain each large sheet still gets a separate task. Waiting
// for a whole animation frame per sheet can hold up a nearby person's coat.
function scheduleUpload(){
 if(uploadScheduled)return
 uploadScheduled=true
 if(isCurtain())nextTask().then(drainUploads)
 else requestAnimationFrame(drainUploads)
}
function drainUploads(){
 if(!urgentUploads.length&&!uploadQueue.length){uploadScheduled=false;return}
 const frameStart=performance.now()
 if(frameStart<resumeAt&&!isCurtain()){
  setTimeout(()=>{uploadScheduled=false;scheduleUpload()},Math.ceil(resumeAt-frameStart))
  return
 }
 let lastLabel='',ran=0
 while(urgentUploads.length||uploadQueue.length){
  if(!urgentUploads.length&&delayDetail())break
  const q=urgentUploads.length?urgentUploads:uploadQueue
  if(ran>0&&q[0].heavy)break
  const item=q.shift()
  lastLabel=item.label
  try{item.fn()}catch(e){console.warn('Upload failed '+item.label,e)}
  ran++
  uploadStats.jobs++
  if(atTitle()||item.heavy||performance.now()-frameStart>=BUDGET_MS)break
 }
 const dt=performance.now()-frameStart
 uploadStats.slices++
 uploadStats.lastMs=+dt.toFixed(2)
 if(dt>uploadStats.maxMs){uploadStats.maxMs=+dt.toFixed(2);uploadStats.maxLabel=lastLabel}
 if(dt>8)uploadStats.over8ms++
 uploadScheduled=false
 if(urgentUploads.length||uploadQueue.length)scheduleUpload()
}
export function queueUpload(fn,label='',{urgent=false,heavy=false}={}){
 if(!slicing||typeof requestAnimationFrame!=='function')return fn()
 const q=urgent?urgentUploads:uploadQueue
 q.push({fn,label,heavy})
 scheduleUpload()
}
const flat=(r,g,b,a,srgb)=>{
 const t=new T.CompressedTexture([{data:new Uint8Array([r,g,b,a]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.anisotropy=8
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true
 return t
}
const encode=x=>Math.round(255*(x<.0031308?12.92*x:1.055*x**(1/2.4)-.055))
// Three still counts mip levels when it makes a sampler. Keep their
// dimensions but release this texture's reference to the decoded bytes.
function uploaded(t){
 t.mipmaps=t.mipmaps.map(({width,height})=>({width,height,data:null}))
}
export function adopt(t,real){
 t.dispose()
 t.source=real.source;t.mipmaps=real.mipmaps;t.onUpdate=uploaded
 t.format=real.format;t.type=real.type
 // Bump the texture alone. Marking the source would upload it once per use.
 t.version++
}
// Three asks an external texture for a view at binding time. Narrow
// that view to one layer so a single material samples the very same
// blocks as the ground or the crowd. The array alone owns the pixels.
export function layerView(t,array,texture,layer){
 const {width,height,mipLevelCount,format}=texture
 t.dispose()
 t.source=new T.TextureSource({width,height})
 t.mipmaps=array.mipmaps
 t.type=array.type;t.format=array.format
 t.isExternalTexture=true;t.onUpdate=null
 t.sourceTexture={width,height,mipLevelCount,format,depthOrArrayLayers:1,
  createView:()=>texture.createView({dimension:'2d',baseArrayLayer:layer,arrayLayerCount:1})}
 t.version++
}
// All tilings share the scan's GPU allocation. Only the sampler and
// repeat are local to a material. The offline art tools load plain maps.
function tile(t,real){
 adopt(t,real)
 if(!gpu)return
 t.isExternalTexture=true
 t.sourceTexture=real.sourceTexture||gpu.backend.get(real).texture
}
function set(name){
 let s=sets.get(name)
 if(!s)sets.set(name,s={uses:[],real:null,full:false})
 return s
}
export const known=name=>!!book[name]
export const scale=name=>book[name].size
export const mean=name=>book[name].mean

// The hessian scan has 82 by 86 threads. At ten metres of scan per UV
// unit a 2.5 m canvas panel has a thread every 0.8 mm. Keep the underlying
// UVs for hems, pegs and wind, and leave coarse sacks at the scan scale.
export const canvasUnit=10

// A colour and normal pair tiled so that one uv unit covers `unit` metres.
export function pair(name,unit=1){
 const {size,mean,rough}=book[name],s=set(name)
 const [u,v]=Array.isArray(unit)?unit:[unit,unit]
 const colour=flat(...mean.map(encode),Math.round(rough*255),true),normal=flat(128,128,128,128)
 for(const t of [colour,normal]){t.name=name;t.repeat.set(u/size[0],v/size[1])}
 s.uses.push([colour,normal])
 if(s.real){tile(colour,s.real[0]);tile(normal,s.real[1])}
 return [colour,normal]
}
// Dress a standard material. Its vertex or base colours keep their meaning:
// tone is what white comes out as, and own is how much of the scan's hue stays.
export function skin(m,name,{unit=1,tone=[.6,.6,.6],own=.35,bump=1,rough=1}={}) {
 if(typeof document==='undefined')return m
 const [colour,normal]=pair(name,unit),{mean}=book[name]
 const grey=mean[0]*.2126+mean[1]*.7152+mean[2]*.0722
 m.map=colour
 m.bumpMap=m.roughnessMap=null
 m.color.setRGB(...mean.map((c,i)=>tone[i]/(c**(1-own)*grey**own)))
 if(m.isMeshStandardMaterial){
  m.normalMap=normal
  m.normalScale.setScalar(bump)
  m.roughness=rough
  m.defines={...m.defines,KW_PACKED:1}
 }
 m.needsUpdate=true
 return m
}

// Pier, harbour frontage, terrain soils, and nearby hillside barks upgrade first.
const NEAR_SURFACES=new Set([
 'planks','boards','timber','cobble','flags','cottage','slate',
 'grass','forest','leaves','mud','trail','sand','pebbles','gravel','cliff','moss'
])
// Surfaces not seen on the first pier wait until the curtain lifts.
const LATE_SURFACES=new Set(['brick','leather'])

// A return to a workshop needs the brick before the first visible draw.
// A warm cache queues the transcode instead of the first network request.
export function needSurface(name){
 const s=set(name)
 if(s.real)return
 s.near=true
 for(const k of ['c','n']){
  const path='/materials/'+name+'.'+k+'.ktx2'
  needKtx2(path)
 }
}

let loader,ready
export function transcoder(renderer){
 if(!loader){
  T.DefaultLoadingManager.setURLModifier(asset)
  const manager=new T.LoadingManager()
  manager.setURLModifier(asset)
  loader=new KTX2Loader(manager).setTranscoderPath('/basis/').setWorkerLimit(Math.min(4,navigator.hardwareConcurrency||2))
  loader.detectSupport(renderer)
 }
 return loader
}
function applySurface(name,real,isFull){
 const s=set(name)
 queueUpload(()=>{
  if(s.full&&!isFull)return
  if(gpu){
   for(const t of real){
    t.onUpdate=uploaded
    gpu.initTexture(t)
   }
   for(const t of s.real||[])t.dispose()
  }
  s.real=real;s.full=isFull
  for(const pair of s.uses)pair.forEach((t,i)=>tile(t,real[i]))
  const cbs=waiting.get(name)?.slice()
  if(isFull)waiting.delete(name)
  if(cbs?.length)queueMicrotask(()=>{for(const f of cbs)f(real,isFull)})
 },'surf:'+name,{urgent:!isFull||s.near&&!s.real,heavy:isFull})
}
export function loadSurfaces(renderer){
 if(typeof document==='undefined')return
 if(renderer.backend?.isWebGPUBackend)gpu=renderer
 transcoder(renderer)
 if(!ready){
  const ordered=Object.keys(book).sort((a,b)=>(NEAR_SURFACES.has(b)?1:0)-(NEAR_SURFACES.has(a)?1:0))
  // Brick and leather only start once the curtain lifts. Never count
  // them among the sheets that have to be ready to lift it.
  ready=Promise.all(ordered.map(name=>{
   const work=load(name)
   if(!LATE_SURFACES.has(name))return work
  }))
 }
 async function load(name){
  try{
   const late=LATE_SURFACES.has(name)&&!set(name).near
   const priFull=NEAR_SURFACES.has(name)?PRI.NEAR:PRI.TOWN
   const [rc,rn]=await Promise.all(['c','n'].map(k=>loadKtx2Progressive(loader,'/materials/'+name+'.'+k+'.ktx2',{
    priorityLow:late?PRI.TOWN:PRI.NEAR,priorityFull:priFull,afterCurtainLow:late,afterCurtainFull:true
   })))
   const bothFull=rc.full&&rn.full
   applySurface(name,[rc.tex,rn.tex],bothFull)
   if(!bothFull){
    Promise.all([rc.upgrade,rn.upgrade]).then(([hc,hn])=>{
     applySurface(name,[hc,hn],true)
    })
   }
  }catch(e){console.warn('Surface '+name+' is missing',e.message)}
 }
 // Already started alongside loadAtlas; don't stall scene construction waiting on remaining worker decodes.
 return Promise.race([ready,new Promise(r=>setTimeout(r,300))])
}
const waiting=new Map()
export function whenLoaded(name,f){
 const s=sets.get(name)
 if(s?.real)f(s.real,s.full)
 if(s?.full)return
 if(!waiting.has(name))waiting.set(name,[])
 waiting.get(name).push(f)
}
// Several pictures as the layers of one texture.
export function sheaf(count,srgb,wrap=T.RepeatWrapping){
 const t=new T.CompressedArrayTexture([{data:new Uint8Array(4*count).fill(128),width:1,height:1}],1,1,count,T.RGBAFormat,T.UnsignedByteType)
 t.wrapS=t.wrapT=wrap
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.anisotropy=8
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true
 return t
}
// A compressed mip occupies whole blocks even at 1x1.
function copyMips(encoder,source,target,mips,from=0,to=0,skip=0){
 const block=source.format.startsWith('rgba')?1:4
 for(const [mipLevel,{width,height}] of mips.entries()){
  encoder.copyTextureToTexture({texture:source,mipLevel:mipLevel+skip,origin:[0,0,from]},
   {texture:target,mipLevel,origin:[0,0,to]},[Math.ceil(width/block)*block,Math.ceil(height/block)*block,1])
 }
}
function assemble(t,pages){
 const width=Math.min(...pages.map(p=>p.image.width))
 const skip=pages.map(p=>p.mipmaps.findIndex(m=>m.width===width))
 const count=Math.min(...pages.map((p,i)=>p.mipmaps.length-skip[i]))
 const first=pages[0]
 t.dispose()
 t.mipmaps=first.mipmaps.slice(skip[0],skip[0]+count)
 t.image={width,height:t.mipmaps[0].height,depth:pages.length}
 t.format=first.format;t.type=first.type
 t.source.dataReady=false;t.needsUpdate=true
 gpu.initTexture(t)
 const {backend}=gpu,encoder=backend.device.createCommandEncoder()
 for(const [i,p] of pages.entries())copyMips(encoder,backend.get(p).texture,backend.get(t).texture,t.mipmaps,0,i,skip[i])
 backend.device.queue.submit([encoder.finish()])
}
export function layers(names){
 const out=[sheaf(names.length,true),sheaf(names.length,false)],got=new Array(names.length).fill(null)
 // The last layer can be much later than the ground. Start each
 // square metre in the mean colour of its own soil under the same sun.
 const pixels=out[0].mipmaps[0].data
 for(const [i,name] of names.entries()){
  const {mean,rough}=book[name]
  pixels.set([...mean.map(encode),Math.round(rough*255)],4*i)
 }
 let boundW=0
 names.forEach((name,i)=>whenLoaded(name,real=>{
  got[i]=real
  if(got.some(g=>!g))return
  const minW=Math.min(...got.map(g=>g[0].image.width))
  if(minW<=boundW)return
  boundW=minW
  // Read the latest scans when the upload runs. A low-resolution
  // allocation may have been replaced since the job was queued.
  out.forEach((t,k)=>queueUpload(()=>{
   const pages=got.map(g=>g[k])
   if(t.image.width>=Math.min(...pages.map(p=>p.image.width)))return
   assemble(t,pages)
   // The small prefix can still be replaced. Only share the final
   // array, once no layer will need to be copied into a larger one.
   if(!names.every(name=>set(name).full))return
   const texture=gpu.backend.get(t).texture
   for(const [i,p] of pages.entries()){
    if(p.image.width!==texture.width)continue
    layerView(p,t,texture,i)
    for(const pair of set(names[i]).uses)tile(pair[k],p)
   }
  },'layers:'+k,{urgent:minW<=256,heavy:minW>256}))
 }))
 return out
}
