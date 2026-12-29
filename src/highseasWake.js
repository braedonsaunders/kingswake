import * as T from 'three'
import {hulls,liveries,sailing,wrap} from '../shared/navy.js'
import {visualTrim} from './navyLoft.js'
const {sin,cos,hypot}=Math
const {smoothstep,lerp}=T.MathUtils

// The water sees the same sail plan, trim, reefing and livery as the
// vessel. Send at most three projected cloth envelopes to the shader.
// Individual spars and ropes disappear into the moving facets.
function rig(u){
 const canvas=Array.from({length:3},()=>new T.Vector4())
 const spar=new T.Vector4(),cloth=new T.Color()
 Object.assign(u,{canvas:{value:canvas},spar:{value:spar},cloth:{value:cloth},rigCount:{value:0}})
 let paint,angle=0,open=1,previous=-1
 return (t,h,s)=>{
  const spec=hulls[s?.hull]
  u.rigCount.value=0
  spar.w=spec?.H??1.6
  if(!spec||!s.fit)return
  const late=s.fit.rig==='lateen'
  const yard=h.yard||s.yard
  const trim=yard?-.92:visualTrim(s,sailing(s,u.drift.value,spec))
  const target=-trim*(late?.41:.81)
  const dt=previous<0||t<previous?1:t-previous
  angle+=wrap(target-angle)*(1-Math.exp(-5.3*dt))
  previous=t
  spar.set(late?sin(angle):cos(angle),late?-cos(angle):sin(angle),Math.tan(s.heel??0),spec.H)
  if(paint!==s.fit.paint){
   paint=s.fit.paint
   cloth.set(liveries[paint]?.[3]??0xe9d6b9)
  }
  open=yard?T.MathUtils.damp(open,s.examine?.095:1,5.75,dt):.073+.927*(s.canvas??0)
  if(open<.101||h.ashore&&u.ship.value.lengthSq()>160**2)return
  u.rigCount.value=spec.masts.length
  for(let i=0;i<spec.masts.length;i++){
   const [z,height]=spec.masts[i]
   const width=Math.min(height*.75,spec.B*2.2)
   canvas[i].set(-z*spec.L,width*(late?.427:.481),height*(.9-.619*open),height*.9)
  }
 }
}

export const rigGLSL=`
 uniform vec4 canvas[3],spar;
 uniform vec3 cloth;
 uniform int rigCount;

 // Intersect a reflected ray with the braced yards, accounting for heel.
 // The broad lobe keeps the reflected silhouette soft as the ray grazes
 // a bulging sail. At low quality only the hull and lanterns are traced.
 float reflectBoat(inout vec3 mirror,vec2 local,vec2 dir,float rise,float grain){
  if(dot(local,local)>14400.)return 0.;
  vec2 scaled=local/size.yx,ray=dir/size.yx;
  float inv=1./max(.0001,dot(ray,ray));
  float nearest=max(.0,-dot(scaled,ray)*inv);
  vec2 point=scaled+nearest*ray;
  float d2=dot(point,point);
  float entry=max(.0,nearest-sqrt(max(.0,(1.-d2)*inv)));
  float y=entry*abs(rise)+swell.z;
  float stern=1.-smoothstep(-.89,-.45,point.y);
  float rail=spar.w*(1.+.31*point.y*point.y)+.59+stern*.98;
  float hull=(1.-smoothstep(.76,1.14,d2))*(1.-smoothstep(rail-.61,rail+.27,y));
  float occlusion=hull;
  #ifndef ECONOMY
   if(rigCount>0&&rise>.018&&hull<.98){
    vec2 direct=dir+vec2(spar.z*rise,.0);
    vec2 normal=vec2(-spar.y,spar.x);
    float denom=dot(normal,direct);
    float factor=sign(denom)/max(.01,abs(denom));
    float hit=.0;
    for(int i=0;i<3;i++){
     if(i>=rigCount)break;
     vec4 panel=canvas[i];
     vec2 rel=local-vec2(.0,panel.x)-normal*(panel.y*.19);
     float t=-dot(rel,normal)*factor;
     float across=abs(dot(rel+direct*t,spar.xy));
     float h=rise*t+swell.z;
     float edge=min(panel.y-across,min(h-panel.z,panel.w-h));
     hit=max(hit,smoothstep(-.47,.45,edge)*step(.0,t));
    }
    hit*=smoothstep(.02,.21,abs(denom));
    vec3 linen=cloth*(.071+.43*day)*(1.-.62*storm)*(.64+.72*grain);
    mirror=mix(mirror,linen,hit*.88);
    occlusion=max(hull,hit);
   }
  #endif
  float gilding=1.-smoothstep(.0,.12,abs(y-.54*spar.w));
  vec3 timber=vec3(.047,.029,.019)+vec3(.38,.19,.024)*gilding;
  mirror=mix(mirror,timber*(.23+.77*day)*(.61+.63*grain),.96*hull);
  return occlusion;
 }
`

