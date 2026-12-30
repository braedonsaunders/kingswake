import * as T from 'three'
import {strokeLow,strokeHigh} from '../shared/lakeside.js'

// Only mask the newly exposed dry cells. Everywhere else the normal
// depth-tested water surface can meet the undisturbed beach.
export function floodMask(chart,u){
 const span=96,n=span*3,px=new Uint8Array(n*n)
 const visited=new Uint8Array(n*n)
 const texture=new T.DataTexture(px,n,n,T.RedFormat)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 const uv=new T.Vector3()
 u.bankUV={value:uv}
 u.bankMask={value:texture}
 let x=Infinity,z=Infinity,version=-1,masked=false
 return camera=>{
  if(!chart.map?.size)return
  const pos=camera.position
  if(chart.version!==version||Math.abs(x-pos.x)>16||Math.abs(z-pos.z)>16){
   version=chart.version;x=Math.round(pos.x/16)*16;z=Math.round(pos.z/16)*16
   px.fill(255);visited.fill(0)
   masked=false
   // The lookup shares the server flood lattice. Checking just the
   // footprint of each cut avoids sampling untouched land each frame.
   const seen=new Set()
   for(let a=x-48;a<x+48;a+=16)for(let b=z-48;b<z+48;b+=16){
    const edits=chart.map.get(a/16+b*1024)
    if(!edits)continue
    for(const e of edits){
     if(e.fill||strokeLow(e)>.3||strokeHigh(e)<-.3||seen.has(e))continue
     seen.add(e)
     const extent=Math.ceil(e.r*3)+2
     const cx=Math.floor((e.x-x)*3)+n/2,cz=Math.floor((e.z-z)*3)+n/2
     for(let j=Math.max(0,cz-extent);j<=Math.min(n-1,cz+extent);j++)
      for(let i=Math.max(0,cx-extent);i<=Math.min(n-1,cx+extent);i++){
       const key=i+j*n
       if(visited[key])continue
       visited[key]=1
       const wx=x+(i-n/2+.5)/3,wz=z+(j-n/2+.5)/3
       if(!chart.water(wx,wz)){
        px[i+j*n]=0
        masked=true
       }
      }
    }
   }
   texture.needsUpdate=masked
  }
  uv.set(pos.x-x,pos.z-z,masked?1/span:0)
 }
}
