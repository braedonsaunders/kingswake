// Drawn into the terrain itself, so a cut, rock shelf or LOD change never
// exposes the underside of a floating road. The lower half of the picture is
// the ground about one's feet, two texels to the metre: how much of it is road,
// and how far off the middle. The upper half is everything out to a kilometre.
import * as T from 'three'
import {spans} from '../shared/roads.js'
import {trodden} from '../shared/sites.js'
const {abs,min,max,floor,sqrt}=Math
export const NEAR=256,FAR=2560
export function roadMap(){
 const n=512,buf=new Uint8Array(n*n*4),buf16=new Uint16Array(buf.buffer)
 const blank=new Uint16Array(new Uint8Array([0,255]).buffer)[0],map=new T.DataTexture(buf,n,n*2,T.RGFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 const centre=new T.Vector4(1e8,1e8,1e8,1e8)
 let nearEmpty=false,farEmpty=false
 // One stroke of the brush, u,v to u+dx,v+dz.
 function stroke(base,size,x,z,u,v,dx,dz,edge,blur,mark){
  const k=n/size,X=(u-x+size/2)*k,Z=(v-z+size/2)*k,R=(edge+blur)*k+1,rr=dx*dx+dz*dz||1,invK=1/k,invB=255/blur,reach=edge+blur*.5
  const i0=max(0,floor(X+min(0,dx*k)-R)),i1=min(n,X+max(0,dx*k)+R),j0=max(0,floor(Z+min(0,dz*k)-R)),j1=min(n,Z+max(0,dz*k)+R)
  for(let j=j0;j<j1;j++){
   const b=(j+.5-Z)*invK,row=base+j*n*2
   for(let i=i0;i<i1;i++){
    const a=(i+.5-X)*invK,t=min(1,max(0,(a*dx+b*dz)/rr)),px=a-t*dx,pz=b-t*dz,d=sqrt(px*px+pz*pz),q=row+i*2,c=min(255,(reach-d)*invB)
    if(c>buf[q])buf[q]=c
    if(mark&&d*63.75<buf[q+1])buf[q+1]=d*63.75
   }
  }
 }
 function update(x,z){
  const step=max(abs(x-centre.x),abs(z-centre.y))
  if(step<48)return
  x=Math.round(x);z=Math.round(z);centre.x=x;centre.y=z
  let dirty=false,drewNear=false
  const clearNear=()=>{if(!nearEmpty){buf16.fill(blank,0,n*n);dirty=true}}
  for(const s of spans(x,z,NEAR/2))if(!s.bridge){if(!drewNear){clearNear();drewNear=true}stroke(0,NEAR,x,z,s.u,s.v,s.dx,s.dz,s.r,.9,s.r>1.4)}
  for(const [u,v,dx,dz,r] of trodden(x,z,NEAR/2)){if(!drewNear){clearNear();drewNear=true}stroke(0,NEAR,x,z,u,v,dx,dz,r,1.6,false)}
  if(drewNear){nearEmpty=false;dirty=true}
  else if(!nearEmpty){buf16.fill(blank,0,n*n);nearEmpty=true;dirty=true}
  if(max(abs(x-centre.z),abs(z-centre.w))>240){
   centre.z=x;centre.w=z;const o=n*n*2
   let drewFar=false
   const clearFar=()=>{if(!farEmpty){buf.fill(0,o);dirty=true}}
   for(const s of spans(x,z,FAR/2)){if(!drewFar){clearFar();drewFar=true}stroke(o,FAR,x,z,s.u,s.v,s.dx,s.dz,s.r,5,false)}
   for(const [u,v,dx,dz,r] of trodden(x,z,FAR/2)){if(!drewFar){clearFar();drewFar=true}stroke(o,FAR,x,z,u,v,dx,dz,r,5,false)}
   if(drewFar){farEmpty=false;dirty=true}
   else if(!farEmpty){buf.fill(0,o);farEmpty=true;dirty=true}
  }
  if(dirty)map.needsUpdate=true
 }
 return {update,uniforms:{roadbed:{value:map},roadCentre:{value:centre}}}
}
// For the ground's own shader. cart is what the picture says about this spot.
export const roadGLSL=`
uniform sampler2D roadbed;uniform vec4 roadCentre;
float roadNear;
vec2 roadHere(vec2 p){
 // Broken stone protects the foot of the two Sturgeon banks. The bridge
 // runs east to west, so the ends of the fill are rounded in plan.
 vec2 bankOffset=abs(p-vec2(-1997.4,-13280.));
 if(bankOffset.x<58.&&bankOffset.y<23.&&bank.y<6.){
  float d=length(vec2(max(0.,28.5-bankOffset.x)*1.35,bankOffset.y));
  float stone=smoothstep(9.,13.,d)*(1.-smoothstep(18.,21.,d))*(1.-smoothstep(3.,6.,bank.y));
  face(L_PEBBLES,grid*.22,normalize(bankNormal),stone,vec3(.91,.96,1.04));
  soil(L_GRAVEL,grid.xz*.38,stone*.6,vec3(.7,.76,.81));
 }
 vec2 q=(p-roadCentre.xy)/${NEAR}.+.5;
 roadNear=1.-smoothstep(.4,.48,max(abs(q.x-.5),abs(q.y-.5)));
 return roadNear>0.?texture2D(roadbed,vec2(q.x,clamp(q.y,.002,.998)*.5)).rg:vec2(0.,1.);
}
float roadFar(vec2 p){vec2 q=(p-roadCentre.zw)/${FAR}.+.5;return texture2D(roadbed,vec2(q.x,clamp(q.y,.002,.998)*.5+.5)).r*(1.-smoothstep(.42,.49,max(abs(q.x-.5),abs(q.y-.5))));}
`
