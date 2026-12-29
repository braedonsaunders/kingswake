import * as T from 'three'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import book from './materials.js'
import {asset} from './asset.js'

// Photo-scanned surfaces. Every use gets its own pair of textures, because
// three keeps the tiling on the texture, but they all share one upload. Until
// a file arrives the pair holds the surface's mean colour, so nothing waits.
const sets=new Map()
const uploadQueue=[]
let uploadScheduled=false,slicing=false
// Once the player is walking, slice arriving GPU texture uploads across frames
// so a burst of decoded KTX2 surfaces never hitches a frame.
export function sliceUploads(on=true){slicing=on}
function drainUploads(){
 uploadScheduled=false
 const start=performance.now()
 let count=0
 while(uploadQueue.length&&count<2&&(count===0||performance.now()-start<2.5)){
  const fn=uploadQueue.shift()
  try{fn()}catch{}
  count++
 }
 if(uploadQueue.length){uploadScheduled=true;requestAnimationFrame(drainUploads)}
}
function queueUpload(fn){
 if(!slicing||typeof requestAnimationFrame!=='function')return fn()
 uploadQueue.push(fn)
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
export function adopt(t,real){
 t.dispose()
 t.source=real.source;t.mipmaps=real.mipmaps
 t.format=real.format;t.type=real.type
 // Bump the texture alone. Marking the source would upload it once per use.
 t.version++
}
function set(name){
 let s=sets.get(name)
 if(!s)sets.set(name,s={uses:[],real:null})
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
export function skin(m,name,{unit=1,tone=[.6,.6,.6],own=.35,bump=1,rough=1}={}){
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
export function loadSurfaces(renderer){
 if(typeof document==='undefined')return
 transcoder(renderer)
 ready??=Promise.all(Object.keys(book).map(async name=>{
  try{
   const real=await Promise.all(['c','n'].map(k=>loader.loadAsync('/materials/'+name+'.'+k+'.ktx2')))
   queueUpload(()=>{
    const s=set(name)
    s.real=real
    for(const pair of s.uses)pair.forEach((t,i)=>adopt(t,real[i]))
    for(const f of waiting.get(name)||[])f(real)
   })
  }catch(e){console.warn('Surface '+name+' is missing',e.message)}
 }))
 // Start with the real thing when it is quick, and never wait on a slow line.
 return Promise.race([ready,new Promise(r=>setTimeout(r,3500))])
}
const waiting=new Map()
export function whenLoaded(name,f){
 const s=sets.get(name)
 if(s?.real)return f(s.real)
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
export function bind(t,pages){
 const first=pages[0]
 t.dispose()
 t.mipmaps=first.mipmaps.map((m,level)=>{
  const data=new Uint8Array(m.data.byteLength*pages.length)
  pages.forEach((p,j)=>data.set(p.mipmaps[level].data,j*m.data.byteLength))
  return {data,width:m.width,height:m.height}
 })
 t.image={width:first.image.width,height:first.image.height,depth:pages.length}
 t.format=first.format;t.type=first.type
 t.needsUpdate=true
}
export function layers(names){
 const out=[sheaf(names.length,true),sheaf(names.length,false)],got=[]
 let left=names.length
 names.forEach((name,i)=>whenLoaded(name,real=>{
  got[i]=real
  if(!--left)out.forEach((t,k)=>queueUpload(()=>bind(t,got.map(g=>g[k]))))
 }))
 return out
}
