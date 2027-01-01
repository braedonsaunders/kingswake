// Shared base for northern landmarks and roadside stops:
// one place for deterministic hashing, merged batch emission, turn-hook chaining,
// cached canvas textures, sculpted boulders, and shared PBR materials (brass,
// corrugated copper roof, Shield granite boulders, white-pine logs). Places hand in
// data and geometry rather than duplicating material or helper boilerplate.
import * as T from 'three'
import {addPart,mergeParts} from './stopArt.js'
import {weathered,rockMaterial} from '../wildRocks.js'
import {whitePineLogMaterials} from '../settle/pineLogs.js'

const {PI,sin}=Math

let _wildRockMat=null,_brassMat=null,_tinRoofMat=null
const _rockGeos=new Map()
const _texCache=new Map()

export function hash2(x,y){
 const n=sin(x*127.1+y*311.7)*43758.5453
 return n-Math.floor(n)
}

export function addBatch(parent,arr,mat,disposables,cast=true,recv=true){
 if(!arr.length)return null
 const g=mergeParts(arr)
 disposables.push(g)
 const m=new T.Mesh(g,mat)
 m.castShadow=cast;m.receiveShadow=recv
 parent.add(m)
 return m
}

export function chainTurn(kit,fn){
 const prev=kit.turn
 kit.turn=ctx=>{prev?.(ctx);fn(ctx)}
}

export function sharpSignTex(c){
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 return tex
}

export function makeTex(key,W,H,draw){
 if(_texCache.has(key))return _texCache.get(key)
 const c=document.createElement('canvas')
 c.width=W;c.height=H
 draw(c.getContext('2d'),W,H)
 const tex=sharpSignTex(c)
 _texCache.set(key,tex)
 return tex
}

export function sharedWildRock(){
 if(!_wildRockMat){
  _wildRockMat=rockMaterial()
  _wildRockMat.userData.shared=true
 }
 return _wildRockMat
}

export function rockGeo(key,rx,ry,rz,seed){
 if(_rockGeos.has(key))return _rockGeos.get(key)
 const g=weathered(seed,false,3)
 g.scale(rx,ry,rz)
 g.computeVertexNormals()
 g.computeBoundingSphere()
 _rockGeos.set(key,g)
 return g
}

// Brushed and oiled brass shared across signal mirrors, gauges, bells, and plaques.
export function sharedBrassMaterial(){
 if(_brassMat)return _brassMat
 const S=256
 const cA=document.createElement('canvas');cA.width=S;cA.height=S
 const gA=cA.getContext('2d')
 gA.fillStyle='#c4a254';gA.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=hash2(y,13)
  gA.fillStyle=v>.5?`rgba(248,224,148,${0.06+v*0.09})`:`rgba(86,62,22,${0.07+(1-v)*0.11})`
  gA.fillRect(0,y,S,1)
 }
 for(let i=0;i<36;i++){
  const x=hash2(i,21)*S,y=hash2(i,22)*S,r=18+hash2(i,23)*42
  const gr=gA.createRadialGradient(x,y,2,x,y,r)
  gr.addColorStop(0,hash2(i,24)>.45?'rgba(74,52,18,0.16)':'rgba(255,238,176,0.12)')
  gr.addColorStop(1,'rgba(160,128,60,0)')
  gA.fillStyle=gr;gA.beginPath();gA.arc(x,y,r,0,PI*2);gA.fill()
 }
 const map=new T.CanvasTexture(cA)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace

 const cR=document.createElement('canvas');cR.width=S;cR.height=S
 const gR=cR.getContext('2d')
 gR.fillStyle='#464646';gR.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=Math.round(48+hash2(y,31)*34)
  gR.fillStyle=`rgb(${v},${v},${v})`;gR.fillRect(0,y,S,1)
 }
 for(let i=0;i<28;i++){
  const x=hash2(i,41)*S,y=hash2(i,42)*S,r=16+hash2(i,43)*38
  const gr=gR.createRadialGradient(x,y,2,x,y,r)
  gr.addColorStop(0,hash2(i,44)>.5?'rgba(128,128,128,0.45)':'rgba(32,32,32,0.45)')
  gr.addColorStop(1,'rgba(70,70,70,0)')
  gR.fillStyle=gr;gR.beginPath();gR.arc(x,y,r,0,PI*2);gR.fill()
 }
 const roughMap=new T.CanvasTexture(cR)
 roughMap.wrapS=roughMap.wrapT=T.RepeatWrapping

 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 gB.fillStyle='#808080';gB.fillRect(0,0,S,S)
 for(let y=0;y<S;y++){
  const v=Math.round(112+hash2(y,51)*32)
  gB.fillStyle=`rgb(${v},${v},${v})`;gB.fillRect(0,y,S,1)
 }
 const bumpMap=new T.CanvasTexture(cB)
 bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping

 _brassMat=new T.MeshStandardMaterial({
  map,roughnessMap:roughMap,bumpMap,bumpScale:.004,
  metalness:.90,roughness:.92,vertexColors:true,name:'north-shared-brass'
 })
 _brassMat.userData.shared=true
 return _brassMat
}

