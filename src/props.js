import {snowOn} from './seasonView.js'
import {seated} from './seatBook.js'
import * as T from 'three/webgpu'
import library from './library.js'
import {transcoder,sheaf,queueUpload} from './surfaces.js'
import {asset,checkStale} from './asset.js'
import {goods} from './webgpu/lightGoods.js'
import {uniformTexture} from 'three/tsl'
import {hatCut,trimHat} from './hatCut.js'
import {loadKtx2Progressive} from './ktxStream.js'
import {enqueue,PRI} from './streamQueue.js'

// Every barrel, mug and fish on the lake comes out of one packed library.
// All of them share a vertex buffer, a pair of texture sheets and a material,
// so whatever stands in a street is one draw call, and each piece still picks
// its own level of detail and is culled on its own.
const {props}=library
// The bench was modelled as somewhere to stand buckets. Its board comes down to
// where a knee bends, and its back keeps its height: [board, seat, back × ].
const sawn={bench:[.65,.46,1.4]},grown={}
const cutDown=([from,to,k],y)=>y<from?y*to/from:to+(y-from)*k
for(const k in sawn){grown[k]=props[k].high;props[k].high=[...grown[k]];props[k].high[1]=cutDown(sawn[k],grown[k][1])}
const names=Object.keys(props)
// Names for things that share a model with something else, or stand in for one
// that has yet to be made.
const alike={cask:'barrel',flask:'bottle',phial:'bottle',ewer:'pitcher',urn:'amphora',amphora:'vase',hamper:'basket',jug:'jar',
 stew:'bowl',batard:'loaf',pie:'loaf',tomes:'books',turnips:'potato',woodpile:'deadwood'}
export function called(name){
 for(let i=0;i<4&&name&&!(name in props);i++)name=alike[name]
 return name in props?name:null
}
export const has=name=>!!called(name)
// A model that is still being made takes up no room.
const box=name=>props[called(name)]||props.crate
export const size=name=>{const {low,high}=box(name);return high.map((v,i)=>v-low[i])}
export const high=name=>box(name).high[1]

const page=typeof document!=='undefined'
const geometry=new T.BufferGeometry()
const colour=page?sheaf(library.sheets,true,T.ClampToEdgeWrapping):null
const normal=page?sheaf(library.sheets,false,T.ClampToEdgeWrapping):null
const colourHi=page?sheaf(library.sheets,true,T.ClampToEdgeWrapping):null
const normalHi=page?sheaf(library.sheets,false,T.ClampToEdgeWrapping):null
const hiThere=new Uint8Array(library.sheets)
const hiMask=page?new T.DataTexture(hiThere,library.sheets,1,T.RedFormat,T.UnsignedByteType):null
if(hiMask){hiMask.minFilter=hiMask.magFilter=T.NearestFilter;hiMask.needsUpdate=true}
const sheets=page&&{colour:uniformTexture(colour),normal:uniformTexture(normal),colourHi:uniformTexture(colourHi),normalHi:uniformTexture(normalHi),hiMask}

let propGpu=null
const loTargets=[null,null],loArrays=[colour,normal]
const hiTargets=[null,null],hiArrays=[colourHi,normalHi]
function roomPropArr(arr,targets,k,like,mips){
 const t=arr[k]
 t.dispose()
 t.mipmaps=mips.map(m=>({data:null,width:m.width,height:m.height}))
 t.image={width:mips[0].width,height:mips[0].height,depth:library.sheets}
 t.format=like.format;t.type=like.type;t.source.dataReady=false;t.needsUpdate=true
 // Allocate once without building a second copy of the whole library.
 propGpu._textures.updateTexture(t)
 targets[k]=propGpu.backend.get(t).texture
}
function canSplitHalf(tex,m){
 if(!m||m.width<2048||m.height<2048||(m.data.byteLength&1))return false
 if(tex.format===T.RGBAFormat)return true
 const blocks=(m.width>>2)*(m.height>>2)
 const bpb=m.data.byteLength/blocks
 return bpb===8||bpb===16
}
function layPropArr(arr,targets,k,layer,real,maxW=0,mipFrom=0,mipTo=Infinity,half=0){
 let mips=real.mipmaps
 if(maxW>0){const idx=mips.findIndex(m=>m.width<=maxW);if(idx>0)mips=mips.slice(idx)}
 if(targets[k]==null)roomPropArr(arr,targets,k,real,mips)
 else{
  const tw=arr[k].image.width
  if(mips[0].width>tw){const idx=mips.findIndex(m=>m.width<=tw);if(idx>0)mips=mips.slice(idx)}
  if(mips[0].width!==tw)return
 }
 const block=arr[k].format===T.RGBAFormat?1:4
 const end=Math.min(mips.length,mipTo)
 for(let l=mipFrom;l<end;l++){
  const m=mips[l]
  const h=half?m.height>>1:m.height
  const y=half===2?h:0
  const halfBytes=m.data.byteLength>>1
  const data=half===1?m.data.subarray(0,halfBytes):half===2?m.data.subarray(halfBytes):m.data
  // WebGPU copies whole compression blocks even in the last two mip levels.
  const width=Math.ceil(m.width/block)*block,rows=Math.ceil(h/block)
  propGpu.backend.device.queue.writeTexture({texture:targets[k],origin:[0,y,layer],mipLevel:l},data,
   {bytesPerRow:data.byteLength/rows},[width,rows*block,1])
 }
}

