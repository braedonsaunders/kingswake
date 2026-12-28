// Finding a way on foot across real ground: round trees and outcrops, over the
// decks somebody laid, and rather along a path that others have worn already.
import {nearbyGrove} from '../shared/grove.js'
import {siteBlocked} from '../shared/sites.js'
import {works,isWork,workCollision,onWharf,onStaging,isPier,wharfFloor} from '../shared/works.js'
import {inside,size} from '../shared/rules.js'
import {feet} from '../shared/holds.js'
const {hypot,abs,round,max,min}=Math
const {R,W}=feet,N=W*W
const steps=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]]
// Shared between all towns: only one search ever runs at a time.
const g=new Float32Array(N),from=new Int32Array(N),seen=new Uint32Array(N),shut=new Uint32Array(N)
let turn=0
const heap={k:new Float32Array(N),i:new Int32Array(N),n:0,
 push(key,id){let c=this.n++;const {k,i}=this;while(c){const p=(c-1)>>1;if(k[p]<=key)break;k[c]=k[p];i[c]=i[p];c=p}k[c]=key;i[c]=id},
 pop(){const {k,i}=this,top=i[0],key=k[--this.n],id=i[this.n];let c=0;for(;;){let a=2*c+1;if(a>=this.n)break;if(a+1<this.n&&k[a+1]<k[a])a++;if(k[a]>=key)break;k[c]=k[a];i[c]=i[a];c=a}k[c]=key;i[c]=id;return top}}
