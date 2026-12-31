// What every lantern and fire does to the street around it. All of them, not
// only the nearest: their light is gathered into one small map of the ground
// about the eye, and a coarser one of the country beyond, and any surface can
// then ask how much reaches it and from which way. Houses stand in the way of
// it, so a lit door throws its shape across the quay.
//
// Each cell holds the light, the light times the way to it across the ground,
// and the light times how high it hangs. One fetch gives back a brightness, a
// direction and a distance.
import * as T from 'three'
import {deep,lampMap,lampSize as N,setLamps,setMover,movers} from './webgpu/light.js'
import {gatherWonders} from './webgpu/wonders.js'
import {nearbyLamps} from './webgpu/lightLamps.js'
import {fires,fireRevision} from './flames.js'
import {glow} from './throng.js'
import {burning} from './lamplit.js'
const {min,max,hypot,floor,ceil,abs,sqrt,cos,sin,round}=Math
const soft=1.3,levels=[{cell:.5,row:0,walls:true},{cell:2,row:N,walls:false}]
export const strength=halo=>min(150,3.3*halo*halo)
export function makeLampfield(g){
 const nearby=nearbyLamps(g)
 const field=levels.map(()=>new Float32Array(N*N*4)),shut=new Uint8Array(N*N),shown=lampMap.image.data,out=new Uint16Array(N*N*8)
 // The map is drawn out of sight and changed over whole, together with the
 // place it was drawn for: a new map read as if it lay where the old one did
 // puts a whole town's light in the wrong streets for one frame.
 let lastX=0,lastZ=0,vx=0,vz=0,lastAt=0
 let dusk=0,off=false,took=0,runs=0,centre=null,job=null,known=[],revision=-1,next=0,ready=false,first=true
 const seen=new WeakMap(),v=new T.Vector3()
 // Every light standing still within reach of the eye, in world metres.
 function gather(ex,ez,reach){
  const list=[]
  for(const m of fires()){
   if(m.userData.moves||!m.geometry?.attributes?.site)continue
   let root=m,on=m.visible,afloat=false;while(root.parent){root=root.parent;if(!root.visible)on=false;if(root.userData.adrift)afloat=true}
   if(!root.isScene||!on||afloat||root!==g.scenery)continue
   const {array:s}=m.geometry.attributes.site,{array:h}=m.geometry.attributes.habit,e=m.matrixWorld.elements
   // A lamp on a boat goes about. Those are not for a map that is drawn once.
   const was=seen.get(m)||[e[12],e[14],0];seen.set(m,was)
   if(hypot(was[0]-e[12],was[1]-e[14])>.4){was[0]=e[12];was[1]=e[14];was[2]++}
   if(was[2]>2)continue
   for(let i=0;i<h.length;i+=4)if(h[i]===4){
    v.set(s[i],s[i+1],s[i+2]).applyMatrix4(m.matrixWorld);const w=s[i+3];if(w>16||abs(v.x-ex)>reach||abs(v.z-ez)>reach)continue
    // One that nobody has lit yet throws no light.
    if(w<3.2&&burning(v.x,v.z)<.5)continue
    list.push({x:v.x,y:v.y,z:v.z,I:strength(w)})
   }
  }
  gatherWonders(g,list,ex,ez,reach)
  return list
 }
 // Whatever is solid from the ground to over a lantern's head.
 function* raise(cx,cz){
  shut.fill(0)
  const half=N*.25,x0=cx-half,z0=cz-half
  const slab=(D,x,z,w,d,a=0,round=0)=>{
   const p=D.world(x,z),t=-D.yaw-a,c=cos(t),s=sin(t),r=hypot(w,d)/2+.3
   for(let j=max(0,floor((p.z-r-z0)*2));j<=min(N-1,ceil((p.z+r-z0)*2));j++)for(let i=max(0,floor((p.x-r-x0)*2));i<=min(N-1,ceil((p.x+r-x0)*2));i++){
    const dx=x0+i*.5+.25-p.x,dz=z0+j*.5+.25-p.z,u=dx*c-dz*s,q=dx*s+dz*c
    if(round?hypot(u,q)<w/2:abs(u)<w/2&&abs(q)<d/2)shut[j*N+i]=1
   }
  }
  for(const D of g.towns?.plans?.()||[]){
   const o=D.world(0,-60);if(hypot(o.x-cx,o.z-cz)>half+330)continue
   for(const l of D.lots){
    if(l.inside){
     const X=l.w/2,Z=l.d/2,q=l.inside.door/2
     for(const f of [-1,1]){slab(D,l.x+f*(X-.2),l.z,.6,l.d);slab(D,l.x+f*(X+q)/2,l.z+Z-.1,X-q,.6)}
     slab(D,l.x,l.z-Z+.2,l.w,.6)
    }else if(l.type==='house')slab(D,l.x,l.z,l.w,l.d,l.a||0)
    else if(l.type==='wall')slab(D,l.x,l.z,l.w,max(.8,l.d),l.a||0)
    else if(l.type==='tower')slab(D,l.x,l.z,(l.rad||l.w/2)*2,(l.rad||l.w/2)*2,0,1)
    else if(l.type==='gate')for(const f of [-1,1])slab(D,l.x+f*(l.opening+l.w)/4,l.z,(l.w-l.opening)/2,3.4,l.a||0)
   }
   yield
  }
  for(const D of g.holds?.walls?.()||[]){for(const l of D.lots)slab(D,l.x,l.z,l.w,l.d,l.a||0);yield}
 }
 const open=(x,z,tx,tz)=>{
  // In cells. The last metre belongs to the wall being lit, the first to the bracket.
  const dx=tx-x,dz=tz-z,d=hypot(dx,dz),n=ceil(d);if(n<4)return 1
  const sx=dx/n,sz=dz/n;let free=!shut[(z|0)*N+(x|0)],k=1
  for(let i=1;i<n-2;i++){
   const a=(z+sz*i|0)*N+(x+sx*i|0)
   if(shut[a]){if(free||i>3){k-=.5;if(k<=0)return 0}}else free=true
  }
  return k
 }
 // What a lamp hangs over: the ground, or the floor of the room it is in.
 const under=(l,rooms)=>{
  for(const q of rooms){const dx=l.x-q.x,dz=l.z-q.z,c=cos(q.a),s=sin(q.a);if(l.y>q.y0&&abs(dx*c-dz*s)<q.w&&abs(dx*s+dz*c)<q.d)return q.y0}
  return g.shore?max(0,g.shore.height(l.x,l.z)):0
 }
 function* spread(level,list,cx,cz){
  const rooms=g.towns?.rooms?.({x:cx,z:cz})||[]
  const {cell,walls}=levels[level],f=field[level],half=N*cell/2,x0=cx-half,z0=cz-half;f.fill(0)
  let work=0
  for(const l of list){
   if(l.y-under(l,rooms)>9)continue
   const R=min(24,sqrt(l.I/.09)),px=(l.x-x0)/cell,pz=(l.z-z0)/cell,r=R/cell
   if(px<-r||pz<-r||px>N+r||pz>N+r)continue
   const inside=px>=0&&pz>=0&&px<N&&pz<N
   for(let j=max(0,ceil(pz-r));j<=min(N-1,floor(pz+r));j++)for(let i=max(0,ceil(px-r));i<=min(N-1,floor(px+r));i++){
    const dx=(px-i-.5)*cell,dz=(pz-j-.5)*cell,q=dx*dx+dz*dz,k=q/(R*R);if(k>=1)continue
    const see=walls&&inside?open(px,pz,i+.5,j+.5):walls?1:.8;if(!see)continue
    const w=l.I/(q+soft)*(1-k)*(1-k)*see,a=(j*N+i)*4;f[a]+=w;f[a+1]+=w*dx;f[a+2]+=w*dz;f[a+3]+=w*l.y;work++
   }
   if(work>5000){work=0;yield}
  }
 }
 const half=T.DataUtils.toHalfFloat
 function* write(level){
  // A tent over each cell and its neighbours takes the steps out of the shadows.
  const f=field[level],at=levels[level].row*N*4,K=[1,2,1]
  for(let j=0;j<N;j++){
   for(let i=0;i<N;i++){
    const o=(j*N+i)*4
    let any=f[o]
    if(level||!i||!j||i===N-1||j===N-1){for(let c=0;c<4;c++)out[at+o+c]=any?half(f[o+c]):0;continue}
    any+=f[o-4]+f[o+4]+f[o-N*4]+f[o+N*4]
    if(!any){out[at+o]=out[at+o+1]=out[at+o+2]=out[at+o+3]=0;continue}
    for(let c=0;c<4;c++){let s=0;for(let b=-1;b<2;b++){const r=o+b*N*4+c;s+=K[b+1]*(f[r-4]+2*f[r]+f[r+4])}out[at+o+c]=half(s/16)}
   }
   if(j%24===23)yield
  }
 }
 function* build(x,z,list){
  yield* raise(x,z);yield* spread(0,list,x,z);yield* spread(1,list,x,z);yield* write(0);yield* write(1)
 }
 const going=[];glow.add=(x,y,z,I)=>going.push({x,y,z,I})
 return {
  // A light that goes about: a watchman's lantern, a lamp on a boat.
  // day: how much of it is still worth having under a roof at noon.
  move(x,y,z,I,day=0,beam){going.push({x,y,z,I,day,beam})},
  set off(v){off=v},get ready(){return ready},
  // How much the map shines just now, and whether a flame standing here is on it.
  // A lamp that is needs no light of its own: it would brighten as one came near.
  get dark(){return off||!ready?0:dusk},
  lit(x,y,z){for(const l of known)if(abs(l.x-x)<2.6&&abs(l.z-z)<2.6&&abs(l.y-y)<3)return true;return false},
  info:()=>({centre,n:known.length,busy:!!job,took,runs,clustered:nearby?.clusters.lights.length||0,shadows:nearby?.shadows.active||0}),
  // Below ground it is always dark, whatever the hour, and what stands there is
  // lit by the same torches as the rock beside it and as strongly.
  update(eye,day,indoors,under=0){
   if(off)return setLamps()
   deep.value=under
   const night=min(1,max(0,1-day))**1.6,dark=dusk=night+(.55-night)*under,want=dark>.004||indoors
   if(going.length>movers)going.sort((a,b)=>hypot(a.x-eye.x,a.z-eye.z)-hypot(b.x-eye.x,b.z-eye.z))
   for(let i=0;i<movers;i++){const q=going[i];setMover(i,q?.x||0,q?.y||0,q?.z||0,q?q.I*max(dark,q.day||0):0,q?.beam)}
   const n=min(going.length,movers);going.length=0
   if(want)work(eye)
   nearby?.update(eye,known,want&&ready)
   setLamps(ready?centre.x:1e6,ready?centre.z:1e6,ready?dark:0,n)
  }
 }
 // How fast the eye is going: a map for somebody in the air is drawn for where they will be.
 function work(eye){
   const dt=g.clock-lastAt,X=eye.x-lastX,Z=eye.z-lastZ;lastX=eye.x;lastZ=eye.z;lastAt=g.clock
   // After a time jump the next refresh can still be scheduled for
   // the port we left. Discard its unfinished map before gathering again.
   if(dt<0){next=-Infinity;job=null;centre=null;ready=false}
   if(dt>0&&dt<.2&&hypot(X,Z)<dt*900){const k=min(1,dt*4);vx+=(X/dt-vx)*k;vz+=(Z/dt-vz)*k}else vx=vz=0
   const fast=hypot(vx,vz),lead=fast>12?min(.45,26/fast):0,ex=eye.x+vx*lead,ez=eye.z+vz*lead
   // A room may finish loading after the eye arrives and the clock
   // stops. Include the new lamps even while time stands still.
   if(!job&&(g.clock>next||first||dt===0&&revision!==fireRevision)){
    revision=fireRevision
    next=g.clock+(fast>12?.1:.6)
    const x=round(ex/8)*8,z=round(ez/8)*8,far=!centre||hypot(centre.x-ex,centre.z-ez)>22,to=far?{x,z}:centre
    const list=gather(to.x,to.z,N+24),same=known.length===list.length&&list.every((l,i)=>{const k=known[i];return abs(l.x-k.x)+abs(l.y-k.y)+abs(l.z-k.z)<.7&&l.I===k.I})
    if(far||!same){known=list;job={to,run:build(to.x,to.z,list),ms:0}}
   }
   if(job){
    const t=performance.now(),room=first?60:1.6
    const j=job;do if(job.run.next().done){took=j.ms;runs++;centre=job.to;job=null;ready=true;first=false;shown.set(out);lampMap.needsUpdate=true;break}while(performance.now()-t<room)
    j.ms+=performance.now()-t;if(!job)took=j.ms
   }
 }
}
