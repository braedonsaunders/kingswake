// Daily rounds for roadside keepers and landmark residents. Every position,
// heading and pose is a pure function of lake time so server and client agree
// without sending motion over the wire.
import {streetTime,stopped} from './rounds.js'
import {reactionAt} from './citizens.js'
import {isNight} from './talk.js'
import {boathouse as B,fry,dockTop,lodge} from './siteCamp.js'
import {hall,fountain} from './siteHaven.js'
import {stand} from './archery.js'
import {pavilion as P} from './siteArchery.js'
import {stage as S} from './siteMusic.js'
import {tower as K,basins as wasiBasins} from './sitesEast.js'
import {stand as lift,barge} from './siteBalloons.js'
import {stable,garage,hangarPlan,house as homeHouse,pot,posting} from './wayPlans.js'

const {sin,cos,atan2,hypot,abs,min,max,floor,ceil,round,PI}=Math,tau=2*PI
export const DAY=2400
const face=(x,z,tx,tz)=>atan2(tx-x,tz-z)
const hSeed=str=>{let n=2166136261;for(let i=0;i<str.length;i++)n=Math.imul(n^str.charCodeAt(i),16777619);return (n>>>0)%65521}
const rnd=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}
const wrap=a=>atan2(sin(a),cos(a))

// Floor evaluation matching shared/sites.js so elevated decks, porches and
// ramps resolve cleanly without a circular import.
function level(f,x,z,y){
 if(f.r){
  const a=x-f.x,b=z-f.z,d=hypot(a,b)
  if(d>f.r||d<(f.hole||0))return -Infinity
  if(f.turns){
   const t=((atan2(a,b)*(f.hand||1)-(f.from||0))/tau%1+1)%1
   let k=floor((y-f.y)/f.rise-t)
   k=max(0,min(k,ceil(f.turns)-1))
   return t+k>f.turns?-Infinity:f.y+(t+k)*f.rise
  }
  if(f.arc){
   const t=((atan2(a,b)-f.arc[0])%tau+tau)%tau
   if(t>f.arc[1])return -Infinity
   return f.to===undefined?f.y:f.y+(f.to-f.y)*t/f.arc[1]
  }
  return f.y
 }
 const c=f.a?cos(f.a):1,n=f.a?sin(f.a):0,dx=x-f.x,dz=z-f.z,u=c*dx-n*dz,v=n*dx+c*dz
 if(abs(u)>f.w/2||abs(v)>f.d/2)return -Infinity
 return f.to===undefined?f.y:f.y+(f.to-f.y)*(v/f.d+.5)
}
export function floorLocal(site,x,z,refY=0,step=.68){
 let best=-Infinity
 for(const f of site.floors||[]){
  const h=level(f,x,z,refY+step)
  if(h<=refY+step&&h>best)best=h
 }
 return best
}

// Low roofs, tents, awnings and porches in site-local space. Each entry returns
// the underside ceiling height in site-local y (above s.y) if (x,z) lies under it.
export function siteCanopies(site){
 const out=[]
 if(site.land?.big){
  if(site.awning)out.push({name:'awning',x:site.counter,z:3.6,w:3.86,d:2.9,h:(u,v)=>abs(v)>1.28?2.19:2.86-abs(v)/1.38*.49})
  const k=site.land.kind
  if(['office','depot'].includes(k))out.push({name:'lean',x:5.3,z:-3.6,w:6.36,d:3.46,h:u=>2.99-u/3.18*.3})
  else if(['smithy','inn','sugar'].includes(k))out.push({name:'lean',x:5.3,z:-3.6,w:6.2,d:3.2,h:u=>2.99-u/3.1*.4})
  if(site.house){const H=site.house;out.push({name:'house',x:H.x,z:H.z,w:H.w,d:H.d,h:()=>H.y+H.h-.08})}
 }else if(site.build==='livery'){
  const L=stable.lean
  out.push({name:'leanto',x:(L.x0+L.x1)/2,z:(L.z0+L.z1)/2,w:L.x1-L.x0+.8,d:L.z1-L.z0+.8,h:u=>3.45-u*.085})
  out.push({name:'barn',x:stable.x,z:stable.z,w:stable.w,d:stable.d,h:()=>3.34})
 }else if(site.build==='motor'){
  out.push({name:'garage',x:garage.x,z:garage.z,w:garage.w,d:garage.d,h:()=>garage.h-.16})
 }else if(site.build==='hangar'){
  out.push({name:'hangar',x:hangarPlan.x,z:hangarPlan.z,w:hangarPlan.w,d:hangarPlan.d,h:()=>hangarPlan.h-.2})
 }else if(site.build==='homestead'){
  const H={...homeHouse,...site.house}
  out.push({name:'porch',x:H.x,z:H.z+H.d/2+H.porch/2,w:H.w,d:H.porch,h:()=>H.y+2.32})
  if(site.lean)out.push({name:'leanto',x:site.lean.x,z:site.lean.z-.6,w:4.4,d:6.2,h:(_,v)=>2.75+v*.15})
 }else if(site.build==='limekiln'){
  out.push({name:'shed',x:2.6,z:-4.4,w:5.6,d:4.8,h:(_,v)=>3.08+v*.14})
 }else if(site.build==='posthouse'){
  const H=posting
  out.push({name:'porch',x:H.x,z:H.z+H.d/2+H.porch/2,w:H.w,d:H.porch,h:()=>H.y+2.3})
  out.push({name:'arch',x:H.shed.x,z:H.shed.z,w:H.shed.w,d:H.shed.d,h:()=>3.35})
 }else if(site.id==='mine'){
  // A-frame tent at (-8.6, 22.6, a: 0.7) is purely visual and has no solid.
  out.push({name:'tent',x:-8.6,z:22.6,a:.7,w:2.3,d:2.9,h:u=>3+max(0,1.9*(1-abs(u)/1.15))})
 }else if(site.id==='brigade'){
  out.push({name:'tent',x:9,z:-6.4,a:-.3,w:3.2,d:3.4,h:u=>1.9+max(0,2.3*(1-abs(u)/1.6))})
 }else if(site.id==='music'){
  for(const f of [-1,1])out.push({name:'stall',x:f*19,z:-16.4,a:f*-.5,w:4.8,d:4.2,h:(_,v)=>2.6+(v>1.55?2.04:2.55-abs(v)*.18)})
 }else if(site.id==='fleche'){
  out.push({name:'pavilion',x:P.x,z:P.z,r:P.r+.15,h:d=>1.3+(d>P.r-.22?2.05:2.35+max(0,1-d/P.r)*2)})
 }else if(site.build==='balloon'){
  out.push({name:'awning',x:-4.6,z:26.2,w:3.1,d:3.6,h:(_,v)=>barge.y+(v<-1.6?1.87:2.2+(v+1.75)/3.5*.42)})
 }else if(site.id==='camp'){
  out.push({name:'lodge',x:lodge.x,z:lodge.z,w:lodge.w,d:lodge.d,h:()=>lodge.y+3.2})
  out.push({name:'porch',x:0,z:lodge.z+lodge.d/2+1.5,w:lodge.w,d:3,h:()=>lodge.y+2.5})
  out.push({name:'boathouse',x:B.x,z:B.z,w:B.w,d:B.d,h:()=>B.y+3.6})
 }else if(site.id==='gullrock'){
  out.push({name:'tower',x:0,z:0,r:4.2,h:()=>K.floor+3.4})
 }
 return out
}

// Minimum overhead clearance (metres above footY) at site-local (x, z).
export function headroomAt(site,x,z,footY){
 let best=Infinity
 for(const c of siteCanopies(site)){
  if(c.r){
   const d=hypot(x-c.x,z-c.z)
   if(d<=c.r)best=min(best,c.h(d)-footY)
  }else{
   const ca=c.a?cos(c.a):1,na=c.a?sin(c.a):0,dx=x-c.x,dz=z-c.z,u=ca*dx-na*dz,v=na*dx+ca*dz
   if(abs(u)<=c.w/2&&abs(v)<=c.d/2)best=min(best,c.h(u,v)-footY)
  }
 }
 return best
}

