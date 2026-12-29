import * as T from 'three'
import {freezeAt,iceClock} from '../shared/ice.js'
import {plot} from '../shared/navy.js'

// Two rolling grids store the time at which each sounding freezes. The
// weather changes continuously without rebuilding the grids. Sampling in
// the vertex shader leaves the last fragment texture unit for reflections.
const n=192,wrap=k=>(k%n+n)%n
export function iceMap(material,chart,scene){
 let map,field,bins,origin=[],on=false,thaw=-1,edge,edgeAt
 function update(ice,x,z,step,layer){
  const i=Math.floor(x/step)-n/2,j=Math.floor(z/step)-n/2
  const old=origin[layer]
  if(old&&old.i===i&&old.j===j)return
  for(let b=j;b<j+n;b++){
   for(let a=i;a<i+n;a++){
    if(old&&a>=old.i&&a<old.i+n&&b>=old.j&&b<old.j+n)continue
    field[(wrap(b)+layer*n)*n+wrap(a)]=Math.round(180*freezeAt(chart,ice,a*step,b*step))
   }
  }
  origin[layer]={i,j}
  map.needsUpdate=true
 }
 const u=material.uniforms
 return function sample(w,camera){
  const ice=iceClock(chart,w,plot),active=ice?.level>.055
  if(on!==active){
   on=active
   if(active)material.defines.LAKE_ICE=1
   else delete material.defines.LAKE_ICE
   material.needsUpdate=true
  }
  if(!active){if(edge)edge.visible=false;return}
  if(!map){
   field=new Uint8Array(n*n*2)
   map=new T.DataTexture(field,n,n*2,T.RedFormat)
   map.magFilter=map.minFilter=T.LinearFilter
   map.wrapS=T.RepeatWrapping
   u.iceMap={value:map};u.freeze={value:0};u.thaw={value:0}
   material.addEventListener('dispose',()=>map.dispose())
  }
  if(ice.bins!==bins||thaw!==Math.floor(ice.thaw*120)){
   bins=ice.bins;origin=[];edgeAt=null;thaw=Math.floor(ice.thaw*120)
  }
  u.thaw.value=ice.thaw
  u.freeze.value=ice.level
  const {x,z}=camera.position
  update(ice,x,z,3,0)
  update(ice,x,z,32,1)
  const at=Math.floor(x/28)+'/'+Math.floor(z/28)+'/'+Math.round(ice.level*180)
  if(edgeAt!==at){
   edgeAt=at
   if(!edge){
    edge=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
    edge.name='Cut ice';edge.receiveShadow=true;scene.add(edge)
    material.addEventListener('dispose',()=>{edge.removeFromParent();edge.material.dispose();edge.geometry.dispose()})
   }
   edge.geometry.dispose()
   edge.geometry=plates(chart,field,x,z,ice.level)
  }
  edge.visible=!!edge.geometry.attributes.position.count
  return true
 }
}
export const iceUniforms=`
 #ifdef LAKE_ICE
  varying float packIce;
  uniform float freeze,thaw;
 #endif
`
export const iceVertex=`
 #ifdef LAKE_ICE
  uniform sampler2D iceMap;
  float marginAt(vec2 q,float cellSize,float layer){
   vec2 t=fract((q/cellSize+.5)/192.);
   // The two vertical seams need their own rows, not the other layer.
   vec2 coord=vec2(t.x,(clamp(t.y,.5/192.,191.5/192.)+layer)*.5);
   return freeze-texture2D(iceMap,coord).r*(255./180.);
  }
 #endif
`
export const iceSurface=`
 #ifdef LAKE_ICE
  float crust=smoothstep(-.14,-.042,packIce);
  relative.y=mix(relative.y,.075*smoothstep(-.047,0.,packIce)-cameraPosition.y,crust);
 #endif
`
// Ice has its own light and normal. Return before wake, reflection,
// whitecaps, sparkle or any of the animated water textures are sampled.
export const iceColour=`
 #ifdef LAKE_ICE
  if(packIce>=0.&&submerged<.5){
   vec2 place=p+cameraPosition.xz;
   vec2 wind=mat2(.84,.54,-.54,.84)*place;
   vec2 broad=texture2D(turbulence,place/492.).rg-.5;
   float fleck=texture2D(turbulence,place/3.2).g;
   float nearIce=1.-smoothstep(24.,51.,r);
   vec4 band=texture2D(turbulence,wind*vec2(.008,.031)+broad*(1.-.97*nearIce));
   float row=band.r;
   vec4 grain=texture2D(turbulence,wind*vec2(.029,.09)+broad*(.83-.81*nearIce));
   float sift=grain.g;
   float drift=.47*broad.x+.72*(row-.5)+.41*(sift-.5)+.077*(fleck-.5);
   // Far drifts describe the lake. Close in, the wind scours a few
   // flat patches clear between sastrugi lying across its direction.
   // Reuse those same four samples, with no time or wave displacement.
   float snow=smoothstep(-.22,.13,drift+.12-.22*thaw);
   float bare=.66*(band.b-.5)+.22*(row-.5)+.37*broad.x+.05*(fleck-.5);
   snow=mix(snow,smoothstep(-.19,-.097,bare-.155*thaw),nearIce);
   float ripple=sin(wind.y*8.5+.7*sin(wind.x*1.14)+3.7*band.b+2.2*grain.b);
   float ridges=(ripple*(.012+.054*grain.b)+.075*(sift-.5))*(1.-smoothstep(8.,30.,r));
   float crust=smoothstep(.0,.092,packIce);
   float facingIce=max(0.,eye.y);
   vec3 china=mix(vec3(.029,.056,.054),vec3(.147,.164,.173),thaw);
   china+=vec3(.06,.09,.1)*(1.-crust)+.028*(fleck-.5);
   // Two long intersecting fissures, kinked along the grain. Widen the
   // filter with distance so a hairline doesn't shimmer at eye level.
   vec2 plane=wind*vec2(.053,.107)+.19*broad+.018*sift;
   vec2 crack=abs(fract(plane+sin(plane.yx*.79)*.24)-.5);
   float line=min(crack.x,crack.y);
   float width=.0014+min(.024,fwidth(line));
   china+=vec3(.43,.52,.55)*(1.-smoothstep(.0,width,line))*(1.-smoothstep(7.,44.,r));
   vec3 sheet=mix(china,vec3(.825,.856,.87)*(.935+mix(.14*drift,ridges,nearIce)+.066*fleck),snow*(.62+.38*crust));
   sheet*=vec3(.023,.036,.055)+day*vec3(.44,.495,.575)+radiance*max(.0,lightDir.y)*lakeShadow()*.31;
   sheet+=vec3(.105,.13,.15)*(.085+day)*pow(1.-facingIce,4.)*(1.-snow)*(.56+.55*thaw);
   float fog=range*visibility;
   gl_FragColor=vec4(mix(sheet,air,1.-exp(-fog*fog)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
  }
 #endif
`
// March the same three-metre grid as the ice front. Joined triangles
// give the cut a side face. Short pieces of the edge break out toward
// open water, with the same irregular plan and height for every viewer.
function plates(chart,field,x,z,level){
 const pos=[],tint=[],cx=Math.floor(x/3),cz=Math.floor(z/3)
 const sample=(a,b)=>level-field[wrap(b)*n+wrap(a)]/180
 const tri=(a,b,c,t)=>{
  pos.push(...a,...b,...c)
  for(let k=0;k<3;k++)tint.push(.77*t,.91*t,t)
 }
 function strip(a,b,c,d,t){tri(a,b,c,t);tri(c,d,a,t)}
 function cut(a,b,open,k){
  const X=(a[0]+b[0])*.5,Z=(a[2]+b[2])*.5
  if(!chart.water(X,Z))return
  let dx=b[2]-a[2],dz=a[0]-b[0],n=Math.hypot(dx,dz)
  if(n<.02)return
  if(dx*(open[0]-X)+dz*(open[2]-Z)<0)n=-n
  dx/=n;dz/=n
  const seed=Math.sin(k*4.357+2)*15478.76,s=seed-Math.floor(seed)
  const top=.103+s*.055
  const move=(p,f,y)=>[p[0]+f*dx,y,p[2]+f*dz]
  strip(move(a,-.16,.072),move(b,-.16,.072),move(b,.15,top),move(a,.15,top),.92)
  strip(move(a,.15,top),move(b,.15,top),move(b,.15,-.072),move(a,.15,-.072),.32)
  if(s<.42||Math.abs(n)<.34)return
  // Break the lip into short chipped plates. Leave water between the
  // pieces even where the surveyed edge is almost a straight line.
  const flake=(f,d,r,seed)=>{
   const q=[a[0]+f*(b[0]-a[0]),0,a[2]+f*(b[2]-a[2])]
   const h=.025+s*.069,centre=move(q,d,h),rim=[]
   for(let i=0;i<6;i++){
    const a=seed+i*Math.PI/3,u=r*Math.cos(a)*(.84+.24*Math.sin(3*a)),v=r*Math.sin(a)*.69
    rim.push([centre[0]-u*dz+v*dx,h+u*.06-v*.04,centre[2]+u*dx+v*dz])
   }
   for(let i=0;i<6;i++){
    const A=rim[i],B=rim[(i+1)%6]
    tri(centre,A,B,.42+s*.43)
    strip(A,B,move(B,0,-.042),move(A,0,-.042),.23+s*.12)
   }
  }
  const r=Math.min(.58,Math.abs(n)*.32)
  flake(.42,.31+s*.7,r,seed)
  if(s>.66)flake(.81,1.24+s*.34,r*.45,seed+.4)
 }
 function half(a,b,c,k){
  const e=(a,b)=>{
   const s=a[1]/(a[1]-b[1])
   return [a[0]+(b[0]-a[0])*s,0,a[2]+(b[2]-a[2])*s]
  }
  const A=a[1]<0,B=b[1]<0,C=c[1]<0
  if(A===B&&B===C)return
  if(B===C)cut(e(a,b),e(a,c),A?a:b,k)
  else if(A===C)cut(e(b,a),e(b,c),B?b:a,k)
  else cut(e(c,a),e(c,b),C?c:a,k)
 }
 for(let i=cx-46;i<=cx+46;i++)for(let j=cz-46;j<=cz+46;j++){
  const l=sample(i,j),r=sample(i+1,j),t=sample(i,j+1),u=sample(i+1,j+1)
  if(Math.min(l,r,t,u)>=0||Math.max(l,r,t,u)<0)continue
  const a=[i*3,l,j*3],b=[i*3+3,r,j*3],c=[i*3,t,j*3+3],d=[i*3+3,u,j*3+3]
  half(a,b,d,i*7637+j);half(a,c,d,i*7637+j+.5)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.computeVertexNormals()
 return g
}
