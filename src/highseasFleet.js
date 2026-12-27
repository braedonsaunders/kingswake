import * as T from 'three'

// The helm's wake is in the much finer moving texture in highseasWake.
// Across the remainder of the engagement a single game-space field stores
// the historical courses of other ships. It stays idle on a solo crossing.
export function fleetWake(quality,u){
 const n=quality==='low'?144:256,span=416,step=span/n
 const image=new Uint8ClampedArray(n*n*2)
 const map=new T.DataTexture(new Uint8Array(image.buffer),n,n,T.RGFormat)
 map.name='Fleet wake and contact'
 map.minFilter=map.magFilter=T.LinearFilter
 const window=new T.Vector3(0,0,1/span),ripples=Array.from({length:6},()=>new T.Vector4())
 Object.assign(u,{
  fleetWake:{value:map},fleetWindow:{value:window},fleetActive:{value:0},
  impacts:{value:ripples},impactCount:{value:0}
 })
 const tracks=new Map(),hits=[]
 let sx=0,sz=0,previous=-1,seen=0
 function stamp(x,z,r,channel,power){
  const cx=(x-sx)/step+n/2-.5,cz=(z-sz)/step+n/2-.5
  const size=r/step,inv=1/(size*size)
  const a=Math.max(0,Math.ceil(cx-size)),b=Math.min(n-1,Math.floor(cx+size))
  const d=Math.min(n-1,Math.floor(cz+size))
  for(let j=Math.max(0,Math.ceil(cz-size));j<=d;j++){
   const row=1-(j-cz)**2*inv
   for(let i=a,k=2*(j*n+a)+channel;i<=b;i++,k+=2){
    const h=row-(i-cx)**2*inv
    if(h>0)image[k]=Math.max(image[k],power*h)
   }
  }
 }
 function register(s,t){
  if((s.x-sx)**2+(s.z-sz)**2>260**2)return
  const {x,z}=s,dx=Math.sin(s.yaw),dz=-Math.cos(s.yaw)
  const beam=s.beam*.5,length=s.length*.5
  const speed=T.MathUtils.smoothstep(Math.abs(s.speed),.4,7.7)
  const tx=x-dx*length*.81,tz=z-dz*length*.81
  let track=tracks.get(s.id)
  if(!track){
   if(tracks.size>=8)return
   track={samples:[]}
   tracks.set(s.id,track)
  }
  const trail=track.samples
  const prev=trail.at(-1)
  if(speed>.01){
   const dist=prev?Math.hypot(tx-prev.x,tz-prev.z):0
   if(dist>25)trail.length=0
   if(!trail.length||dist>=1.57){
    const count=trail.length?Math.min(10,Math.max(1,Math.round(dist/1.85))):1
    for(let j=1;j<=count;j++){
     const f=1-j/count
     trail.push({x:tx+f*((prev?.x??tx)-tx),z:tz+f*((prev?.z??tz)-tz),
      dx,dz,t:t+f*((prev?.t??t)-t),speed})
    }
   }
  }
  track.beam=beam
  track.t=t
  for(let i=-length;i<=length;i+=step)stamp(x+dx*i,z+dz*i,beam*1.24,1,226)
  if(speed<.01)return
  // A pair of breaking edges fans out ahead of the persistent track.
  for(let i=0;i<=length*1.82;i+=step){
   const a=i/length
   const spread=beam*(.31+Math.sqrt(a)+.43*a)
   for(let side=-1;side<=1;side+=2){
    stamp(x+dx*(length-i)-side*dz*spread,z+dz*(length-i)+side*dx*spread,
     1.9+beam*.23,0,216*speed*(1.-.34*a))
   }
  }
 }
 function refresh(t,camera,ships){
  const {x,z}=camera.position
  sx=Math.round(x/step)*step
  sz=Math.round(z/step)*step
  image.fill(0)
  // Navy puts the helm at index zero and supplies the same smoothed
  // positions it used to pose each hull, including predicted motion.
  for(let i=1;i<ships.length;i++)register(ships[i],t)
  for(const [id,track] of tracks){
   const trail=track.samples
   while(trail.length&&trail[0].t<t-8)trail.shift()
   if(track.t<t&&!trail.length){tracks.delete(id);continue}
   const beam=track.beam
   for(const s of trail){
    const age=t-s.t,power=141*s.speed*(1-age/8)
    const spread=beam*1.64+age*(1.22+.72*s.speed)
    stamp(s.x,s.z,beam*1.28+age*.65,0,power*.76)
    for(let side=-1;side<=1;side+=2){
     stamp(s.x-side*spread*s.dz,s.z+side*spread*s.dx,1.81+.27*age,0,power)
    }
   }
  }
  u.fleetActive.value=tracks.size?1:0
  if(tracks.size)map.needsUpdate=true
  previous=t
 }
 return function update(t,camera,g,helm){
  const {x,z}=camera.position
  const fleet=g.w?.fleet
  if(helm.ashore||helm.yard||t<previous){
   tracks.clear();hits.length=0;previous=-1
   seen=fleet?.seq??0
   u.impactCount.value=u.fleetActive.value=0
   return
  }
  const others=g.traffic?.wakes(helm.x,helm.z)||[],nearby=helm.ships?.length>1||others.length
  if((tracks.size||nearby)&&(t-previous>=1/20||previous<0||(x-sx)**2+(z-sz)**2>900)){
   refresh(t,camera,[...(helm.ships??[null]),...others])
  }
  window.set((x-sx)/span+.5,(z-sz)/span+.5,1/span)
  // The navy renderer handles airborne spray and fragments. Leave the
  // concentric surface waves in the water after that plume has fallen.
  if(fleet?.events&&fleet.seq!==seen){
   if(fleet.seq<seen)seen=0
   for(const e of fleet.events){
    if(e.n<=seen)continue
    seen=e.n
    if(e.kind!=='splash'&&e.kind!=='sink'&&e.kind!=='burst')continue
    if((x-e.x)**2+(z-e.z)**2>310**2)continue
    const age=Math.max(0,(g.w.time??0)-(e.t??g.w.time??0))
    if(age>=3.5)continue
    hits.push({x:e.x,z:e.z,t:t-age,power:e.kind==='sink'?2.6:e.kind==='burst'?1.7:1})
    if(hits.length>ripples.length)hits.shift()
   }
  }
  while(hits.length&&t-hits[0].t>3.5)hits.shift()
  for(let i=0;i<hits.length;i++){
   const h=hits[i]
   ripples[i].set(h.x-x,h.z-z,t-h.t,h.power)
  }
  u.impactCount.value=hits.length
 }
}

export const fleetGLSL=`
 uniform sampler2D fleetWake;
 uniform vec3 fleetWindow;
 uniform float fleetActive;
 uniform vec4 impacts[6];
 uniform int impactCount;
 vec2 fleetAt(vec2 p){
  if(fleetActive<.5)return vec2(0.);
  vec2 uv=p*fleetWindow.z+fleetWindow.xy;
  vec2 m=abs(uv-.5);
  return texture2D(fleetWake,uv).rg*(1.-smoothstep(.36,.49,max(m.x,m.y)));
 }
 vec2 cannonWash(vec2 p){
  vec2 result=vec2(0.);
  for(int i=0;i<6;i++){
   if(i>=impactCount)break;
   vec4 hit=impacts[i];
   float t=hit.z;
   float r=length(p-hit.xy)/hit.w;
   float x=r-3.88*t;
   float weight=(1.-smoothstep(.19,3.5,t))*(1.-smoothstep(.0,1.44,abs(x+.39)));
   float ridge=cos(6.*x);
   result+=weight*vec2((.82+.34*ridge),.159*ridge*hit.w);
  }
  return result;
 }
`
