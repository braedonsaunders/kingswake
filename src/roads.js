// Draw into the terrain itself so a cut, rock shelf or LOD change never
// exposes the underside of a floating road. Separate channels for packed earth and wheel ruts.
import * as T from 'three'
import {spans} from '../shared/roads.js'
export function roadMap(){
 const n=512,r=128,buf=new Uint8Array(n*n*2),map=new T.DataTexture(buf,n,n,T.RGFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 const centre=new T.Vector2(1e8,1e8)
 function update(x,z){
  if(Math.max(Math.abs(x-centre.x),Math.abs(z-centre.y))<32)return
  x=Math.round(x);z=Math.round(z)
  centre.set(x,z)
  buf.fill(0)
  for(const {u,v,dx,dz,rr,r:width} of spans(x,z,r)){
   const X=(u-x+r)*2,Z=(v-z+r)*2
   const left=Math.max(0,Math.floor(X+Math.min(0,dx*2)-7)),right=Math.min(n,X+Math.max(0,dx*2)+7)
   const back=Math.max(0,Math.floor(Z+Math.min(0,dz*2)-7)),front=Math.min(n,Z+Math.max(0,dz*2)+7)
   for(let j=back;j<front;j++)for(let i=left;i<right;i++){
    const a=(i+.5-X)*.5,b=(j+.5-Z)*.5,t=Math.min(1,Math.max(0,(a*dx+b*dz)/rr)),d=Math.hypot(a-t*dx,b-t*dz)
    const k=(j*n+i)*2
    buf[k]=Math.max(buf[k],Math.min(255,(width+.45-d)*260))
    if(width>1.4)buf[k+1]=Math.max(buf[k+1],255-430*Math.abs(d-.79))
   }
  }
  map.needsUpdate=true
 }
 return {update,uniforms:{roadbed:{value:map},roadCentre:{value:centre}}}
}