// Extra obstacles not represented in site.solids (visual props, fires, water
// basins, tents, closed pavilion canvas, interior furniture).
export function siteObstacles(site){
 const out=[]
 if(site.id==='mine'){
  out.push({x:-8.6,z:22.6,a:.7,w:2.3,d:2.9,y:2,top:5.5})
  out.push({x:-7,z:27,r:.9,y:2,top:4.5},{x:0,z:29.6,w:1.3,d:1.6,y:2,top:4.5},{x:0,z:15.4,w:1.3,d:1.6,y:2,top:4.5})
  out.push({x:4.4,z:22.4,r:.6,y:2,top:4.5},{x:5.2,z:23.3,r:.7,y:2,top:4.5},{x:7.6,z:27,r:2.9,y:2,top:5.5})
 }else if(site.id==='fleche'){
  // Circular pavilion canvas wall is closed except i in [6..9], rotated +.2.
  out.push({x:P.x,z:P.z,ring:P.r-.05,t:.32,y:0,top:4,gaps:[[PI+.2,.78]]})
 }else if(site.id==='wasi'){
  for(const o of wasiBasins)out.push({x:o.x,z:o.z,r:o.r+.7,y:9,top:14})
  out.push({x:-11,z:-22,r:.9,y:9,top:14},{x:-12.9,z:-26,w:3.4,d:.6,y:9,top:14},{x:-10.4,z:-16.4,r:.4,y:9,top:14})
  out.push({x:0,z:-22,w:7.5,d:44,y:8,top:14})
 }else if(site.id==='brigade'){
  out.push({x:0,z:3,r:1.25,y:0,top:4},{x:-1.8,z:.4,r:.6,y:0,top:4},{x:2.6,z:1,r:.6,y:0,top:4},{x:-3.1,z:1.6,r:.6,y:0,top:4},{x:-2.6,z:6,r:.6,y:0,top:4},{x:-1.6,z:6.6,r:.6,y:0,top:4},{x:1.2,z:6.6,r:.6,y:0,top:4})
 }else if(site.id==='duchesnay'){
  out.push({x:11.6,z:10.8,r:.55,y:0,top:5},{x:12.35,z:13.5,r:1.15,y:0,top:5},{x:0,z:.8,r:8.4,y:0,top:5})
 }else if(site.id==='sturgeon'){
  out.push({x:7.4,z:6.6,r:1.05,y:0,top:4},{x:4.2,z:7.4,r:.45,y:0,top:4},{x:12.8,z:5,r:.9,y:0,top:4})
 }else if(site.id==='gullrock'){
  out.push({x:.4,z:-2.55,r:.75,y:3,top:5},{x:-.7,z:-2.4,r:.42,y:3,top:5},{x:1.4,z:-2,r:.45,y:3,top:5},{x:2.5,z:7.2,r:.5,y:2.8,top:5.5})
 }else if(site.id==='camp'){
  out.push({x:fry.x-1.6,z:fry.z+3.4,r:.6,y:-1,top:3},{x:fry.x+1.2,z:fry.z+3.2,r:.6,y:-1,top:3})
  out.push({x:5.2,z:-29.95,r:.6,y:0,top:3},{x:2.2,z:-36.2,r:.6,y:0,top:3})
  // Water slip inside boathouse
  out.push({x:B.x,z:B.z+2,w:B.slip-.7,d:B.d-4,y:-2,top:2})
 }else if(site.build==='homestead'){
  if(site.garden)out.push({x:site.garden[0],z:site.garden[1],w:6.2,d:5,y:0,top:2})
  if(site.line_)out.push({x:site.line_[0],z:site.line_[1],w:.9,d:4.9,y:0,top:2.5})
  if(site.stack)out.push({x:site.stack[0]+2.6,z:site.stack[1]+1.4,r:.65,y:0,top:2})
 }else if(site.build==='limekiln'){
  out.push({x:pot.x,z:pot.z+pot.r+.1,r:.7,y:0,top:2},{x:2.6,z:-3.6,r:1.4,y:0,top:2},{x:8.8,z:-3,w:.9,d:1.8,y:0,top:2})
 }else if(site.build==='posthouse'){
  const H=posting
  out.push({x:H.x+4.1,z:H.z+H.d/2+.42,r:.42,y:0,top:2.5},{x:H.x-1.2,z:H.z+H.d/2+.45,r:.42,y:0,top:2},{x:-1.7,z:6.4,w:3.1,d:.4,y:0,top:2})
 }else if(site.build==='motor'){
  out.push({x:-.75,z:1.75,w:2.1,d:.52,y:0,top:1.2})
 }else if(site.build==='balloon'){
  out.push({x:4.9,z:20.6,r:.7,y:0,top:2.5},{x:0,z:22,r:2.1,y:0,top:3})
 }
 return out
}

function hitsShape(o,x,z,girth){
 if(o.ring){
  const a=x-(o.x||0),b=z-(o.z||0),d=hypot(a,b)
  if(abs(d-o.ring)>(o.t||.5)/2+girth)return false
  if(!o.gaps)return true
  const t=atan2(a,b)
  for(const [at,half] of o.gaps){
   const off=abs(((t-at+PI)%tau+tau)%tau-PI)
   if(off<half-girth/max(.1,d))return false
  }
  return true
 }
 if(o.r)return hypot(x-(o.x||0),z-(o.z||0))<o.r+girth
 const c=o.a?cos(o.a):1,n=o.a?sin(o.a):0,dx=x-(o.x||0),dz=z-(o.z||0)
 return abs(c*dx-n*dz)<o.w/2+girth&&abs(n*dx+c*dz)<o.d/2+girth
}

export function localBlocked(site,x,z,y=0,pad=.34,extra=null){
 const solids=site.solids||[]
 for(const o of solids){
  if(o.lock)continue
  if(y+1.7<(o.y||0)||y+.62>(o.top??3))continue
  if(hitsShape(o,x,z,pad))return true
 }
 if(extra)for(const o of extra){
  if(y+1.7<(o.y||0)||y+.62>(o.top??3))continue
  if(hitsShape(o,x,z,pad))return true
 }
 if(headroomAt(site,x,z,y)<1.82)return true
 return false
}

// Straight segment check and local 2D A* fallback in site-local space.
function segClear(site,ax,az,ay,bx,bz,by,pad,extra,bounds){
 const L=hypot(bx-ax,bz-az),n=max(2,ceil(L/.25))
 for(let i=1;i<n;i++){
  const u=i/n,x=ax+(bx-ax)*u,z=az+(bz-az)*u,y=ay+(by-ay)*u
  if(bounds&&!bounds(x,z))return false
  if(localBlocked(site,x,z,y,pad,extra))return false
 }
 return true
}

