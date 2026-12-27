import * as T from 'three'
import {CELL,LIMIT,SIZE} from '../shared/terrain.js'
import {plans} from '../shared/rules.js'
import {at} from '../shared/foundation.js'

// A single shore-wide distance field for water breaking against moored
// hulls, pier piles and player-built stilts. Repaint on construction, not
// per frame. The open skiff uses a moving, analytic waterline instead.
export function moorings(scene,quality){
 const n=quality==='low'?512:1024
 const data=new Uint8ClampedArray(n*n),step=2*LIMIT/n
 const map=new T.DataTexture(new Uint8Array(data.buffer),n,n,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 function stamp(x,z,r,sdf){
  const row=Math.round((z+LIMIT)/step),col=Math.round((x+LIMIT)/step)
  const radius=Math.ceil((r+1.4)/step)
  for(let j=Math.max(0,row-radius);j<=Math.min(n-1,row+radius);j++){
   for(let i=Math.max(0,col-radius);i<=Math.min(n-1,col+radius);i++){
    const d=sdf((i+.5)*step-LIMIT-x,(j+.5)*step-LIMIT-z)
    data[j*n+i]=Math.max(data[j*n+i],224-d*160)
   }
  }
 }
 const pile=(x,z)=>stamp(x,z,.12,(u,v)=>Math.hypot(u,v)-.12)
 function harbor(){
  for(const obj of scene.children){
   if(obj.name!=='Kingswake ship'&&obj.name!=='pier')continue
   const {x,z}=obj.position,c=Math.cos(obj.rotation.y),s=Math.sin(obj.rotation.y)
   if(obj.name==='pier'){
    for(const u of [-.96,.96])for(const v of [.35,1.75,3.15,4.62])pile(x+u*c+v*s,z-u*s+v*c)
   }else{
    const scale=obj.scale.x
    stamp(x,z,5.56*scale,(dx,dz)=>{
     const u=Math.abs(dx*c-dz*s),v=dx*s+dz*c
     const t=Math.min(1,Math.abs(v)/(5.5*scale))
     // Match the waterline of the lofted ship in boats.js.
     const width=1.2*scale*(v<0?(1-t**2.6)**.8:1-.47*t**2.2)
     return Math.max(u-width,Math.abs(v)-5.48*scale)
    })
   }
  }
 }
 const posts=[]
 let first=true
 function update(builds){
  let index=0,dirty=first
  if(builds)for(const b of builds){
   if(!b.posts||!b.done)continue
   if(posts[index]?.id!==b.id)dirty=true
   posts[index++]=b
  }
  if(!dirty&&index===posts.length)return
  posts.length=index
  first=false
  data.fill(0)
  harbor()
  for(const b of posts){
   const {w,d}=plans[b.kind]
   let k=0
   for(const u of [-w/2+.25,w/2-.25])for(const v of [-d/2+.25,d/2-.25]){
    if(b.posts[k++]<b.y)continue
    const {x,z}=at(b,u,v)
    pile(x,z)
   }
  }
  map.needsUpdate=true
 }
 return {map,update}
}

// A local, damped wave equation. Keep the samples fixed in world space as
// the window follows the player. This lets wakes curl around a turn, run
// into the bank and persist for a few seconds after the boat stops.
export function wakeField(terrain,quality){
 const n=quality==='low'?112:192
 const step=quality==='low'?.15:.1
 const frequency=quality==='low'?20:30
 const size=n*n
 let h=new Float32Array(size),old=new Float32Array(size)
 const foam=new Float32Array(size),wet=new Uint8Array(size)
 const pixels=new Uint8ClampedArray(size*4)
 const texture=new T.DataTexture(new Uint8Array(pixels.buffer),n,n)
 texture.magFilter=texture.minFilter=T.LinearFilter
 const origin=new T.Vector3(-step*.5,-step*.5,1/(n*step))
 const actors=new Map()
 let col=0,row=0,active=0,last=-1,dirty=true

 function scroll(a,dx,dz){
  if(Math.abs(dx)>=n||Math.abs(dz)>=n){a.fill(0);return}
  if(dz>0){a.copyWithin(0,dz*n);a.fill(0,(n-dz)*n)}
  if(dz<0){a.copyWithin(-dz*n,0);a.fill(0,0,-dz*n)}
  if(dx>0)for(let i=0;i<size;i+=n){
   a.copyWithin(i,i+dx,i+n)
   a.fill(0,i+n-dx,i+n)
  }
  if(dx<0)for(let i=0;i<size;i+=n){
   a.copyWithin(i-dx,i,i+n+dx)
   a.fill(0,i,i-dx)
  }
 }

 function follow(x,z){
  const i=Math.round(x/step)-n/2,j=Math.round(z/step)-n/2
  const dx=i-col,dz=j-row
  if(dx||dz){
   scroll(h,dx,dz);scroll(old,dx,dz);scroll(foam,dx,dz)
   col=i;row=j
   origin.set((col-.5)*step,(row-.5)*step,1/(n*step))
   dirty=true
  }
  if(!dirty)return
  dirty=false
  for(let j=0;j<n;j++){
   const z=Math.round(((row+j)*step+LIMIT)/CELL)
   for(let i=0;i<n;i++){
    const x=Math.round(((col+i)*step+LIMIT)/CELL)
    const water=x<0||x>=SIZE||z<0||z>=SIZE||terrain.flood[z*SIZE+x]&1
    wet[j*n+i]=water&&i&&i<n-1&&j&&j<n-1?1:0
   }
  }
 }

 function disturb(x,z,r,strength,froth){
  const cx=x/step-col,cz=z/step-row,s=r/step
  if(cx<s||cz<s||cx>=n-1-s||cz>=n-1-s)return
  active=frequency*4
  for(let j=Math.ceil(cz-s);j<=cz+s;j++)for(let i=Math.ceil(cx-s);i<=cx+s;i++){
   const w=1-((i-cx)**2+(j-cz)**2)/(s*s)
   if(w<0)continue
   const k=j*n+i
   // Push down the centre, raise the rim. Net displacement stays small.
   h[k]+=strength*w*w*(w-.75)
   foam[k]=Math.max(foam[k],froth*w)
  }
 }

 function drive(p,tick){
  const prior=actors.get(p.id)
  const afloat=p.boat||p.y<.01&&p.y> -1.9&&terrain.water(p.x,p.z)
  if(!afloat){actors.delete(p.id);return}
  const travel=prior?Math.hypot(p.x-prior.x,p.z-prior.z):0
  if(!prior||travel>3){
   actors.set(p.id,{x:p.x,z:p.z,tick})
   disturb(p.x,p.z,.48,-.94,.61)
   return
  }
  const power=Math.min(1,travel*frequency/(p.boat?6:2.4))
  if(p.boat){
   const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
   const heave=Math.cos(tick*1.5/frequency)*.023
   for(const side of [-1,1]){
    const ax=side*.41*dz,az=-side*.41*dx
    disturb(p.x+dx*1.22+ax,p.z+dz*1.22+az,.39,-.66*power+heave,.95*power)
    if(power>.025)disturb(p.x-dx*1.34+ax,p.z-dz*1.34+az,.34,.31*power,.64*power)
   }
  }else if(power>.04){
   // Alternating strokes leave a pair of ripples just ahead of a
   // swimmer. Walking in the shallows only disturbs the feet.
   const stroke=tick*6/frequency
   const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
   const reach=.25*Math.sin(stroke)
   disturb(p.x-dz*reach,p.z+dx*reach,.42,-power*.41,.57*power)
   if(p.y<-.28){
    const phase=stroke%Math.PI
    const side=(stroke%(2*Math.PI)>Math.PI?1:-1)*(.39+.18*Math.sin(phase))
    const front=.83-.35*phase
    const push=power*Math.sin(phase)
    disturb(p.x+dx*front-dz*side,p.z+dz*front+dx*side,.32,-.53*push,.57*push)
   }
  }
  prior.x=p.x;prior.z=p.z;prior.tick=tick
 }

 function advance(){
  for(let i=0;i<size;i++){
   if(!wet[i]){old[i]=0;foam[i]=0;continue}
   const laplace=h[i-1]+h[i+1]+h[i-n]+h[i+n]-4*h[i]
   old[i]=h[i]+.945*(h[i]-old[i])+.39*laplace
   foam[i]*=.93
  }
  const next=old;old=h;h=next
  if(!--active){h.fill(0);old.fill(0);foam.fill(0)}
 }

 function upload(){
  for(let i=n+1;i<size-n-1;i++){
   pixels[4*i]=128+670*(h[i-1]-h[i+1])
   pixels[4*i+1]=128+670*(h[i-n]-h[i+n])
   pixels[4*i+2]=foam[i]*255
   pixels[4*i+3]=128+h[i]*705
  }
  texture.needsUpdate=true
 }
 upload()
 return {
  uniforms:{wakeMap:{value:texture},wakeWindow:{value:origin}},
  refresh(){dirty=true},
  rise(x,z,eye){
   if(!active)follow(eye.x,eye.z)
   disturb(x,z,.34,-.73,.21)
  },
  breach(x,z){
   disturb(x,z,.33,-.089,.53)
  },
  update(time,game){
   if(!game?.p)return
   const tick=Math.floor(time*frequency)
   if(last===tick)return
   if(last<0||last>tick||tick-last>frequency){
    h.fill(0);old.fill(0);foam.fill(0);actors.clear()
    active=1;last=tick-1
   }
   const p=game.p
   if(!active&&!actors.size&&!p.boat&&p.y>.05&&game.players?.length<=1){last=tick;return}
   follow(p.x,p.z)
   const draw=active>0
   for(let t=Math.max(tick-2,last+1);t<=tick;t++){
    drive(p,t)
    for(const a of game.players||[])if(a.id!==p.id)drive(a,t)
    if(active)advance()
   }
   for(const [id,state] of actors)if(state.tick!==tick)actors.delete(id)
   if(draw||active)upload()
   last=tick
  }
 }
}

// Small ballistic droplets thrown outward by the moving bow. A single
// points draw uses the same heading and speed as the displaced foam crest.
export function bowSpray(scene,uniforms,quality){
 const count=quality==='low'?60:144
 const seeds=new Float32Array(count*3)
 for(let i=0;i<count;i++){
  seeds[3*i]=i/count
  seeds[3*i+1]=i*.61803%1
  seeds[3*i+2]=i*.41421%1
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
 const spray=new T.Points(geometry,new T.ShaderMaterial({
  name:'Bow spray',transparent:true,depthWrite:false,uniforms,
  vertexShader:`
   uniform float time,speed;
   uniform vec4 skiff;
   varying float opacity;
   void main(){
    vec3 seed=position;
    float t=fract(time*(1.66+.93*seed.z)+seed.x);
    float side=2.*step(.5,seed.y)-1.;
    float energy=1.3+2.*seed.z;
    float age=t*energy*.204;
    float height=max(.0,energy*age-4.905*age*age)*speed;
    vec2 across=vec2(-skiff.w,skiff.z)*side;
    float width=.31+t*speed*(.69+1.26*fract(4.7*seed.y));
    vec2 bow=skiff.xy+skiff.zw*(1.45+seed.z*.36-t*.94);
    vec2 xz=bow+across*width;
    vec4 mv=viewMatrix*vec4(xz.x,height,xz.y,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp((2.2+6.2*seed.x)/max(.1,-mv.z),1.,7.);
    opacity=sin(3.14159*t)*speed*(.41+.48*seed.x);
   }`,
  fragmentShader:`
   uniform float day;
   uniform vec3 radiance;
   varying float opacity;
   void main(){
    vec2 d=(gl_PointCoord-.5)*vec2(1.,.76);
    float fade=1.-smoothstep(.05,.39,length(d));
    vec3 color=vec3(.48,.91,.97)*(.21+.79*day)+radiance*.23;
    gl_FragColor=vec4(color,opacity*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 spray.name='Spray'
 spray.frustumCulled=false
 scene.add(spray)
 let lastTime=-1,x=0,z=0
 return function update(time,game){
  const p=game?.p,dt=time-lastTime
  const moving=p?.boat&&game.mode!=='survey'
  if(!moving||dt>.24||dt<0)uniforms.speed.value=0
  else if(dt>0){
   const speed=Math.hypot(p.x-x,p.z-z)/dt
   uniforms.speed.value=T.MathUtils.damp(uniforms.speed.value,T.MathUtils.smoothstep(speed,.65,6.9),9,dt)
  }
  lastTime=time
  if(p){x=p.x;z=p.z}
  spray.visible=moving&&uniforms.speed.value>.085
 }
}
