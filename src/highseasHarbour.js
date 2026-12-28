import * as T from 'three'
import {district,moorings} from '../shared/streets.js'

// Bake the contact line and a little height field in *port* coordinates.
// A few short reflection rays in the water shader pick up the real layout
// of the harbour without mirroring its meshes, people or shadow casters.
const span=120
// The small contact map below can't see over a quay. Project the actual
// lots beyond it into a row of angular samples, keeping the highest roof
// on each bearing. No buildings are drawn again for the reflection.
function roofline(u,quality){
 const count=quality==='low'?256:768,scale=count/(2*Math.PI)
 const bytes=new Uint8ClampedArray(count*4),slope=new Float32Array(count)
 const map=new T.DataTexture(new Uint8Array(bytes.buffer),count,1)
 map.wrapS=T.RepeatWrapping
 map.magFilter=map.minFilter=T.LinearFilter
 map.name='Reflected roofline'
 u.roofs={value:map}
 const lots=[]
 let cx=Infinity,cz=Infinity
 function survey(d){
  lots.length=0
  cx=cz=Infinity
  for(const p of d.lots){
   const tower=p.type==='tower',civic=p.type==='monument'
   if(!tower&&!civic&&p.type!=='gate'&&p.type!=='house'&&p.type!=='wall')continue
   const stone=tower||civic||p.type==='wall'
   const roof=civic?(p.landmark==='palace'?53:p.w*.79):p.h??(p.floors||2)*3+2
   const h=p.y+roof
   lots.push({...d.world(p.x,p.z),r:.49*Math.max(p.w,p.d),h,stone})
  }
 }
 function follow(x,z,distance){
  if((cx-x)**2+(cz-z)**2<1.5+distance*distance*.00007)return
  cx=x;cz=z
  bytes.fill(0);slope.fill(0)
  for(const p of lots){
   const dx=p.x-x,dz=p.z-z,r=Math.hypot(dx,dz)
   if(r<24||r>870)continue
   const start=Math.atan2(dz,dx)*scale
   const span=Math.max(.55,Math.atan2(p.r,r)*scale)
   for(let i=Math.floor(start-span);i<=Math.ceil(start+span);i++){
    const k=(i+count)%count
    const t=Math.min(1,Math.abs(i+.5-start)/span)
    const h=p.h*(1-(p.stone?.25:.17)*t*t)
    if(h/r<=slope[k])continue
    slope[k]=h/r
    bytes[4*k]=h*3
    bytes[4*k+1]=r*.29
    bytes[4*k+2]=p.stone?255:0
    bytes[4*k+3]=255*T.MathUtils.smoothstep(r,24,66)
   }
  }
  map.needsUpdate=true
 }
 return {survey,follow}
}

export function harbour(scene,chart,u,quality){
 const roofs=roofline(u,quality)
 const n=quality==='low'?192:384,scale=n/span
 const data=new Uint8ClampedArray(n*n*4)
 const tex=new T.DataTexture(new Uint8Array(data.buffer),n,n)
 tex.name='Pier contact, shelter, height and windows'
 tex.magFilter=tex.minFilter=T.LinearFilter
 const transform=new T.Vector4()
 const lamps=Array.from({length:5},()=>new T.Vector4())
 Object.assign(u,{
  quay:{value:tex},pierBasis:{value:transform},harbourFade:{value:0},lanterns:{value:lamps}
 })
 let current
 // Soft signed distances to the pilings, quay wall and fishing boats.
 function stamp(x,z,w,d,height,wall,glow=0,round=false){
  const x0=Math.max(1,Math.floor(n*.5+scale*(x-w-2))),x1=Math.min(n-2,Math.ceil(n*.5+scale*(x+w+2)))
  const z0=Math.max(1,Math.floor(n*.5+scale*(z-d-2))),z1=Math.min(n-2,Math.ceil(n*.5+scale*(z+d+2)))
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const a=Math.abs((i+.5-n*.5)/scale-x),b=Math.abs((j+.5-n*.5)/scale-z)
   const dist=round?(Math.sqrt((a/w)**2+(b/d)**2)-1)*w:Math.max(a-w,b-d)
   const k=(j*n+i)*4
   if(wall)data[k]=Math.max(data[k],193-dist*221)
   data[k+1]=Math.max(data[k+1],186-dist*121)
   data[k+2]=Math.max(data[k+2],height*9*(1-T.MathUtils.smoothstep(dist,-.15,.68)))
   if(dist<0)data[k+3]=Math.max(data[k+3],glow)
  }
 }
 function bake(port){
  const town=district(chart.source||chart,port)
  roofs.survey(town)
  data.fill(0)
  for(const lamp of lamps)lamp.set(0,0,0,0)
  let next=0
  for(const p of town.decks){
   if(p.type==='walk'){
    // Stone goes down to the bottom, boards stand on legs. What lies askew is
    // stamped as a row of rounds.
    const wall=!/plank|ramp|trestle|steps|boom|slip/.test(p.kind),c=Math.cos(p.a||0),s=Math.sin(p.a||0)
    // Steps are a wall only as far as they are out of the water.
    if(p.end>0&&p.y<0){const d=p.d*p.end/(p.end-p.y);stamp(p.x,p.back+d/2,p.w/2,d/2,p.end*.5,wall)}
    else if(p.round||!p.a)stamp(p.x,p.z,p.w/2,p.d/2,p.y,wall,0,p.round)
    else for(let u=-p.w/2+p.d/2;u<=p.w/2-p.d/2+.1;u+=1)stamp(p.x+c*u,p.z-s*u,p.d/2,p.d/2,p.y,wall,0,true)
    continue
   }
   const pier=p.type==='pier'||p.type==='knee'
   stamp(p.x,p.z,p.w/2,p.d/2,p.y,!pier)
   if(!pier)continue
   for(const t of moorings(p))for(let f=-1;f<=1;f+=2){
    stamp(p.x+f*(p.w/2-.23),p.front-t,.21,.21,p.y+.79,true,0,true)
   }
  }
  for(const b of town.boats){
   const k=(b.rig?.98:.91)+.055*Math.sin(b.phase)
   stamp(b.x+b.side*.12,b.z,k*(b.rig?.94:.69),k*(b.rig?3.78:2.36),.84,true,0,true)
  }
  for(const p of town.lots){
   if(p.type==='fire'&&p.z>0&&next<4)lamps[next++].set(p.x,p.z,p.y+1.6,.73)
   if(p.type==='monument'&&p.landmark==='light')lamps[4].set(p.x,p.z,p.y+15,2.4)
   if(p.type==='house'||p.type==='tower'||p.type==='gate'){
    const h=p.y+(p.h??((p.floors||2)*3+2))
    stamp(p.x,p.z,p.w/2,p.d/2,h,false,154)
   }
  }
  tex.needsUpdate=true
  current=port
  transform.z=Math.cos(town.yaw);transform.w=Math.sin(town.yaw)
 }
 return camera=>{
  const {x,z}=camera.position
  const port=chart.nearest?.(x,z)
  const distance=port?Math.hypot(port.landX-x,port.landZ-z):Infinity
  u.harbourFade.value=0
  if(!(distance<470))return
  if(current!==port){
   // The port streamer owns the survey and the meshes. Also stay dormant
   // in the chart preview and in water-only scenes.
   if(!scene.children.some(o=>o.name===port.name&&o.isGroup))return
   bake(port)
  }
  u.harbourFade.value=1-T.MathUtils.smoothstep(distance,300,470)
  roofs.follow(x,z,distance)
  transform.x=x-port.landX
  transform.y=z-port.landZ
 }
}