function astar(site,ax,az,ay,bx,bz,by,pad,extra,bounds){
 const step=.45,midY=(ay+by)/2
 const minX=min(ax,bx)-8,maxX=max(ax,bx)+8,minZ=min(az,bz)-8,maxZ=max(az,bz)+8
 const W=ceil((maxX-minX)/step)+1,H=ceil((maxZ-minZ)/step)+1
 if(W*H>16000)return [[ax,az,ay],[bx,bz,by]]
 const toI=x=>max(0,min(W-1,round((x-minX)/step))),toJ=z=>max(0,min(H-1,round((z-minZ)/step)))
 const sx=toI(ax),sz=toJ(az),gx=toI(bx),gz=toJ(bz)
 const key=(i,j)=>i+j*W,openCell=new Int8Array(W*H)
 const pass=(i,j)=>{
  if(i<0||i>=W||j<0||j>=H)return false
  const k=key(i,j);if(openCell[k])return openCell[k]>0
  const x=minX+i*step,z=minZ+j*step
  const ok=(!bounds||bounds(x,z))&&!localBlocked(site,x,z,midY,pad,extra)
  openCell[k]=ok?1:-1;return ok
 }
 const findNear=(ci,cj)=>{
  if(pass(ci,cj))return [ci,cj]
  for(let r=1;r<=4;r++)for(let di=-r;di<=r;di++)for(let dj=-r;dj<=r;dj++)if(abs(di)===r||abs(dj)===r)if(pass(ci+di,cj+dj))return [ci+di,cj+dj]
  return [ci,cj]
 }
 const [si,sj]=findNear(sx,sz),[gi,gj]=findNear(gx,gz)
 const start=key(si,sj),goal=key(gi,gj)
 const gScore=new Float32Array(W*H).fill(1e9),parent=new Int32Array(W*H).fill(-1),closed=new Uint8Array(W*H)
 const heapF=[],heapK=[]
 const push=(f,k)=>{let i=heapK.length;heapF.push(f);heapK.push(k);while(i){const p=(i-1)>>1;if(heapF[p]<=f)break;heapF[i]=heapF[p];heapK[i]=heapK[p];i=p}heapF[i]=f;heapK[i]=k}
 const pop=()=>{const top=heapK[0],f=heapF.pop(),k=heapK.pop();if(heapK.length){let i=0;for(;;){let c=2*i+1;if(c>=heapK.length)break;if(c+1<heapK.length&&heapF[c+1]<heapF[c])c++;if(heapF[c]>=f)break;heapF[i]=heapF[c];heapK[i]=heapK[c];i=c}heapF[i]=f;heapK[i]=k}return top}
 gScore[start]=0;push(hypot(gi-si,gj-sj),start)
 let found=false,iter=0
 while(heapK.length&&iter++<4500){
  const cur=pop();if(closed[cur])continue;closed[cur]=1
  if(cur===goal){found=true;break}
  const ci=cur%W,cj=floor(cur/W),cg=gScore[cur]
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   if(!di&&!dj)continue
   const ni=ci+di,nj=cj+dj;if(!pass(ni,nj))continue
   if(di&&dj&&(!pass(ci+di,cj)||!pass(ci,cj+dj)))continue
   const nk=key(ni,nj),ng=cg+(di&&dj?1.414:1)
   if(ng<gScore[nk]-1e-4){gScore[nk]=ng;parent[nk]=cur;push(ng+hypot(gi-ni,gj-nj),nk)}
  }
 }
 if(!found)return [[ax,az,ay],[bx,bz,by]]
 const raw=[];for(let k=goal;k>=0;k=parent[k])raw.push([minX+(k%W)*step,minZ+floor(k/W)*step])
 raw.reverse()
 // Pull straight where unobstructed, preserving exact endpoints.
 const line=[[ax,az,ay]]
 const pts=[[ax,az],...raw.slice(1,-1),[bx,bz]]
 let i=0
 while(i<pts.length-1){
  let j=pts.length-1
  for(;j>i+1;j--)if(segClear(site,pts[i][0],pts[i][1],midY,pts[j][0],pts[j][1],midY,pad,extra,bounds))break
  i=j;line.push([pts[i][0],pts[i][1],i===pts.length-1?by:midY])
 }
 return line
}

function buildRoute(site,a,b,extra,bounds,viaFn){
 const pts=[[a.x,a.z,a.y??0]]
 const mids=viaFn?viaFn(a,b):[]
 for(const m of mids)pts.push([m[0],m[1],m[2]??a.y??0])
 pts.push([b.x,b.z,b.y??0])
 const out=[pts[0]]
 for(let i=0;i<pts.length-1;i++){
  const [ax,az,ay]=pts[i],[bx,bz,by]=pts[i+1]
  if(hypot(bx-ax,bz-az)<.05)continue
  if(segClear(site,ax,az,ay,bx,bz,by,.34,extra,bounds))out.push([bx,bz,by])
  else{
   const seg=astar(site,ax,az,ay,bx,bz,by,.34,extra,bounds)
   for(let k=1;k<seg.length;k++)out.push(seg[k])
  }
 }
 // Round interior corners slightly if the shortcut stays clear.
 const smooth=[out[0]]
 for(let k=1;k<out.length-1;k++){
  const [px,pz,py]=out[k-1],[x,z,y]=out[k],[nx,nz,ny]=out[k+1]
  const p=hypot(px-x,pz-z),n=hypot(nx-x,nz-z),r=min(.55,p*.35,n*.35)
  if(r>.12){
   const A=[x+(px-x)*r/p,z+(pz-z)*r/p,y+(py-y)*r/p],C=[x+(nx-x)*r/n,z+(nz-z)*r/n,y+(ny-y)*r/n]
   if(segClear(site,A[0],A[1],A[2],C[0],C[1],C[2],.32,extra,bounds)){
    for(let s=0;s<=3;s++){const t=s/3,q=1-t;smooth.push([q*q*A[0]+2*q*t*x+t*t*C[0],q*q*A[1]+2*q*t*z+t*t*C[1],q*q*A[2]+2*q*t*y+t*t*C[2]])}
    continue
   }
  }
  smooth.push([x,z,y])
 }
 if(out.length>1)smooth.push(out.at(-1))
 const run=[0]
 for(let i=1;i<smooth.length;i++)run.push(run[i-1]+hypot(smooth[i][0]-smooth[i-1][0],smooth[i][1]-smooth[i-1][1]))
 return {pts:smooth,run,len:run.at(-1),from:a,to:b}
}

// --- Site spot definitions. Spot 0 always matches the person's static t=0 spot.
function landKeeperSpec(s){
 const H=s.house,k=s.land.kind,seed=s.seed||7,c=s.counter
 const kiln=['kiln','lime','brickworks'].includes(k)
 const workPose=k==='smithy'?'hammer':k==='yard'||k==='mill'?'saw':kiln?'tend':'tally'
 const rearPose=k==='smithy'?'hammer':k==='yard'||k==='mill'?'saw':k==='farm'?'hoe':k==='school'?'read':kiln?'kindle':'tend'
 const doorZ=H.z+H.d/2
 const spots=[
  {id:'counter',x:c,z:2.78,y:0,a:0,pose:workPose,turns:true},
  {id:'rear',x:k==='tower'?3.4:5.1,z:-.85,y:0,a:PI,pose:rearPose},
  {id:'road',x:-.4,z:5.4,y:0,a:0,pose:'gaze'},
  {id:'table',x:H.x,z:H.z-H.d/2+1.8,y:H.y,a:PI,pose:'read',in:1},
  {id:'stove',x:H.x+H.w/2-1.95,z:H.z+.35,y:H.y,a:face(H.x+H.w/2-1.95,H.z+.35,H.x+H.w/2-.72,H.z+.29),pose:'warm',in:1}
 ]
 if(k==='inn')spots.push({id:'horse',x:5.8,z:.25,y:0,a:face(5.8,.25,7.9,.13),pose:'tend'})
 const via=(a,b)=>{
  if(!!a.in===!!b.in)return []
  const out=[H.x,doorZ+1.05,0],inn=[H.x,doorZ-.95,H.y]
  return a.in?[inn,out]:[out,inn]
 }
 return {spots,night:[4,3],via,seed}
}

function liveryKeeperSpec(s){
 const B=stable,door=[B.x,B.z+B.d/2+1.05,0],inn=[B.x,B.z+B.d/2-.95,B.y]
 const spots=[
  {id:'yard',x:-.9,z:3.5,y:0,a:0,pose:'watch',turns:true},
  {id:'aisle',x:B.x,z:-1.2,y:B.y,a:PI/2,pose:'tend',in:1},
  {id:'back',x:B.x,z:-7.4,y:B.y,a:-PI/2,pose:'mend',in:1},
  {id:'trough',x:-8.3,z:6.3,y:0,a:-PI/2,pose:'tend'},
  {id:'bench',x:1.3,z:3.25,y:0,a:0,pose:'sit',sits:.46},
  {id:'leanto',x:5.2,z:-2.2,y:0,a:PI/2,pose:'tally'}
 ]
 const via=(a,b)=>!!a.in===!!b.in?[]:a.in?[inn,door]:[door,inn]
 return {spots,night:[1,2],via,seed:hSeed(s.id)}
}

