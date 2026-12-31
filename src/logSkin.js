import * as T from 'three'
import {timberFields,size} from './timberFields.js'
const {sin,cos,PI,abs}=Math
let skin
// One pair of canvases shared by logs and planks. Warm the real material
// while the worker paints, so picking up a log never builds a new graph.
export function timberSkin(){
 if(skin)return skin
 function page(colour){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const pen=canvas.getContext('2d')
  pen.fillStyle=colour;pen.fillRect(0,0,size,size)
  return new T.CanvasTexture(canvas)
 }
 const map=page('#967049'),bump=page('#808080')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 function paint(fields){
  for(const [i,t] of [map,bump].entries()){
   t.image.getContext('2d').putImageData(new ImageData(fields[i],size,size),0,0)
   t.needsUpdate=true
  }
 }
 try{
  const worker=new Worker(new URL('./timberWorker.js',import.meta.url),{type:'module'})
  worker.onmessage=e=>paint(e.data)
  worker.onerror=()=>{worker.terminate();paint(timberFields())}
 }catch{paint(timberFields())}
 return skin={map,material:new T.MeshStandardMaterial({name:'Timber',map,bumpMap:bump,bumpScale:2.2,roughness:.88})}
}
// A length of round timber along z: a little crooked, thinner at one end, with a stub or two.
export function logShape(L=1.9,r=.112,n=14,m=9){
 const at=[],uv=[],index=[],axis=t=>[.018*sin(t*5+1),.016*sin(t*4)]
 for(let j=0;j<=m;j++){const t=j/m,[ax,ay]=axis(t),R=r*(1.06-.14*t);for(let i=0;i<=n;i++){const a=i/n*2*PI,k=R*(1+.045*sin(a*3+t*4)+.03*sin(a*5-t*7)+(j===0||j===m?-.04:0));at.push(ax+k*cos(a),ay+k*sin(a),(t-.5)*L);uv.push(.012+.476*(i/n),t*1.6%1===0?t*1.6:t*.98+.01)}}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i,q=p+n+1;index.push(p,p+1,q,p+1,q+1,q)}
 for(const end of [0,1]){const o=at.length/3,[ax,ay]=axis(end),R=r*(1.06-.14*end),z=(end-.5)*L;at.push(ax,ay,z);uv.push(.75,.75)
  for(let i=0;i<=n;i++){const a=i/n*2*PI,k=R*(1+.045*sin(a*3+end*4)+.03*sin(a*5-end*7)-.04);at.push(ax+k*cos(a),ay+k*sin(a),z);uv.push(.75+.246*cos(a),.75+.246*sin(a));if(i<n)index.push(...(end?[o,o+1+i,o+2+i]:[o,o+2+i,o+1+i]))}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();return g
}
export function plankShape(L=2.5){
 const list=[]
 for(const [x,y,z,w,h,l,o] of [[0,0,0,.2,.035,L,0],[.012,.037,.05,.19,.035,L-.1,.4]]){
  const g=new T.BoxGeometry(w,h,l),p=g.attributes.position,q=g.attributes.uv,m=g.attributes.normal
  for(let i=0;i<p.count;i++){const s=abs(m.getX(i))>.5?p.getY(i):p.getX(i),end=abs(m.getZ(i))>.5;q.setXY(i,end?.62+p.getX(i)*.5:.52+(p.getZ(i)/l+.5)*.46,end?.7+p.getY(i):.03+o+(s/w+.5)*.17)}
  g.translate(x,y,z);list.push(g)
 }
 const at=[],uv=[],nm=[],index=[];for(const g of list){const o=at.length/3;at.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);nm.push(...g.attributes.normal.array);index.push(...[...g.index.array].map(i=>i+o))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setIndex(index);return g
}
