// Build-time asset packer for fast first-walk streaming:
// 1. Computes KTX2 BasisLZ small-mip byte cut offsets for Range streaming.
// 2. Splits public/lake/{shore,land}.bin into lake/base.bin + 8x4 spatial tiles
//    (exact bit-for-bit raster cells, brotli-friendly row-delta encoding).
// 3. Splits public/props/props.bin into props.lo.bin (LOD1+2) + props.hi.bin (LOD0-only),
//    with zero duplicate vertices.
// Never mutates public/ (server keeps reading its own untouched files).
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readdirSync,readFileSync,statSync,writeFileSync} from 'node:fs'
import {join,relative,sep} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {beaches} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
import {cuts as channels,cutAt} from '../shared/cuts.js'
import {readCrags} from '../shared/crags.js'
import {ports} from '../shared/harbors.js'

const hashOf=buf=>createHash('sha256').update(buf).digest('base64url').slice(0,10)
const pad4=n=>(n+3)&~3
const pad8=n=>(n+7)&~7

const LAKE_TX=8,LAKE_TZ=4,LAKE_CO=8

export function computeKtxCuts(publicDir){
 const cuts={}
 const dirs=[
  ['materials',256],
  ['props',256],
  ['forest',512],
  ['folk/heads',256],
  ['folk/wear',256],
  ['folk',256]
 ]
 for(const [sub,maxDim] of dirs){
  const absDir=join(publicDir,sub)
  if(!existsSync(absDir))continue
  for(const e of readdirSync(absDir,{withFileTypes:true})){
   if(!e.isFile()||!e.name.endsWith('.ktx2'))continue
   const abs=join(absDir,e.name)
   const b=readFileSync(abs)
   if(b.length<80)continue
   const w=b.readUInt32LE(20),h=b.readUInt32LE(24),L=b.readUInt32LE(40),sc=b.readUInt32LE(44)
   if(sc!==1||L<=1)continue
   let drop=0
   while(drop<L-1&&Math.max(w>>drop,h>>drop)>maxDim)drop++
   if(drop<=0)continue
   const cutOff=Number(b.readBigUInt64LE(80+drop*24))
   const cutLen=Number(b.readBigUInt64LE(80+drop*24+8))
   const cutByte=cutOff+cutLen
   // Only split when the small-mip prefix saves at least ~25% of the file
   if(cutByte>=b.length*0.75)continue
   const rel='/'+relative(publicDir,abs).split(sep).join('/')
   cuts[rel]=[cutByte,drop,b.length]
  }
 }
 return cuts
}

function rowDeltaEncode(src,w,h){
 const out=new Int16Array(w*h)
 for(let y=0;y<h;y++){
  let prev=0,row=y*w
  for(let x=0;x<w;x++){
   const v=src[row+x]
   out[row+x]=v-prev
   prev=v
  }
 }
 return out
}

// Keep the original rock coefficients and waterline blocks in the cuts,
// with a neighbour for interpolation. The rest of the sheet streams as usual.
function cutSheet(data){
 const buf=gunzipSync(data)
 const {many,from,x,z,rimIndex,rim}=readCrags(buf)
 const near=(i,width,step)=>{
  const u=x+i%width*step,v=z+Math.floor(i/width)*step
  return cutAt(u,v)||cutAt(u-step,v)||cutAt(u,v-step)||cutAt(u-step,v-step)
 }
 const blocks=[buf.subarray(0,from[0])],side=Math.sqrt(many.length)
 for(let i=0;i<many.length;i++)if(many[i]){
  if(near(i,side,8))blocks.push(buf.subarray(from[i],from[i]+many[i]))
  else many[i]=0
 }
 const keep=[],width=Math.sqrt(rimIndex.length),marks=buf.subarray(16+many.length,from[0])
 for(let i=0;i<rimIndex.length;i++)if(rimIndex[i]){
  if(near(i,width,16))keep.push(rimIndex[i]-1)
  else marks[i>>3]&=~(1<<(i&7))
 }
 const deltas=buf.subarray(buf.length-rim.length)
 for(let i=0;i<16;i++)blocks.push(Buffer.from(keep.map(k=>deltas[i*rim.length/16+k])))
 buf.writeUInt32LE(keep.length,12)
 return Buffer.concat(blocks)
}

