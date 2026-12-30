// Finds, eases and levels one road. The survey is the atlas itself, read on a
// sixteen metre grid as the search gets to it.
import {district} from '../../shared/streets.js'
import {clearings} from '../../shared/clearings.js'
import {reserveAt} from '../../shared/reserves.js'
import {sites} from '../../shared/sites.js'
import {homeNear} from '../../shared/farms.js'
import {roadGap} from '../../shared/farmland.js'
import {awake} from '../../shared/echoes.js'
const {hypot,abs,min,max,floor,round,ceil,atan2,PI}=Math
export const G=16,X0=-36000,Z0=-20800,NX=5400,NZ=2600
export const cellOf=(x,z)=>floor((x-X0)/G)+floor((z-Z0)/G)*NX
export const midOf=k=>[X0+(k%NX+.5)*G,Z0+(floor(k/NX)+.5)*G]
export function planner(a,{holds=[],keep=[],leave=()=>false}={}){
 const H=new Float32Array(NX*NZ).fill(NaN),C=new Float32Array(NX*NZ).fill(NaN),W=new Uint8Array(NX*NZ),used=new Uint8Array(NX*NZ)
 const blocks=new Map(),put=(x,z,r,id)=>{for(let i=floor((x-r)/512);i<=floor((x+r)/512);i++)for(let j=floor((z-r)/512);j<=floor((z+r)/512);j++){const k=i+j*4096;if(!blocks.has(k))blocks.set(k,[]);blocks.get(k).push({x,z,r,id})}}
 for(const s of sites)if(!s.way)put(s.x,s.z,s.small?s.r+7:min(s.r,60)+16,s.id)
 for(const e of awake)put(e.x,e.z,e.stand==='water'?20:46,e.id)
 for(const [id,[x,z]] of Object.entries(clearings))put(x,z,24,'camp.'+id)
 for(const h of holds)put(h.x,h.z,h.r??140,'hold')
 for(const h of keep)put(h.x,h.z,h.r,h.id)
 const towns=a.ports.map(p=>({p,d:district(a,p),r:p.kind==='capital'?500:255}))
 const free=new Set()
 function shut(x,z){
  for(const o of blocks.get(floor(x/512)+floor(z/512)*4096)||[])if(!free.has(o.id)&&(o.x-x)**2+(o.z-z)**2<o.r**2)return true
  for(const {p,d,r} of towns)if(abs(p.landX-x)<r&&abs(p.landZ-z)<r){
   if(d.test?.(x,z)||d.reserved(x,z)||d.blocked(x,z)||d.yard?.(x,z))return true
   for(const [u,v] of [[7,0],[-7,0],[0,7],[0,-7]])if(d.reserved(x+u,z+v))return true
   if(d.pens?.some(b=>hypot(b.x-x,b.z-z)<15))return true
  }
  if(reserveAt(x,z)&&!leave(x,z))return true
  if(roadGap(z)<90){const h=homeNear(a,x,z);if(h){if(abs(x-h.x)<27&&abs(z-h.z)<29||h.pens.some(b=>abs(b.x-x)<12&&abs(b.z-z)<12))return true}}
  return false
 }
 function read(k){
  if(!Number.isNaN(H[k]))return
  const [x,z]=midOf(k)
  let y=a.fast(x,z)
  if(y>-6)y=a.height(x,z)
  H[k]=y;const s=a.still(x,z)
  if(s!==null&&s>y){W[k]=2;H[k]=s;C[k]=s-y>3.5?70:34;if(shut(x,z))C[k]=Infinity;return}
  if(y<.35){W[k]=1;C[k]=y<-4.5?Infinity:y<-1.5?90:y<0?46:9;if(shut(x,z))C[k]=Infinity;return}
  if(shut(x,z)){C[k]=Infinity;return}
  const kind=a.country.kind(x,z)
  C[k]=[1,2.4,2.1,2.4,2.6,1,.95,1.05,1.25,1.3,.8][kind]??1
  if(kind===5&&roadGap(z)<9)C[k]=.62
  if(y<1)C[k]*=1.5
  if(reserveAt(x,z))C[k]=9
 }
 const steps=[];for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++){const m=max(abs(u),abs(v));if(m&&(m===1||m===2&&(abs(u)===1||abs(v)===1)||m===3&&(abs(u)===1||abs(v)===1||abs(u)===2||abs(v)===2)))steps.push({u,v,d:u+v*NX,l:hypot(u,v)*G})}
 // The way from here to there over dry ground, as cells.
 function find(A,B,{limit=4e6,first}={}){
  const start=cellOf(...A),goal=cellOf(...B),D=new Map([[start,0]]),from=new Map(),shutNow=new Set(),heap=[]
  const push=(k,f)=>{let i=heap.length;heap.push(0);while(i){const p=(i-1)>>1;if(heap[p].f<=f)break;heap[i]=heap[p];i=p}heap[i]={k,f}}
  const pop=()=>{const q=heap[0],t=heap.pop();if(heap.length){let i=0;for(;;){let j=i*2+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=t.f)break;heap[i]=heap[j];i=j}heap[i]=t}return q}
  const gx=goal%NX,gz=floor(goal/NX),guess=k=>.62*G*hypot(k%NX-gx,floor(k/NX)-gz)
  push(start,0);let n=0
  while(heap.length&&n++<limit){
   const {k}=pop();if(shutNow.has(k))continue;shutNow.add(k)
   if(k===goal){const out=[];for(let q=k;q!==undefined;q=from.get(q))out.push(midOf(q));out.reverse();out[0]=A;out[out.length-1]=B;return {path:out,cost:D.get(goal),n}}
   read(k);const d0=D.get(k),i=k%NX,j=floor(k/NX),back=from.get(k),bu=back===undefined?0:i-back%NX,bv=back===undefined?0:j-floor(back/NX),bl=hypot(bu,bv)
   for(const {u,v,d,l} of steps){
    if(i+u<1||i+u>=NX-1||j+v<1||j+v>=NZ-1)continue
    const m=k+d;if(shutNow.has(m))continue
    // Whatever lies between the two counts as well.
    let c=0,bad=false;const N=max(abs(u),abs(v))
    for(let q=1;q<=N;q++){const w=q===N?m:k+round(u*q/N)+round(v*q/N)*NX;read(w);let t=C[w];if(t===Infinity&&w!==goal&&q<N||t===Infinity&&w!==goal){bad=true;break}if(t===Infinity)t=1;if(used[w])t=min(t,.42);c+=t/N}
    if(bad)continue
    const g=abs(H[m]-H[k])/l;if(g>.42)continue
    let cost=l*(c+(g>.045?((g-.045)/.05)**2*.75:0)+(g>.13?(g-.13)*42:0))
    if(bl){const turn=1-(bu*u+bv*v)/(bl*l/G);cost+=turn*22;if(turn>1)continue}
    const t=d0+cost,old=D.get(m);if(old!==undefined&&old<=t)continue
    D.set(m,t);from.set(m,k);push(m,t+guess(m))
   }
  }
  return null
 }
 return {find,shut,free,H,C,W,used,read}
}
// Even steps along a line.
export function even(p,step){
 const out=[p[0].slice()];let left=step
 for(let i=1;i<p.length;i++){let [x,z]=p[i-1];const [X,Z]=p[i];let l=hypot(X-x,Z-z);while(l>=left){const t=left/l;x+=(X-x)*t;z+=(Z-z)*t;out.push([x,z]);l-=left;left=step}left-=l}
 const e=p.at(-1),q=out.at(-1);if(hypot(e[0]-q[0],e[1]-q[1])<step*.5&&out.length>1)out.pop();out.push(e.slice());return out
}
const PIN=(i,n,k)=>i<k||i>=n-k
// Corners eased until a roadster takes them at a fair pace. ok says where the
// middle of the road may be.
export function ease(path,{ok=()=>true,step=8,sigma=34,passes=5}={}){
 let p=even(path,step)
 for(let r=0;r<passes;r++){
  const s=sigma/(1+r*.35)/step,w=ceil(s*2.4),q=[]
  for(let i=0;i<p.length;i++){
   const k=min(w,i,p.length-1-i);let X=0,Z=0,S=0
   for(let j=-k;j<=k;j++){const g=Math.exp(-j*j/(2*s*s));X+=p[i+j][0]*g;Z+=p[i+j][1]*g;S+=g}
   q.push([X/S,Z/S])
  }
  // Wherever the short cut runs into something, keep what was there.
  const bad=q.map(([x,z])=>!ok(x,z)),hold=q.map((_,i)=>{let d=1e9;for(let j=max(0,i-w);j<=min(q.length-1,i+w);j++)if(bad[j])d=min(d,abs(i-j));return d>w?1:d/w})
  p=even(q.map((o,i)=>[p[i][0]+(o[0]-p[i][0])*hold[i],p[i][1]+(o[1]-p[i][1])*hold[i]]),step)
 }
 return p
}
export const radius=(a,b,c)=>{const A=hypot(b[0]-a[0],b[1]-a[1]),B=hypot(c[0]-b[0],c[1]-b[1]),D=hypot(c[0]-a[0],c[1]-a[1]),s=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));return s<1e-6?1e6:A*B*D/(2*s)}
// Opens every bend that is tighter than r.
export function widen(p,r,{ok=()=>true,step=8,rounds=400}={}){
 const n=max(1,round(r*.45/step))
 for(let q=0;q<rounds;q++){
  let worst=0
  for(let i=n;i<p.length-n;i++){
   const R=radius(p[i-n],p[i],p[i+n]);if(R>=r)continue
   worst++;const m=[(p[i-n][0]+p[i+n][0])/2,(p[i-n][1]+p[i+n][1])/2],k=.22*(1-R/r)+.05
   const x=p[i][0]+(m[0]-p[i][0])*k,z=p[i][1]+(m[1]-p[i][1])*k;if(ok(x,z))p[i]=[x,z]
  }
  if(!worst)break
  if(q%8===7)p=even(p,step)
 }
 return even(p,step)
}
// Points that a straight line and an even slope between their neighbours would
// not already give.
export function thin(p,tol=.18,up=.08){
 const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1
 const stack=[[0,p.length-1]]
 while(stack.length){
  const [a,b]=stack.pop();if(b-a<2)continue
  const A=p[a],B=p[b],dx=B[0]-A[0],dz=B[1]-A[1],rr=dx*dx+dz*dz||1;let best=0,at=-1
  for(let i=a+1;i<b;i++){const t=min(1,max(0,((p[i][0]-A[0])*dx+(p[i][1]-A[1])*dz)/rr)),e=max(hypot(p[i][0]-A[0]-t*dx,p[i][1]-A[1]-t*dz)/tol,p[i].length>2?abs(p[i][2]-A[2]-t*(B[2]-A[2]))/up:0);if(e>best){best=e;at=i}}
  if(best>1||b-a>28){if(at<0)at=(a+b)>>1;keep[at]=1;stack.push([a,at],[at,b])}
 }
 return p.filter((_,i)=>keep[i])
}