const material=new T.MeshStandardMaterial({name:'Goods',metalness:1})
if(page){
 material.kw=goods(sheets)
 snowOn(material,false,'goods')
}

// The one lamp that can go out by itself is the one being carried.
export const flame={value:1}
let carried
const inHand=()=>{
 if(carried)return carried
 carried=new T.MeshStandardMaterial({name:'Goods in hand',metalness:1})
 if(page)carried.kw=goods(sheets,{flame})
 return carried
}

// The wool of one's own sleeve, in the dye one has chosen for the coat. The
// leather and the cord on it stay as they are.
const vat={value:new T.Vector4(0,0,0,0)},tint=new T.Color()
let outfit,uniform
export function armourDye(v){if(v!==uniform){uniform=v;dyeSleeve(outfit)}}
export function dyeSleeve(v){outfit=v;v=uniform??v;if(v==null)vat.value.w=0;else{tint.setHex(v);vat.value.set(tint.r,tint.g,tint.b,1)}}
let worn
const sleeved=()=>{
 if(worn)return worn
 worn=new T.MeshStandardMaterial({name:'Own sleeve',metalness:1})
 if(page)worn.kw=goods(sheets,{vat})
 return worn
}

// One's own gloves are what one looks at all day. Buckskin that has been wet and
// dried a good many times: pale where it rubs, dark in the creases, no shine.
let gloved,gloveTint
export function gloveDye(hex){
 if(gloveTint===hex||!gloved)return
 gloveTint=hex
 if(hex==null)gloved.color.setHex(0xffffff)
 else gloved.color.setHex(hex).multiply(new T.Color(3.8,6.5,12))
}
const buckskin=()=>{
 if(gloved)return gloved
 gloved=new T.MeshStandardMaterial({name:'Own gloves',metalness:1})
 if(page)gloved.kw=goods(sheets,{gloves:true})
 return gloved
}

