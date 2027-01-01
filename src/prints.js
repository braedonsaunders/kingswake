import * as T from 'three'
import {transcoder,queueUpload} from './surfaces.js'
import {enqueue,PRI} from './streamQueue.js'

// Rugs, hangings and charts share one sheet. Name, picture, and x, y, w, h.
// The charts are the lake itself: tools/wallcharts.py.
const places={
 rug:['rug_2',0,0,512,1024],kilim:['rugb_2',512,0,512,1024],hanging:['tapestry_2',1024,0,640,640],
 faded:['rugb_1',1664,0,384,640],chart:['chart_lake',0,1024,1024,1024],pilot:['chart_manitou',1024,1024,1024,1024]
}
// Where a point u, v of a picture lies on the sheet, v running down from the top.
export const on=(name,u,v)=>{const [,x,y,w,h]=places[name];return [(x+u*w)/2048,(y+v*h)/2048]}
let sheet,material
export function prints(){
 if(material)return material
 material=new T.MeshStandardMaterial({name:'Prints',vertexColors:true,roughness:.95,color:0xe4dcd2})
 if(!globalThis.navigator?.gpu)return material // Nothing to fetch for a builder outside the browser.
 sheet=new T.DataTexture(new Uint8Array([120,96,80,255]),1,1);sheet.colorSpace=T.SRGBColorSpace;sheet.needsUpdate=true
 // Three includes the sampler in the shader key. Use the same filters
 // before and after the printed sheet arrives.
 sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter
 material.map=sheet
 enqueue({
  key:'materials:prints',priority:PRI.TOWN,afterCurtain:true,track:true,
  run:()=>transcoder().loadAsync('/materials/prints.ktx2')
 }).then(t=>queueUpload(()=>{
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  material.map=t;material.needsUpdate=true;sheet.dispose()
 }),e=>console.warn('No prints',e.message))
 return material
}
// A picture hung flat: x, y its middle, z the wall.
export function picture(b,name,x,y,z,w,h,shade=1){
 b.face('print',0xffffff,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],shade,[...on(name,0,1),...on(name,1,1),...on(name,1,0),...on(name,0,0)])
}
// A rug on the floor, never quite flat, with its warp knotted at both ends.
export function rug(b,name,x,y,z,w,l,a=0){
 const m=b.at(x,y,z,a),n=12,k=6
 const lift=(u,v)=>.012+.007*(Math.sin(v*9+u*3)*Math.sin(u*7+1))+.028*Math.max(0,u+v-1.72)**1*3
 for(let j=0;j<k;j++){
  let last
  for(let i=0;i<=n;i++){
   const q=[j,j+1].map(e=>{const u=e/k,v=i/n;return m.vertex('print',0xffffff,[(u-.5)*w,lift(u,v),(v-.5)*l],[0,1,0],...on(name,u,v))})
   if(last)m.link('print',last[0],q[0],q[1],last[0],q[1],last[1])
   last=q
  }
 }
 for(const f of [-1,1])for(let i=0;i<Math.round(w/.045);i++){
  const u=(i+.5)/Math.round(w/.045),p=[(u-.5)*w,lift(u,f>0?1:0),f*l/2]
  m.tube('hemp',0xe9dcc0,[p,[p[0]+.008*Math.sin(i*5),.008,p[2]+f*.05],[p[0]+.016*Math.sin(i*5),.006,p[2]+f*.085]],.005,4)
 }
}
