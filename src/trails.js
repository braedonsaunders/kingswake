import {bowStrike,wreckWash} from './webgpu/lakeWake.js'
import {wakeMaterial} from './webgpu/waterTrails.js'
import {monsterWash} from './webgpu/monsterWash.js'
import {form} from '../shared/hullDeck.js'
import {hulls} from '../shared/navy.js'
import * as T from 'three/webgpu'

// What every boat leaves behind her. Each remembers where her
// stern has been, so the wash bends the way she came, spreads, and dies away;
// it is drawn from above into two maps of the lake about the eye, a fine one
// and one of the wide water beyond, and the lake itself is raised and whitened
// by them. A rowing boat leaves ripples, a paddle galley two beaten roads.
//
// The maps hold: how much froth, the slope of the water either way, and how
// dark it lies under a hull.
const {sin,cos,min,max,hypot,sqrt,round,abs}=Math
const stations=[0,.035,.085,.16,.29,.5,.77,1],hullRows=stations.length,rows=hullRows+33,spans=[210,1900]
// The same ship can reach us through the helm, the harbour or another
// player's track. All three give us the length and beam, even at a distance.
// The two warships hidden from the shipyard still go to sea.
const shapes=Object.getOwnPropertyNames(hulls).map(id=>{
 const h=hulls[id],{width}=form(id)
 return {length:h.L,beam:h.B,side:stations.map(f=>width(2*f-1)),wheels:!!h.guard}
})
export function makeTrails(renderer,quality,u,wave){
 const low=quality==='low',n=low?512:quality==='high'?1024:768,most=low?14:quality==='high'?44:32
 const film=new T.RenderTarget(n,n*2,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 film.texture.name='Wakes'
 const count=most*rows*2,A=new T.BufferAttribute(new Float32Array(count*4),4),B=new T.BufferAttribute(new Float32Array(count*4),4),C=new T.BufferAttribute(new Float32Array(count*4),4),g=new T.InstancedBufferGeometry()
 const side=new T.BufferAttribute(new Float32Array(count),1),attributes=[A,B,C,side]
 const index=new T.BufferAttribute(new Uint16Array(most*(rows-1)*6),1).setUsage(T.DynamicDrawUsage)
 for(const q of attributes)q.setUsage(T.DynamicDrawUsage)
 g.instanceCount=2
 g.setAttribute('track',A);g.setAttribute('b',B);g.setAttribute('c',C);g.setIndex(index);g.setDrawRange(0,0)
 g.setAttribute('halfWidth',side)
 const m=wakeMaterial()
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false
 const scene=new T.Scene();scene.add(mesh);scene.matrixWorldAutoUpdate=false
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),centre=[new T.Vector2(),new T.Vector2()],windows=[new T.Vector3(0,0,1/spans[0]),new T.Vector3(0,0,1/spans[1])]
 Object.assign(u,{trailMap:{value:film.texture},trailNear:{value:windows[0]},trailFar:{value:windows[1]},trailCount:{value:0}})
 // And whatever rises out of it stirs it in its own way.
 let stirrer
 const wash=()=>stirrer??=monsterWash(scene,m.uniforms.frame)
 let wrecks
 function wreck(q,age,h){
  wrecks??=wreckWash(scene,m.uniforms.frame)
  wrecks.pass(q,age,h)
 }
 const tracks=new Map(),swimmers=new Map(),kept=new T.Color(),spot={};let now=0,wiped=true
 // Every boat says where she is, every frame she is drawn. past(age, out): where
 // she was, for those that go by the clock, so a wake is there from the first.
 function pass(id,x,z,yaw,speed,length,beam,{wheels=0,past,swimmer=false}={}){
  const dx=sin(yaw),dz=-cos(yaw),v=abs(speed),sx=x-dx*length*.5,sz=z-dz*length*.5,life=swimmer?3.2:11+beam*1.05
  let q=tracks.get(id)
  if(!q||q.swimmer!==swimmer||q.length!==length||q.beam!==beam||now-q.seen>.6||hypot(sx-q.sx,sz-q.sz)>max(14,v*1.5)){
   const shape=shapes.find(h=>h.length===length&&h.beam===beam)
   q={id,list:[],s:0,sx,sz,v,shape};tracks.set(id,q)
   if(past&&v>.4)for(let i=22;i>0;i--){
    const age=i*life/23;past(age,spot);const a=spot.x-sin(spot.yaw)*length*.5,b=spot.z+cos(spot.yaw)*length*.5,l=q.list.at(-1)
    if(l&&hypot(a-l.x,b-l.z)>40){q.list.length=0}
    q.s+=l&&q.list.length?hypot(a-l.x,b-l.z):0;q.list.push({x:a,z:b,nx:cos(spot.yaw),nz:sin(spot.yaw),t:now-age,s:q.s,v:abs(spot.speed||0)})
   }
   const l=q.list.at(-1);if(l)q.s+=hypot(sx-l.x,sz-l.z)
  }else q.s+=hypot(sx-q.sx,sz-q.sz)
  Object.assign(q,{x,z,sx,sz,yaw,dx,dz,v,length,beam,life,swimmer,wheels:q.shape?.wheels?1:wheels,seen:now})
  const l=q.list.at(-1),gap=max(swimmer?.23:.5,life*max(v,q.v)/(rows-hullRows-3));q.v+=(v-q.v)*.05
  if(!l||q.s-l.s>=gap||v<.3&&now-l.t>1.5&&q.s-l.s>.05)q.list.push({x:sx,z:sz,nx:cos(yaw),nz:sin(yaw),t:now,s:q.s,v})
  while(q.list.length&&(q.list[0].t<now-life||q.list.length>rows-hullRows))q.list.shift()
 }
 // Use the movement of the body, not the direction of a glance.
 // Smooth the alternating strokes and the last fraction of a network step.
 function swim(id,x,z,t){
  // A fresh stroke record after a jump also starts a fresh strip.
  const last=swimmers.get(id),dt=last?t-last.t:0
  if(!last||dt<0||dt>.3||hypot(x-last.x,z-last.z)>max(.6,dt*9)){
   swimmers.set(id,{x,z,t,vx:0,vz:0})
   return
  }
  if(!dt)return
  const k=1-Math.exp(-dt*7)
  last.vx+=((x-last.x)/dt-last.vx)*k
  last.vz+=((z-last.z)/dt-last.vz)*k
  last.x=x;last.z=z;last.t=t
  const v=hypot(last.vx,last.vz)
  if(v>.34)pass('swim:'+id,x,z,Math.atan2(last.vx,-last.vz),min(6,v),1.62,.52,{swimmer:last})
 }
 const drive=(v,L)=>min(.95,v/sqrt(9.81*L))
 function row(o,x,z,nx,nz,W,d,age,v,q,i=hullRows-1){
  const f=drive(v,q.length)*(q.swimmer?1:1+.43*T.MathUtils.smoothstep(q.d,180,480))
  side.array[o]=side.array[o+1]=q.shape?.side[i]??0
  // The same mode channel marks a kick (-1), a hull (0) or paddle wheels (1).
  for(let e=0;e<2;e++){const k=(e?1:-1)*W,i=o+e;A.setXYZW(i,x+nx*k,z+nz*k,k,d);B.setXYZW(i,age,f,v,q.beam*.5);C.setXYZW(i,q.length,q.swimmer?-1:q.wheels,q.duration,q.slam)}
 }
 const breadth=(d,v,q)=>{const wave=min(26,max(.45,.427*v*v)),open=q.beam*.46+.354*d,reach=q.length*4.5+10;return max(q.beam*1.1+1.5,(d<reach?open+3*(.16+.067*wave+.038*open):q.beam*1.4+3+(q.wheels?6:0)))}
 function update(t,eye){
  const dt=max(0,t-now)
  now=t;const list=[]
  for(const [id,s] of swimmers)if(t-s.t>.3||t<s.t-1)swimmers.delete(id)
  for(const [id,q] of tracks){if(t-q.seen>(q.swimmer?q.life:.7)||t<q.seen-1){tracks.delete(id);continue}q.d=hypot(q.x-eye.x,q.z-eye.z);if(q.d<(q.swimmer?85:spans[1]*.56))list.push(q)}
  list.sort((a,b)=>a.d-b.d);list.length=min(list.length,most)
  for(const [i,span] of spans.entries()){const s=span/n*(i?8:4),c=centre[i].set(round(eye.x/s)*s,round(eye.z/s)*s);windows[i].set((eye.x-c.x)/span+.5,(eye.z-c.y)/span+.5,1/span)}
  const ox=round(eye.x/64)*64,oz=round(eye.z/64)*64
  const boil=wrecks?.flush(ox,oz),stirred=stirrer?.flush(ox,oz)
  u.trailCount.value=list.length+(boil?1:0)+(stirred?1:0)
  if(!u.trailCount.value){if(wiped)return list;wiped=true}else wiped=false
  // Pack just the strips in the water. A moored fleet used to send
  // 33 extra rows per hull, folded onto the last one at the rudder.
  let o=0,count=0
  for(const q of list){
   const hit=!q.swimmer&&q.d<125?bowStrike(wave,q.x,q.z,q.yaw,q.v,q.length,t):0
   q.slam=max(hit,(q.slam||0)*Math.exp(-dt*4))
   // A boat coming into sight can have only a few seconds of track.
   // Fade to the oldest position we have, or the wash ends square.
   q.duration=q.list.length?min(q.life,max(.001,t-q.list[0].t)):q.life
   const start=o,bx=q.x+q.dx*q.length*.5-ox,bz=q.z+q.dz*q.length*.5-oz,nx=cos(q.yaw),nz=sin(q.yaw)
   const age=q.swimmer?max(0,t-q.seen):0
   for(let i=0;i<hullRows;i++){const d=q.length*stations[i];row(o,bx-q.dx*d,bz-q.dz*d,nx,nz,breadth(d,q.v,q),d,age,q.v,q,i);o+=2}
   for(let i=q.list.length-1;i>=0;i--){const l=q.list[i],d=q.length+q.s-l.s;if(q.s-l.s<.02)continue;row(o,l.x-ox,l.z-oz,l.nx,l.nz,breadth(d,l.v,q),d,t-l.t,l.v,q);o+=2}
   for(let a=start;a<o-2;a+=2){
    index.setXYZ(count,a,a+2,a+1)
    index.setXYZ(count+3,a+1,a+2,a+3)
    count+=6
   }
  }
  for(const a of attributes){a.clearUpdateRanges();a.addUpdateRange(0,o*a.itemSize);a.needsUpdate=true}
  index.clearUpdateRanges();index.addUpdateRange(0,count);index.needsUpdate=true
  g.setDrawRange(0,count)
  const was=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear;renderer.getClearColor(kept)
  // Clear on load so the two maps need just one render pass.
  renderer.autoClear=true;renderer.setClearColor(0,0)
  renderer.setRenderTarget(film)
  if(u.trailCount.value){
   for(let i=0;i<2;i++)m.uniforms.frame.array[i].set(centre[i].x-ox,centre[i].y-oz,1/spans[i],spans[i]/n)
   m.uniforms.grain.value.set((ox%512+512)%512,(oz%512+512)%512)
   renderer.render(scene,camera)
  }else renderer.clear(true,false,false)
  renderer.setRenderTarget(was);renderer.setClearColor(kept,alpha);renderer.autoClear=auto
  return list
 }
 return {pass,swim,wreck,wash,update,clear(){tracks.clear();swimmers.clear();wrecks?.flush(0,0)},tracks,film}
}
