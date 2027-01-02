// Progressive KTX2 BasisLZ mip streaming via HTTP Range requests.
// Fetches only the small-mip prefix (0..cut-1) before the curtain lifts,
// transcodes it directly with zero re-encoding, and upgrades to full sharpness
// after the curtain by fetching ONLY the remaining tail bytes (cut..end).
// Assembled full files are cached under their immutable /v/<hash>/... URL so
// return visits hit full sharpness immediately with zero wire bytes.
import {asset,checkStale} from './asset.js'
import {enqueue,PRI,isCurtain,bump} from './streamQueue.js'

// Populated at build time by tools/packPlugin.mjs: { [relPath]: [cutByte, drop, origSize] }
const ktxCuts=/*__KW_KTX_CUTS__*/{}

const CACHE_NAME='kw-ktx-v1'
let cachePromise=null
function getCache(){
 if(cachePromise)return cachePromise
 if(typeof caches==='undefined')return Promise.resolve(null)
 return cachePromise=caches.open(CACHE_NAME).catch(()=>null)
}

async function readCache(url){
 const c=await getCache()
 if(!c)return null
 try{
  const res=await c.match(url)
  return res&&res.ok?await res.arrayBuffer():null
 }catch{return null}
}

function writeCache(url,u8){
 // Only cache immutable content-hashed URLs so release A -> B never goes stale.
 if(!url.startsWith('/v/'))return
 getCache().then(c=>{
  if(!c)return
  c.put(url,new Response(u8,{headers:{'Content-Type':'image/ktx2','Cache-Control':'public, max-age=31536000, immutable'}})).catch(()=>{})
 })
}

// Rewrites the KTX2 header + BasisLZ SupercompressionGlobalData in-place from a
// byte prefix [0..cutByte) to produce a bit-for-bit valid smaller-mip KTX2.
export function sliceKtx2Prefix(prefixBuf,drop){
 const pref=prefixBuf instanceof Uint8Array?prefixBuf:new Uint8Array(prefixBuf)
 const dv=new DataView(pref.buffer,pref.byteOffset,pref.byteLength)
 const w=dv.getUint32(20,true),h=dv.getUint32(24,true),L=dv.getUint32(40,true),sc=dv.getUint32(44,true)
 if(sc!==1||drop<=0||drop>=L)return null
 const newL=L-drop
 const dfdOff=dv.getUint32(48,true),dfdLen=dv.getUint32(52,true)
 const kvdOff=dv.getUint32(56,true),kvdLen=dv.getUint32(60,true)
 const sgdOff=Number(dv.getBigUint64(64,true)),sgdLen=Number(dv.getBigUint64(72,true))
 const cutOff=Number(dv.getBigUint64(80+drop*24,true))
 const cutLen=Number(dv.getBigUint64(80+drop*24+8,true))
 const cutByte=cutOff+cutLen
 if(pref.byteLength<cutByte)return null

 const newDfdOff=80+newL*24
 const newKvdOff=newDfdOff+dfdLen
 const newSgdOff=(newKvdOff+kvdLen+7)&~7
 const newSgdLen=sgdLen-drop*20
 const mipDataStart=sgdOff+sgdLen
 const dataShift=(newSgdOff+newSgdLen)-mipDataStart
 const out=new Uint8Array(newSgdOff+newSgdLen+(cutByte-mipDataStart))
 const odv=new DataView(out.buffer)

 out.set(pref.subarray(0,80),0)
 odv.setUint32(20,Math.max(1,w>>drop),true)
 odv.setUint32(24,Math.max(1,h>>drop),true)
 odv.setUint32(40,newL,true)
 odv.setUint32(48,newDfdOff,true)
 odv.setUint32(56,newKvdOff,true)
 odv.setBigUint64(64,BigInt(newSgdOff),true)
 odv.setBigUint64(72,BigInt(newSgdLen),true)

 for(let i=0;i<newL;i++){
  const s=80+(drop+i)*24,d=80+i*24
  const oldOff=Number(dv.getBigUint64(s,true))
  odv.setBigUint64(d,BigInt(oldOff+dataShift),true)
  odv.setBigUint64(d+8,dv.getBigUint64(s+8,true),true)
  odv.setBigUint64(d+16,dv.getBigUint64(s+16,true),true)
 }
 out.set(pref.subarray(dfdOff,dfdOff+dfdLen),newDfdOff)
 out.set(pref.subarray(kvdOff,kvdOff+kvdLen),newKvdOff)
 // BasisLZ SGD: 20-byte header + imageDescs[drop..L-1] + endpoints/selectors/tables
 out.set(pref.subarray(sgdOff,sgdOff+20),newSgdOff)
 out.set(pref.subarray(sgdOff+20+drop*20,sgdOff+sgdLen),newSgdOff+20)
 out.set(pref.subarray(mipDataStart,cutByte),newSgdOff+newSgdLen)
 return out.buffer
}

// BasisLZ keeps the smallest levels first, with all offsets in the header.
export function mipEnd(buf,width){
 const v=new DataView(buf),drop=Math.ceil(Math.log2(v.getUint32(20,true)/width))
 if(v.getUint32(44,true)!==1||drop<=0||drop>=v.getUint32(40,true))return 0
 const at=80+drop*24
 return Number(v.getBigUint64(at,true)+v.getBigUint64(at+8,true))
}

function parseKtx2(ktx,buf){
 return new Promise((resolve,reject)=>{
  ktx.parse(buf,resolve,reject)
 })
}