// Surveyed bends between two fixed points. Keep the levels and bridge indices.
const bends=[
 ["veil","thorn",[[-28727.7,460.1],[-28704.9,452.1],[-28689.2,447.3],[-28673.6,441.5],[-28659.3,431.8],[-28653.8,424.7],[-28650.3,417],[-28648.5,409.3],[-28648.8,398.1],[-28649.4,395.1],[-28651.8,388.3],[-28655.5,381.9],[-28660.9,375.9],[-28668.2,370.6],[-28684.1,365.7],[-28716.2,367.2],[-28740,372.2],[-28767.8,376.1]]],
 ["thorn","elm",[[-15184.2,1583.9],[-15153.9,1572.9],[-15138.5,1567.4],[-15124.1,1558.7],[-15118.2,1552.1],[-15115.7,1548.2],[-15113.8,1544.3],[-15111.3,1536.7],[-15110.4,1528.7],[-15111,1520.9],[-15116.7,1506.2],[-15120.8,1499.9]]],
 ["west","cairn",[[-21901.4,-1265.8],[-21905.4,-1273.1],[-21910,-1279.5],[-21914.7,-1285.6],[-21923.7,-1299],[-21926.6,-1306.8],[-21927.8,-1315.3],[-21927.2,-1323.6],[-21924.9,-1331.6],[-21915.9,-1345.5],[-21904.2,-1356.8],[-21892.2,-1367.5]]]
]
export function openBend(from,to,line){
 for(const [a,b,path] of bends)if(a===from&&b===to){
  const at=(p,q)=>p&&hypot(p[0]-q[0],p[1]-q[1])<.08,i=line.findIndex(p=>at(p,path[0]))
  if(i<0||!at(line[i+path.length-1],path.at(-1)))continue
  for(let j=1;j<path.length-1;j++)line[i+j]=[...path[j],line[i+j][2]]
 }
}

