import {complexion} from './webgpu/livingCloth.js'
import * as T from 'three'
import {transcoder,adopt,copyMips,queueUpload} from './surfaces.js'
import {heads,garments,headNo} from './kinds.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {PRI,isCurtain} from './streamQueue.js'
// What everybody is made of, as far as the light can tell: skin, hair, and all
// the cloth there is on the lake in one stack of pictures. Each corner knows
// which garment it belongs to and which vat that garment came out of, so a dye
// ends where the garment ends. Up close the threads are drawn as well.
let gpu
export const bringCloth=renderer=>{gpu=renderer}
const names=Object.keys(garments),LAYERS=2+Math.max(...Object.values(garments).map(w=>w.layer??1))-1,weaves=['','linen','wool','twill','coarse','knit','leather','mail','quilt','fur']
// How the plain ones fall, which nobody has painted: 1 gathered linen, 2 a laced bodice, 3 a skirt, 4 an apron out of the press, 5 trousers.
// The jersey sheet paints the same broad rings over the torso and
// the sleeves. Work its fine chest stripes into plain cloth instead.
const layerOf=n=>n==='stripes'?null:garments[n]?.layer
const falls={shirt:1,stripes:1,peasant:1,bodice:2,skirt:3,apron:4,trousers:5}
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
// Fetches the pictures of whatever is about to be worn (256px prefix first via PRI.FIRST, full 1024px after).
export function fetchCloth(list){
 if(!gpu)return
 for(const n of list){
  if(asked.has(n))continue;asked.add(n);const skin=n==='m'||n==='w',layer=skin?(n==='m'?0:1):layerOf(n);if(layer==null)continue
  const u=skin?'/folk/skin-'+n:'/folk/wear/'+n,k=transcoder(gpu)
  const defer=!skin&&isCurtain()
  const opts={priorityLow:PRI.FIRST,priorityFull:skin?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
  Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),skin?null:loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rq])=>{
   const bothFull=rc.full&&(!rq||rq.full)
   if(bothFull){
    if(targetsHi[0]==null)queueUpload(()=>{if(targetsHi[0]==null)roomArr(clothsHi,targetsHi,0,rc.tex,rc.tex.mipmaps)},'cloth-room-hi-c',{heavy:true})
    queueUpload(()=>{layArr(clothsHi,targetsHi,0,layer,rc.tex);rc.tex.dispose();if(!rq){thereHi[layer]=255;hasHi.needsUpdate=true}},'cloth-hi-c:'+n,{heavy:true})
    if(rq){
     if(targetsHi[1]==null)queueUpload(()=>{if(targetsHi[1]==null)roomArr(clothsHi,targetsHi,1,rq.tex,rq.tex.mipmaps)},'cloth-room-hi-n',{heavy:true})
     queueUpload(()=>{layArr(clothsHi,targetsHi,1,layer,rq.tex);rq.tex.dispose();thereHi[layer]=255;hasHi.needsUpdate=true},'cloth-hi-n:'+n,{heavy:true})
    }
   }else{
    queueUpload(()=>{layArr(cloths,targets,0,layer,rc.tex,256);if(!rc.full)rc.tex.dispose();if(!rq){there[layer]=255;has.needsUpdate=true}},'cloth-lo-c:'+n,{urgent:true})
    if(rq)queueUpload(()=>{layArr(cloths,targets,1,layer,rq.tex,256);if(!rq.full)rq.tex.dispose();there[layer]=255;has.needsUpdate=true},'cloth-lo-n:'+n,{urgent:true})
    Promise.all([rc.upgrade,rq?rq.upgrade:null]).then(([hc,hq])=>{
     if(targetsHi[0]==null)queueUpload(()=>{if(targetsHi[0]==null)roomArr(clothsHi,targetsHi,0,hc,hc.mipmaps)},'cloth-room-hi-c',{heavy:true})
     queueUpload(()=>{layArr(clothsHi,targetsHi,0,layer,hc);hc.dispose();if(!hq){thereHi[layer]=255;hasHi.needsUpdate=true}},'cloth-hi-c:'+n,{heavy:true})
     if(hq){
      if(targetsHi[1]==null)queueUpload(()=>{if(targetsHi[1]==null)roomArr(clothsHi,targetsHi,1,hq,hq.mipmaps)},'cloth-room-hi-n',{heavy:true})
      queueUpload(()=>{layArr(clothsHi,targetsHi,1,layer,hq);hq.dispose();thereHi[layer]=255;hasHi.needsUpdate=true},'cloth-hi-n:'+n,{heavy:true})
     }
    })
   }
  }).catch(e=>console.warn('No cloth for '+n,e.message))
 }
}
const blankOf=srgb=>{const t=new T.CompressedTexture([{data:new Uint8Array(srgb?[150,118,100,255]:[128,128,128,128]),width:1,height:1}],1,1,T.RGBAFormat,T.UnsignedByteType);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
export const nobody=[blankOf(true),blankOf(false)]
// Use the same array shader before the first portrait has arrived.
const blankPage={maps:nobody.map(t=>{
 const m=new T.DataArrayTexture(t.mipmaps[0].data,1,1,1)
 m.colorSpace=t.colorSpace;m.needsUpdate=true
 return m
})}
const faces=new Map(),pages=new Map()
// Pack portraits as they arrive. A low-resolution face can be drawn while
// the full picture is still travelling, on a page of its own resolution.
function portrait(f,c,n){
 adopt(f.map,c);adopt(f.normal,n);f.ready=true
 f.page=null
 // Hair or a close-up can upload the individual map before the first
 // crowd draw. Fill the atlas while its decoded pixels are still here.
 seat(f,f.side??T.FrontSide)
}
function seat(f,side){
 if(f.page&&f.page!==blankPage)return
 f.side=side
 const {map:c,normal:n}=f
 if(!f.ready){
  f.map.onUpdate?.()
  f.page=blankPage;f.layer=0
  return
 }
 if(!gpu?.backend?.device)return
 const key=[side,c.image.width,n.image.width,c.format,n.format].join('/'),depth=8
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
 const layer=page.used++
 layArr(page.maps,page.targets,0,layer,c)
 layArr(page.maps,page.targets,1,layer,n)
 // A close-up or a different hairstyle may need one head on its own.
 // Copy it back out of this page on demand instead of keeping both sets
 // of colour and normal mips on the CPU for every townsperson.
 for(const [i,t] of [c,n].entries()){
  t.mipmaps=t.mipmaps.map(({width,height})=>({data:null,width,height}))
  t.source.dataReady=false
  t.onUpdate=()=>{
   const {backend}=gpu,encoder=backend.device.createCommandEncoder()
   copyMips(encoder,page.targets[i],backend.get(t).texture,t.mipmaps,layer)
   backend.device.queue.submit([encoder.finish()])
  }
 }
 f.page=page;f.layer=layer
}
let facesAsked=0
export function faceMaps(id){
 let f=faces.get(id);if(f)return f
 f={map:blankOf(true),normal:blankOf(false),ready:false,seat(side){seat(this,side)}};faces.set(id,f);if(!gpu)return f
 // Most townspeople stay in the crowd atlas. Beyond the first few
 // faces, wait until the close-up material actually needs this head.
 const n=++facesAsked
 if(n<=4)loadFace(id,f,n)
 else f.map.onUpdate=()=>{f.map.onUpdate=null;loadFace(id,f,n)}
 return f
}
function loadFace(id,f,n){
 const u='/folk/heads/'+id,k=transcoder(gpu),defer=isCurtain()&&n>4
 const opts={priorityLow:PRI.FIRST,priorityFull:n<=4?PRI.NEAR:PRI.TOWN,afterCurtainLow:defer,afterCurtainFull:true}
 Promise.all([loadKtx2Progressive(k,u+'.c.ktx2',opts),loadKtx2Progressive(k,u+'.n.ktx2',opts)]).then(([rc,rn])=>{
  queueUpload(()=>{portrait(f,rc.tex,rn.tex)},'face-lo:'+id,{urgent:true})
  if(!rc.full||!rn.full){
   Promise.all([rc.upgrade,rn.upgrade]).then(([hc,hn])=>{
    queueUpload(()=>{portrait(f,hc,hn)},'face-hi:'+id,{heavy:true})
   })
  }
 }).catch(e=>console.warn('No face '+id,e.message))
}
// Out of the vats, as the light sees them. 0 skin, 1 top, 2 bottom, 3 second, 4 hair, 5 leather, 6 linen.
const lin=h=>new T.Color(h)
// More sun, or less: takes a little of every colour, and least of the red.
export const sunned=t=>t?[-.34,-.5,-.62].map(k=>Math.exp(k*t)):[1,1,1]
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
 const bNo=beardNo[beard]||0,swap=hairStyle&&hairStyle!==face?1:0,skinLayer=(sex?sex==='w':face?.startsWith('w'))?1:0
 const own={...clothes,face:{value:f.map},faceBump:{value:f.normal},hairMap:{value:hf?hf.map:nobody[0]},skinUV:{value:new T.Vector2(.25,.26)},vats:{value:vats},sun:{value:sun},mane:{value:new T.Vector4(...(mane||[.1,.1,.1]),mane?1:0)},hairMane:{value:new T.Vector4(...(hMane||[.1,.1,.1]),hMane?1:0)},hairCut:{value:new T.Vector4(h?.marks?.eyes?.[0]?.[1]||.82,h?.marks?.mid?.[2]||-.13,swap,bNo)},beardAt:{value:new T.Vector4(...(h?.marks?.mouth||[0,.75,-.15]),skinLayer)},singe:{value:new T.Vector4(0,9,0,singed?1:0)},glove:{value:new T.Vector4(...(glove==null?[0,0,0]:lin(glove).toArray()),glove==null?0:1)},grinAt:{value:new T.Vector3(0,-9,0)},capAt:{value:none.capAt},capRoom:{value:none.capRoom},capLow:{value:.01},capTop:{value:99}}
 m.defines={...m.defines,KW_FIGURE:1};m.userData.uniforms=own;m.userData.vats=vats
 m.userData.portrait=f
 m.kw=complexion(own)
 return m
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