function motorKeeperSpec(s){
 const door=[4.4,1.9,0],inn=[4.4,-.2,garage.y]
 const spots=[
  {id:'yard',x:1.5,z:3.3,y:0,a:0,pose:'watch',turns:true},
  {id:'boiler',x:0,z:-2.7,y:garage.y,a:PI,pose:'hammer',in:1},
  {id:'bench',x:-2.2,z:-7.0,y:garage.y,a:PI,pose:'hammer',in:1},
  {id:'lathe',x:-5.6,z:-7.2,y:garage.y,a:-PI/2,pose:'tend',in:1},
  {id:'barrels',x:7.3,z:3.0,y:0,a:PI/2,pose:'tally'},
  {id:'seat',x:-.75,z:2.3,y:0,a:0,pose:'sit',sits:.48}
 ]
 const via=(a,b)=>!!a.in===!!b.in?[]:a.in?[inn,door]:[door,inn]
 return {spots,night:[2,1],via,seed:hSeed(s.id)}
}

function hangarKeeperSpec(s){
 const J=hangarPlan.jetty
 const spots=[
  {id:'yard',x:2.1,z:8.0,y:0,a:0,pose:'watch',turns:true},
  {id:'prop',x:-1.5,z:3.8,y:0,a:0,pose:'mend',in:1},
  {id:'side',x:-4.2,z:2.8,y:0,a:-PI/2,pose:'tally',in:1},
  {id:'desk',x:4.5,z:-1.2,y:0,a:PI/2,pose:'read',in:1},
  {id:'jetty',x:J.x,z:-15.2,y:J.y,a:PI,pose:'gaze',jet:1}
 ]
 const via=(a,b)=>{
  const pts=[]
  if(a.jet&&!b.jet)pts.push([J.x,-8.7,J.y*.5],[J.x,-6.5,0])
  if((a.in||a.jet)&&!(b.in||b.jet))pts.push([4,4.8,0],[4,7.1,0])
  if(!(a.in||a.jet)&&(b.in||b.jet))pts.push([4,7.1,0],[4,4.8,0])
  if(!a.jet&&b.jet)pts.push([J.x,-6.5,0],[J.x,-8.7,J.y*.5])
  return pts
 }
 const bounds=(x,z)=>!(x>-4.8&&x<1.6&&z<-2.6)
 return {spots,night:[3,1],via,bounds,seed:hSeed(s.id)}
}

function homesteadSpec(s){
 const H={...homeHouse,...s.house},stepX=H.x-.9,porchZ=H.z+H.d/2+H.porch/2
 const spots=[
  {id:'yard',x:2.6,z:6.1,y:0,a:.2,pose:'watch',turns:true},
  {id:'well',x:2.0,z:3.8,y:0,a:PI,pose:'draw'},
  {id:'garden',x:3.8,z:-2.2,y:0,a:PI,pose:'hoe'},
  {id:'line',x:-10.4,z:3.4,y:0,a:-PI/2,pose:'tend'},
  {id:'wood',x:-10.6,z:-2.0,y:0,a:-PI*.75,pose:'tend'},
  {id:'porch',x:H.x+2.3,z:porchZ+.15,y:H.y,a:0,pose:'sit',sits:.48,porch:1}
 ]
 const via=(a,b)=>{
  if(!!a.porch===!!b.porch)return []
  const bot=[stepX,H.z+H.d/2+H.porch+1.25,0],top=[stepX,porchZ+.15,H.y]
  return a.porch?[top,bot]:[bot,top]
 }
 return {spots,night:[5],via,seed:hSeed(s.id)}
}

function limekilnSpec(s){
 const spots=[
  {id:'kiln',x:-3.4,z:.4,y:0,a:.5,pose:'tend',turns:true},
  {id:'fire',x:-6.4,z:-.55,y:0,a:PI,pose:'warm'},
  {id:'shed',x:2.6,z:-1.1,y:0,a:PI,pose:'tally'},
  {id:'stone',x:-8.4,z:2.6,y:0,a:-PI/2,pose:'dig'},
  {id:'mule',x:7.2,z:-3.0,y:0,a:PI/2,pose:'tend'},
  {id:'gate',x:5.8,z:6.2,y:0,a:0,pose:'gaze'}
 ]
 return {spots,night:[1,0],seed:hSeed(s.id)}
}

function posthouseSpec(s){
 const H=posting,pz=H.z+H.d/2+.62,stepZ=H.z+H.d/2+H.porch+1.25
 const spots=[
  {id:'bench',x:H.x+2.6,z:pz,y:H.y,a:0,pose:'sit',sits:.5,porch:1},
  {id:'bill',x:H.x-2.4,z:pz+.15,y:H.y,a:PI,pose:'read',porch:1},
  {id:'clock',x:H.x+3.5,z:pz+.25,y:H.y,a:PI/2,pose:'gaze',porch:1},
  {id:'rail',x:-1.7,z:5.2,y:0,a:0,pose:'watch'},
  {id:'arch',x:6.6,z:1.4,y:0,a:PI,pose:'tally'},
  {id:'trough',x:-8.8,z:4.6,y:0,a:-PI/2,pose:'tend'}
 ]
 const via=(a,b)=>{
  if(!!a.porch===!!b.porch)return []
  const top=[H.x,pz+.35,H.y],bot=[H.x,stepZ,0]
  return a.porch?[top,bot]:[bot,top]
 }
 return {spots,night:[0,2],via,seed:hSeed(s.id)}
}