export const harbourGLSL=`
 uniform sampler2D quay,roofs;
 uniform vec4 pierBasis,lanterns[5];
 uniform float harbourFade;

 vec2 portDirection(vec2 p){
  return vec2(dot(p,pierBasis.zw),dot(p,vec2(-pierBasis.w,pierBasis.z)));
 }
 vec4 quayAt(vec2 p){
  return texture2D(quay,p/${span.toFixed(1)}+.5);
 }
 vec3 buildings(vec3 mirror,float az,float r,float rise,float grain){
  vec4 roof=texture2D(roofs,vec2(az,.5));
  float h=85.*roof.r,dist=roof.g*(255./.29);
  float height=rise*max(.0,dist-r);
  float side=smoothstep(.0,4.2,h-height)*(1.-smoothstep(dist-7.,dist+4.,r));
  float fog=dist*visibility;
  vec3 wall=mix(vec3(.106,.054,.021),vec3(.211,.176,.114),roof.b);
  float slate=smoothstep(.71,.89,height/max(1.,h));
  vec3 colour=mix(wall,vec3(.028,.047,.089),slate)*(.5+.65*grain)*(.067+.933*day);
  float lamp=smoothstep(.48,.68,grain)*(1.-slate)*smoothstep(.0,3.,height);
  colour+=vec3(.65,.221,.035)*lamp*(1.-.93*day);
  return mix(mirror,colour,roof.a*side*exp(-fog*fog)*harbourFade*.86);
 }
 // Stationary lamp seen in a moving facet, with a much broader vertical
 // lobe. Even the bright reflections break up into individual wavelets.
 float lampLight(vec3 d,vec2 xy,float h){
  vec3 delta=vec3(xy.x,h,xy.y);
  vec3 ray=delta/max(length(delta),.001);
  vec3 miss=d-ray;
  float radius=dot(miss.xz,miss.xz)*390.+miss.y*miss.y*53.;
  return exp(-radius)/(1.+.00039*dot(delta,delta));
 }
 vec3 waterfront(vec3 mirror,vec2 local,vec3 d,float grain){
  vec2 dir=portDirection(d.xz);
  vec2 ray=dir/(.19+abs(d.y));
  float block=0.,glow=0.;
  for(int i=0;i<6;i++){
   float h=.65*exp2(float(i));
   vec4 edifice=quayAt(local+ray*h);
   float y=abs(d.y)*h/(.19+abs(d.y));
   float hit=smoothstep(.0,.91,edifice.b*(255./9.)-y);
   block=max(block,hit);
   glow=max(glow,hit*edifice.a);
  }
  float shine=0.;
  vec3 r=vec3(dir.x,d.y,dir.y);
  for(int i=0;i<5;i++){
   vec4 lamp=lanterns[i];
   shine+=lamp.w*lampLight(r,lamp.xy-local,lamp.z);
  }
  vec3 wood=vec3(.097,.062,.041)*(.24+.76*day)*(.66+.64*grain);
  vec3 colour=mix(mirror,wood,.91*block);
  float light=.23+.77*(1.-day);
  float window=smoothstep(.49,.79,grain)*glow*.21;
  colour+=vec3(1.,.416,.089)*(window+shine*1.65)*light;
  return mix(mirror,colour,harbourFade);
 }
`