// Nearest station on a survey, in metres from the first peg.
export function station(p,[x,z]){
 let s=0,best={d:Infinity}
 for(let i=1;i<p.length;i++){
  const [u,v,y]=p[i-1],dx=p[i][0]-u,dz=p[i][1]-v,l=hypot(dx,dz)
  if(!l)continue
  const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(l*l))),d=hypot(x-u-t*dx,z-v-t*dz)
  if(d<best.d){
   const point=[u+dx*t,v+dz*t]
   if(y!==undefined&&p[i][2]!==undefined)point.push(y+t*(p[i][2]-y))
   best={d,s:s+l*t,i,p:point}
  }
  s+=l
 }
 return best
}
// Follow a survey between fixed junctions. Each bank and each end of a
// surveyed span is a peg in its own right, even between four metre samples.
export function follow(a,path,decks=[],keep=[]){
 // Swing out over a gradual approach on the side already nearest the road.
 // Only the finished line is published. No plot or save is written to it.
 const way=even(path,4)
 for(const {x,z,r} of keep){
  const q=station(way,[x,z])
  if(q.d>=r)continue
  let dx=q.p[0]-x,dz=q.p[1]-z
  // A claim centred exactly on the line has no preferred side.
  if(q.d<.001){
   dx=way[q.i][1]-way[q.i-1][1];dz=way[q.i-1][0]-way[q.i][0]
  }
  const scale=(r+4-q.d)/hypot(dx,dz),run=max(80,r*2)
  for(let i=1;i<way.length-1;i++){
   const w=scale*Math.exp(-(((4*i-q.s)/run)**2))
   way[i][0]+=dx*w;way[i][1]+=dz*w
  }
 }
 const first=path[0],last=path.at(-1),line=ease(way,{step:4,sigma:23,passes:2})
 for(const o of keep)if(station(line,[o.x,o.z]).d<o.r)throw Error('Survey conflicts with a protected plot')
 const total=station(line,last).s,spans=[]
 for(const {p} of decks){
  const l=station(line,p[0]),r=station(line,p.at(-1))
  if(max(l.d,r.d)>8)continue
  const half=hypot(p.at(-1)[0]-p[0][0],p.at(-1)[1]-p[0][1])/2,mid=(l.s+r.s)/2
  spans.push({s:mid-half,e:mid+half,measured:true})
 }
 // The NRN marks bridges but not culverts. Measure these from the game
 // banks. Sample more closely than the narrowest stream.
 const samples=even(line,.5)
 let crossing
 for(let i=0;i<samples.length;i++){
  const [x,z]=samples[i],s=i*.5,L=a.still(x,z)??(a.height(x,z)<0?0:null)
  if(L===null)continue
  // A few metres of wet bank at a surveyed abutment may be the same
  // channel. A second culvert here would cut the fill under the deck.
  const deck=spans.find(b=>b.measured&&s>=b.s-5&&s<=b.e+5)
  if(deck){deck.level=max(deck.level??0,L);continue}
  if(!crossing||s>crossing.e+7){
   crossing={s:s-3,e:s+3,level:L};spans.push(crossing)
  }else{crossing.e=s+3;crossing.level=max(crossing.level,L)}
 }
 const banks=spans.flatMap(b=>[b.s,b.e]),marks=banks.slice()
 for(let d=4;d<total-2;d+=4)if(banks.every(m=>abs(d-m)>=2))marks.push(d)
 const S=[0,...marks.sort((a,b)=>a-b),total]
 let j=1,at=0
 const p=S.map(d=>{
  // Even samples can straddle a corner. Keep the exact final junction
  // instead of accumulating the small difference between arc and chord.
  if(d===total)return last.slice(0,2)
  while(j<line.length-1&&at+4<d){at+=4;j++}
  const [x,z]=line[j-1],dx=line[j][0]-x,dz=line[j][1]-z,t=min(1,(d-at)/hypot(dx,dz))
  return [x+t*dx,z+t*dz]
 })
 const nat=p.map(([x,z])=>a.height(x,z))
 // Fit a continuous grade between the two envelopes reachable from every
 // peg at 9.4%. Leave room for rounding the final table to centimetres.
 const low=nat.map(()=>.85),target=nat.slice(),fixed=new Map([[0,first[2]],[p.length-1,last[2]]])
 const bridges=spans.sort((a,b)=>a.s-b.s).map(b=>{
  const s=S.indexOf(b.s),e=S.indexOf(b.e),level=b.level??0
  // At Sturgeon Falls the atlas fades both high banks to lake level.
  // Carry the approach across the missing bank instead of diving into it.
  const y=max(level+(b.measured?4.6:1.8),(nat[s]+nat[e])/2,b.measured&&level===0?8:0)
  for(let i=s;i<=e;i++){target[i]=y;low[i]=y}
  return {s,e,level}
 })
 const y=target.map((v,i)=>{
  let w=0,t=0
  for(let k=max(0,i-14);k<=min(p.length-1,i+14);k++){
   const f=Math.exp(-((S[k]-S[i])**2)/800)
   t+=f*target[k];w+=f
  }
  return t/w
 })
 // A short interval at an abutment loses more precision in decimetres.
 const climb=d=>d*(d<3.5?.09:.094)
 const high=y.map(()=>Infinity)
 for(const [i,h] of fixed)low[i]=high[i]=h
 for(const sign of [1,-1])for(let i=sign===1?1:p.length-2;i>=0&&i<p.length;i+=sign){
  const k=i-sign,g=climb(abs(S[k]-S[i]))
  low[i]=max(low[i],low[k]-g);high[i]=min(high[i],high[k]+g)
 }
 for(let i=0;i<p.length;i++){
  if(low[i]>high[i]+.001)throw Error('Impossible approach at '+p[i])
  y[i]=min(high[i],max(low[i],y[i]))
 }
 for(let k=0;k<80;k++){
  let error=0
  for(let i=1;i<p.length;i++){
   const d=y[i]-y[i-1],over=abs(d)-climb(S[i]-S[i-1])
   if(over<=0)continue
   error=max(error,over)
   const v=Math.sign(d)*over/2
   y[i-1]=min(high[i-1],max(low[i-1],y[i-1]+v))
   y[i]=min(high[i],max(low[i],y[i]-v))
  }
  if(error<.0001)break
 }
 // Project any residual error onto the feasible interval at each peg.
 for(let i=1;i<p.length;i++){
  const g=climb(S[i]-S[i-1])
  y[i]=max(low[i],y[i-1]-g,min(y[i],high[i],y[i-1]+g))
 }
 return {p:p.map(([x,z],i)=>[x,z,y[i]]),bridges}
}
