import * as T from 'three/webgpu'
import {powder,rememberPuffs} from './webgpu/waterSmoke.js'

// Smoke, dust, spray and flashes: one sheet of billows, one draw for the lot.
const {sin,cos,abs,min,max,hypot,random,floor}=Math
const {clamp}=T.MathUtils
export const SMOKE=0,WATER=1,FLASH=2,GLOW=3

// Four billows, baked once: which way each part faces, and how dense it is.
let baked
function billows(){
 if(baked)return baked
 const n=128,c=document.createElement('canvas');c.width=c.height=n*2
 const g=c.getContext('2d'),im=g.createImageData(n*2,n*2)
 for(let k=0;k<4;k++){
  const lobes=Array.from({length:26},(_,i)=>{
   const a=i*2.4+k*1.7,r=Math.sqrt((i+.5)/26)*.62*(.75+.5*random())
   return [r*cos(a),r*sin(a),.17+.17*random()]
  }),h=new Float32Array(n*n)
  const cell=(x,y)=>{const v=sin(x*127.1+y*311.7+k*74.7)*43758.5453;return v-floor(v)}
  const value=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,q=y-j,u=f*f*(3-2*f),w=q*q*(3-2*q);return (cell(i,j)*(1-u)+cell(i+1,j)*u)*(1-w)+(cell(i,j+1)*(1-u)+cell(i+1,j+1)*u)*w}
  const billow=(x,y)=>{let s=0,a=.5,f=1;for(let i=0;i<5;i++){s+=a*(1-abs(2*value(x*f+i*7,y*f-i*3)-1));a*=.48;f*=2.07}return s}
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n*2-1,v=y/n*2-1
   let d=0
   for(const [a,b,r] of lobes){const q=1-((u-a)**2+(v-b)**2)/(r*r);if(q>0)d=max(d,Math.sqrt(q)*r*2.6+.12*d)}
   const q=billow(u*2.6+9,v*2.6+5)
   h[y*n+x]=max(0,d*(.42+.78*q))*Math.pow(max(0,1-(u*u+v*v)*.98),.6)
  }
  const at=(x,y)=>h[clamp(y,0,n-1)*n+clamp(x,0,n-1)]
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const dx=(at(x-2,y)-at(x+2,y))*3.6,dy=(at(x,y-2)-at(x,y+2))*3.6,l=127/hypot(dx,dy,1),i=((y+(k>1?n:0))*n*2+x+(k%2?n:0))*4
   im.data[i]=128+dx*l;im.data[i+1]=128+dy*l;im.data[i+2]=255*min(1,at(x,y)*1.05);im.data[i+3]=255
  }
 }
 g.putImageData(im,0,0)
 const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2
 return baked=t
}
export function vapour(count,{close=false}={}){
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));geo.setIndex([0,1,2,0,2,3])
 const lists={site:4,look:4,dye:4,tall:1}
 for(const [k,s] of Object.entries(lists))geo.setAttribute(k,lists[k]=new T.InstancedBufferAttribute(new Float32Array(count*s),s).setUsage(T.DynamicDrawUsage))
 const material=powder(billows(),close)
 const mesh=new T.Mesh(geo,material)
 rememberPuffs(mesh,lists.site)
 mesh.name='Powder and spray';mesh.frustumCulled=false;mesh.renderOrder=4
 let n=0
 return {mesh,begin(){n=0},add(kind,x,y,z,size,seed,u,alpha,color,heat=0,tall=1){
  if(n>=count)return
  lists.site.setXYZW(n,x,y,z,size);lists.look.setXYZW(n,kind,seed,u,alpha);lists.dye.setXYZW(n,color[0],color[1],color[2],heat);lists.tall.setX(n++,tall)
 },line(a,b,width,color,alpha){
  if(n>=count)return
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
  lists.site.setXYZW(n,a.x+dx*.5,a.y+dy*.5,a.z+dz*.5,width)
  lists.look.setXYZW(n,4,dx,dy,alpha)
  lists.dye.setXYZW(n,color[0],color[1],color[2],dz)
  lists.tall.setX(n++,1)
 },end(){geo.instanceCount=n;mesh.visible=n>0;if(!n)return;for(const a of Object.values(lists)){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}},
 dispose(){geo.dispose();material.dispose()}}
}
