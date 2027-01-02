import {complexion,fitting} from './webgpu/livingCloth.js'
import * as T from 'three'
import {transcoder,layerView,queueUpload} from './surfaces.js'
import {heads,garments,headNo} from './kinds.js'
import {loadKtx2Progressive,needKtx2} from './ktxStream.js'
import {PRI,isCurtain,bump} from './streamQueue.js'
// What everybody is made of, as far as the light can tell: skin, hair, and all
// the cloth there is on the lake in one stack of pictures. Each corner knows
// which garment it belongs to and which vat that garment came out of, so a dye
// ends where the garment ends. Up close the threads are drawn as well.
let gpu
export const bringCloth=renderer=>{gpu=renderer}
const names=Object.keys(garments),LAYERS=2+Math.max(...Object.values(garments).map(w=>w.layer??1))-1,weaves=['','linen','wool','twill','coarse','knit','leather','mail','quilt','fur']
// The folds are measured on the unposed body, before every motion.
const layerOf=n=>garments[n]?.layer
const falls={shirt:1,tunic:1,hide:1,smock:1,gown:3,skirt:3,apron:4,trousers:5}
// For each garment: where its picture is, how it is woven, how many metres go into the picture, and how it falls.
const table=[new T.Vector4(0,0,1,0),new T.Vector4(1,0,1,0),...names.map(n=>{const w=garments[n];return new T.Vector4(layerOf(n)??-1,weaves.indexOf(w.weave),w.density,falls[n]||0)})]
const stack=()=>{const t=new T.CompressedArrayTexture([{data:new Uint8Array(4*LAYERS).fill(110),width:1,height:1}],1,1,LAYERS,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t}
export const cloths=[stack(),stack()];cloths[0].colorSpace=T.SRGBColorSpace
const clothsHi=[stack(),stack()];clothsHi[0].colorSpace=T.SRGBColorSpace
const targets=[null,null],targetsHi=[null,null],asked=new Set(),there=new Uint8Array(LAYERS),thereHi=new Uint8Array(LAYERS)
const has=new T.DataTexture(there,LAYERS,1,T.RedFormat,T.UnsignedByteType);has.minFilter=has.magFilter=T.NearestFilter;has.needsUpdate=true
const hasHi=new T.DataTexture(thereHi,LAYERS,1,T.RedFormat,T.UnsignedByteType);hasHi.minFilter=hasHi.magFilter=T.NearestFilter;hasHi.needsUpdate=true
// Only takes the room; the pictures come one at a time, when somebody wears them.
function roomArr(arr,targets,k,like,mips,depth=LAYERS){
 const t=arr[k]
 t.dispose()
 t.mipmaps=mips.map(m=>({data:null,width:m.width,height:m.height}))
 t.image={width:mips[0].width,height:mips[0].height,depth}
 t.format=like.format;t.type=like.type;t.source.dataReady=false;t.needsUpdate=true
 gpu._textures.updateTexture(t)
 targets[k]=gpu.backend.get(t).texture
}
function layArr(arr,targets,k,layer,real,maxW=0){
 let mips=real.mipmaps
 if(maxW>0){const idx=mips.findIndex(m=>m.width<=maxW);if(idx>0)mips=mips.slice(idx)}
 if(targets[k]==null)roomArr(arr,targets,k,real,mips)
 else{
  const tw=arr[k].image.width
  if(mips[0].width>tw){const idx=mips.findIndex(m=>m.width<=tw);if(idx>0)mips=mips.slice(idx)}
  if(mips[0].width!==tw)return
 }
 const block=arr[k].format===T.RGBAFormat?1:4
 mips.forEach((m,mipLevel)=>{
  const width=Math.ceil(m.width/block)*block,rows=Math.ceil(m.height/block)
  gpu.backend.device.queue.writeTexture({texture:targets[k],origin:[0,0,layer],mipLevel},m.data,{bytesPerRow:m.data.byteLength/rows},[width,rows*block,1])
 })
}
// Most clothing can wait for the opening to finish. A person already
// beside the player needs both maps before then. A cache hit can queue
// the full transcode under a different key from the first visit.
function bringForward(base){
 for(const suffix of ['.c.ktx2','.n.ktx2']){
  const path=base+suffix
  needKtx2(path,PRI.URGENT)
 }
}
export function outfitted(material,closeUp=false){
 material.userData.cut?.prioritise?.()
 const {portrait,hair,outfit}=material.userData
 if(!gpu||!outfit)return true
 let ready=true
 for(const f of [portrait,hair]){
  if(!f?.id)continue
  if(closeUp||!f.street)f.seat(closeUp)
  if(f.street)continue
  bringForward('/folk/heads/'+f.id)
  ready=false
 }
 for(const n of outfit){
  const skin=n==='m'||n==='w',layer=skin?(n==='m'?0:1):layerOf(n)
  if(layer==null||there[layer]||thereHi[layer])continue
  bringForward(skin?'/folk/skin-'+n:'/folk/wear/'+n)
  ready=false
 }
 return ready
}
let featured
// Fetches the pictures of whatever is about to be worn (256px prefix first via PRI.FIRST, full 1024px after).
export function fetchCloth(list){
 if(!gpu)return
 for(const n of list){
  if(asked.has(n))continue;asked.add(n);const skin=n==='m'||n==='w',layer=skin?(n==='m'?0:1):layerOf(n);if(layer==null)continue
  const u=skin?'/folk/skin-'+n:'/folk/wear/'+n,k=transcoder(gpu)
  const defer=!skin&&isCurtain()
  const opts={priorityLow:defer?PRI.TOWN:PRI.FIRST,priorityFull:skin?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
  Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),skin?null:loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rq])=>{
   const bothFull=rc.full&&(!rq||rq.full)
   if(!bothFull){
    queueUpload(()=>{layArr(cloths,targets,0,layer,rc.tex,256);if(!rc.full)rc.tex.dispose();if(!rq){there[layer]=255;has.needsUpdate=true}},'cloth-lo-c:'+n,{urgent:true})
    if(rq)queueUpload(()=>{layArr(cloths,targets,1,layer,rq.tex,256);if(!rq.full)rq.tex.dispose();there[layer]=255;has.needsUpdate=true},'cloth-lo-n:'+n,{urgent:true})
   }
   Promise.all([rc.upgrade,rq?.upgrade]).then(([colour,normal])=>{
    const urgent=featured?.includes(n)
    for(const [i,t] of [colour,normal].entries()){
     if(!t)continue
     if(targetsHi[i]==null)queueUpload(()=>{if(targetsHi[i]==null)roomArr(clothsHi,targetsHi,i,t,t.mipmaps)},'cloth-room-hi-'+i,{heavy:true,urgent})
     queueUpload(()=>{
      layArr(clothsHi,targetsHi,i,layer,t);t.dispose()
      if(i||!normal){thereHi[layer]=255;hasHi.needsUpdate=true}
     },'cloth-hi-'+i+':'+n,{heavy:true,urgent})
    }
   })
  }).catch(e=>console.warn('No cloth for '+n,e.message))
 }
}
const blankOf=srgb=>{const t=new T.CompressedTexture([{data:new Uint8Array(srgb?[150,118,100,255]:[128,128,128,128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
export const nobody=[blankOf(true),blankOf(false)]
// Use the same array shader before the first portrait has arrived.
const blankPage={maps:nobody.map(t=>{
 const m=new T.DataArrayTexture(t.mipmaps[0].data,1,1,1)
 // WebGPU chooses textureLoad or filtered samples when warming the
 // graph. A nearest-filtered placeholder bakes integer loads into it.
 m.minFilter=t.minFilter;m.magFilter=t.magFilter;m.anisotropy=t.anisotropy
 m.colorSpace=t.colorSpace;m.needsUpdate=true
 return m
})}
// Keep the conversation off the shared face record. Another actor may
// be wearing the very same head (or borrowing its hair) across the street.
export function speakerPortrait(body){
 const data=body?.material?.userData,f=data?.portrait
 if(!gpu?.backend?.device||!f?.id)return
 const token={face:f}
 body.userData.speaker=token
 const live=()=>body.userData.speaker===token
 featured=data.outfit
 for(const name of featured||[]){
  const g=garments[name]
  if(g?.layer==null||thereHi[g.layer]||!['top','second'].includes(g.slot))continue
  const base='/folk/wear/'+name
  bringForward(base)
  for(const suffix of ['.c.ktx2','.n.ktx2'])bump('ktx-hi:'+base+suffix)
 }
 const maps=[],targets=[]
 const release=()=>{
  if(!live())return
  featured=null
  delete body.userData.speaker
  for(const t of maps)t?.dispose()
 }
 // Transcode off the main thread while the camera moves. Give each
 // upload its own frame, publishing both maps together or neither.
 const path='/folk/heads/'+f.id,k=transcoder(gpu)
 const load=async(i,suffix)=>{
  const {tex}=await loadKtx2Progressive(k,path+suffix,{skipLow:true,priorityLow:PRI.URGENT})
  if(!live())return
  queueUpload(()=>{
   if(!live())return
   const t=maps[i]=stack()
   t.userData.privatePortrait=true
   if(!i)t.colorSpace=T.SRGBColorSpace
   t.wrapS=t.wrapT=T.ClampToEdgeWrapping
   roomArr(maps,targets,i,tex,tex.mipmaps,1)
   layArr(maps,targets,i,0,tex)
   if(targets[0]&&targets[1])token.page={maps}
  },'speaker:'+f.id+suffix,{urgent:true,heavy:true})
 }
 Promise.all([load(0,'.c.ktx2'),load(1,'.n.ktx2')]).catch(e=>{release();console.warn('No portrait '+f.id,e.message)})
 return release
}
const faces=new Map(),pages=new Map(),close=[]
// Store street portraits in pages of eight. The dressing mirror can
// still inspect a full layer outside the posed figure batches.
function fill(c,n,depth){
 const key=[c.image.width,n.image.width,c.format,n.format,depth].join('/')
 let page=pages.get(key)
 if(!page||page.used===depth){
  const maps=[stack(),stack()],targets=[]
  maps[0].colorSpace=T.SRGBColorSpace
  for(const [i,t] of [c,n].entries()){
   maps[i].wrapS=maps[i].wrapT=T.ClampToEdgeWrapping
   roomArr(maps,targets,i,t,t.mipmaps,depth)
  }
  page={maps,targets,used:0};pages.set(key,page)
 }
 return {page,layer:page.used++,key}
}
function write({page,layer},c,n){
 layArr(page.maps,page.targets,0,layer,c)
 layArr(page.maps,page.targets,1,layer,n)
}
function street(t){
 const skip=t.mipmaps.findIndex(m=>m.width<=512)
 if(skip<=0)return t
 const mipmaps=t.mipmaps.slice(skip),{width,height}=mipmaps[0]
 return {image:{width,height},format:t.format,type:t.type,mipmaps}
}
function portrait(f,c,n,full){
 if(!gpu?.backend?.device)return
 const colour=street(c),normal=street(n)
 if(!f.street||f.street.page.maps[0].image.width!==colour.image.width){
  f.street=fill(colour,normal,8)
  write(f.street,colour,normal)
 }
 if(full&&colour!==c&&f.near!=null&&gpu.info.calls-f.near<=60){
  const key=[c.image.width,n.image.width,c.format,n.format,4].join('/')
  let slot
  for(const s of close)if(s.key===key&&gpu.info.calls-s.face.near>60&&(!slot||s.face.near<slot.face.near))slot=s
  if(slot){
   const old=slot.face
   old.detail=null
   point(old,old.street)
  }else{
   slot=fill(c,n,4)
   close.push(slot)
  }
  write(slot,c,n)
  slot.face=f;f.detail=slot
 }
 f.full=full
 point(f,f.detail||f.street)
}
function point(f,{page,layer}){
 // Only the standalone dressing mirror borrows a fine atlas layer.
 // A posed bystander with the same head stays on its street page.
 f.page=f.street.page;f.layer=f.street.layer
 // A single head or another person's hair can sample its own layer
 // directly. The atlas owns the allocation and all its mip levels.
 for(const [i,t] of [f.map,f.normal].entries())layerView(t,page.maps[i],page.targets[i],layer)
}
function seat(f,near){
 if(near)f.near=gpu.info.calls
 if(!f.street){
  if(!f.loading)loadFace(f.id,f,f.order)
  f.page=blankPage;f.layer=0
 }else if(near&&f.full&&!f.detail&&!f.loading){
  loadFace(f.id,f,f.order)
 }
}
let facesAsked=0
export function faceMaps(id){
 let f=faces.get(id);if(f)return f
 f={id,map:blankOf(true),normal:blankOf(false),seat(near){seat(this,near)}};faces.set(id,f);if(!gpu)return f
 // Most townspeople stay in the crowd atlas. Beyond the first few
 // faces, wait until the close-up material actually needs this head.
 const n=f.order=++facesAsked
 if(n<=4)loadFace(id,f,n)
 else f.map.onUpdate=()=>{if(!f.loading)loadFace(id,f,n)}
 return f
}
function loadFace(id,f,n){
 f.loading=true
 const u='/folk/heads/'+id,k=transcoder(gpu),defer=isCurtain()&&n>4
 const opts={maxWidth:f.near!=null?0:512,skipLow:!!f.street,priorityLow:defer?PRI.TOWN:PRI.FIRST,priorityFull:n<=4?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
 Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rn])=>{
  const full=rc.full&&rn.full
  queueUpload(()=>{portrait(f,rc.tex,rn.tex,full);f.loading=!full},'face-lo:'+id,{urgent:true})
  if(!full){
   Promise.all([rc.upgrade,rn.upgrade]).then(([hc,hn])=>{
    queueUpload(()=>{portrait(f,hc,hn,true);f.loading=false},'face-hi:'+id,{heavy:true})
   })
  }
 }).catch(e=>console.warn('No face '+id,e.message))
}
// Out of the vats, as the light sees them. 0 skin, 1 top, 2 bottom, 3 second, 4 hair, 5 leather, 6 linen.
const lin=h=>new T.Color(h)
// More sun, or less: takes a little of every colour, and least of the red.
const sunned=t=>t?[-.34,-.5,-.62].map(k=>Math.exp(k*t)):[1,1,1]
export function vatsFor(dyes,skin,tan=0){
 const c=(h,d)=>{const q=lin(h??d);return new T.Vector4(q.r,q.g,q.b,1)},hair=dyes.hair==null?new T.Vector4(1,1,1,0):c(dyes.hair)
 const sun=sunned(tan);return [new T.Vector4(...skin.map((v,i)=>v*sun[i]),1),c(dyes.top,0xb9ab8c),c(dyes.bottom,0x57412e),c(dyes.second,0x5a4a3a),hair,dyes.fixed==null?new T.Vector4(1,1,1,0):c(dyes.fixed),c(dyes.under,0xd2c8b2)]
}
const clothes={cloth:{value:cloths[0]},weft:{value:cloths[1]},clothHi:{value:clothsHi[0]},weftHi:{value:clothsHi[1]},cloths:{value:table},clothHas:{value:has},clothHiHas:{value:hasHi}}
// The whole of somebody: cut is from the tailor, dyes from the wardrobe.
const none={capAt:new T.Vector4(0,9,0,0),capRoom:new T.Vector4(1,1,1,0)}
const beardNo={stubble:1,moustache:2,goatee:3,short:4,full:5}
export function fabric({face,sex=null,hairStyle=null,beard=null,dyes={},tan=0,singed=false,glove=null,name=''}){
 const h=heads[headNo(face)],f=face?faceMaps(face):{map:nobody[0],normal:nobody[1],page:blankPage,layer:0},mane=h?.mane
 const donor=hairStyle&&hairStyle!=='bald'&&hairStyle!==face?hairStyle:null,hh=donor?heads[headNo(donor)]:null,hf=donor?faceMaps(donor):null,hMane=hh?.mane
 // The side in the light casts the shadow: cast from the far side it starts too late, and light creeps in under every chin.
 const m=new T.MeshStandardMaterial({name:'Figure · '+name,metalness:0,shadowSide:T.FrontSide}),vats=vatsFor(dyes,h?.skin||[1,1,1],tan),sun=new T.Vector4(...sunned(tan),1)
 // A borrowed cut shaves away the old hair. Sculpted skulls already
 // carry a hairline and need no forehead fringe, even on mirror cards.
 const bNo=beardNo[beard]||0,swap=hairStyle&&hairStyle!==face?1:h?.people?-1:0,skinLayer=(sex?sex==='w':face?.startsWith('w'))?1:0
 const own={...clothes,face:{value:f.map},faceBump:{value:f.normal},hairMap:{value:hf?hf.map:nobody[0]},skinUV:{value:new T.Vector2(.25,.26)},vats:{value:vats},sun:{value:sun},mane:{value:new T.Vector4(...(mane||[.1,.1,.1]),mane?1:0)},hairMane:{value:new T.Vector4(...(hMane||[.1,.1,.1]),hMane?1:0)},hairCut:{value:new T.Vector4(h?.marks?.eyes?.[0]?.[1]||.82,h?.marks?.mid?.[2]||-.13,swap,bNo)},beardAt:{value:new T.Vector4(...(h?.marks?.mouth||[0,.75,-.15]),skinLayer)},singe:{value:new T.Vector4(0,9,0,singed?1:0)},glove:{value:new T.Vector4(...(glove==null?[0,0,0]:lin(glove).toArray()),glove==null?0:1)},grinAt:{value:new T.Vector3(0,-9,0)},capAt:{value:none.capAt},capRoom:{value:none.capRoom},capLow:{value:.01},capTop:{value:99}}
 // In the mirror there is no crowd record to supply the measurements.
 own.eye={value:new T.Vector3(...(h?.marks?.eyes?.[1]||[0,0,0]))}
 own.age={value:h?.age??1}
 own.gaze={value:new T.Vector3(0,0,1)}
 own.detail={value:1}
 m.defines={...m.defines,KW_FIGURE:1};m.userData.uniforms=own;m.userData.vats=vats
 m.userData.portrait=f
 if(hf)m.userData.hair=hf
 m.kw=complexion(own)
 return m
}

// Only the mirror owns this material. Keep the original on the rail
// for anybody who happens to be wearing the same outfit outside.
export function fittingRoom(){
 const sides=new Map()
 return source=>{
  let m=sides.get(source.side)
  if(!m){
   m=new T.MeshStandardMaterial({name:'Figure · mirror',side:source.side,shadowSide:source.shadowSide,alphaToCoverage:true})
   m.defines={...source.defines}
   m.userData=source.userData
   m.kw=fitting(()=>m.userData.uniforms)
   sides.set(source.side,m)
  }
  m.userData=source.userData
  return m
 }
}

// The clothes of a crowd: everybody's own vats, handed over with where they stand.
export function crowdCloth(kind){
 const m=new T.MeshStandardMaterial({name:'Figure · '+kind+' · crowd',metalness:0})
 m.defines={...m.defines,KW_FIGURE:1}
 const own={...clothes,skins:{value:heads.map(h=>new T.Vector3(...h.skin))}}
 m.kw=complexion(own)
 m.userData.posedCloth=row=>complexion(own,null,row)
 return m
}