export function footpaths(chart,v,home){
 const state=new Uint8Array(N),level=new Float32Array(N),dear=new Float32Array(N),source=chart.source||chart
 const X=i=>home.x+i-R,Z=j=>home.z+j-R,ci=x=>round(x-home.x)+R,cj=z=>round(z-home.z)+R
 const wear=home.wear??={}
 let near=null
 function look(id){
  const i=id%W,j=(id-i)/W,x=X(i),z=Z(j);let y=chart.height(x,z),extra=0,ok=true,deck=false
  near??=v.builds.filter(b=>hypot(b.x-home.x,b.z-home.z)<R+12)
  for(const b of near){
   if(b.kind==='deck'&&b.done&&inside(b,{x,z},.05)){
    // Four walls are gone round, not through. Whoever has business inside uses the door.
    if(b.joinery&&(b.joinery.roof||[0,1,2,3].some(r=>['wall','window','door'].includes(b.joinery['e0'+r]?.kind)))&&inside(b,{x,z},-.05))ok=false
    y=b.y;deck=true;continue
   }
   if(isPier(b.kind)){
    // A path search can visit thousands of squares. Only look at the planks
    // and the steps of landings which could possibly reach this square.
    const span=(b.jetty||0)+14
    if(abs(x-b.x)>span||abs(z-b.z)>span)continue
    if(b.done?onWharf(b,x,z,-.12):inside(b,{x,z},.2)){if(!b.done||workCollision(b,x,b.y+.2,z,.34))ok=false;else{y=b.y;deck=true}}else if(b.done)y=max(y,wharfFloor(b,x,z));continue}
   if(b.stage&&onStaging(b.stage,x,z,.12)){y=b.stage[4];deck=true;continue}
   if(abs(b.x-x)>10||abs(b.z-z)>10)continue
   if(isWork(b.kind)&&!works[b.kind].floor){if(b.kind==='garden'){if(inside(b,{x,z},0))extra+=2}else if(workCollision(b,x,b.y+.2,z,.36)||!b.done&&inside(b,{x,z},.2))ok=false}
   else if(b.kind!=='deck'&&b.kind!=='arch'&&inside(b,{x,z},.42))ok=false
  }
  if(ok&&!deck){
   if(chart.water(x,z)&&y<-.12){if(y<-.42)ok=false;else extra+=4}
   const pool=chart.still?.(x,z);if(pool!=null&&y<pool-.3){if(y<pool-.75)ok=false;else extra+=3}
   if(ok&&siteBlocked(x,y,z,v.sites))ok=false
   if(ok)for(const n of nearbyGrove(source,x,z,2.2))if(!v.felled[n.id]&&hypot(n.x-x,n.z-z)<n.radius+.38){ok=false;break}
  }
  const w=wear[id]||0
  level[id]=y;dear[id]=(1+extra)*(1-.34*min(1,w/30));state[id]=ok?1:2
 }
 const open=id=>{if(!state[id])look(id);return state[id]===1}
 const inside_=(i,j)=>i>0&&j>0&&i<W-1&&j<W-1
 // The nearest cell to a point that can be stood on.
 function stand(x,z,r=3){
  const a=ci(x),b=cj(z);let best=-1,far=1e9
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(!inside_(a+i,b+j))continue;const d=hypot(X(a+i)-x,Z(b+j)-z);if(d<far&&open(a+i+(b+j)*W)){far=d;best=a+i+(b+j)*W}}
  return best
 }
 const steep=(a,b,d)=>abs(level[a]-level[b])>.72*d
 function sees(a,b){
  const ai=a%W,aj=(a-ai)/W,bi=b%W,bj=(b-bi)/W,d=hypot(bi-ai,bj-aj),n=Math.ceil(d*2);let was=a,cost=dear[a]
  for(let k=1;k<=n;k++){const i=round(ai+(bi-ai)*k/n),j=round(aj+(bj-aj)*k/n),id=i+j*W;if(id===was)continue;if(!open(id)||steep(was,id,1.2)||dear[id]>cost*1.35+.05)return false;was=id}
  return true
 }
 // A path from one point to another as x,z pairs, or null. It may stop short
 // of the end by `short` metres, which is how one walks up to a tree.
 function way(p,q,short=0){
  const s=stand(p.x,p.z);if(s<0||!inside_(ci(q.x),cj(q.z)))return null
  let e=-1
  if(!short){e=stand(q.x,q.z,2);if(e<0)return null}
  const ti=short?q.x-home.x+R:e%W,tj=short?q.z-home.z+R:(e-e%W)/W,h=id=>{const i=id%W;return hypot(i-ti,(id-i)/W-tj)*.72}
  turn++;heap.n=0;g[s]=0;from[s]=-1;seen[s]=turn;heap.push(h(s),s);let found=-1,spent=0
  while(heap.n){
   const id=heap.pop();if(shut[id]===turn)continue;shut[id]=turn
   const i=id%W,j=(id-i)/W
   if(short?hypot(i-ti,j-tj)<=short:id===e){found=id;break}
   if(++spent>15000)break
   for(const [dx,dz,d] of steps){
    const a=i+dx,b=j+dz;if(!inside_(a,b))continue;const n=a+b*W;if(shut[n]===turn||!open(n))continue
    if(dx&&dz&&(!open(i+dx+j*W)||!open(i+(j+dz)*W)))continue
    if(steep(id,n,d))continue
    const c=g[id]+d*dear[n]*(1+1.6*abs(level[id]-level[n])/d)
    if(seen[n]!==turn||c<g[n]-1e-4){seen[n]=turn;g[n]=c;from[n]=id;heap.push(c+h(n),n)}
   }
  }
  if(found<0)return null
  const cells=[];for(let id=found;id>=0;id=from[id])cells.push(id)
  cells.reverse()
  // Everybody who passes wears the ground a little.
  for(const id of cells)if((wear[id]||0)<60)wear[id]=(wear[id]||0)+1
  const keep=[cells[0]];for(let k=0;k<cells.length-1;){let far=k+1;for(let m=min(cells.length-1,k+26);m>k+1;m--)if(sees(cells[k],cells[m])){far=m;break}keep.push(cells[far]);k=far}
  const out=[];keep.forEach((id,k)=>{const i=id%W,j=(id-i)/W;if(!k)out.push(round(p.x*10)/10,round(p.z*10)/10);else out.push(round(X(i)*10)/10,round(Z(j)*10)/10)})
  if(!short){out[out.length-2]=round(q.x*10)/10;out[out.length-1]=round(q.z*10)/10;if(keep.length===1)out.unshift(round(p.x*10)/10,round(p.z*10)/10)}
  else if(keep.length===1)out.push(round(X(found%W)*10)/10,round(Z((found-found%W)/W)*10)/10)
  return out
 }
 function forget(x,z,r=4){near=null;const a=ci(x),b=cj(z),k=Math.ceil(r);for(let i=max(0,a-k);i<=min(W-1,a+k);i++)for(let j=max(0,b-k);j<=min(W-1,b+k);j++)state[i+j*W]=0}
 return {way,forget,stand:(x,z,r)=>{const id=stand(x,z,r);return id<0?null:{x:X(id%W),z:Z((id-id%W)/W),y:level[id]}},open:(x,z)=>open(ci(x)+cj(z)*W),wear,width:W,radius:R}
}