// Read by every batch, written by whichever camera drew the picture last.
const eye=new T.Vector3(),local=new T.Vector3(),inverse=new T.Matrix4(),clip=new T.Matrix4()
const frustum=new T.Frustum(),sphere=new T.Sphere(),corner=new T.Vector3(),half=new T.Vector3()
let fine=1
// Squared projected radius for the two transitions. Preserve the finest
// cut in reach of the player even for a small prop.
const propBands=[.0064,.000625,.0000022],originalBands=[.0036,.00022,.0000022],protectedRange=[9,17,0]
export function propDistance(radius,fine,j){
 const r=radius/fine
 return Math.min(r/Math.sqrt(originalBands[j]),Math.max(protectedRange[j],r/Math.sqrt(propBands[j])))
}
export const detail=q=>{fine=q==='high'?.72:q==='low'?1.7:1}
class Goods extends T.BatchedMesh{
 constructor(list){
  list=list.filter(p=>has(p.name))
  super(list.length,0,0,material)
  this.isGoods=true
  this.names=list.map(p=>p.name)
  this.name='Goods'
  this.geometry=geometry
  this._geometryInitialized=true
  this.sortObjects=this.perObjectFrustumCulled=false
  this.castShadow=this.receiveShadow=true
  // Bounding sphere covers every item with margin; let main and shadow passes cull distant batches.
  this.frustumCulled=true
  const balls=this.balls=new Float32Array(list.length*4)
  const {data:array}=this._matricesTexture.image
  this.lods=list.map(p=>props[p.name].lods)
  this.boundingSphere=new T.Sphere();this.boundingBox=new T.Box3()
  let maxR=0
  // Always, tinted or not: three keeps the last program's colour setting.
  this._initColorsTexture()
  list.forEach(({name,matrix,tint},i)=>{
   const {low,high}=props[name]
   matrix.toArray(array,i*16)
   corner.fromArray(low).add(half.fromArray(high)).multiplyScalar(.5)
   sphere.set(corner,half.fromArray(high).sub(corner).length()).applyMatrix4(matrix)
   if(sphere.radius>maxR)maxR=sphere.radius
   balls.set([sphere.center.x,sphere.center.y,sphere.center.z,sphere.radius],i*4)
   this.boundingBox.expandByPoint(sphere.center)
   if(tint)tint.toArray(this._colorsTexture.image.data,i*4)
  })
  this.maxR=maxR
  this.boundingBox.expandByScalar(Math.max(2,maxR))
  this.boundingBox.getBoundingSphere(this.boundingSphere)
  this._colorsTexture.needsUpdate=true
  this._matricesTexture.needsUpdate=true
  this._multiDrawCount=0
  // Separate indirect tables for main and shadow passes so shadow refreshes
  // do not overwrite the main camera's draw list and force two uploads.
  this._main={tex:this._indirectTexture,starts:this._multiDrawStarts,counts:this._multiDrawCounts,count:0,uploaded:false,clip:new Float64Array(16),ex:NaN,ey:0,ez:0,fine:0,broken:0}
  this._shad=null
 }
 // Keep our own visibility and detail choices. Adjacent copies of one
 // model can share an indexed draw on the GPU.
 _updateDrawParameters(){
  let n=0
  for(let i=0;i<this._multiDrawCount;i++){
   const start=this._multiDrawStarts[i],count=this._multiDrawCounts[i]
   if(n&&this._mergedDrawStarts[n-1]===start&&this._mergedDrawCounts[n-1]===count)this._mergedDrawInstanceCounts[n-1]++
   else{
    this._mergedDrawStarts[n]=start;this._mergedDrawCounts[n]=count
    this._mergedDrawInstanceCounts[n++]=1
   }
  }
  this._mergedDrawCount=n;this._multiDrawBytesPerElement=4
 }
 _slot(shadow){
  if(!shadow)return this._main
  if(this._shad)return this._shad
  const {width,height}=this._main.tex.image
  const tex=new T.DataTexture(new Uint32Array(width*height),width,height,T.RedIntegerFormat,T.UnsignedIntType)
  return this._shad={tex,starts:new Int32Array(this._main.starts.length),counts:new Int32Array(this._main.counts.length),count:0,uploaded:false,clip:new Float64Array(16),ex:NaN,ey:0,ez:0,fine:0,broken:0}
 }
 onBeforeRender(renderer,scene,camera){
  eye.setFromMatrixPosition((camera.sunEye||camera).matrixWorld)
  this.pick(camera,!!camera.sunEye)
 }
 pick(camera,shadow){
  // Given back already, and still on somebody's table for the rest of this frame.
  if(!this._indirectTexture)return
  local.copy(eye).applyMatrix4(inverse.copy(this.matrixWorld).invert())
  const slot=this._slot(shadow)
  this._indirectTexture=slot.tex;this._multiDrawStarts=slot.starts;this._multiDrawCounts=slot.counts
  const cutoff=shadow?1.7e-4:2.2e-6,invFine2=1/(fine*fine),bs=this.boundingSphere
  const dEdge=local.distanceTo(bs.center)-bs.radius
  if(dEdge>0&&this.maxR*this.maxR/(dEdge*dEdge+1e-6)*invFine2<cutoff){this._multiDrawCount=0;return}
  clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld)
  const broken=this.broken?.size||0,ce=clip.elements,sc=slot.clip
  if(!broken&&!slot.broken&&slot.fine===fine&&slot.ex===local.x&&slot.ey===local.y&&slot.ez===local.z){
   let eq=true
   for(let k=0;k<16;k++)if(sc[k]!==ce[k]){eq=false;break}
   if(eq){this._multiDrawCount=slot.count;return}
  }
  for(let k=0;k<16;k++)sc[k]=ce[k]
  slot.ex=local.x;slot.ey=local.y;slot.ez=local.z;slot.fine=fine;slot.broken=broken
  frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
  if(!frustum.intersectsSphere(bs)){slot.count=this._multiDrawCount=0;return}
  const {balls,lods}=this,starts=slot.starts,counts=slot.counts,ids=slot.tex.image.data
  const {planes}=frustum,{x,y,z}=local
  let n=0,same=true
  scan:for(let i=0;i<lods.length;i++){
   if(broken&&this.broken.has(i))continue
   const j=i*4,cx=balls[j],cy=balls[j+1],cz=balls[j+2],r=balls[j+3]
   const distance=(cx-x)**2+(cy-y)**2+(cz-z)**2+1e-6,near=r*r/distance*invFine2
   if(near<cutoff)continue
   for(const p of planes)if(p.normal.x*cx+p.normal.y*cy+p.normal.z*cz+p.constant<-r)continue scan
   const [start,count]=lods[i][shadow?2:near>(distance<81?originalBands[0]:propBands[0])?0:near>(distance<289?originalBands[1]:propBands[1])?1:2]
   starts[n]=start*4;counts[n]=count
   if(ids[n]!==i){ids[n]=i;same=false}
   n++
  }
  if(n&&(!same||!slot.uploaded)){slot.tex.needsUpdate=true;slot.uploaded=true}
  slot.count=this._multiDrawCount=n
 }
 raycast(){}
 release(){
  // The library itself outlives every street that borrows from it.
  if(this._main)this._indirectTexture=this._main.tex
  if(this._shad){this._shad.tex.dispose();this._shad=null}
  this._main=null
  this.geometry=new T.BufferGeometry()
  this.dispose()
 }
}

