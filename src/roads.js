// Drawn into the terrain itself, so a cut, rock shelf or LOD change never
// exposes the underside of a floating road. The lower half of the picture is
// the ground about one's feet, two texels to the metre: how much of it is road,
// and how far off the middle. The upper half is everything out to a kilometre.
import * as T from 'three'
import {spans} from '../shared/roads.js'
import {trodden} from '../shared/sites.js'
const {abs,min,max,floor,hypot}=Math
export const NEAR=256,FAR=2560
export function roadMap(){
 const n=512,buf=new Uint8Array(n*n*4),map=new T.DataTexture(buf,n,n*2,T.RGFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 const centre=new T.Vector4(1e8,1e8,1e8,1e8)
 // One stroke of the brush, u,v to u+dx,v+dz.
 function stroke(base,size,x,z,u,v,dx,dz,edge,blur,mark){
  const k=n/size,X=(u-x+size/2)*k,Z=(v-z+size/2)*k,R=(edge+blur)*k+1,rr=dx*dx+dz*dz||1
  const i0=max(0,floor(X+min(0,dx*k)-R)),i1=min(n,X+max(0,dx*k)+R),j0=max(0,floor(Z+min(0,dz*k)-R)),j1=min(n,Z+max(0,dz*k)+R)
  for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
   const a=(i+.5-X)/k,b=(j+.5-Z)/k,t=min(1,max(0,(a*dx+b*dz)/rr)),d=hypot(a-t*dx,b-t*dz),q=base+(j*n+i)*2,c=min(255,(edge+blur*.5-d)/blur*255)
   if(c>buf[q])buf[q]=c
   if(mark&&d*63.75<buf[q+1])buf[q+1]=d*63.75
  }
 }
 function update(x,z){
  const step=max(abs(x-centre.x),abs(z-centre.y))
  if(step<24)return
  x=Math.round(x);z=Math.round(z);centre.x=x;centre.y=z
  for(let i=0;i<n*n*2;i+=2){buf[i]=0;buf[i+1]=255}
  for(const s of spans(x,z,NEAR/2))if(!s.bridge)stroke(0,NEAR,x,z,s.u,s.v,s.dx,s.dz,s.r,.9,s.r>1.4)
  for(const [u,v,dx,dz,r] of trodden(x,z,NEAR/2))stroke(0,NEAR,x,z,u,v,dx,dz,r,1.6,false)
  if(max(abs(x-centre.z),abs(z-centre.w))>180){
   centre.z=x;centre.w=z;const o=n*n*2;buf.fill(0,o)
   for(const s of spans(x,z,FAR/2))stroke(o,FAR,x,z,s.u,s.v,s.dx,s.dz,s.r,5,false)
   for(const [u,v,dx,dz,r] of trodden(x,z,FAR/2))stroke(o,FAR,x,z,u,v,dx,dz,r,5,false)
  }
  map.needsUpdate=true
 }
 return {update,uniforms:{roadbed:{value:map},roadCentre:{value:centre}}}
}
// For the ground's own shader. cart is what the picture says about this spot.
export const roadGLSL=`
uniform sampler2D roadbed;uniform vec4 roadCentre;
float roadNear;
vec2 roadHere(vec2 p){vec2 q=(p-roadCentre.xy)/${NEAR}.+.5;roadNear=1.-smoothstep(.4,.48,max(abs(q.x-.5),abs(q.y-.5)));return roadNear>0.?texture2D(roadbed,vec2(q.x,clamp(q.y,.002,.998)*.5)).rg:vec2(0.,1.);}
float roadFar(vec2 p){vec2 q=(p-roadCentre.zw)/${FAR}.+.5;return texture2D(roadbed,vec2(q.x,clamp(q.y,.002,.998)*.5+.5)).r*(1.-smoothstep(.42,.49,max(abs(q.x-.5),abs(q.y-.5))));}
`