// Deposit a ribbon at the stern in world space. Every station remembers
// the normal to the hull when it passed. The two arms keep propagating
// after a turn or stop, even if the new course crosses the old wake.
export function sternWake(quality,u){
 const reflect=rig(u)
 const n=quality==='low'?128:quality==='high'?256:192
 const step=112/n,spacing=Math.max(.76,step*1.07)
 const pixels=new Uint8ClampedArray(n*n*2)
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),n,n,T.RGFormat)
 map.name='Divergent waves and churn'
 map.magFilter=map.minFilter=T.LinearFilter
 const window=new T.Vector3(0,0,1/(step*n))
 const hull=new T.Vector4(),size=new T.Vector2(5.5,1.575)
 Object.assign(u,{
  ship:{value:hull},size:{value:size},drive:{value:0},hollow:{value:0},
  wake:{value:map},wakeWindow:{value:window}
 })
 let ashore=false,passage=0,last=-1,lastDraw=-1,offset=0,prevX=0,prevZ=0,prevYaw=0,cx=0,cz=0
 let serial=0
 const stations=[]
 // A soft radial kernel sampled into the two channels. Weight by area
 // per station so the wash thins out gracefully on the outside of turns.
 function stamp(x,z,r,foam,crest){
  const radius=r/step,falloff=1/(radius*radius)
  const px=(x-cx)/step+n*.5-.5,pz=(z-cz)/step+n*.5-.5
  const start=Math.max(0,Math.ceil(px-radius)),end=Math.min(n-1,Math.floor(px+radius))
  const stop=Math.min(n-1,Math.floor(pz+radius))
  const gain=spacing/r
  for(let j=Math.max(0,Math.ceil(pz-radius));j<=stop;j++){
   const y=1-(pz-j)*(pz-j)*falloff
   for(let i=start,k=2*(j*n+i);i<=end;i++,k+=2){
    const d=y-(i-px)*(i-px)*falloff
    if(d<=0)continue
    const a=d*d*gain
    pixels[k]+=foam*a
    pixels[k+1]+=crest*a
   }
  }
 }
 function draw(t,x,z,dx,dz){
  cx=Math.round((x-dx*17)/step)*step
  cz=Math.round((z-dz*17)/step)*step
  pixels.fill(0)
  const beam=size.y
  for(let i=0;i<stations.length;i++){
   const s=stations[i]
   const age=passage-s.t
   const e=s.power*(1-smoothstep(age,2.2,12))
   const r=beam*(1.16+.22*Math.sqrt(age))+.17*age
   const slip=(.11+.17*age)*sin(s.t*1.38+age*.36)
   const pulse=.73+.19*sin(s.t*3.11)+.15*cos(s.t*5.21)
   const px=s.x+s.nx*slip,pz=s.z+s.nz*slip
   // The broad, slow wash is band-limited much lower than either arm.
   if(!(s.index%3))stamp(px,pz,r,480*e*pulse/(1+.29*age),0)
   const d=beam*.81+age*(.42+.54*s.power)+.24*sin(s.t*3.16+age*.41)
   const bow=beam*1.6+.133*size.x+age*(1.04+1.14*s.power)
   const width=.64+beam*.17+age*.21
   for(let side=-1;side<=1;side+=2){
    const u=side*s.nx,v=side*s.nz
    stamp(px+u*d,pz+v*d,width*1.56,94*e*pulse/(1+.48*age),39*e*pulse)
    stamp(s.x+u*bow,s.z+v*bow,width,45*e*pulse/(1+age),179*e*pulse)
   }
  }
  map.needsUpdate=true;lastDraw=t
 }
 return function update(t,camera,h,vessel){
  u.hollow.value=h.oars&&!h.oars.floats?1:0;if(h.oars)h={...h,...h.oars,ashore:false,yard:false}
  if(h.ashore){
   const spec=hulls[vessel?.hull]
   const {x,z}=camera.position
   if(spec&&hypot(vessel.x-x,vessel.z-z)<900){
    hull.set(vessel.x-x,vessel.z-z,sin(vessel.yaw),-cos(vessel.yaw))
    size.set(spec.L*.5,spec.B*.5)
   }else hull.set(100000,100000,0,-1)
   reflect(t,h,vessel)
   u.drive.value=0
   if(!ashore){stations.length=0;pixels.fill(0);map.needsUpdate=true}
   ashore=true
   return
  }
  const dx=sin(h.yaw),dz=-cos(h.yaw)
  hull.set(h.x-camera.position.x,h.z-camera.position.z,dx,dz)
  if(h.oars)u.rigCount.value=0;else reflect(t,h,vessel)
  // A ship that has gone down leaves the water flat over her.
  const up=1.001-(h.gone||0)
  size.set((h.length||11)*.5*up,(h.beam||3.15)*.5*up)
  // Past a brisk sail the lake is no longer parted but thrown.
  const v=Math.abs(h.speed??0)
  u.drive.value=h.yard?0:(smoothstep(v,.35,7.5)*.86+.8*smoothstep(v,10,29))*(h.oars?.5:1)
  const x=h.x-dx*size.x*.78,z=h.z-dz*size.x*.78
  const distance=hypot(x-prevX,z-prevZ)
  const reset=ashore||(h.yard&&stations.length>0)||last<0||t<last||t-last>.5||distance>Math.max(14,(t-last)*650)
  ashore=false
  if(reset){
   stations.length=0;offset=0;passage=t
  }else{
   // A passage can advance thirty-two metres in the time it normally
   // takes to travel one. Age stations by the extra water passed, too.
   const elapsed=Math.max(t-last,distance/Math.max(4,Math.abs(h.speed??0)*1.16))
   passage+=elapsed
   if(u.drive.value>.002&&distance>.0001){
    const turn=Math.atan2(sin(h.yaw-prevYaw),cos(h.yaw-prevYaw))
    for(let d=spacing-offset;d<=distance;d+=spacing){
     const a=d/distance,yaw=prevYaw+a*turn
     stations.push({index:serial++,x:lerp(prevX,x,a),z:lerp(prevZ,z,a),t:passage-elapsed*(1-a),
      nx:cos(yaw),nz:sin(yaw),power:u.drive.value})
    }
    offset=(offset+distance)%spacing
   }
  }
  const active=stations.length>0
  // A 32x passage can span kilometres in the lifetime of one crest.
  // Bound work by navigated distance as well as age.
  let skip=Math.max(0,stations.length-Math.ceil(132/spacing))
  while(skip<stations.length&&passage-stations[skip].t>12)skip++
  if(skip)stations.splice(0,skip)
  if(reset||(active&&(!stations.length||t-lastDraw>=1/31)))draw(t,x,z,dx,dz)
  window.set((camera.position.x-cx)/112+.5,(camera.position.z-cz)/112+.5,1/112)
  prevX=x;prevZ=z;prevYaw=h.yaw;last=t
 }
}