export function buildLakeSplit(publicDir,cacheDir){
 const shorePath=join(publicDir,'lake','shore.bin')
 const landPath=join(publicDir,'lake','land.bin')
 if(!existsSync(shorePath)||!existsSync(landPath))return {}
 const narrows=readFileSync(join(publicDir,'lake','narrows.bin'))
 const rocks=readFileSync(join(publicDir,'lake','crags','-16_2.bin'))
 const sStat=statSync(shorePath),lStat=statSync(landPath)
 // The packed cover includes strand(), even when neither survey changed.
 const sig=`v7:${hashOf(rocks)}:${hashOf(JSON.stringify([ports,channels]))}:${hashOf(narrows)}:${hashOf(JSON.stringify(beaches))}:${sStat.size}:${sStat.mtimeMs}:${lStat.size}:${lStat.mtimeMs}`
 const dir=join(cacheDir,'lake')
 const sigFile=join(dir,'sig.txt')
 const files={}
 const wantNames=['/lake/base.bin']
 for(let ty=0;ty<LAKE_TZ;ty++)for(let tx=0;tx<LAKE_TX;tx++)wantNames.push(`/lake/t_${tx}_${ty}.bin`)
 if(existsSync(sigFile)&&readFileSync(sigFile,'utf8')===sig&&wantNames.every(n=>existsSync(join(dir,n.slice(6))))){
  for(const n of wantNames)files[n]=readFileSync(join(dir,n.slice(6)))
  return files
 }
 mkdirSync(dir,{recursive:true})

 const shoreRaw=gunzipSync(readFileSync(shorePath))
 const [version,nx,nz,step,nRings]=new Uint32Array(shoreRaw.buffer,shoreRaw.byteOffset,5)
 if(version!==1||nx!==5120||nz!==2304||step!==20)throw Error('Unexpected shore.bin dimensions')
 let off=20
 for(let i=0;i<nRings;i++){
  const c=shoreRaw.readUInt32LE(off)
  off+=4+c*8
 }
 const ringsBytes=off
 const gridCount=nx*nz
 const clear=new Int16Array(gridCount)
 clear.set(new Int16Array(shoreRaw.buffer,shoreRaw.byteOffset+off,gridCount))
 for(let y=0;y<nz;y++)for(let x=1;x<nx;x++)clear[y*nx+x]+=clear[y*nx+x-1]
 const hasBed=off+gridCount*2<shoreRaw.length
 const bed=new Int16Array(gridCount)
 if(hasBed){
  bed.set(new Int16Array(shoreRaw.buffer,shoreRaw.byteOffset+off+gridCount*2,gridCount))
  for(let y=0;y<nz;y++)for(let x=1;x<nx;x++)bed[y*nx+x]+=bed[y*nx+x-1]
 }

 const landRaw=gunzipSync(readFileSync(landPath))
 const landHeadLen=landRaw.readUInt32LE(4)
 const landHeadBytes=landRaw.subarray(8,8+landHeadLen)
 const landHead=JSON.parse(landHeadBytes.toString('utf8'))
 let lat=8+landHeadLen
 const landOffsets={}
 for(const [k,n] of Object.entries(landHead.layout)){landOffsets[k]=lat;lat+=n}
 // Apply the exact same strand(coast, beaches) pass as server/atlas.js so every
 // spatial tile already carries exact post-strand cover cells.
 const landCopy=landRaw.buffer.slice(landRaw.byteOffset,landRaw.byteOffset+landRaw.byteLength)
 const coast=[]
 {let ri=20;for(let i=0;i<nRings;i++){const c=shoreRaw.readUInt32LE(ri);ri+=4;const pts=new Float32Array(shoreRaw.buffer,shoreRaw.byteOffset+ri,c*2);ri+=c*8;const ring=[];for(let j=0;j<c;j++)ring.push([pts[j*2],pts[j*2+1]]);coast.push(ring)}}
 decodeCountry(landCopy).strand(coast,beaches)
 const cover=new Uint8Array(landCopy,landOffsets.cover,gridCount)
 const cnx=nx>>2,cnz=nz>>2,cPlane=cnx*cnz
 const canopy=new Uint8Array(landCopy,landOffsets.canopy,5*cPlane)

 // Build 8x coarse overview for base.bin (640x288)
 const ox=nx/LAKE_CO,oz=nz/LAKE_CO
 const oc=new Int16Array(ox*oz),ob=new Int16Array(ox*oz),ocov=new Uint8Array(ox*oz)
 for(let y=0;y<oz;y++){
  for(let x=0;x<ox;x++){
   const si=(y*LAKE_CO)*nx+(x*LAKE_CO)
   oc[y*ox+x]=clear[si]
   ob[y*ox+x]=bed[si]
   ocov[y*ox+x]=cover[si]
  }
 }
 const ocDelta=rowDeltaEncode(oc,ox,oz)
 const obDelta=rowDeltaEncode(ob,ox,oz)
 const cox=ox>>2,coz=oz>>2,coPlane=cox*coz
 const ocan=new Uint8Array(5*coPlane)
 for(let p=0;p<5;p++){
  for(let y=0;y<coz;y++){
   for(let x=0;x<cox;x++){
    ocan[p*coPlane+y*cox+x]=canopy[p*cPlane+(y*LAKE_CO)*cnx+(x*LAKE_CO)]
   }
  }
 }

 // Embed exact high-res cell patches around all 18 ports (±200 m) directly in
 // base.bin (~9 KB brotli) so district(), headOf(), and berthOf() match the
 // server atlas bit-for-bit across the entire lake before distant tiles arrive.
 const hx=nx*step/2,hz=nz*step/2
 const portPatches=[],portPatchChunks=[]
 // Keep the two passages and their shallow lead on the first chart too.
 const leads=channels.map(run=>({...run[0],landX:run.at(-1).x,landZ:run.at(-1).z}))
 for(const p of [...ports,...leads]){
  const minX=Math.min(p.x,p.landX)-200,maxX=Math.max(p.x,p.landX)+200
  const minZ=Math.min(p.z,p.landZ)-200,maxZ=Math.max(p.z,p.landZ)+200
  const x0=Math.max(0,Math.floor((minX+hx)/step)-1)
  const x1=Math.min(nx-1,Math.ceil((maxX+hx)/step)+1)
  const y0=Math.max(0,Math.floor((minZ+hz)/step)-1)
  const y1=Math.min(nz-1,Math.ceil((maxZ+hz)/step)+1)
  const pw=x1-x0+1,ph=y1-y0+1,pn=pw*ph
  const pc=new Int16Array(pn),pb=new Int16Array(pn),pcov=new Uint8Array(pn)
  for(let y=0;y<ph;y++){
   const sRow=(y0+y)*nx+x0,dRow=y*pw
   let lc=0,lb=0
   for(let x=0;x<pw;x++){
    const cv=clear[sRow+x],bv=bed[sRow+x]
    pc[dRow+x]=cv-lc;lc=cv
    pb[dRow+x]=bv-lb;lb=bv
    pcov[dRow+x]=cover[sRow+x]
   }
  }
  portPatches.push([x0,y0,pw,ph])
  portPatchChunks.push(Buffer.from(pc.buffer),Buffer.from(pb.buffer),Buffer.from(pcov.buffer),Buffer.alloc(pad4(pn)-pn))
 }

 // Collect non-raster land blocks in exact order
 const nonRasterLayout={}
 const nonRasterChunks=[]
 for(const [k,n] of Object.entries(landHead.layout)){
  if(k==='cover'||k==='canopy')continue
  nonRasterLayout[k]=n
  nonRasterChunks.push(landRaw.subarray(landOffsets[k],landOffsets[k]+n))
 }
 const baseMeta=Buffer.from(JSON.stringify({
  nx,nz,step,tx:LAKE_TX,tz:LAKE_TZ,co:LAKE_CO,hasBed,
  ringsBytes,landHeadLen,nonRasterLayout,portPatches
 }),'utf8')
 const baseHeadPad=pad8(8+baseMeta.length)-(8+baseMeta.length)
 const ringsPad=pad4(ringsBytes)-ringsBytes
 const landHeadPad=pad4(landHeadLen)-landHeadLen
 const ocanPad=pad4(ocan.length)-ocan.length
 const baseHeader=Buffer.alloc(8)
 baseHeader.writeUInt32LE(0x4B574C42,0) // 'KWLB'
 baseHeader.writeUInt32LE(baseMeta.length,4)
 const baseBuf=Buffer.concat([
  baseHeader,baseMeta,Buffer.alloc(baseHeadPad),
  shoreRaw.subarray(0,ringsBytes),Buffer.alloc(ringsPad),
  landHeadBytes,Buffer.alloc(landHeadPad),
  ...nonRasterChunks,
  Buffer.from(ocDelta.buffer),
  Buffer.from(obDelta.buffer),
  Buffer.from(ocov.buffer),
  Buffer.from(ocan.buffer),
  Buffer.alloc(ocanPad),
  ...portPatchChunks,cutSheet(rocks)
 ])
 files['/lake/base.bin']=baseBuf
 writeFileSync(join(dir,'base.bin'),baseBuf)

 // Build 8x4 = 32 exact spatial tiles
 const tw=nx/LAKE_TX,th=nz/LAKE_TZ
 const ctw=tw>>2,cth=th>>2,ctPlane=ctw*cth
 for(let ty=0;ty<LAKE_TZ;ty++){
  for(let tx=0;tx<LAKE_TX;tx++){
   const x0=tx*tw,y0=ty*th
   const tClear=new Int16Array(tw*th),tBed=new Int16Array(tw*th),tCov=new Uint8Array(tw*th)
   for(let y=0;y<th;y++){
    const sRow=(y0+y)*nx+x0,dRow=y*tw
    let pc=0,pb=0
    for(let x=0;x<tw;x++){
     const cv=clear[sRow+x],bv=bed[sRow+x]
     tClear[dRow+x]=cv-pc;pc=cv
     tBed[dRow+x]=bv-pb;pb=bv
     tCov[dRow+x]=cover[sRow+x]
    }
   }
   const cx0=x0>>2,cy0=y0>>2
   const tCan=new Uint8Array(5*ctPlane)
   for(let p=0;p<5;p++){
    for(let y=0;y<cth;y++){
     const sOff=p*cPlane+(cy0+y)*cnx+cx0
     tCan.set(canopy.subarray(sOff,sOff+ctw),p*ctPlane+y*ctw)
    }
   }
   const hdr=Buffer.alloc(20)
   hdr.writeUInt32LE(0x4B574C54,0) // 'KWLT'
   hdr.writeUInt32LE(tx,4);hdr.writeUInt32LE(ty,8)
   hdr.writeUInt32LE(tw,12);hdr.writeUInt32LE(th,16)
   const tBuf=Buffer.concat([
    hdr,
    Buffer.from(tClear.buffer),
    Buffer.from(tBed.buffer),
    Buffer.from(tCov.buffer),
    Buffer.from(tCan.buffer),
    ...(tx===1&&ty===2?[gunzipSync(narrows)]:[])
   ])
   const name=`t_${tx}_${ty}.bin`
   files['/lake/'+name]=tBuf
   writeFileSync(join(dir,name),tBuf)
  }
 }
 writeFileSync(sigFile,sig)
 return files
}

