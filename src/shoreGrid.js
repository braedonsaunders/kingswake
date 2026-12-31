import {caves} from '../shared/caves/index.js'
import {dressPoint} from './ground.js'

// Ordinary ground goes straight into the four words read by landTiles.
// The deep floor alone needs a separate mesh for the diver's camera.
export function shoreGrid(land,n,edge,{samples,shore,x,z,size,deep}){
 const step=size/n,m=n+3,row=n+1,base=row*row,count=base+edge.length
 const dy=2*step,drop=Math.min(58,1.4*step+.45)
 const packed=deep?null:new Uint32Array(count*4)
 const heights=deep?null:new Float32Array(packed.buffer)
 const vs=deep?new Float32Array(count*3):null,ns=deep?new Float32Array(count*3):null
 const soil=new Uint32Array(deep?count*2:2)
 const a=new Uint8Array(soil.buffer,0,soil.byteLength/2),b=new Uint8Array(soil.buffer,soil.byteLength/2)
 // A tile skirt conceals changes of detail above ground. At a shallow
 // roof it would hang through the ceiling. Include both ends of any
 // edge crossing a cave, even on a coarse tile with widely spaced samples.
 const roofs=caves.filter(c=>{
  const [a,,b,d,,e]=c.bounds
  return x<=c.x+d&&x+size>=c.x+a&&z<=c.z+e&&z+size>=c.z+b
 })
 function skirt(i,height){
  let depth=drop
  const u=x+i%row*step,v=z+Math.floor(i/row)*step
  for(const c of roofs){
   const [a,,b,d,top,e]=c.bounds
   if(u<c.x+a-step||u>c.x+d+step||v<c.z+b-step||v>c.z+e+step)continue
   depth=Math.min(depth,Math.max(0,height-c.y-top))
  }
  return depth
 }
 let j=0,lo=Infinity,hi=-Infinity
 return function build(until=Infinity){
  for(;j<=n;j++){
   const v=z+step*j
   for(let i=0,k=j*row;i<=n;i++,k++){
    const idx=(j+1)*m+i+1,h=samples[idx]
    const dx=samples[idx-1]-samples[idx+1],dz=samples[idx-m]-samples[idx+m]
    const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz)
    if(land)dressPoint(a,b,deep?k:0,x+i*step,v,h,land,step>8,shore?28-shore[idx]/8:28,dy*inv)
    if(deep){
     vs[k*3]=i*step;vs[k*3+1]=h;vs[k*3+2]=j*step
     ns[k*3]=dx*inv;ns[k*3+1]=dy*inv;ns[k*3+2]=dz*inv
    }else{
     lo=Math.min(lo,h);hi=Math.max(hi,h)
     heights[k*4]=h
     packed[k*4+1]=(Math.round(Math.fround(dx*inv)*32767)&65535)|(Math.round(Math.fround(dz*inv)*32767)<<16)
     packed[k*4+2]=soil[0];packed[k*4+3]=soil[1]
    }
   }
   if((j&3)===3&&j<n&&performance.now()>until){j++;return null}
  }
  for(let i=0;i<edge.length;i++){
   const e=edge[i],t=base+i
   if(deep){
    vs.copyWithin(t*3,e*3,e*3+3);vs[t*3+1]-=roofs.length?skirt(e,vs[e*3+1]):drop
    ns.copyWithin(t*3,e*3,e*3+3)
    a.copyWithin(t*4,e*4,e*4+4);b.copyWithin(t*4,e*4,e*4+4)
   }else{
    packed.copyWithin(t*4,e*4,e*4+4)
    heights[t*4]-=roofs.length?skirt(e,heights[e*4]):drop
    lo=Math.min(lo,heights[t*4])
   }
  }
  if(deep)return {vs,ns,a,b}
  const y=(lo+hi)/2,radius=Math.hypot(size/2,size/2,hi-y)
  return {packed,x,y,z,size,radius}
 }
}