function landmarkSpec(s,id){
 const sid=s.id
 if(sid==='camp'){
  const lDoor=[-1.4,lodge.z+lodge.d/2,.32]
  if(id==='host')return {
   spots:[
    {id:'porch',x:-3.2,z:-30.4,y:.32,a:0,pose:'watch',turns:true,in:0},
    {id:'bar',x:-4.2,z:-37.2,y:.32,a:PI,pose:'tend',in:1},
    {id:'hearth',x:3.8,z:-36,y:.32,a:PI/2,pose:'warm',in:1},
    {id:'chair',x:2.2,z:-30.4,y:.32,a:0,pose:'sit',sits:.48,in:0},
    {id:'lawn',x:-1.4,z:-25.4,y:0,a:0,pose:'gaze',out:1}
   ],
   night:[2,1],
   via:(a,b)=>{
    const pts=[]
    if(a.in&&!b.in)pts.push([-1.4,lDoor[1]-.9,.32],[-1.4,lDoor[1]+1.1,.32])
    if(!a.in&&b.in)pts.push([-1.4,lDoor[1]+1.1,.32],[-1.4,lDoor[1]-.9,.32])
    if(a.out&&!b.out)pts.push([-1.4,-27.4,0],[-1.4,-29.2,.32])
    if(!a.out&&b.out)pts.push([-1.4,-29.2,.32],[-1.4,-27.4,0])
    return pts
   },seed:101
  }
  if(id==='shipwright')return {
   spots:[
    {id:'bench',x:B.x-2.6,z:B.z+1.4,y:B.y,a:-PI/2,pose:'tend',turns:true,side:'w'},
    {id:'stern',x:B.x-3.4,z:B.z+5.5,y:B.y,a:PI/2,pose:'caulk',side:'w'},
    {id:'back',x:B.x,z:B.z-B.d/2+2.1,y:B.y,a:0,pose:'tally'},
    {id:'east',x:B.x+3.6,z:B.z+2.2,y:B.y,a:-PI/2,pose:'hammer',side:'e'},
    {id:'door',x:B.x,z:B.z-B.d/2-3.4,y:0,a:PI,pose:'gaze',out:1}
   ],
   night:[0,2],
   via:(a,b)=>{
    const back=[B.x,B.z-B.d/2+2.1,B.y],pass=[B.x-2.6,B.z+1.4,B.y],ramp=[B.x,B.z-B.d/2-1.5,B.y*.5]
    const pts=[]
    if(a.id==='stern'&&b.id!=='bench')pts.push(pass)
    if(a.out&&!b.out)pts.push(ramp,back)
    else if(!a.out&&b.out){pts.push(back,ramp)}
    else if((a.side&&b.side&&a.side!==b.side)||a.id==='east'||b.id==='east')pts.push(back)
    if(b.id==='stern'&&a.id!=='bench')pts.push(pass)
    return pts
   },
   bounds:(x,z)=>x>=B.x-4.6&&x<=B.x+4.6&&z>=B.z-B.d/2-4&&z<=B.z+B.d/2-.9&&!(abs(x-B.x)<B.slip/2-.15&&z>B.z-B.d/2+3.9),
   seed:102
  }
  if(id==='cook')return {
   spots:[
    {id:'fire',x:fry.x-.1,z:fry.z-1.35,y:0,a:0,pose:'tend',turns:true},
    {id:'west',x:fry.x-3.4,z:fry.z-.4,y:0,a:-PI/2,pose:'stir'},
    {id:'east',x:fry.x+2.9,z:fry.z+.4,y:0,a:PI/2,pose:'tally'},
    {id:'south',x:fry.x+.2,z:fry.z+1.55,y:0,a:PI,pose:'warm'},
    {id:'lawn',x:fry.x-2.4,z:fry.z-4.6,y:0,a:PI,pose:'gaze'}
   ],
   night:[0,3],seed:103
  }
  if(id==='guide')return {
   spots:[
    {id:'seat',x:-6.4,z:38.4,y:dockTop,a:0,pose:'sit',sits:.5},
    {id:'east',x:4.2,z:39.5,y:dockTop,a:0,pose:'gaze'},
    {id:'mid',x:-2.0,z:25.0,y:dockTop,a:PI/2,pose:'watch'},
    {id:'head',x:-2.0,z:8.0,y:dockTop,a:PI,pose:'tally'}
   ],
   night:[0,1],
   via:(a,b)=>{
    if((a.id==='mid'||a.id==='head')&&(b.id==='seat'||b.id==='east'))return [[-2,39.2,dockTop]]
    if((b.id==='mid'||b.id==='head')&&(a.id==='seat'||a.id==='east'))return [[-2,39.2,dockTop]]
    return []
   },
   bounds:(x,z)=>abs(x+2)<=1.1&&z>=-4&&z<=40.8||abs(z-39.5)<=1.3&&x>=-10&&x<=6,seed:104
  }
 }
 if(sid==='haven'){
  if(id==='steward')return {
   spots:[
    {id:'throne',x:0,z:-56.6,y:hall.y+.2,a:0,pose:'tend',turns:true},
    {id:'mid',x:0,z:-51.0,y:hall.y,a:0,pose:'watch'},
    {id:'west',x:-3.2,z:-48.0,y:hall.y,a:PI/2,pose:'read'},
    {id:'east',x:3.2,z:-48.0,y:hall.y,a:-PI/2,pose:'tally'},
    {id:'door',x:0,z:-42.2,y:hall.y,a:0,pose:'gaze'}
   ],
   night:[0,2],seed:201
  }
  if(id==='archive')return {
   spots:[
    {id:'desk',x:22.6,z:-23.4,y:9.02,a:0,pose:'read',turns:true},
    {id:'rail',x:22.6,z:-15.6,y:9.02,a:0,pose:'gaze'},
    {id:'mid',x:12.0,z:-18.0,y:9.02,a:-.4,pose:'tally'},
    {id:'east',x:27.0,z:-17.5,y:9.02,a:PI,pose:'watch'}
   ],
   night:[0,3],seed:202
  }
  if(id==='gardener')return {
   spots:[
    {id:'west',x:-10.3,z:22,y:3.02,a:PI/2,pose:'sweep'},
    {id:'north',x:0,z:10.4,y:3.02,a:0,pose:'sweep'},
    {id:'east',x:10.3,z:20,y:3.02,a:-PI/2,pose:'sweep'},
    {id:'south',x:0,z:30.2,y:3.02,a:PI,pose:'tend'}
   ],
   night:[0,3],seed:203
  }
  if(id==='warden')return {
   spots:[
    {id:'post',x:-3.5,z:58.2,y:3.02,a:0,pose:'watch'},
    {id:'mid',x:-4.4,z:54.0,y:3.02,a:0,pose:'watch'},
    {id:'east',x:3.5,z:54.5,y:3.02,a:-.4,pose:'gaze'},
    {id:'court',x:-1.5,z:51.0,y:3.02,a:0,pose:'watch'}
   ],
   night:[0,1],seed:204
  }
  if(id==='w2')return {
   spots:[
    {id:'post',x:-6.5,z:58.2,y:3.02,a:0,pose:'watch'},
    {id:'mid',x:-6.0,z:53.5,y:3.02,a:0,pose:'watch'},
    {id:'west',x:-13.2,z:54.5,y:3.02,a:.4,pose:'gaze'},
    {id:'court',x:-9.2,z:51.0,y:3.02,a:.2,pose:'watch'}
   ],
   night:[0,1],seed:205
  }
  if(id==='w3')return {
   spots:[
    {id:'post',x:3.4,z:-38.9,y:15.3,a:0,pose:'watch'},
    {id:'mid',x:1.7,z:-38.9,y:15.3,a:0,pose:'gaze'},
    {id:'inside',x:2.6,z:-42.2,y:15.3,a:0,pose:'watch',in:1},
    {id:'step',x:3.9,z:-38.7,y:15.3,a:-.3,pose:'watch'}
   ],
   night:[0,2],
   via:(a,b)=>!!a.in===!!b.in?[]:[[.8,-38.9,15.3],[.8,-41.4,15.3]],seed:206
  }
  if(id==='w4')return {
   spots:[
    {id:'post',x:-3.4,z:-38.9,y:15.3,a:0,pose:'watch'},
    {id:'mid',x:-1.7,z:-38.9,y:15.3,a:0,pose:'gaze'},
    {id:'inside',x:-2.6,z:-42.2,y:15.3,a:0,pose:'watch',in:1},
    {id:'step',x:-3.9,z:-38.7,y:15.3,a:.3,pose:'watch'}
   ],
   night:[0,2],
   via:(a,b)=>!!a.in===!!b.in?[]:[[-.8,-38.9,15.3],[-.8,-41.4,15.3]],seed:207
  }
  if(id==='c3')return {spots:[{x:-27.4,z:12.6,y:3.02,a:1.4,pose:'chat'},{x:-22.0,z:6.5,y:3.02,a:.8,pose:'gaze'},{x:-30.5,z:18.0,y:3.02,a:2.1,pose:'browse'}],night:[0,2],seed:208}
  if(id==='c4')return {spots:[{x:-25.9,z:12.9,y:3.02,a:-1.6,pose:'chat'},{x:-20.5,z:16.5,y:3.02,a:1.2,pose:'tend'},{x:-29.5,z:8.0,y:3.02,a:.6,pose:'browse'}],night:[0,1],seed:209}
  if(id==='c5')return {spots:[{x:33,z:23.6,y:3.02,a:-1.2,pose:'browse'},{x:26.5,z:29.5,y:3.02,a:-1.8,pose:'gaze'},{x:35.0,z:15.5,y:3.02,a:-1.4,pose:'tally'}],night:[0,1],seed:210}
  if(id==='c6')return {spots:[{x:-32.6,z:23.4,y:3.02,a:1.4,pose:'browse'},{x:-27.0,z:30.0,y:3.02,a:2.0,pose:'tally'},{x:-35.5,z:15.0,y:3.02,a:1.5,pose:'gaze'}],night:[0,1],seed:211}
  if(id==='c7')return {spots:[{x:4,z:9.4,y:3.02,a:PI+.3,pose:'read'},{x:10.5,z:8.0,y:3.02,a:PI,pose:'gaze'},{x:-3.5,z:8.0,y:3.02,a:0,pose:'watch'}],night:[0,2],seed:212}
  if(id==='c8')return {spots:[{x:21.0,z:-14.4,y:9.02,a:0,pose:'lean'},{x:13.0,z:-14.4,y:9.02,a:0,pose:'gaze'},{x:24.5,z:-15.6,y:9.02,a:-.4,pose:'watch'},{x:16.4,z:-16.2,y:9.02,a:.2,pose:'browse'}],night:[0,1],seed:213}
 }
 if(sid==='fleche'){
  if(id==='dibble')return {
   spots:[
    {id:'slate',x:-11.6,z:-9.9,y:stand.y,a:-.9,pose:'tally',turns:true},
    {id:'west',x:-6.5,z:-9.9,y:stand.y,a:PI,pose:'watch'},
    {id:'mid',x:-1.5,z:-9.9,y:stand.y,a:PI,pose:'gaze'},
    {id:'east',x:5.5,z:-9.9,y:stand.y,a:PI,pose:'tally'}
   ],
   night:[0,2],
   bounds:(x,z)=>x>=-13.8&&x<=13.8&&z>=-10.8&&z<=-8.8,seed:301
  }
  if(id==='pour')return {
   spots:[
    {id:'front',x:P.x+.2,z:P.z+2.1,y:1.3,a:PI,pose:'tend',turns:true},
    {id:'keg',x:P.x+.5,z:P.z-.7,y:1.3,a:PI/2,pose:'tend'},
    {id:'door',x:P.x-.6,z:P.z-2.3,y:1.3,a:PI,pose:'watch'},
    {id:'lawn',x:P.x-1.8,z:P.z-5.2,y:1.3,a:PI-.3,pose:'gaze'}
   ],
   night:[0,1],
   via:(a,b)=>{
    const w0=[P.x-2.25,P.z+2.1,1.3],w1=[P.x-2.85,P.z+.9,1.3],w2=[P.x-2.8,P.z-.5,1.3],mouth=[P.x-.7,P.z-3.6,1.3]
    const pts=[]
    if(a.id==='front')pts.push(w0,w1,w2)
    if(a.id==='lawn')pts.push(mouth)
    if(b.id==='lawn')pts.push(mouth)
    if(b.id==='front')pts.push(w2,w1,w0)
    return pts
   },seed:302
  }
 }
 if(sid==='music'){
  if(id==='leader')return {
   dayOnly:true,
   spots:[
    {id:'mark',x:-1.9,z:S.z-3.4,y:S.y,a:PI,pose:'tally',turns:true},
    {id:'front',x:1.4,z:S.z-3.8,y:S.y,a:PI,pose:'gaze'},
    {id:'mid',x:2.6,z:S.z+.4,y:S.y,a:PI,pose:'tend'},
    {id:'west',x:-3.8,z:S.z+.8,y:S.y,a:PI/2,pose:'mend'}
   ],
   night:[0],
   bounds:(x,z)=>hypot(x-S.x,z-S.z)<S.r-1.2,seed:401
  }
  if(id==='brewer')return {
   spots:[
    {id:'stall',x:-17.2,z:-13.6,y:2.6,a:.5,pose:'tend',turns:true},
    {id:'side',x:-15.2,z:-15.0,y:2.6,a:.5,pose:'tally'},
    {id:'out',x:-14.6,z:-13.8,y:2.6,a:.2,pose:'gaze'},
    {id:'kegs',x:-19.0,z:-12.4,y:2.6,a:.7,pose:'lift'}
   ],
   night:[0,1],seed:402
  }
  if(id==='baker')return {
   spots:[
    {id:'stall',x:17.2,z:-13.6,y:2.6,a:-.5,pose:'tend',turns:true},
    {id:'side',x:15.2,z:-15.0,y:2.6,a:-.5,pose:'tally'},
    {id:'out',x:14.6,z:-13.8,y:2.6,a:-.2,pose:'gaze'},
    {id:'ovens',x:19.0,z:-12.4,y:2.6,a:-.7,pose:'warm'}
   ],
   night:[0,3],seed:403
  }
  if(id==='dancer')return {
   nightOnly:true,
   spots:[
    {id:'ring',x:3.8,z:-9.6,y:2.6,a:PI*.9,pose:'clap',turns:true},
    {id:'east',x:5.2,z:-10.8,y:2.6,a:-PI/2,pose:'cheer'},
    {id:'south',x:1.5,z:-16.2,y:2.6,a:0,pose:'gaze'},
    {id:'west',x:-4.8,z:-10.2,y:2.6,a:PI/2,pose:'clap'}
   ],
   night:[0],seed:404
  }
 }
 if(sid==='wasi'){
  if(id==='keeper')return {
   spots:[
    {id:'sign',x:-12.6,z:-18.2,y:11.1,a:0,pose:'watch',turns:true},
    {id:'fire',x:-9.6,z:-22.0,y:11.1,a:face(-9.6,-22,-11,-22),pose:'warm'},
    {id:'towel',x:-12.5,z:-24.7,y:11.1,a:PI,pose:'tend'},
    {id:'bench',x:-12.2,z:-11.6,y:11.1,a:.5,pose:'sit',sits:.48},
    {id:'pools',x:-14.5,z:-14.8,y:11.1,a:face(-14.5,-14.8,-21,-13),pose:'gaze'}
   ],
   night:[1,3],seed:501
  }
 }
 if(sid==='brigade'){
  if(id==='guide')return {
   spots:[
    {id:'fire',x:3.8,z:4.6,y:1.9,a:-1.2,pose:'warm',turns:true},
    {id:'bales',x:-6.2,z:-4.2,y:1.9,a:-PI/2,pose:'tally'},
    {id:'shore',x:3.5,z:12.5,y:1.1,a:0,pose:'gaze'},
    {id:'east',x:8.2,z:2.5,y:1.9,a:PI,pose:'watch'}
   ],
   night:[0,3],seed:601
  }
  if(id==='f6')return {
   spots:[
    {id:'pot',x:-1.5,z:3.7,y:1.9,a:1.6,pose:'stir'},
    {id:'wood',x:-4.8,z:-2.2,y:1.9,a:PI,pose:'tend'},
    {id:'bales',x:-6.4,z:-1.6,y:1.9,a:-PI/2,pose:'lift'},
    {id:'fire',x:-1.2,z:5.1,y:1.9,a:PI,pose:'warm'}
   ],
   night:[0,3],seed:602
  }
  if(id==='f8')return {
   spots:[
    {id:'canoe',x:-5.2,z:15.4,y:1.0,a:.2,pose:'caulk'},
    {id:'shore',x:-1.0,z:14.2,y:1.0,a:0,pose:'gaze'},
    {id:'west',x:-7.8,z:12.0,y:1.4,a:-.6,pose:'mend'},
    {id:'fire',x:2.4,z:5.2,y:1.9,a:face(2.4,5.2,0,3),pose:'warm'}
   ],
   night:[3,0],seed:603
  }
 }
 if(sid==='mine'){
  if(id==='nettie')return {
   spots:[
    {id:'yard',x:-4.7,z:25.4,y:3,a:.2,pose:'watch',turns:true},
    {id:'mouth',x:-2.1,z:21.6,y:3,a:PI,pose:'gaze'},
    {id:'crates',x:3.2,z:23.4,y:3,a:PI/2,pose:'tally'},
    {id:'cart',x:1.8,z:29.4,y:3,a:-PI/2,pose:'tend'},
    {id:'stool',x:-5.8,z:27.8,y:3,a:face(-5.8,27.8,-7,27),pose:'sit',sits:.46}
   ],
   night:[4,0],seed:701
  }
 }
 if(sid==='gullrock'){
  if(id==='keeper')return {
   spots:[
    {id:'room',x:.6,z:-1.3,y:K.floor,a:0,pose:'tally',turns:true,in:1},
    {id:'shelf',x:-1.4,z:-1.5,y:K.floor,a:-2.2,pose:'read',in:1},
    {id:'stove',x:1.4,z:-.4,y:K.floor,a:face(1.4,-.4,2.7,-1.4),pose:'warm',in:1},
    {id:'deck',x:-1.8,z:6.2,y:3.2,a:0,pose:'gaze'},
    {id:'oil',x:-5.6,z:-1.5,y:3.2,a:PI,pose:'tend'},
    {id:'boat',x:5.0,z:.2,y:3.2,a:face(5,.2,6.4,-3.6),pose:'tend'}
   ],
   night:[2,0],
   via:(a,b)=>{
    const pts=[],inD=[0,2.8,K.floor],midD=[0,4.32,3.35],outD=[0,5.6,3.2]
    if(a.in&&!b.in){pts.push(inD,midD,outD);if(b.id==='oil')pts.push([-5.6,5.2,3.2]);if(b.id==='boat')pts.push([5.0,5.2,3.2])}
    else if(!a.in&&b.in){if(a.id==='oil')pts.push([-5.6,5.2,3.2]);if(a.id==='boat')pts.push([5.0,5.2,3.2]);pts.push(outD,midD,inD)}
    else if(!a.in&&!b.in){
     if(a.id==='oil'&&b.id==='boat')pts.push([-5.6,5.2,3.2],[0,5.6,3.2],[5.0,5.2,3.2])
     else if(a.id==='boat'&&b.id==='oil')pts.push([5.0,5.2,3.2],[0,5.6,3.2],[-5.6,5.2,3.2])
     else if(a.id==='oil'||b.id==='oil')pts.push([-5.6,5.2,3.2])
     else if(a.id==='boat'||b.id==='boat')pts.push([5.0,5.2,3.2])
    }
    return pts
   },seed:801
  }
 }
 if(sid==='duchesnay'){
  if(id==='painter')return {
   spots:[
    {id:'easel',x:10.9,z:10.0,y:2.1,a:PI+.25,pose:'tend',turns:true},
    {id:'back',x:10.1,z:11.6,y:2.1,a:face(10.1,11.6,11.6,10.8),pose:'gaze'},
    {id:'tree',x:10.7,z:13.2,y:2.1,a:face(10.7,13.2,12.35,13.5),pose:'tally'},
    {id:'falls',x:9.2,z:8.4,y:2.1,a:face(9.2,8.4,0,-4),pose:'gaze'}
   ],
   night:[0,1],seed:901
  }
 }
 if(sid==='sturgeon'){
  if(id==='rollo')return {
   spots:[
    {id:'boat',x:9.2,z:6.0,y:1.5,a:-2.4,pose:'sit',sits:.5},
    {id:'fire',x:6.3,z:5.6,y:1.5,a:face(6.3,5.6,7.4,6.6),pose:'warm'},
    {id:'ribs',x:4.6,z:1.2,y:1.5,a:face(4.6,1.2,2,-3),pose:'gaze'},
    {id:'poles',x:11.6,z:4.6,y:1.5,a:PI/2,pose:'mend'},
    {id:'jaw',x:13.4,z:2.2,y:1.5,a:face(13.4,2.2,17.6,-3.4),pose:'gaze'}
   ],
   night:[0,1],seed:1001
  }
 }
 if(s.build==='balloon'){
  if(id==='pilot')return {
   spots:[
    {id:'gangway',x:lift.x,z:lift.z,y:barge.y,a:PI,pose:'watch',turns:true},
    {id:'basket',x:-2.6,z:21.5,y:barge.y,a:PI/2,pose:'tally'},
    {id:'bags',x:3.2,z:18.3,y:barge.y,a:PI/2,pose:'lift'},
    {id:'sock',x:3.1,z:26.4,y:barge.y,a:PI/2,pose:'gaze'},
    {id:'stove',x:-2.5,z:25.8,y:barge.y,a:-PI/2,pose:'warm'}
   ],
   night:[4,0],
   bounds:(x,z)=>abs(x)<=5.2&&z>=15.2&&z<=27.8,seed:hSeed(s.id)
  }
 }
 return null
}