export function buildPropsSplit(publicDir,srcDir,cacheDir){
 const binPath=join(publicDir,'props','props.bin')
 const libPath=join(srcDir,'library.js')
 if(!existsSync(binPath)||!existsSync(libPath))return {}
 const bStat=statSync(binPath),lStat=statSync(libPath)
 const sig=`v1:${bStat.size}:${bStat.mtimeMs}:${lStat.size}:${lStat.mtimeMs}`
 const dir=join(cacheDir,'props')
 const sigFile=join(dir,'sig.txt')
 if(existsSync(sigFile)&&readFileSync(sigFile,'utf8')===sig&&existsSync(join(dir,'props.lo.bin'))&&existsSync(join(dir,'props.hi.bin'))){
  return {
   '/props/props.lo.bin':readFileSync(join(dir,'props.lo.bin')),
   '/props/props.hi.bin':readFileSync(join(dir,'props.hi.bin'))
  }
 }
 mkdirSync(dir,{recursive:true})

 const libSrc=readFileSync(libPath,'utf8')
 const lib=JSON.parse(libSrc.slice(libSrc.indexOf('{')))
 const propEntries=Object.entries(lib.props)
 const raw=readFileSync(binPath)
 const count=raw.readUInt32LE(0),total=raw.readUInt32LE(4)
 const idx=new Uint32Array(raw.buffer,raw.byteOffset+8+count*20,total)

 // Classify vertices per prop: loVerts (referenced by LOD1 or LOD2) vs hiOnlyVerts (LOD0 only)
 const usedLo=new Uint8Array(count)
 const usedHi=new Uint8Array(count)
 for(const [,p] of propEntries){
  for(let l=1;l<=2;l++){
   const [s,n]=p.lods[l]
   for(let i=s;i<s+n;i++)usedLo[idx[i]]=1
  }
  const [s0,n0]=p.lods[0]
  for(let i=s0;i<s0+n0;i++)usedHi[idx[i]]=1
 }

 const remap=new Int32Array(count).fill(-1)
 const loVertsOrder=[],hiVertsOrder=[]
 const loRecords=new Uint32Array(propEntries.length*6)
 const hiRecords=new Uint32Array(propEntries.length*4)
 let nLoIdx=0,nHiIdx=0

 // First pass: assign compact vertex IDs per prop for loVerts
 propEntries.forEach(([,p],pi)=>{
  let a=Infinity,b=-1
  for(const [s,n] of p.lods)for(let i=s;i<s+n;i++){const v=idx[i];if(v<a)a=v;if(v>b)b=v}
  const loVStart=loVertsOrder.length
  for(let v=a;v<=b;v++){
   if(usedLo[v]){remap[v]=loVertsOrder.length;loVertsOrder.push(v)}
  }
  const loVCount=loVertsOrder.length-loVStart
  loRecords[pi*6]=loVStart
  loRecords[pi*6+1]=loVCount
  loRecords[pi*6+2]=nLoIdx;loRecords[pi*6+3]=p.lods[1][1];nLoIdx+=p.lods[1][1]
  loRecords[pi*6+4]=nLoIdx;loRecords[pi*6+5]=p.lods[2][1];nLoIdx+=p.lods[2][1]
 })
 const nLoVerts=loVertsOrder.length

 // Second pass: assign compact vertex IDs per prop for LOD0-only vertices (offset by nLoVerts)
 propEntries.forEach(([,p],pi)=>{
  let a=Infinity,b=-1
  for(const [s,n] of p.lods)for(let i=s;i<s+n;i++){const v=idx[i];if(v<a)a=v;if(v>b)b=v}
  const hiVStart=hiVertsOrder.length
  for(let v=a;v<=b;v++){
   if(!usedLo[v]&&usedHi[v]){remap[v]=nLoVerts+hiVertsOrder.length;hiVertsOrder.push(v)}
  }
  const hiVCount=hiVertsOrder.length-hiVStart
  hiRecords[pi*4]=hiVStart
  hiRecords[pi*4+1]=hiVCount
  hiRecords[pi*4+2]=nHiIdx;hiRecords[pi*4+3]=p.lods[0][1];nHiIdx+=p.lods[0][1]
 })
 const nHiVerts=hiVertsOrder.length

 // Pack lo.bin: header(16) + loRecords(nProps*24) + loVerts(nLoVerts*20) + loIdx(nLoIdx*4)
 const loHdr=Buffer.alloc(16)
 loHdr.writeUInt32LE(0x4B57504C,0) // 'KWPL'
 loHdr.writeUInt32LE(nLoVerts,4);loHdr.writeUInt32LE(nLoIdx,8);loHdr.writeUInt32LE(propEntries.length,12)
 const loVBuf=Buffer.alloc(nLoVerts*20)
 for(let i=0;i<nLoVerts;i++){const v=loVertsOrder[i];raw.copy(loVBuf,i*20,8+v*20,8+(v+1)*20)}
 const loIBuf=new Uint32Array(nLoIdx)
 let lp=0
 for(const [,p] of propEntries){
  for(let l=1;l<=2;l++){
   const [s,n]=p.lods[l]
   for(let i=s;i<s+n;i++)loIBuf[lp++]=remap[idx[i]]
  }
 }
 const loBuf=Buffer.concat([loHdr,Buffer.from(loRecords.buffer),loVBuf,Buffer.from(loIBuf.buffer)])

 // Pack hi.bin: header(16) + hiRecords(nProps*16) + hiVerts(nHiVerts*20) + hiIdx(nHiIdx*4)
 const hiHdr=Buffer.alloc(16)
 hiHdr.writeUInt32LE(0x4B575048,0) // 'KWPH'
 hiHdr.writeUInt32LE(nHiVerts,4);hiHdr.writeUInt32LE(nHiIdx,8);hiHdr.writeUInt32LE(propEntries.length,12)
 const hiVBuf=Buffer.alloc(nHiVerts*20)
 for(let i=0;i<nHiVerts;i++){const v=hiVertsOrder[i];raw.copy(hiVBuf,i*20,8+v*20,8+(v+1)*20)}
 const hiIBuf=new Uint32Array(nHiIdx)
 let hp=0
 for(const [,p] of propEntries){
  const [s0,n0]=p.lods[0]
  for(let i=s0;i<s0+n0;i++)hiIBuf[hp++]=remap[idx[i]]
 }
 const hiBuf=Buffer.concat([hiHdr,Buffer.from(hiRecords.buffer),hiVBuf,Buffer.from(hiIBuf.buffer)])

 writeFileSync(join(dir,'props.lo.bin'),loBuf)
 writeFileSync(join(dir,'props.hi.bin'),hiBuf)
 writeFileSync(sigFile,sig)
 return {'/props/props.lo.bin':loBuf,'/props/props.hi.bin':hiBuf}
}