function decodePropVerts(view,byteBase,vStart,vCount,outBase,name,position,normals,trait,uv){
 const {low,high:now}=props[name],high=grown[name]||now,saw=sawn[name],hat=hatCut(name),lamp=name==='shiplamp'?255:0
 for(let j=0;j<vCount;j++){
  const o=byteBase+(vStart+j)*20,v=outBase+j
  for(let k=0;k<3;k++){
   position[v*3+k]=low[k]+(high[k]-low[k])*(view.getInt16(o+k*2,true)+32768)/65535
   normals[v*4+k]=view.getInt8(o+8+k)
  }
  if(saw)position[v*3+1]=cutDown(saw,position[v*3+1])
  if(hat)trimHat(position,v*3,hat,normals)
  trait[v*4]=view.getUint16(o+6,true)
  trait[v*4+1]=view.getInt8(o+11)*2
  trait[v*4+2]=view.getUint16(o+16,true)>>8
  trait[v*4+3]=lamp
  uv[v*2]=view.getUint16(o+12,true);uv[v*2+1]=view.getUint16(o+14,true)
 }
}

function applyGeometry(position,normals,trait,uv,index){
 geometry.dispose()
 geometry.setAttribute('position',new T.BufferAttribute(position,3))
 geometry.setAttribute('normal',new T.BufferAttribute(normals,4,true))
 // A plain integer attribute is widened to four words on upload.
 // An interleaved view preserves all four bytes in one word.
 geometry.setAttribute('goodsTrait',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(trait,4),4,0))
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 geometry.setIndex(new T.BufferAttribute(index,1))
 geometry.userData.shared=true
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),1e9)
}

// Sheets visible on the Still Water pier & waterfront load 256px before curtain;
// core pier sheets upgrade to full 2048px first (PRI.NEAR), rest right behind (PRI.TOWN).
const PIER_PRE_SHEETS=new Set([0,2,6,9,10,18,19,20,21,22,25,26,27])
const PIER_NEAR_SHEETS=new Set([0,2,9,10,18,19,22,25])