function specFor(site,id){
 if(!site||site.settle||site.echo)return null
 if(site.land?.big&&id==='keeper')return landKeeperSpec(site)
 if(site.build==='livery'&&id==='keeper')return liveryKeeperSpec(site)
 if(site.build==='motor'&&id==='keeper')return motorKeeperSpec(site)
 if(site.build==='hangar'&&id==='keeper')return hangarKeeperSpec(site)
 if(site.build==='homestead'&&id==='arless')return homesteadSpec(site)
 if(site.build==='limekiln'&&id==='mossop')return limekilnSpec(site)
 if(site.build==='posthouse'&&id==='gaspard')return posthouseSpec(site)
 return landmarkSpec(site,id)
}

// Build a seamless 2400 s periodic schedule of dwell and walk segments.
// Guarantees: t=0 stands at spots[0]; t=2400 matches t=0 with zero jump;
// every daytime spot gets balanced time (< 35% of awake day); speed <= 1.35 m/s.
const cache=new WeakMap()
function buildPlan(site,id){
 const spec=specFor(site,id);if(!spec)return null
 const {spots,night=[0],via,bounds,seed=7,dayOnly,nightOnly}=spec
 const extra=siteObstacles(site)
 const speed=.98+(seed%6)*.045
 const legs=new Map()
 const routeOf=(i,j)=>{
  if(i===j)return null
  const k=i*32+j;let r=legs.get(k)
  if(!r){r=buildRoute(site,spots[i],spots[j],extra,bounds,via);legs.set(k,r)}
  return r
 }
 const walkTime=r=>r&&r.len>.05?r.len/speed+.7:0
 // Build visit sequence: [{idx, dwell}] covering the full 2400 s day.
 // Segments are stored as [{t0, t1, kind:'dwell'|'walk', idx, from, to, route}].
 const segs=[]
 const pushWalk=(t,from,to)=>{
  const r=routeOf(from,to),dt=walkTime(r)
  if(dt>0){segs.push({t0:t,t1:t+dt,kind:'walk',from,to,route:r});return t+dt}
  return t
 }
 const pushDwell=(t0,t1,idx)=>{if(t1>t0)segs.push({t0,t1,kind:'dwell',idx})}
 const n=spots.length
 const order=(k)=>{
  const arr=[];for(let i=0;i<n;i++)arr.push(i)
  for(let i=n-1;i>0;i--){const j=floor(rnd(seed+k*13,i)*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr
 }

 if(nightOnly){
  // Active 1440..2280. Rest at spots[0] outside night, roam across all spots during night.
  let t=0,cur=0
  pushDwell(0,1452,0);t=1452
  const seq=[];let lap=0
  while(seq.length<12){for(const idx of order(lap++))if(seq.at(-1)!==idx&&!(seq.length===0&&idx===0))seq.push(idx)}
  for(const idx of seq){
   const w=walkTime(routeOf(cur,idx)),back=walkTime(routeOf(idx,0))
   const dwell=54+floor(rnd(seed,t)*26)
   if(t+w+dwell+back>2268)break
   t=pushWalk(t,cur,idx);pushDwell(t,t+dwell,idx);t+=dwell;cur=idx
  }
  if(cur!==0)t=pushWalk(t,cur,0)
  pushDwell(t,DAY,0)
 }else if(dayOnly){
  // Active 0..1440 and 2280..2400. Return to spots[0] before 1440 so night pose matches seamlessly.
  let t=32+(seed%24),cur=0
  pushDwell(0,t,0)
  const seq=[];let lap=0
  while(seq.length<20){for(const idx of order(lap++))if(seq.at(-1)!==idx&&!(seq.length===0&&idx===0))seq.push(idx)}
  for(const idx of seq){
   const w=walkTime(routeOf(cur,idx)),back=walkTime(routeOf(idx,0))
   const dwell=72+floor(rnd(seed+7,t)*38)
   if(t+w+dwell+back>1428)break
   t=pushWalk(t,cur,idx);pushDwell(t,t+dwell,idx);t+=dwell;cur=idx
  }
  if(cur!==0)t=pushWalk(t,cur,0)
  pushDwell(t,2292,0);t=2292;cur=0
  const dawn=n>1?1+(seed%(n-1)):0
  const w1=walkTime(routeOf(0,dawn)),w2=walkTime(routeOf(dawn,0))
  if(dawn!==0&&t+w1+45+w2<2388){
   t=pushWalk(t,0,dawn);pushDwell(t,2388-w2,dawn);t=2388-w2
   t=pushWalk(t,dawn,0)
  }
  pushDwell(t,DAY,0)
 }else{
  // Full-day resident: daytime 0..~1430 across all spots, night ~1430..~2275 at night spots,
  // dawn visit ~2275..2385, back to spots[0] before 2390 so 2400 -> 0 is continuous.
  const firstDwell=34+(seed%26)
  let t=firstDwell,cur=0
  pushDwell(0,t,0)
  const duskTarget=1412+(seed%34)
  const seq=[];let lap=0
  while(seq.length<24){for(const idx of order(lap++))if(seq.at(-1)!==idx&&!(seq.length===0&&idx===0))seq.push(idx)}
  const n0=night[0]
  for(const idx of seq){
   const w=walkTime(routeOf(cur,idx)),toN=walkTime(routeOf(idx,n0))
   const dwell=66+floor(rnd(seed+3,t)*36)
   if(t+w+dwell+toN>duskTarget)break
   t=pushWalk(t,cur,idx);pushDwell(t,t+dwell,idx);t+=dwell;cur=idx
  }
  if(cur!==n0)t=pushWalk(t,cur,n0);cur=n0
  const dawnTarget=2264+(seed%26)
  if(night.length>1){
   let ni=0
   while(t<dawnTarget-90){
    const span=160+floor(rnd(seed+19,t)*90),nextT=min(dawnTarget-20,t+span)
    pushDwell(t,nextT,cur);t=nextT
    if(t>=dawnTarget-70)break
    ni=(ni+1)%night.length;const nxt=night[ni]
    if(nxt!==cur){const w=walkTime(routeOf(cur,nxt));if(t+w+30<dawnTarget){t=pushWalk(t,cur,nxt);cur=nxt}}
   }
   pushDwell(t,dawnTarget,cur);t=dawnTarget
  }else{
   pushDwell(t,dawnTarget,cur);t=dawnTarget
  }
  // Dawn round: visit one non-zero spot if room, then return to spots[0] by ~2388.
  const dawn=n>1?(cur===0?1:1+(seed%(n-1))):0
  const w1=walkTime(routeOf(cur,dawn)),w2=walkTime(routeOf(dawn,0))
  if(dawn!==0&&t+w1+42+w2<2388){
   t=pushWalk(t,cur,dawn);pushDwell(t,2388-w2,dawn);t=2388-w2
   t=pushWalk(t,dawn,0)
  }else if(cur!==0){
   t=pushWalk(t,cur,0)
  }
  pushDwell(t,DAY,0)
 }
 return {spots,segs,speed,night,dayOnly,nightOnly}
}

export function siteRound(site,id){
 if(!site||!id)return null
 let map=cache.get(site);if(!map)cache.set(site,map=new Map())
 if(map.has(id))return map.get(id)
 const plan=buildPlan(site,id)
 map.set(id,plan)
 return plan
}

export const hasRound=(site,id)=>!!specFor(site,id)

function sampleRoute(route,dist){
 const {pts,run,len}=route
 if(dist<=0){
  const [ax,az,ay]=pts[0],[bx,bz]=pts[1]||pts[0]
  return {x:ax,z:az,y:ay,a:atan2(bx-ax,bz-az)}
 }
 if(dist>=len){
  const [ax,az]=pts.at(-2)||pts[0],[bx,bz,by]=pts.at(-1)
  return {x:bx,z:bz,y:by,a:atan2(bx-ax,bz-az)}
 }
 let lo=0,hi=run.length-1
 while(lo+1<hi){const m=(lo+hi)>>1;if(run[m]<=dist)lo=m;else hi=m}
 const span=max(1e-4,run[hi]-run[lo]),u=(dist-run[lo])/span
 const [ax,az,ay]=pts[lo],[bx,bz,by]=pts[hi]
 return {x:ax+(bx-ax)*u,z:az+(bz-az)*u,y:ay+(by-ay)*u,a:atan2(bx-ax,bz-az)}
}

function resolveY(site,x,z,refY,G,seatLift=0){
 const fy=floorLocal(site,x,z,refY)
 if(fy>-Infinity)return fy+seatLift
 if(G)return G(x,z)+seatLift
 return refY+seatLift
}

function baseAt(site,plan,time,G){
 const t=((time%DAY)+DAY)%DAY
 const {segs,spots}=plan
 let lo=0,hi=segs.length-1
 while(lo<hi){const m=(lo+hi)>>1;if(segs[m].t1<=t)lo=m+1;else hi=m}
 const seg=segs[lo]
 if(seg.kind==='dwell'){
  const sp=spots[seg.idx]
  return {x:sp.x,z:sp.z,y:resolveY(site,sp.x,sp.z,sp.y??0,G,sp.seatLift||0),a:sp.a||0,speed:0,moving:false,pose:sp.pose,sits:sp.sits,turns:sp.turns,spot:seg.idx}
 }
 // Smooth ease-in/out over 0.7 s total margin so speed rises and settles gently.
 const dur=max(.01,seg.t1-seg.t0),el=t-seg.t0,u=min(1,max(0,el/dur))
 // Cubic-smooth ramp at ends, linear cruise in middle: max slope ~1.18x average.
 const ramp=min(.22,.5/dur),dDist=seg.route.len
 let frac,vScale
 if(u<ramp){frac=u*u/(2*ramp)/(1-ramp);vScale=(u/ramp)/(1-ramp)}
 else if(u>1-ramp){const r=1-u;frac=1-r*r/(2*ramp)/(1-ramp);vScale=(r/ramp)/(1-ramp)}
 else{frac=(u-ramp/2)/(1-ramp);vScale=1/(1-ramp)}
 const p=sampleRoute(seg.route,frac*dDist)
 const speed=min(1.85,(dDist/dur)*vScale)
 return {x:p.x,z:p.z,y:resolveY(site,p.x,p.z,p.y,G,0),a:p.a,speed,moving:speed>.08,pose:undefined,sits:0,turns:false,spot:-1}
}

export function ringAt(person,time,G){
 const [cx,cz,start]=person.ring,a=start+time*.5,x=cx+2.7*sin(a),z=cz+2.7*cos(a)
 return {x,z,y:G(x,z),a:a+PI/2}
}

export function siteFolkAt(site,person,w,G){
 const plan=siteRound(site,person.id)
 if(!plan){
  const y=person.y??(G?G(person.x,person.z):0)
  return {x:person.x,z:person.z,y,a:person.a||0,speed:0,moving:false,pose:person.pose,sits:person.sits,turns:person.turns,spot:0}
 }
 const key=site.id+'.'+person.id,law=w?.province?.justice,t=w?.time??0
 const eff=streetTime(law,key,t)
 const at=baseAt(site,plan,eff,G)
 const run=w&&reactionAt(w,key)
 if(run){
  const x=at.x+site.c*run.x-site.n*run.z,z=at.z+site.n*run.x+site.c*run.z
  const moving=['run','walk'].includes(run.clip)
  return {...at,x,z,y:resolveY(site,x,z,at.y,G,0),a:run.a-PI-(site.yaw||0),pose:moving?undefined:run.clip,speed:run.clip==='run'?2.4:run.clip==='walk'?1.15:0,moving,sits:0,panic:true}
 }
 const stop=stopped(law,key,t)
 if(stop)return {...at,speed:0,moving:false,a:stop.a-PI-(site.yaw||0),pose:undefined,sits:0,held:true,talk:true}
 return at
}

// Wire dynamic mark.at(time, w) on every talk mark that belongs to a moving
// person, leaving static prop/wall marks (such as haven's cliff crack) untouched.
export function wireSiteMarks(sites){
 for(const s of sites){
  if(s.settle||s.echo||!s.marks?.length)continue
  for(const m of s.marks){
   if(!m.talk||m.at)continue
   // Haven's warden mark is the voice through the closed cliff gate outside.
   if(s.id==='haven'&&m.id==='warden')continue
   if(!hasRound(s,m.id))continue
   const id=m.id,base={x:m.x,z:m.z,y:m.y||0}
   m.at=(time,w)=>{
    if(s.id==='music'&&id==='leader'&&isNight(time))return base
    if(s.id==='music'&&id==='dancer'&&!isNight(time))return base
    const at=siteFolkAt(s,{id,...base},w?{...w,time}:{time})
    return {x:at.x,z:at.z,y:at.y}
   }
  }
 }
}
export {wrap}
