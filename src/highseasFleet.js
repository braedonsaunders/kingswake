import * as T from 'three'

// Where a ball or a ship has gone down, the rings go on opening for a while
// after the plume has fallen.
export function strikes(u){
 const ripples=Array.from({length:6},()=>new T.Vector4()),hits=[];let seen=0,previous=-1
 Object.assign(u,{impacts:{value:ripples},impactCount:{value:0}})
 return function update(t,camera,g,helm){
  const {x,z}=camera.position,fleet=g.w?.fleet
  if(helm.yard||t<previous){hits.length=0;previous=t;seen=fleet?.seq??0;u.impactCount.value=0;return}
  previous=t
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

export const strikesGLSL=`
 uniform vec4 impacts[6];
 uniform int impactCount;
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