// Weathered corrugated copper roof shared across northern depots, sheds, watchboxes, and alcoves.
export function sharedTinRoofMaterial(){
 if(_tinRoofMat)return _tinRoofMat
 const S=512
 const c=document.createElement('canvas');c.width=S;c.height=S
 const g=c.getContext('2d')
 const cB=document.createElement('canvas');cB.width=S;cB.height=S
 const gB=cB.getContext('2d')
 for(let x=0;x<S;x++){
  const w=.5+.5*sin(x/S*PI*36)
  const v=Math.round(108+w*42)
  g.fillStyle=`rgb(${v+6},${v+4},${v})`
  g.fillRect(x,0,1,S)
  const b=Math.round(92+w*140)
  gB.fillStyle=`rgb(${b},${b},${b})`
  gB.fillRect(x,0,1,S)
 }
 for(let i=0;i<900;i++){
  const x=hash2(i,7)*S,y=hash2(i,8)*S
  g.fillStyle=hash2(i,9)>.55?'rgba(128,62,28,.24)':'rgba(54,48,44,.16)'
  g.fillRect(x,y,4+hash2(i,10)*18,2+hash2(i,11)*9)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,2);map.colorSpace=T.SRGBColorSpace
 const bumpMap=new T.CanvasTexture(cB);bumpMap.wrapS=bumpMap.wrapT=T.RepeatWrapping;bumpMap.repeat.set(2,2)
 _tinRoofMat=new T.MeshStandardMaterial({
  map,bumpMap,bumpScale:.032,roughness:.60,metalness:.56,vertexColors:true,name:'north-shared-copper-roof'
 })
 _tinRoofMat.userData.shared=true
 return _tinRoofMat
}

export function makeBox(arr,w,h,d,x,y,z,col,ry=0,rx=0,rz=0){
 const g=new T.BoxGeometry(w,h,d)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

export function makeCyl(arr,rt,rb,h,x,y,z,col,segs=12,rx=0,rz=0,ry=0){
 const g=new T.CylinderGeometry(rt,rb,h,segs)
 if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry)
 g.translate(x,y+h*.5,z)
 addPart(arr,g,col)
}

export function attachPlane(host,disposables,tex,w,h,x,y,z,ry=0,rx=0,both=false,rough=.74,metal=.06){
 const mat=new T.MeshStandardMaterial({map:tex,roughness:rough,metalness:metal})
 const geo=new T.PlaneGeometry(w,h)
 const m1=new T.Mesh(geo,mat)
 m1.position.set(x,y,z);m1.rotation.set(rx,ry,0)
 host.add(m1);disposables.push(mat,geo)
 if(both){
  const m2=new T.Mesh(geo,mat)
  m2.position.set(x,y,z);m2.rotation.set(rx,ry+PI,0)
  host.add(m2)
 }
 return m1
}

export function flushPine(host,bark,end,disposables){
 const pm=whitePineLogMaterials()
 addBatch(host,bark,pm.bark,disposables,true,true)
 addBatch(host,end,pm.end,disposables,true,true)
}
