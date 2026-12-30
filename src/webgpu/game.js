import * as T from 'three/webgpu'
import {cameraPosition,positionLocal,attribute,vec3} from 'three/tsl'
import {boot} from './boot.js'
import {patience,warmCopies} from '../late.js'

// Goods picks its own LOD and writes the multi-draw arrays in onBeforeRender.
// Three's default batch update would replace that list with an empty one.
// The WebGPU backend takes a start, count and instance count for each run.
function goodsDraws(){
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

// A material keeps its identity for the game and its callbacks. Substitute
// only at draw and compile time, so a node material can take over on its own.
function standIns(renderer){
 const substitutes=new WeakMap(),render=renderer.renderObject
 renderer.renderObject=function(object,scene,camera,geometry,source,...rest){
  // The tailor fills in the geometry when the worker hands it back.
  if(object.isSkinnedMesh&&!geometry.attributes.skinIndex)return
  if(object.isBatchedMesh&&object.isGoods&&object._updateDrawParameters===T.BatchedMesh.prototype._updateDrawParameters){
   object.perObjectFrustumCulled=false
   object._updateDrawParameters=goodsDraws
  }
  const glsl=!source.isNodeMaterial&&!source.kw&&(source.isShaderMaterial||source.onBeforeCompile!==T.Material.prototype.onBeforeCompile)
  if(!glsl)return render.call(this,object,scene,camera,geometry,source,...rest)
  let m=substitutes.get(source)
  if(!m){
   const title=source.name||object.name||source.type+' '+source.id
   console.info('WebGPU stand-in',title,source.id)
   const sky=source.side===T.BackSide&&!source.depthWrite&&geometry.type==='SphereGeometry'
   const water=source.isShaderMaterial&&source.uniforms?.surveyWindow&&source.uniforms?.wake
   const lit=geometry.attributes.normal&&!sky&&!object.isPoints&&!object.isLine
   m=object.isPoints?new T.PointsNodeMaterial():object.isLine?new T.LineBasicNodeMaterial():lit?new T.MeshLambertNodeMaterial():new T.MeshBasicNodeMaterial()
   m.name=title
   m.color.set(sky?0x88bfeb:water?0x427f94:0xcc925d)
   if(source.color)m.color.lerp(source.color,.68)
   m.vertexColors=!!(source.vertexColors&&geometry.attributes.color)
   m.side=source.side;m.depthWrite=source.depthWrite;m.depthTest=source.depthTest
   m.transparent=source.transparent;m.forceSinglePass=true
   if(sky){m.fog=false;m.positionNode=positionLocal.mul(8000).add(cameraPosition)}
   if(water)m.positionNode=positionLocal.add(vec3(cameraPosition.x,0,cameraPosition.z))
   if(geometry.attributes.stand?.isInstancedBufferAttribute){
    const stand=attribute('stand','vec4')
    m.positionNode=positionLocal.mul(stand.w).add(stand.xyz)
   }
   substitutes.set(source,m)
   source.addEventListener('dispose',()=>{m.dispose();substitutes.delete(source)})
  }
  m.opacity=source.opacity*(source.transparent&&!source.depthWrite?.2:1)
  return render.call(this,object,scene,camera,geometry,m,...rest)
 }
}

// The old prop and cloth loaders also unpack geometry. Let them finish
// that work while discarding uploads to arrays only their GLSL reads.
function legacyArrays(renderer){
 const ignore=()=>{},uploads=Object.create({texStorage3D:ignore,texSubImage3D:ignore,compressedTexSubImage3D:ignore})
 const init=renderer.initTexture.bind(renderer)
 renderer.initTexture=t=>{
  if(t.isCompressedArrayTexture&&!t.source.dataReady){uploads.texStorage3D?.(null,t.mipmaps.length,t.format);return}
  init(t)
 }
 renderer.getContext=()=>uploads
 renderer.properties={get:()=>({})}
 renderer.state={activeTexture:ignore,bindTexture:ignore,pixelStorei:ignore,unbindTexture:ignore}
}

// The crowd copies a rectangle from a CPU view of the same texture.
// Its source has never been uploaded, so a GPU copy would read the
// renderer's one-pixel placeholder. Write just the changed rows instead.
function patches(renderer){
 const copy=renderer.copyTextureToTexture.bind(renderer)
 renderer.copyTextureToTexture=(src,dst,box,pos,...levels)=>{
  if(!box||!src.isDataTexture||src.image.data!==dst.image.data||src.type!==T.HalfFloatType||src.format!==T.RGBAFormat)return copy(src,dst,box,pos,...levels)
  const {width,data}=src.image,{x,y}=box.min
  const target={texture:renderer.backend.get(dst).texture,origin:[pos.x,pos.y,0]}
  renderer.gpu.device.queue.writeTexture(target,data,{offset:8*(y*width+x),bytesPerRow:8*width},[box.max.x-x,box.max.y-y])
 }
}

export async function gameRenderer(){
 const gpu=await boot({timed:!!import.meta.env?.VITE_DIAG}),{renderer}=gpu
 renderer.gpu=gpu
 renderer.info.autoReset=false
 renderer.setClearColor(0x88bfeb,1)
 renderer.shadowMap.enabled=false
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 renderer.capabilities=renderer.backend.capabilities
 renderer.extensions={has:key=>key==='EXT_color_buffer_float'}
 renderer.getCurrentViewport=out=>renderer.getRenderTarget()?out.copy(renderer.getRenderTarget().viewport):renderer.getViewport(out).multiplyScalar(renderer.getPixelRatio())
 patches(renderer)
 legacyArrays(renderer)
 standIns(renderer)
 patience(renderer)
 await warmCopies(renderer)
 return renderer
}

export {NoWebGPU} from './boot.js'
export function unavailable(loading){
 loading.querySelector('h2').textContent='WebGPU is unavailable'
 const help=document.createElement('em')
 help.textContent='Open the https address. Update your browser or use a current version of Chrome, Edge or Safari.'
 loading.replaceChildren(loading.querySelector('img'),loading.querySelector('h2'),help)
}