async function fetchBytes(url,range=null){
 const opts=range?{headers:{Range:range}}:undefined
 const r=checkStale(await fetch(url,opts))
 if(!r.ok)throw Error('ktx2 '+r.status+' '+url)
 return {status:r.status,buf:await r.arrayBuffer()}
}

// The first usable picture may be waiting on a cache read or a Range
// request. Once its prefix is decoding, leave the fine levels in line.
export function needKtx2(path,priority=PRI.FIRST){
 return bump('ktx-lo:'+path,priority)||bump('ktx-full:'+path,priority)||bump('ktx-cache:'+path,priority)
}

export async function loadKtx2Progressive(ktx,path,{
 priorityLow=PRI.NEAR,
 priorityFull=PRI.NEAR,
 afterCurtainLow=false,
 afterCurtainFull=true,
 maxWidth=0,
 skipLow=false,
 onLow=null,
 onFull=null
}={}){
 const url=asset(path)
 const decode=buf=>{
  if(maxWidth){
   const width=new DataView(buf).getUint32(20,true)
   const drop=Math.ceil(Math.log2(width/maxWidth))
   if(drop>0)buf=sliceKtx2Prefix(buf,drop)||buf
  }
  return parseKtx2(ktx,buf)
 }
 const cutInfo=!skipLow?ktxCuts[path]:null
 const cached=await readCache(url)
 if(cached){
  // On return visits while the curtain is down, transcode only the tiny 256px
  // slice first so CPU stays fast, then transcode the cached full mips right
  // after the curtain lifts with zero network bytes.
  if(cutInfo&&isCurtain()&&!afterCurtainLow){
   const [,drop]=cutInfo
   const sliced=sliceKtx2Prefix(cached,drop)
   if(sliced){
    const loTex=await parseKtx2(ktx,sliced)
    onLow?.(loTex)
    const upgrade=enqueue({
     key:'ktx-hi:'+path,priority:priorityFull,afterCurtain:afterCurtainFull,track:true,
     run:()=>decode(cached)
    }).then(hiTex=>{
     onFull?.(hiTex,true)
     return hiTex
    }).catch(()=>loTex)
    return {tex:loTex,full:false,upgrade}
   }
  }
  const fullTex=await (afterCurtainLow&&isCurtain()
   ?enqueue({key:'ktx-cache:'+path,priority:priorityLow,afterCurtain:true,track:true,run:()=>decode(cached)})
   :decode(cached))
  onFull?.(fullTex,true)
  return {tex:fullTex,full:true,upgrade:Promise.resolve(fullTex)}
 }

 if(!cutInfo){
  const {buf}=await enqueue({
   key:'ktx-full:'+path,priority:priorityLow,afterCurtain:afterCurtainLow,track:afterCurtainLow,
   run:()=>fetchBytes(url)
  })
  writeCache(url,new Uint8Array(buf))
  const fullTex=await decode(buf)
  onFull?.(fullTex,false)
  return {tex:fullTex,full:true,upgrade:Promise.resolve(fullTex)}
 }

 const [cutByte,drop]=cutInfo
 const {status,buf:prefixBuf}=await enqueue({
  key:'ktx-lo:'+path,priority:priorityLow,afterCurtain:afterCurtainLow,track:afterCurtainLow,
  run:()=>fetchBytes(url,`bytes=0-${cutByte-1}`)
 })

 if(status!==206||prefixBuf.byteLength>cutByte){
  writeCache(url,new Uint8Array(prefixBuf))
  const fullTex=await decode(prefixBuf)
  onFull?.(fullTex,false)
  return {tex:fullTex,full:true,upgrade:Promise.resolve(fullTex)}
 }

 const sliced=sliceKtx2Prefix(prefixBuf,drop)
 if(!sliced){
  const {buf}=await enqueue({key:'ktx-full:'+path,priority:priorityLow,afterCurtain:afterCurtainLow,track:afterCurtainLow,run:()=>fetchBytes(url)})
  writeCache(url,new Uint8Array(buf))
  const fullTex=await decode(buf)
  onFull?.(fullTex,false)
  return {tex:fullTex,full:true,upgrade:Promise.resolve(fullTex)}
 }

 const loTex=await parseKtx2(ktx,sliced)
 onLow?.(loTex)

 // A street portrait ends at the 512px level. Its tail is distinct
 // from a full upgrade, and must never populate the full-file cache.
 const end=maxWidth?mipEnd(prefixBuf,maxWidth):0
 if(end&&end<=cutByte)return {tex:loTex,full:true,upgrade:Promise.resolve(loTex)}
 const upgrade=enqueue({
  key:end?'ktx-'+maxWidth+':'+path:'ktx-hi:'+path,priority:priorityFull,afterCurtain:afterCurtainFull,track:true,
  run:async()=>{
   const {status:st,buf:tailBuf}=await fetchBytes(url,`bytes=${cutByte}-${end?end-1:''}`)
   let fullU8
   if(st===206){
    fullU8=new Uint8Array(prefixBuf.byteLength+tailBuf.byteLength)
    fullU8.set(new Uint8Array(prefixBuf),0)
    fullU8.set(new Uint8Array(tailBuf),prefixBuf.byteLength)
   }else{
    fullU8=new Uint8Array(tailBuf)
   }
   if(!end||st!==206)writeCache(url,fullU8)
   return fullU8.buffer
  }
 }).then(async fullBuf=>{
  const hiTex=await decode(fullBuf)
  onFull?.(hiTex,false)
  return hiTex
 }).catch(e=>{
  console.warn('KTX2 upgrade failed for '+path,e.message)
  return loTex
 })

 return {tex:loTex,full:false,upgrade}
}