const waiting=[]
let loaded=false,loading
export function loadProps(renderer){
 if(!page)return
 propGpu=renderer
 return loading??=(async()=>{
  const ktx=transcoder(renderer),pages=Array.from({length:library.sheets},(_,i)=>i)
  const orderedPages=[...pages.filter(i=>PIER_NEAR_SHEETS.has(i)),...pages.filter(i=>PIER_PRE_SHEETS.has(i)&&!PIER_NEAR_SHEETS.has(i)),...pages.filter(i=>!PIER_PRE_SHEETS.has(i))]
  const useSplit=asset('/props/props.lo.bin')!=='/props/props.lo.bin'
  const binUrl=useSplit?'/props/props.lo.bin':'/props/props.bin'
  const binPromise=enqueue({key:'props-bin',priority:PRI.NEAR,afterCurtain:false,run:()=>fetch(asset(binUrl)).then(r=>{checkStale(r);if(!r.ok)throw Error('props '+r.status);return r.arrayBuffer()})})
  function uploadHi(i,hc,hn){
   if(hiTargets[0]==null)queueUpload(()=>{if(hiTargets[0]==null)roomPropArr(hiArrays,hiTargets,0,hc,hc.mipmaps)},'prop-room-hi-c',{heavy:true})
   if(canSplitHalf(hc,hc.mipmaps[0])){
    queueUpload(()=>{layPropArr(hiArrays,hiTargets,0,i,hc,0,0,1,1)},'prop-hi-c0a:'+i,{heavy:true})
    queueUpload(()=>{layPropArr(hiArrays,hiTargets,0,i,hc,0,0,1,2)},'prop-hi-c0b:'+i,{heavy:true})
   }else{
    queueUpload(()=>{layPropArr(hiArrays,hiTargets,0,i,hc,0,0,1)},'prop-hi-c0:'+i,{heavy:true})
   }
   queueUpload(()=>{layPropArr(hiArrays,hiTargets,0,i,hc,0,1);hc.dispose()},'prop-hi-c1:'+i,{heavy:true})
   if(hiTargets[1]==null)queueUpload(()=>{if(hiTargets[1]==null)roomPropArr(hiArrays,hiTargets,1,hn,hn.mipmaps)},'prop-room-hi-n',{heavy:true})
   queueUpload(()=>{layPropArr(hiArrays,hiTargets,1,i,hn,0,0,1)},'prop-hi-n0:'+i,{heavy:true})
   queueUpload(()=>{
    layPropArr(hiArrays,hiTargets,1,i,hn,0,1);hn.dispose()
    // The mask selects the full sheet. Recorded draws still bind both
    // arrays, even when every layer has arrived.
    hiThere[i]=255;hiMask.needsUpdate=true
   },'prop-hi-n1:'+i,{heavy:true})
  }
  for(const i of orderedPages){
   const pre=PIER_PRE_SHEETS.has(i),near=PIER_NEAR_SHEETS.has(i)
   // The foreground crates and barrels on the starting pier share
   // sheet zero. Keep the grain on a quick return with a cached sheet.
   const opts=pre
    ?{priorityLow:PRI.NEAR,priorityFull:i===0?PRI.FIRST:near?PRI.NEAR:PRI.TOWN,afterCurtainLow:false,afterCurtainFull:i!==0}
    :{priorityLow:PRI.TOWN,priorityFull:PRI.TOWN,afterCurtainLow:true,afterCurtainFull:true,skipLow:true}
   Promise.all([loadKtx2Progressive(ktx,'/props/'+i+'.c.ktx2',opts),loadKtx2Progressive(ktx,'/props/'+i+'.n.ktx2',opts)]).then(([rc,rn])=>{
    if(rc.full&&rn.full){
     uploadHi(i,rc.tex,rn.tex)
    }else{
     queueUpload(()=>{layPropArr(loArrays,loTargets,0,i,rc.tex,256);if(!rc.full)rc.tex.dispose()},'prop-lo-c:'+i,{urgent:true})
     queueUpload(()=>{
      layPropArr(loArrays,loTargets,1,i,rn.tex,256);if(!rn.full)rn.tex.dispose()
      if(hiThere[i]<128){hiThere[i]=128;hiMask.needsUpdate=true}
     },'prop-lo-n:'+i,{urgent:true})
     Promise.all([rc.upgrade,rn.upgrade]).then(([hc,hn])=>uploadHi(i,hc,hn))
    }
   }).catch(e=>console.warn('Prop sheet '+i+' failed',e.message))
  }
  const raw=await binPromise
  const hdr=new Uint32Array(raw,0,4)
  if(useSplit&&hdr[0]===0x4B57504C){
   const nLoVerts=hdr[1],nLoIdx=hdr[2],nProps=hdr[3]
   const loRec=new Uint32Array(raw,16,nProps*6)
   const vBase=16+nProps*24,iBase=vBase+nLoVerts*20
   const view=new DataView(raw)
   const loPos=new Float32Array(nLoVerts*3),loNorm=new Int8Array(nLoVerts*4),loTrait=new Uint8Array(nLoVerts*4),loUv=new Uint16Array(nLoVerts*2)
   const loIndex=new Uint32Array(raw.slice(iBase,iBase+nLoIdx*4))
   names.forEach((name,pi)=>{
    const vs=loRec[pi*6],vc=loRec[pi*6+1]
    decodePropVerts(view,vBase,vs,vc,vs,name,loPos,loNorm,loTrait,loUv)
    const lods=props[name].lods
    lods[0]=[loRec[pi*6+2],loRec[pi*6+3]]
    lods[1]=[loRec[pi*6+2],loRec[pi*6+3]]
    lods[2]=[loRec[pi*6+4],loRec[pi*6+5]]
   })
   applyGeometry(loPos,loNorm,loTrait,loUv,loIndex)
   // Upgrade to full LOD0 geometry after the curtain lifts without double-downloading LOD1/2.
   enqueue({
    key:'props-hi',priority:PRI.NEAR,afterCurtain:true,track:true,
    run:()=>fetch(asset('/props/props.hi.bin')).then(r=>{checkStale(r);if(!r.ok)throw Error('props.hi '+r.status);return r.arrayBuffer()})
   }).then(async hiRaw=>{
    const hh=new Uint32Array(hiRaw,0,4)
    if(hh[0]!==0x4B575048)return
    const nHiVerts=hh[1],nHiIdx=hh[2],hnProps=hh[3]
    const hiRec=new Uint32Array(hiRaw,16,hnProps*4)
    const hvBase=16+hnProps*16,hiIBase=hvBase+nHiVerts*20
    const hView=new DataView(hiRaw)
    const totalV=nLoVerts+nHiVerts
    const pos=new Float32Array(totalV*3),norm=new Int8Array(totalV*4),tr=new Uint8Array(totalV*4),u=new Uint16Array(totalV*2)
    pos.set(loPos,0);norm.set(loNorm,0);tr.set(loTrait,0);u.set(loUv,0)
    const idx=new Uint32Array(nLoIdx+nHiIdx)
    idx.set(loIndex,0)
    idx.set(new Uint32Array(hiRaw,hiIBase,nHiIdx),nLoIdx)
    // The coarse model stays in use until all of the new vertices
    // are decoded. Share the upload queue with the pictures instead
    // of unpacking the whole harbour in the fetch callback.
    let until=performance.now()+1
    for(const [pi,name] of names.entries()){
     const vs=hiRec[pi*4],end=vs+hiRec[pi*4+1]
     for(let v=vs;v<end;v+=4096){
      if(performance.now()>=until){
       await new Promise(done=>queueUpload(done,'props-hi-decode',{heavy:true}))
       until=performance.now()+1
      }
      decodePropVerts(hView,hvBase,v,Math.min(end-v,4096),nLoVerts+v,name,pos,norm,tr,u)
     }
    }
    queueUpload(()=>{
     names.forEach((name,pi)=>{
      props[name].lods[0]=[nLoIdx+hiRec[pi*4+2],hiRec[pi*4+3]]
     })
     applyGeometry(pos,norm,tr,u,idx)
    },'props-hi-geom',{heavy:true})
    const cutsList=[...cutEntries.values()]
    for(const entry of cutsList){
     queueUpload(()=>{
      entry.g.dispose()
      fillCut(entry.g,entry.name,entry.close,entry.above)
     },'props-hi-cut',{heavy:true})
    }
   }).catch(e=>console.warn('High-detail props did not load',e.message))
  }else{
   const [count,total]=new Uint32Array(raw,0,2),view=new DataView(raw,8,count*20)
   const position=new Float32Array(count*3),normals=new Int8Array(count*4),trait=new Uint8Array(count*4),uv=new Uint16Array(count*2)
   const index=new Uint32Array(raw.slice(8+count*20,8+count*20+total*4))
   for(const [name,{low,high:now,lods}] of Object.entries(props)){
    const high=grown[name]||now,saw=sawn[name],hat=hatCut(name);let a=Infinity,b=-1
    for(const [start,n] of lods)for(let i=start;i<start+n;i++){const v=index[i];if(v<a)a=v;if(v>b)b=v}
    for(let v=a;v<=b;v++){
     const o=v*20
     for(let k=0;k<3;k++){
      position[v*3+k]=low[k]+(high[k]-low[k])*(view.getInt16(o+k*2,true)+32768)/65535
      normals[v*4+k]=view.getInt8(o+8+k)
     }
     if(saw)position[v*3+1]=cutDown(saw,position[v*3+1])
     if(hat)trimHat(position,v*3,hat,normals)
     trait[v*4]=view.getUint16(o+6,true)
     trait[v*4+1]=view.getInt8(o+11)*2
     trait[v*4+2]=view.getUint16(o+16,true)>>8
     trait[v*4+3]=name==='shiplamp'?255:0
     uv[v*2]=view.getUint16(o+12,true);uv[v*2+1]=view.getUint16(o+14,true)
    }
   }
   applyGeometry(position,normals,trait,uv,index)
  }
  loaded=true
  for(const f of waiting.splice(0))f()
 })().catch(e=>console.warn('The prop library did not load',e.message))
}
export const whenReady=f=>loaded?f():waiting.push(f)

