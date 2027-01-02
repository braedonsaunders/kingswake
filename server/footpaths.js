import {lotBlocked} from '../shared/lotRules.js'
// Finding a way on foot across real ground: round trees and outcrops, over the
// decks somebody laid, and rather along a path that others have worn already.
import {nearbyGrove} from '../shared/grove.js'
import {siteBlocked} from '../shared/sites.js'
import {works,isWork,workCollision,onWharf,onStaging,isPier,wharfFloor} from '../shared/works.js'
import {inside,structureCollision} from '../shared/rules.js'
import {floorAt,approachFloor} from '../shared/foundation.js'
import {homes} from '../shared/homes.js'
import {feet,lengthOf,onSurface} from '../shared/holds.js'
const {hypot,abs,round,max,min}=Math
const {R,W}=feet,N=W*W
const steps=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]]
// One ordinary search and one resumable search can be in flight. A new
// wall can force a synchronous reroute while the second one is suspended.
function workspace(){
const g=new Float32Array(N),from=new Int32Array(N),seen=new Uint32Array(N),shut=new Uint32Array(N)
const heap={k:new Float32Array(N),i:new Int32Array(N),n:0,
 push(key,id){let c=this.n++;const {k,i}=this;while(c){const p=(c-1)>>1;if(k[p]<=key)break;k[c]=k[p];i[c]=i[p];c=p}k[c]=key;i[c]=id},
 pop(){const {k,i}=this,top=i[0],key=k[--this.n],id=i[this.n];let c=0;for(;;){let a=2*c+1;if(a>=this.n)break;if(a+1<this.n&&k[a+1]<k[a])a++;if(k[a]>=key)break;k[c]=k[a];i[c]=i[a];c=a}k[c]=key;i[c]=id;return top}}
return {g,from,seen,shut,heap,turn:0}
}
const direct=workspace(),background=workspace()
// Close to walls a square metre is too coarse. The last few steps to a place, the
// way in by a door and the way out again are looked for a hand's breadth at a time.
const F=.25,span=9.5,body=.24
export function footpaths(chart,v,home){
 const state=new Uint8Array(N),level=new Float32Array(N),dear=new Float32Array(N),tight=new Uint8Array(N),source=chart.source||chart
 const X=i=>home.x+i-R,Z=j=>home.z+j-R,ci=x=>round(x-home.x)+R,cj=z=>round(z-home.z)+R
 const wear=home.wear??={}
 let near=null,revision=0
 const fine=new Map(),tiles=new Map()
 function around(x,z){
  const i=Math.floor(x/8),j=Math.floor(z/8),key=i*32768+j
  let list=tiles.get(key)
  if(!list){
   // A cabin opens as a walker approaches. Never cache the door as
   // a wall just because the first search happened after dark.
   near??=v.builds.filter(b=>onSurface(b)&&hypot(b.x-home.x,b.z-home.z)<R+12).map(b=>b.kind==='cabin'||b.kind==='cottage'?{...b,entry:null}:b)
   list=near.filter(b=>b.stage||isPier(b.kind)||abs(b.x-i*8-4)<=18&&abs(b.z-j*8-4)<=18)
   tiles.set(key,list)
  }
  return list
 }
 function look(id){
  const i=id%W,j=(id-i)/W,x=X(i),z=Z(j);let y=chart.height(x,z),extra=0,ok=true,deck=false,close=0
  for(const b of around(x,z)){
   if(!close&&(b.jetty||b.stage?abs(b.x-x)<16+(b.jetty||15)&&abs(b.z-z)<16+(b.jetty||15):inside(b,{x,z},1.8)))close=1
   // A built wall reaches beyond the planks. A blocked corner on the
   // fine grid must not be a turning point on the metre grid.
   if(b.kind==='deck'&&b.done&&(b.joinery||b.furniture?.length)&&inside(b,{x,z},.8)&&quarter(ajar(b),x,z))ok=false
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
   if(isWork(b.kind)&&!works[b.kind].floor){if(b.kind==='garden'){if(inside(b,{x,z},0))extra+=12}else if(workCollision(b,x,b.y+.2,z,.36)||!b.done&&inside(b,{x,z},.2))ok=false}
   else if(b.kind!=='deck'&&b.kind!=='arch'&&inside(b,{x,z},.42))ok=false
  }
  if(ok&&!deck){
   if(chart.water(x,z)&&y<-.12){if(y<-.42)ok=false;else extra+=4}
   const pool=chart.still?.(x,z);if(pool!=null&&y<pool-.3){if(y<pool-.75)ok=false;else extra+=3}
   if(ok&&(siteBlocked(x,y,z,v.sites)||lotBlocked(chart,x,y,z)))ok=false
   if(ok)for(const n of nearbyGrove(source,x,z,2.2))if(!v.felled[n.id]&&hypot(n.x-x,n.z-z)<n.radius+.38){ok=false;break}
  }
  const w=wear[id]||0
  tight[id]=close;level[id]=y;dear[id]=(1+extra)*(1-.34*min(1,w/30));state[id]=ok?1:2
 }
 // What is under a pair of feet here and whether there is room for the rest of
 // them. A house that is still being built is not walked through either.
 const quarter=(b,x,z)=>{for(const [i,j] of [[0,0],[body,0],[-body,0],[0,body],[0,-body]])if(structureCollision(b,{x:x+i,y:b.y,z:z+j},0))return true;return false}
 // A sliding door opens for whoever lives there.
 const ajar=b=>{if(!b.joinery)return b;let o=null;for(const k in b.joinery)if(b.joinery[k]?.kind==='door'&&!b.joinery[k].open)(o??={...b.joinery})[k]={...b.joinery[k],open:true};return o?{...b,joinery:o}:b}
 function floor(x,z){
  let y=chart.height(x,z),hit=false,deck=false
  for(const b of around(x,z)){
   const far=13+(b.jetty||0)+(b.stage?30:0);if(abs(b.x-x)>far||abs(b.z-z)>far)continue
   if(!b.done){if(b.kind!=='garden'&&b.kind!=='deck'&&inside(b,{x,z},.2))hit=true;continue}
   const h=max(floorAt(b,x,z,b.y+.1),approachFloor(b,x,z));if(h>y){y=h;deck=true}
  }
  return {y,hit,deck}
 }
 const cell=(i,j)=>i*100000+j
 function room(i,j){
  const key=cell(i,j);let o=fine.get(key);if(o)return o
  const x=home.x+i*F,z=home.z+j*F,{y,hit,deck}=floor(x,z);let ok=!hit
  if(ok)for(const b of around(x,z))if(b.done&&abs(b.x-x)<12+(b.jetty||0)&&abs(b.z-z)<12+(b.jetty||0)&&(homes[b.kind]||isWork(b.kind)?structureCollision(b,{x,y,z},body):quarter(ajar(b),x,z))){ok=false;break}
  if(ok&&!deck){
   if(y<-.42&&chart.water(x,z))ok=false
   const pool=chart.still?.(x,z);if(pool!=null&&y<pool-.75)ok=false
   if(ok&&(siteBlocked(x,y,z,v.sites)||lotBlocked(chart,x,y,z)))ok=false
   if(ok)for(const n of nearbyGrove(source,x,z,2.2))if(!v.felled[n.id]&&hypot(n.x-x,n.z-z)<n.radius+.2){ok=false;break}
  }
  if(fine.size>60000)fine.clear()
  fine.set(key,o={y,ok});return o
 }
 const at=(x,z)=>room(round((x-home.x)/F),round((z-home.z)/F))
 // Whether one can walk straight from here to there. Only looks where there is
 // something built, so that most of the lake is free.
 function clear(ax,az,bx,bz){
  const d=hypot(bx-ax,bz-az),n=max(1,Math.ceil(d/.2));let was=null
  for(let k=0;k<=n;k++){
   const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n,i=ci(x),j=cj(z);if(!inside_(i,j))return false
   const id=i+j*W;if(!state[id])look(id);if(!tight[id]){was=null;continue}
   // A sidestep can leave a walker in the clearance around a table.
   // A shortcut may leave that cell, never cross a second blocked one.
   // If built in deeper, keep the steps out found by squeeze.
   const o=at(x,z)
   if(!o.ok&&(k===n||k>0&&o!==was))return false
   if(was&&abs(o.y-was.y)>.62)return false
   was=o
  }
  return true
 }
 // The way out from a point to where the coarse squares begin, or to `to`.
 // Whoever has had something built over them gets out by the nearest side.
 function* squeeze(x,z,to,over,skip){
  const ci0=round((x-home.x)/F),cj0=round((z-home.z)/F),cost=new Map([[cell(ci0,cj0),0]]),back=new Map(),queue=[[0,ci0,cj0]],shut_=new Set(),max_=span/F
  const goal=to&&[round((to.x-home.x)/F),round((to.z-home.z)/F)]
  for(let n=0;queue.length&&n<7000;n++){
   if(n%24===0)yield
   let b=0;for(let k=1;k<queue.length;k++)if(queue[k][0]<queue[b][0])b=k
   const [,i,j]=queue[b];queue[b]=queue.at(-1);queue.pop();const key=cell(i,j);if(shut_.has(key))continue;shut_.add(key)
   const o=room(i,j),X=home.x+i*F,Z=home.z+j*F
   let done=false
   if(o.ok)if(goal)done=i===goal[0]&&j===goal[1]
    else{const a=ci(X),c=cj(Z);if(inside_(a,c)&&open(a+c*W)&&!skip?.has(a+c*W)&&abs(level[a+c*W]-o.y)<.6&&clear(X,Z,home.x+a-R,home.z+c-R))done=true}
   if(done){const way=[];for(let k=key;k!==undefined;k=back.get(k)){const i=Math.round(k/100000),j=k-i*100000;way.push([home.x+i*F,home.z+j*F])}return way.reverse()}
   for(const [dx,dz,d] of steps){
    const a=i+dx,c=j+dz;if(abs(a-ci0)>max_||abs(c-cj0)>max_)continue;const k=cell(a,c);if(shut_.has(k))continue
    const q=room(a,c);if(abs(q.y-o.y)>.5)continue
    if(q.ok&&dx&&dz&&o.ok&&(!room(i+dx,j).ok||!room(i,j+dz).ok))continue
    // Out of a wall, never into one.
    if(!q.ok&&o.ok&&!over)continue
    const g=cost.get(key)+d*(q.ok?1:8);if(g<(cost.get(k)??1e9)-1e-6){cost.set(k,g);back.set(k,key);queue.push([g+(goal?hypot(goal[0]-a,goal[1]-c)*.9:0),a,c])}
   }
  }
  return null
 }
 // The nearest place to a point where somebody can stand, and be got to.
 function footing(x,z,r=2.4){
  if(at(x,z).ok)return {x,z}
  const a=round((x-home.x)/F),b=round((z-home.z)/F),k=Math.ceil(r/F);let best=null,far=1e9
  for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j++){const X=home.x+(a+i)*F,Z=home.z+(b+j)*F,d=hypot(X-x,Z-z);if(d<far&&d<=r&&room(a+i,b+j).ok){far=d;best={x:X,z:Z}}}
  return best
 }
 // Fewer corners, as somebody would walk it.
 function straighten(p){const out=[p[0]];for(let k=0;k<p.length-1;){let m=min(p.length-1,k+40);while(m>k+1&&!clear(...p[k],...p[m]))m--;out.push(p[m]);k=m}return out}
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
  return clear(X(ai),Z(aj),X(bi),Z(bj))
 }
 // A path from one point to another as x,z pairs, or null. It may stop short
 // of the end by `short` metres, which is how one walks up to a tree.
 // The open squares round a square, if there are only a few of them.
 function yard(id,most=700){
  const list=[id],has=new Set(list)
  for(const id of list){if(list.length>most)return null;const i=id%W,j=(id-i)/W;for(const [dx,dz] of steps.slice(0,4)){const n=i+dx+(j+dz)*W;if(inside_(i+dx,j+dz)&&!has.has(n)&&open(n)&&!steep(id,n,1)){has.add(n);list.push(n)}}}
  return has
 }
 function* search(space,p,q,short=0,shy=null){
  const {heap,seen,shut,g,from}=space
  if(!inside_(ci(p.x),cj(p.z))||!inside_(ci(q.x),cj(q.z)))return null
  // The place itself may be taken up by something. Next to it will do.
  let head=[[p.x,p.z]],tail=[],e=-1
  if(!short){
   const f=footing(q.x,q.z);if(!f)return null
   q=f;const d=hypot(q.x-p.x,q.z-p.z)
   if(d<4&&clear(p.x,p.z,q.x,q.z))return plain([[p.x,p.z],[q.x,q.z]])
   if(d<7){const way=yield* squeeze(p.x,p.z,q);if(way&&lengthOf(way.flat())<d*1.6+3)return plain(straighten([[p.x,p.z],...way.slice(1,-1),[q.x,q.z]]))}
   tail=[[q.x,q.z]];e=stand(q.x,q.z,2)
   if(e<0||shy?.b||!clear(X(e%W),Z((e-e%W)/W),q.x,q.z)){const way=yield* squeeze(q.x,q.z,null,false,shy?.b);if(!way)return null;const [x,z]=way.at(-1);e=ci(x)+cj(z)*W;tail=[...way.slice(1).reverse(),[q.x,q.z]]}
  }
  let s=stand(p.x,p.z)
  if(s<0||shy?.a||!clear(p.x,p.z,X(s%W),Z((s-s%W)/W))){const way=(yield* squeeze(p.x,p.z,null,false,shy?.a))||!at(p.x,p.z).ok&&(yield* squeeze(p.x,p.z,null,true,shy?.a));if(!way)return null;const [x,z]=way.at(-1);s=ci(x)+cj(z)*W;head.push(...way.slice(1))}
  const ti=short?q.x-home.x+R:e%W,tj=short?q.z-home.z+R:(e-e%W)/W,h=id=>{const i=id%W;return hypot(i-ti,(id-i)/W-tj)*.72}
  const turn=++space.turn;heap.n=0;g[s]=0;from[s]=-1;seen[s]=turn;heap.push(h(s),s);let found=-1,spent=0
  while(heap.n){
   const id=heap.pop();if(shut[id]===turn)continue;shut[id]=turn
   const i=id%W,j=(id-i)/W
   if(short?hypot(i-ti,j-tj)<=short:id===e){found=id;break}
   if(++spent>15000)break
   if(spent%24===0)yield
   for(const [dx,dz,d] of steps){
    const a=i+dx,b=j+dz;if(!inside_(a,b))continue;const n=a+b*W;if(shut[n]===turn||!open(n))continue
    if(dx&&dz&&(!open(i+dx+j*W)||!open(i+(j+dz)*W)))continue
    // A thin post, fence or piece of furniture may fit between two
    // clear metre squares. Check the edge even when we keep every turn.
    if(steep(id,n,d)||(tight[id]||tight[n])&&!clear(X(i),Z(j),X(a),Z(b)))continue
    const c=g[id]+d*dear[n]*(1+1.6*abs(level[id]-level[n])/d)
    if(seen[n]!==turn||c<g[n]-1e-4){seen[n]=turn;g[n]=c;from[n]=id;heap.push(c+h(n),n)}
   }
  }
  // A yard with only narrow gaps out of it: look for the gap.
  if(found<0){if(shy)return null;const a=yard(s),b=short?null:yard(e);return a||b?yield* search(space,p,q,short,{a,b}):null}
  yield
  const cells=[];for(let id=found;id>=0;id=from[id])cells.push(id)
  cells.reverse()
  // Everybody who passes wears the ground a little.
  for(const id of cells)if((wear[id]||0)<60)wear[id]=(wear[id]||0)+1
  const keep=[cells[0]];for(let k=0;k<cells.length-1;){yield;let far=k+1;for(let m=min(cells.length-1,k+26);m>k+1;m--)if(sees(cells[k],cells[m])){far=m;break}keep.push(cells[far]);k=far}
  const mid=keep.map(id=>[X(id%W),Z((id-id%W)/W)])
  // Both ends are walked as straight as the walls allow.
  const first=straighten([...head,...mid.slice(0,2)]),rest=mid.slice(2)
  if(!tail.length)return plain([...first,...rest])
  const pts=[...first,...rest],end=straighten([...pts.slice(-2),...tail])
  return plain([...pts.slice(0,-2),...end])
 }
 function plain(p){
  const out=[];for(const [x,z] of p){const X=round(x*20)/20,Z=round(z*20)/20;if(out.length&&hypot(X-out.at(-2),Z-out.at(-1))<.02)continue;out.push(X,Z)}
  if(out.length===2)out.push(out[0],out[1])
  return out
 }
 function forget(x,z,r=4){revision++;near=null;tiles.clear();fine.clear();const a=ci(x),b=cj(z),k=Math.ceil(r);for(let i=max(0,a-k);i<=min(W-1,a+k);i++)for(let j=max(0,b-k);j<=min(W-1,b+k);j++)state[i+j*W]=0}
 function way(...args){
  const run=search(direct,...args)
  for(;;){const next=run.next();if(next.done)return next.value}
 }
 function* plan(...args){
  const at=revision,run=search(background,...args)
  while(at===revision){const next=run.next();if(next.done)return next.value;yield}
  // Undefined asks the queue to try again against the new layout.
 }
 return {way,plan,forget,at,get revision(){return revision},footing,clear,free:(x,z)=>at(x,z).ok,stand:(x,z,r)=>{const id=stand(x,z,r);return id<0?null:{x:X(id%W),z:Z((id-id%W)/W),y:level[id]}},open:(x,z)=>open(ci(x)+cj(z)*W),wear,width:W,radius:R}
}
