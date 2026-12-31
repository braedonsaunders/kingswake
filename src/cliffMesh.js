import * as T from 'three'
import {cliffPlot,cliffSpan,column,face} from '../shared/cliffs.js'

const {ceil,floor,hypot}=Math

// Keep the columns at both ends, including the return into the hill
// above the lip. Neighbours meet even when their survey heights differ.
export function cliffMesh(list,x,z,detail){
 const positions=[],colours=[],indices=[]
 const rows=[22,52,89][detail],pitch=[.84,.4,.26][detail]
 const point={}
 for(let i=1;i<list.length;i++){
  const a=list[i-1],b=list[i],n=ceil(hypot(a.x-b.x,a.z-b.z)/pitch)
  for(let k=i===1?0:1;k<=n;k++){
   const s=column(a,b,k/n)
   for(let j=0;j<=rows;j++){
    // Draw a row towards the split itself. A regular lattice alone
    // gives the sunlit side of a diagonal crack a sawtooth edge.
    const step=(s.h+.8)/rows,t=step*j-.8
    const d=s.bed-t-11.6*Math.round((s.bed-t)/11.6)
    const y=j&&j<rows?t+d*.8*Math.max(0,1-Math.abs(d)/(step*1.23)):t
    face(s,y,point)
    const light=point.light
    positions.push(point.x-x,j===rows?y-.64:y,point.z-z)
    colours.push(light*1.12,light,light*.97)
    if(j&&(i>1||k)){
     const r=positions.length/3-1,l=r-rows-1
     indices.push(l-1,r-1,l,l,r-1,r)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 g.setIndex(indices)
 g.computeVertexNormals()
 return g
}

export function cliffFaces(gpu,a,quality,material){
 const loaded=new Map(),work=[],span=cliffSpan
 const high=quality==='high',low=quality==='low'
 const range=high?198:low?82:142
 let ox=Infinity,oz=Infinity,stamp,lastRevision
 function dispose(){
  for(const tile of loaded.values())tile?.remove()
  loaded.clear()
  work.length=0
  ox=Infinity
 }
 function update(x,z,visible,excluded,revision){
  if(!visible){
   if(loaded.size)dispose()
   return
  }
  if(stamp!==a.country.stamp||lastRevision!==revision){
   dispose();stamp=a.country.stamp;lastRevision=revision
  }
  if((x-ox)**2+(z-oz)**2>36){
   ox=x;oz=z
   work.length=0
   for(const [key,tile] of loaded){
    const j=Math.round(key/65536),i=key-j*65536
    if((x-(i+.5)*span)**2+(z-(j+.5)*span)**2<(range+22)**2)continue
    tile?.remove()
    loaded.delete(key)
   }
   // Dismiss an entire 32 m square with one coast lookup.
   for(let u=floor((x-range)/32);u<=floor((x+range)/32);u++)for(let v=floor((z-range)/32);v<=floor((z+range)/32);v++){
    if(a.country.lakeEdge(32*u+16,32*v+16)>22.63)continue
    for(let i=4*u;i<4*u+4;i++)for(let j=4*v;j<4*v+4;j++){
     const key=i+j*65536
     if(loaded.has(key))continue
     const X=(i+.5)*span,Z=(j+.5)*span,d=(x-X)**2+(z-Z)**2
     if(d<range**2&&a.country.lakeEdge(X,Z)<=5.66)work.push({i,j,key,X,Z,d})
    }
   }
   work.sort((a,b)=>b.d-a.d)
  }
  const end=performance.now()+.68
  while(work.length){
   const {i,j,key,X,Z}=work.pop(),list=cliffPlot(a,i,j)
   loaded.set(key,null)
   if(list.length&&!list.some(s=>excluded?.(s))){
    const mesh=detail=>({geometry:cliffMesh(list,X,Z,detail),material})
    const coarse=mesh(0),levels=[{object:coarse,until:Infinity}]
    if(!low)levels.unshift({object:mesh(high?2:1),until:high?78:54,shadowUntil:.01})
    const pose=new T.Matrix4().makeTranslation(X,0,Z)
    loaded.set(key,gpu.crowd(coarse.geometry,material,[pose],{kind:'moves',levels,shadow:!low}))
   }
   if(performance.now()>end)break
  }
 }
 return {update,dispose}
}
