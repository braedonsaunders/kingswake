import * as T from 'three'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import book from './materials.js'
import {asset} from './asset.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {PRI} from './streamQueue.js'

// Photo-scanned surfaces. Every use gets its own pair of textures, because
// three keeps the tiling on the texture, but they all share one upload. Until
// a file arrives the pair holds the surface's mean colour, so nothing waits.
const sets=new Map()
const urgentUploads=[]
const uploadQueue=[]
const BUDGET_MS=3.5
let uploadScheduled=false,slicing=false
const uploadStats={slices:0,jobs:0,maxMs:0,maxLabel:'',over8ms:0,lastMs:0}
if(typeof window!=='undefined')window.__kwUploads=()=>({...uploadStats,queued:urgentUploads.length+uploadQueue.length})
// Once the player is walking, budget arriving GPU texture uploads per frame
// (tiny low-res textures share a 3.5 ms budget; heavy hi-res uploads get a
// dedicated frame) so a burst of decoded KTX2 surfaces never hitches (> 8 ms).
export function sliceUploads(on=true){slicing=on}
function drainUploads(){
 uploadScheduled=false
 if(!urgentUploads.length&&!uploadQueue.length)return
 const frameStart=performance.now()
 let lastLabel='',ran=0
 while(urgentUploads.length||uploadQueue.length){
  const q=urgentUploads.length?urgentUploads:uploadQueue
  if(ran>0&&q[0].heavy)break
  const item=q.shift()
  lastLabel=item.label
  try{item.fn()}catch(e){console.warn('Upload failed '+item.label,e)}
  ran++
  uploadStats.jobs++
  if(item.heavy||performance.now()-frameStart>=BUDGET_MS)break
 }
 const dt=performance.now()-frameStart
 uploadStats.slices++
 uploadStats.lastMs=+dt.toFixed(2)
 if(dt>uploadStats.maxMs){uploadStats.maxMs=+dt.toFixed(2);uploadStats.maxLabel=lastLabel}
 if(dt>8)uploadStats.over8ms++
 if(urgentUploads.length||uploadQueue.length){uploadScheduled=true;requestAnimationFrame(drainUploads)}
}
export function queueUpload(fn,label='',{urgent=false,heavy=false}={}){
 if(!slicing||typeof requestAnimationFrame!=='function')return fn()
 const q=urgent?urgentUploads:uploadQueue
 q.push({fn,label,heavy})
 if(!uploadScheduled){uploadScheduled=true;requestAnimationFrame(drainUploads)}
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
// Other tilings and later pairs still have the original pages in sets.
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
function set(name){
 let s=sets.get(name)
 if(!s)sets.set(name,s={uses:[],real:null,full:false})
 return s
}
export const known=name=>!!book[name]
export const scale=name=>book[name].size
export const mean=name=>book[name].mean

// A colour and normal pair tiled so that one uv unit covers `unit` metres.
export function pair(name,unit=1){
 const {size,mean,rough}=book[name],s=set(name)
 const [u,v]=Array.isArray(unit)?unit:[unit,unit]
 const colour=flat(...mean.map(encode),Math.round(rough*255),true),normal=flat(128,128,128,128)
 for(const t of [colour,normal]){t.name=name;t.repeat.set(u/size[0],v/size[1])}
 s.uses.push([colour,normal])
 if(s.real){adopt(colour,s.real[0]);adopt(normal,s.real[1])}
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
// Surfaces not seen on the West Reach pier wait until the curtain lifts.
const LATE_SURFACES=new Set(['brick','leather'])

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
 queueUpload(()=>{
  const s=set(name)
  if(s.full&&!isFull)return
  s.real=real;s.full=isFull
  for(const pair of s.uses)pair.forEach((t,i)=>adopt(t,real[i]))
  const cbs=waiting.get(name)?.slice()
  if(isFull)waiting.delete(name)
  if(cbs?.length)queueMicrotask(()=>{for(const f of cbs)f(real,isFull)})
 },'surf:'+name,{urgent:!isFull,heavy:isFull})
}
export function loadSurfaces(renderer){
 if(typeof document==='undefined')return
 transcoder(renderer)
 const ordered=Object.keys(book).sort((a,b)=>(NEAR_SURFACES.has(b)?1:0)-(NEAR_SURFACES.has(a)?1:0))
 ready??=Promise.all(ordered.map(async name=>{
  try{
   const late=LATE_SURFACES.has(name)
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
 }))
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
// Pack mip arrays off the GPU upload slice so the frame callback stays sub-millisecond.
export function packPages(pages){
 const minW=Math.min(...pages.map(p=>p.image.width))
 const slices=pages.map(p=>{
  const idx=p.mipmaps.findIndex(m=>m.width<=minW)
  return idx>0?p.mipmaps.slice(idx):p.mipmaps
 })
 const first=pages[0],nMips=Math.min(...slices.map(s=>s.length)),mips=slices[0].slice(0,nMips)
 const packed=mips.map((m,level)=>{
  const data=new Uint8Array(m.data.byteLength*pages.length)
  slices.forEach((s,j)=>data.set(s[level].data,j*m.data.byteLength))
  return {data,width:m.width,height:m.height}
 })
 return {mipmaps:packed,image:{width:mips[0].width,height:mips[0].height,depth:pages.length},format:first.format,type:first.type}
}
export function applyPacked(t,p){
 t.dispose()
 t.mipmaps=p.mipmaps;t.onUpdate=uploaded
 t.image=p.image
 t.format=p.format;t.type=p.type
 t.needsUpdate=true
}
export function bind(t,pages){
 applyPacked(t,packPages(pages))
}
export function layers(names){
 const out=[sheaf(names.length,true),sheaf(names.length,false)],got=new Array(names.length).fill(null)
 let boundW=0
 names.forEach((name,i)=>whenLoaded(name,real=>{
  got[i]=real
  if(got.some(g=>!g))return
  const minW=Math.min(...got.map(g=>g[0].image.width))
  if(minW<=boundW)return
  boundW=minW
  const snap=got.slice()
  out.forEach((t,k)=>{
   const p=packPages(snap.map(g=>g[k]))
   queueUpload(()=>applyPacked(t,p),'layers:'+k,{urgent:minW<=256,heavy:minW>256})
  })
 }))
 return out
}