function preparePackedAssets(rootDir,publicDir){
 const cacheDir=join(rootDir,'node_modules','.cache','kingswake-pack')
 const files={
  ...buildLakeSplit(publicDir,cacheDir),
  ...buildPropsSplit(publicDir,join(rootDir,'src'),cacheDir)
 }
 const hashes={}
 for(const [rel,buf] of Object.entries(files))hashes[rel]=hashOf(buf)
 return {files,hashes}
}

export function packPlugin(sharedPacked){
 let cuts={},isBuild=false
 return {
  name:'kingswake-pack',
  enforce:'pre',
  configResolved(cfg){
   isBuild=cfg.command==='build'
   cuts=computeKtxCuts(cfg.publicDir)
   if(isBuild){
    const packed=preparePackedAssets(cfg.root,cfg.publicDir)
    Object.assign(sharedPacked.files,packed.files)
    Object.assign(sharedPacked.hashes,packed.hashes)
   }
  },
  transform(code,id){
   const clean=id.split('?')[0]
   if(clean.endsWith('/src/ktxStream.js')&&code.includes('/*__KW_KTX_CUTS__*/{}')){
    return {code:code.replace('/*__KW_KTX_CUTS__*/{}',JSON.stringify(cuts)),map:null}
   }
   return null
  },
  generateBundle(){
   if(!isBuild)return
   for(const [rel,buf] of Object.entries(sharedPacked.files)){
    this.emitFile({type:'asset',fileName:rel.slice(1),source:buf})
   }
  }
 }
}
