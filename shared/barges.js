import {towns} from './realm.js'
import {moorage,berthOf} from './works.js'
// A barge of one's own, between a jetty at home and a harbour on the lake. She
// is loaded by hand, sails with somebody aboard who has a name, sells what she
// took and brings back what was asked for. Where she is follows from the moment
// she cast off, so nobody has to be told more than that.
const {sin,cos,hypot,floor,ceil,round,min,max,PI,abs}=Math
export const pace=11,stay=48,hold=36,crate=12,farthest=15000
export const names=['Second Thoughts','Slow Comfort','Maybe Tuesday','The Good Heifer','Patience','Wet Sunday','Nobody’s Fault','Half a Loaf','The Tidy Widow','Long Way Round','Dry Feet','Never Late']
// What she can be sent for. Folk are people who would like a lift.
export const wanted={gold:'Crowns',food:'Provisions',wood:'Timber',stone:'Stone',ore:'Iron',folk:'New people'}
const worth={wood:.36,stone:.42,food:.72,ore:.95}
export const spare={wood:40,stone:30,food:16,ore:12}
// The further off, the better they pay. What a town makes itself it does not want.
export const reachPay=km=>1+min(1.4,km*.13)
export const offer=(id,k,km)=>{const t=towns[id];return t&&worth[k]?worth[k]*reachPay(km)*(t.staple===k?.6:t.input?.[k]?1.4:1):0}
export const asks=(id,k)=>{const t=towns[id];return t&&worth[k]?worth[k]*(t.staple===k?.75:1.15):0}
// What would fetch the most there, out of what can be spared.
export function bestLoad(id,stock,km,folk=0){
 let best=null,n=0
 for(const k in worth){const left=min(hold,floor(stock[k]-spare[k]-(k==='food'?folk*3:0)));if(left<crate)continue;const v=left*offer(id,k,km);if(v>n){n=v;best=k}}
 return best
}
export const spareOf=(k,stock,folk=0)=>floor(stock[k]-spare[k]-(k==='food'?folk*3:0))
// ---- The way ----------------------------------------------------------------
// A barge goes where a ship cannot, so she has her own way of looking for it: the
// shortest way by water she floats in, rather down the middle than along the bank.
const cell=20,near=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]
function search(chart,a,b){
 const H=chart.fast||chart.height,key=(i,j)=>i*4096+j,at=(i,j)=>[a[0]+(i-2048)*cell,a[1]+(j-2048)*cell],known=new Map()
 const toll=(i,j)=>{const k=key(i,j);let c=known.get(k);if(c===undefined){const [x,z]=at(i,j),h=H(x,z);c=h>-1.2||!chart.water(x,z)?0:h>-2.6?1.7:h>-5?1.15:1;known.set(k,c)}return c}
 const gi=2048+round((b[0]-a[0])/cell),gj=2048+round((b[1]-a[1])/cell),far=(i,j)=>{const x=abs(i-gi),y=abs(j-gj);return max(x,y)+.414*min(x,y)}
 const cost=new Map([[key(2048,2048),0]]),from=new Map(),heap=[[far(2048,2048),2048,2048]],done=new Set()
 const push=e=>{let c=heap.length;heap.push(e);while(c){const p=c-1>>1;if(heap[p][0]<=e[0])break;heap[c]=heap[p];c=p}heap[c]=e}
 const pop=()=>{const top=heap[0],e=heap.pop();if(heap.length){let c=0;for(;;){let k=2*c+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[k][0]>=e[0])break;heap[c]=heap[k];c=k}heap[c]=e}return top}
 for(let n=0;heap.length&&n<240000;n++){
  const [,i,j]=pop(),k=key(i,j);if(done.has(k))continue;done.add(k)
  if(abs(i-gi)<2&&abs(j-gj)<2){const p=[b];let q=k;while(q!==undefined){p.push(at(floor(q/4096),q%4096));q=from.get(q)}return p.reverse()}
  for(const [u,v,d] of near){
   const t=toll(i+u,j+v);if(!t||d>1&&(!toll(i+u,j)||!toll(i,j+v)))continue
   const e=key(i+u,j+v),c=cost.get(k)+d*t;if(c<(cost.get(e)??1e9)){cost.set(e,c);from.set(e,k);push([c+far(i+u,j+v)*1.02,i+u,j+v])}
  }
 }
 return null
}
// A line somebody could sail: no staircase, no elbows, and never over a shoal.
function fair(chart,p){
 const wet=(x,z)=>chart.water(x,z)&&chart.height(x,z)<-1.1,clear=(a,b)=>{const D=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/(D||1)*7,nz=-(b[0]-a[0])/(D||1)*7;for(let t=0;t<=D;t+=9){const x=a[0]+(b[0]-a[0])*t/D,z=a[1]+(b[1]-a[1])*t/D;if(!wet(x,z)||!wet(x+nx,z+nz)||!wet(x-nx,z-nz))return false}return true}
 const k=[p[0]];for(let i=0;i<p.length-1;){let m=min(p.length-1,i+60);while(m>i+1&&!clear(p[i],p[m]))m--;k.push(p[m]);i=m}
 const step=13,q=[k[0]];for(let i=1;i<k.length;i++){const D=hypot(k[i][0]-k[i-1][0],k[i][1]-k[i-1][1]),n=max(1,round(D/step));for(let j=1;j<=n;j++)q.push([k[i-1][0]+(k[i][0]-k[i-1][0])*j/n,k[i-1][1]+(k[i][1]-k[i-1][1])*j/n])}
 for(let t=0;t<70;t++)for(let i=1+t%2;i<q.length-1;i+=2){const x=(q[i-1][0]+q[i+1][0])/2,z=(q[i-1][1]+q[i+1][1])/2;if(wet(x,z)&&wet((x+q[i-1][0])/2,(z+q[i-1][1])/2)&&wet((x+q[i+1][0])/2,(z+q[i+1][1])/2))q[i]=[x,z]}
 // Only the points that say something are kept.
 const keep=[q[0]];let last=0;for(let i=1;i<q.length-1;i++){let off=0;for(let j=last+1;j<i+1;j++){const [ax,az]=q[last],[bx,bz]=q[i+1],D=hypot(bx-ax,bz-az)||1;off=max(off,abs((q[j][0]-ax)*(bz-az)-(q[j][1]-az)*(bx-ax))/D)}if(off>.7||i-last>24){keep.push(q[i]);last=i}}
 keep.push(q.at(-1));return keep
}
// She comes in along the front of the jetty from whichever side the harbour lies,
// and is poled off sideways before anybody turns her round.
const off=13
export function charted(chart,b,port){
 const q=berthOf(b),ux=sin(q.yaw),uz=-cos(q.yaw),wet=(x,z,d=1.05)=>chart.water(x,z)&&chart.height(x,z)<-d,end=anchorage(chart,port);if(!end)return null
 let from=null;for(const r of [30,24,38,19,46,off])if(wet(q.x+q.sx*r,q.z+q.sz*r,1.2)){from=[q.x+q.sx*r,q.z+q.sz*r];break}
 const way=from&&search(chart,from,[end.x,end.z]);if(!way)return null
 const far=way[min(way.length-1,9)],side=(far[0]-q.x)*ux+(far[1]-q.z)*uz>0?1:-1
 const start=[q.x+q.sx*off,q.z+q.sz*off];let lead=null;for(const [a,o] of [[36,17],[30,12],[24,8],[19,4],[14,1]]){const x=q.x+ux*side*a+q.sx*o,z=q.z+uz*side*a+q.sz*o;if(wet(x,z)&&wet((x+q.x)/2,(z+q.z)/2)){lead=[x,z];break}}
 const flat=p=>p.flat().map(n=>round(n*10)/10),out=way.slice(1),go=fair(chart,[start,...out])
 // The last length is straight, against the fenders.
 const back=lead?[[q.x,q.z],[q.x+(lead[0]-q.x)*.45,q.z+(lead[1]-q.z)*.45],...fair(chart,[lead,...out])]:fair(chart,[[q.x,q.z],...out])
 return {go:flat(go),back:flat(back.reverse()),yaw:round((side>0?q.yaw+PI:q.yaw)*1000)/1000}
}
// Off a harbour, with room to swing.
const roads=new Map()
export function anchorage(chart,port){
 if(roads.has(port.id))return roads.get(port.id)
 let best=null;for(let r=30;r<420&&!best;r+=15)for(let i=0;i<24;i++){const a=i*PI/12,x=port.x+r*sin(a),z=port.z+r*cos(a);let ok=chart.water(x,z);for(let j=0;j<8&&ok;j++)ok=chart.height(x+15*sin(j*PI/4),z+15*cos(j*PI/4))<-1.5;if(ok){best={x,z};break}}
 roads.set(port.id,best);return best
}
const loops=new WeakMap()
function loop(line,k){
 let m=loops.get(line);if(!m)loops.set(line,m={})
 if(m[k])return m[k]
 const f=line[k],p=[],at=[0];let s=0
 for(let i=0;i<f.length;i+=2){if(i){const d=hypot(f[i]-f[i-2],f[i+1]-f[i-1]);if(!d)continue;at.push(s+=d)}p.push([f[i],f[i+1]])}
 return m[k]={p,at,L:s}
}
// How long it takes them to pole her off and bring her head round.
const shove=16
export const runs=line=>{const a=loop(line,'go').L,b=loop(line,'back').L,out=shove+a/pace+9,home=b/pace+9;return {a,b,out,home,all:out+home+stay}}
const point=(l,u)=>{u=max(0,min(l.L,u));let a=0,b=l.at.length-1;while(b-a>1){const m=a+b>>1;if(l.at[m]<=u)a=m;else b=m}const f=(u-l.at[a])/(l.at[b]-l.at[a]||1);return [l.p[a][0]+(l.p[b][0]-l.p[a][0])*f,l.p[a][1]+(l.p[b][1]-l.p[a][1])*f]}
const yawAt=(l,u)=>{const [a,b]=point(l,u-13),[c,d]=point(l,u+13);return Math.atan2(c-a,-(d-b))}
// Slow off the jetty and slow up to it again.
const run=(D,T,t)=>{const e=min(18,T/2),w=D/(T-e);return t<=0?0:t>=T?D:t<e?w*t*t/(2*e):t>T-e?D-w*(T-t)**2/(2*e):w*(t-e/2)}
// leg: home, out, there, back.
export function whereBarge(line,time,out={}){
 const t=line.at?time-line.at:-1,R=runs(line),go=loop(line,'go'),back=loop(line,'back')
 out.berth=false;out.stop=false
 if(t<0||t>=R.all){const [x,z]=point(back,R.b);out.x=x;out.z=z;out.yaw=line.yaw;out.way=out.speed=0;out.stop=out.berth=true;out.leg='home';out.left=0;out.f=0;return out}
 const way=(q,T)=>max(0,min(1,q/18,(T-q)/18)),soft=k=>(k=max(0,min(1,k)),k*k*(3-2*k)),swing=(a,b,s)=>{let d=b-a;d-=2*PI*round(d/(2*PI));return a+d*s}
 if(t<shove){const [x,z]=point(back,R.b),[u,v]=point(go,0),s=soft(t/9);out.x=x+(u-x)*s;out.z=z+(v-z)*s;out.yaw=swing(line.yaw,yawAt(go,0),soft((t-6)/10));out.way=.12*sin(PI*t/shove);out.leg='out';out.f=0}
 else if(t<R.out){const u=run(R.a,R.out-shove,t-shove),[x,z]=point(go,u);out.x=x;out.z=z;out.yaw=yawAt(go,u);out.way=way(t-shove,R.out-shove);out.leg='out';out.f=u/R.a}
 else if(t<R.out+stay){
  const k=(t-R.out)/stay,e=max(0,min(1,(k-.45)/.5)),s=soft(e),a=yawAt(go,R.a),b=yawAt(back,0);const [x,z]=point(go,R.a),[u,v]=point(back,0)
  out.x=x+(u-x)*s;out.z=z+(v-z)*s;out.yaw=swing(a,b,s);out.way=.2*sin(PI*e);out.stop=true;out.leg='there';out.f=1
 }else{const q=t-R.out-stay,u=run(R.b,R.home,q),[x,z]=point(back,u);out.x=x;out.z=z;out.yaw=yawAt(back,u);out.way=way(q,R.home);out.leg='back';out.f=1-u/R.b}
 out.speed=pace*out.way;out.left=R.all-t;return out
}
// As the rest of the traffic knows her.
export const vesselOf=(id,line)=>({id:-(2e8+id),k:'barge',own:id,line,seed:id*7+3,sails:true,v:pace})
export {moorage,berthOf}