const spin=new T.Euler(),turn=new T.Quaternion(),at=new T.Vector3(),grow=new T.Vector3()
// One piece: where it stands, which way it faces, how big, and its dye.
export function piece(name,x,y,z,a=0,s=1,tint=null,pitch=0,roll=0){
 // A bigger bench is a longer one. Nobody's legs get longer with it.
 if(name==='bench'&&!Array.isArray(s))s=[s,1,1+(s-1)*.3]
 turn.setFromEuler(spin.set(pitch,a,roll,'YXZ'))
 return {name:called(name)||name,matrix:new T.Matrix4().compose(at.set(x,y,z),turn,Array.isArray(s)?grow.fromArray(s):grow.setScalar(s)),
  tint:tint==null?null:tint.isColor?tint:new T.Color(tint)}
}
// One piece on its own, to be carried in a hand. The cut of the library it
// draws is made once and kept, since its buffers belong to every street.
// close: the finest cut, for what the player holds up to their own eyes.
const cuts=new Map(),cutEntries=new Map()
// Keep the leather pattern in the unbent glove. Only these small cuts
// need the extra coordinates. Gun poses copy them before curling a finger.
function gloveCut(g,name){
 const list=[...new Set(g.index.array)],map=new Map(list.map((v,i)=>[v,i]))
 g.setIndex(Array.from(g.index.array,v=>map.get(v)))
 for(const [k,a] of Object.entries(g.attributes)){
  if(k==='leatherCut')continue
  const n=a.itemSize,values=new a.array.constructor(n*list.length)
  list.forEach((v,i)=>values.set(a.array.subarray(n*v,n*v+n),n*i))
  g.setAttribute(k,new T.BufferAttribute(values,n,a.normalized))
 }
 const p=g.attributes.position,pattern=new Float32Array(list.length*4)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*1000,y=p.getY(i)*1000,z=p.getZ(i)*1000
  // Millimetres along the finger and across its gusset, followed by
  // the distance to the seam of the reinforced patch at the wrist.
  const grip=name==='glove'
  const run=grip?x*.76+z*.68:z,across=grip?y-.16*x:y+.04*z
  const turn=grip?y+51-.34*x-.18*z:z-44-.26*y
  pattern.set([run,across,turn,grip?1:0],4*i)
 }
 g.setAttribute('leatherCut',new T.BufferAttribute(pattern,4))
}
function fillCut(g,name,close,above){
 const {lods}=props[name]
 for(const k in geometry.attributes)g.setAttribute(k,geometry.attributes[k])
 const [from,count]=close||lods[1][1]<=240?lods[0]:lods[1]
 g.setIndex(new T.BufferAttribute(geometry.index.array.slice(from,from+count),1))
 if(close&&name.startsWith('glove'))gloveCut(g,name)
 // Only the far end of it, when the near end is somebody's cuff.
 if(above!=null){const y=geometry.attributes.position,i=g.index.array,keep=[];for(let k=0;k<i.length;k+=3)if(Math.min(y.getY(i[k]),y.getY(i[k+1]),y.getY(i[k+2]))>above)keep.push(i[k],i[k+1],i[k+2]);g.setIndex(keep)}
}
// Only the blade in the player's own hand takes the stain.
export const stain={value:0}
let wet
function stained(){
 if(wet)return wet
 wet=new T.MeshStandardMaterial({name:'Blade',metalness:1})
 if(page)wet.kw=goods(sheets,{stain})
 return wet
}
function geometryOf(name,close=false,above=null){
 const key=name+(close?'!':'')+(above??'')
 let g=cuts.get(key)
 if(!g){
  const {low,high}=props[name],mid=low.map((v,i)=>(v+high[i])/2)
  if(page){
   g=new T.BufferGeometry()
   fillCut(g,name,close,above)
   cutEntries.set(key,{g,name,close,above})
  // Without a page there are no models, only the room they take up.
  }else g=new T.BoxGeometry(...high.map((v,i)=>v-low[i])).translate(...mid)
  g.boundingSphere=new T.Sphere(new T.Vector3().fromArray(mid),Math.hypot(...high.map((v,i)=>v-low[i]))/2)
  g.boundingBox=new T.Box3(new T.Vector3().fromArray(low),new T.Vector3().fromArray(high))
  g.userData.shared=true
  cuts.set(key,g)
 }
 return g
}
// Instance batches own their pose attributes and draw range. Keep the
// cut's bounds too. Sorting an unbounded view would visit every vertex
// in the goods library, even for a single wheelbarrow.
export function propGeometryView(src){
 const geo=new T.BufferGeometry()
 for(const [key,value] of Object.entries(src.attributes))geo.setAttribute(key,value)
 if(src.boundingSphere)geo.boundingSphere=src.boundingSphere.clone()
 return geo.setIndex(src.index)
}
// The opening leaves the last stock batch behind before the next pier
// appears. Keep its colour layout alive without drawing any of the stock.
export function stockSample(){
 const batch=new Goods([piece('coil',0,0,0)])
 batch.geometry=propGeometryView(batch.geometry)
 batch.castShadow=false
 batch.onBeforeRender=()=>{} // Keep the indirect draw list empty.
 return batch
}
export function single(name,{close=false,lit=false,above=null,own=false}={}){
 const root=new T.Group()
 root.name=name
 name=called(name)
 function add(){
  const m=new T.Mesh(geometryOf(name,close,above),lit?inHand():own==='blade'?stained():own==='hide'?buckskin():own?sleeved():material)
  m.castShadow=m.receiveShadow=true
  root.add(m)
 }
 if(name){if(page)whenReady(add);else add()}
 return root
}
export function instanced(name,count,{close=false}={}){
 const root=new T.Group()
 root.name=name
 root.matrixAutoUpdate=false
 name=called(name)
 const pending=Array.from({length:count},()=>new T.Matrix4())
 let mesh=null,dead=false
 // Where they all are is measured again once any of them has been put somewhere.
 root.setMatrixAt=(i,m)=>{if(mesh){mesh.setMatrixAt(i,m);mesh.boundingSphere=null}else pending[i].copy(m)}
 root.commit=()=>{if(mesh)mesh.instanceMatrix.needsUpdate=true}
 root.release=()=>{dead=true;if(mesh){mesh.dispose();mesh.removeFromParent();mesh=null}}
 function add(){
  if(dead||!count)return
  const m=new T.InstancedMesh(geometryOf(name,close),material,count)
  m.castShadow=root.userData.casts??true;m.receiveShadow=true;m.matrixAutoUpdate=false
  for(let i=0;i<count;i++)m.setMatrixAt(i,pending[i])
  m.instanceMatrix.needsUpdate=true
  root.add(m);mesh=m
 }
 if(name&&count){if(page)whenReady(add);else add()}
 return root
}
// A set of pieces as one object. It fills itself in once the library is here.
export function stock(list){
 const root=new T.Group()
 root.name='Goods';root.userData.goods=list
 let dead=false
 // Somebody may have put a thing of their own among them. That is theirs to put away.
 root.release=()=>{dead=true;for(const m of root.children)m.release?.();root.clear()}
 if(list.length&&page)whenReady(()=>{if(!dead)root.add(new Goods(list))})
 seated(root,list.filter(p=>p.name==='bench'||p.name==='stool').map(p=>{const m=p.matrix.elements,wide=Math.hypot(m[0],m[1],m[2]),s=Math.hypot(m[4],m[5],m[6]),b=p.name==='bench',f=b?.05:0;return Math.abs(m[5])<s*.98?null:[m[12]+m[8]*f,m[13]+s*(b?.46:.44),m[14]+m[10]*f,Math.atan2(m[8],m[10]),b?1.1*wide:0,p.name]}).filter(Boolean))
 return root
}
