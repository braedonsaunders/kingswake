// Lays out the roads of the lake: cart roads from the back gate of one town to
// the next over the real ground, where the going is easiest, and the path from
// every gate to the camp beside it. Islands have only their own.
// Usage: node tools/roads.mjs [save.json]   DRY=1 to look without writing.
// A save only lends the places to avoid.
import {writeFileSync,readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {survey} from '../shared/streets.js'
import {clearings} from '../shared/clearings.js'
import {planner,ease,widen,even,thin,radius,cellOf} from './lib/roadPlan.mjs'
import {dealers} from '../shared/dealers.js'
import {siteById} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
const {hypot,abs,min,max,round,ceil}=Math
const atlas=loadAtlas(),a={...atlas,height:atlas.raw}
const save=process.argv[2]&&JSON.parse(readFileSync(process.argv[2])),land=save&&(save.w?.province||save.province)
const holds=land?[...(land.holds||[]).map(h=>({x:h.x,z:h.z,r:190})),...land.builds.map(b=>({x:b.x,z:b.z,r:60}))]:[]
// The way out of a town is the stair behind its great hall.
const gates=[],camps=[],anchor={}
for(const port of atlas.ports){
 const d=survey(atlas,port,true),c=clearings[port.id]
 const doors=d.decks.filter(k=>(k.type==='trail'||k.type==='bridge')&&k.back<d.back-10)
 // Straight on, unless that is wet: then whichever way out is the driest.
 const ways=doors.flatMap(k=>Array.from({length:15},(_,i)=>{
  const t=(i-7)*.2,w=t+(k.cross||0)*Math.PI/2,x=k.x+(k.cross||0)*k.w/2,z=k.cross?k.z:k.back,A=d.world(x,z),at=n=>d.world(x+n*Math.sin(w),z-n*Math.cos(w)),B=at(12);let dry=0
  for(let n=3;n<75;n+=6){const q=at(n);if(a.height(q.x,q.z)>.7&&!d.blocked(q.x,q.z))dry++;else if(n<16)dry-=9}
  return {A,B,v:dry-abs(t)*1.5-hypot(A.x-c[0],A.z-c[1])*.01}
 }))
 const best=ways.sort((p,q)=>q.v-p.v)[0];if(!best||best.v<0){console.log('no way out of',port.name);continue}
 const {A,B}=best
 gates.push([port.id,'gate',3.9,[A.x,A.z,B.x,B.z]]);anchor[port.id]=[B.x,B.z]
}
const P=planner(a,{holds,keep:dealers.map(d=>({x:d.x,z:d.z,r:d.r+1.5,id:d.id}))})
const water=(x,z)=>{const y=a.height(x,z),s=a.still(x,z);if(s!==null&&s>y+.03)return s;return y<.12?0:null}
for(const [id,A] of Object.entries(anchor)){
 const [x,z]=clearings[id],l=hypot(x-A[0],z-A[1]);if(l<24)continue
 P.free.clear();P.free.add('camp.'+id)
 const f=P.find(A,[x,z],{limit:2e5});if(!f){console.log('no path to the camp of',id);continue}
 let way=even(f.path,5);while(way.length>2&&hypot(way.at(-1)[0]-x,way.at(-1)[1]-z)<19)way.pop()
 camps.push([id,'camp',2.15,even(ease(way,{step:5,sigma:9,passes:2}),8).flat()])
}
// from, to, width. Between Stone Keel and Sturgeon’s Gate the shore is not ours to build on.
const plan=[
 ['bell','cairn',3.6],
 ['west','elm',3.6],
 ['oak','drift',3.6],
 ['oak','lamp',3.6],
 ['saint','salt',4.4],
 ['pine','tarn',3.6],
 ['tarn','rook',3.6],
 ['','fleche',2.4]
]
const only=process.env.ONLY?.split(','),roads=[],step=4
const cum=p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return s}
// The nearest spot on what has been laid already.
function onto(x,z,skip){
 let best={d:1e9}
 for(const r of roads){if(r===skip)continue;for(let i=1;i<r.p.length;i++){const A=r.p[i-1],B=r.p[i],dx=B[0]-A[0],dz=B[1]-A[1],t=max(0,min(1,((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz))),d=hypot(A[0]+t*dx-x,A[1]+t*dz-z);if(d<best.d)best={d,x:A[0]+t*dx,z:A[1]+t*dz,y:A[2]+t*(B[2]-A[2]),r,i,t}}}
 return best
}
function lay(from,to,w){
 P.free.clear()
 let A=from?anchor[from]:null,B=anchor[to]
 if(!B){
  // Up to the edge of the place, on the side the road comes from.
  const s=siteById.get(to),q=onto(s.x,s.z),r=(s.small?s.r+7:min(s.r,60)+16)+6
  if(q.d<3200||from){
   const c=from?anchor[from]:[q.x,q.z];let best=null
   for(let k=0;k<72;k++){const t=k*Math.PI/36,x=s.x+r*Math.sin(t),z=s.z+r*Math.cos(t);if(P.shut(x,z)||water(x,z)!==null||a.height(x,z)<.7)continue;const v=hypot(x-c[0],z-c[1]);if(!best||v<best.v)best={v,x,z}}
   if(!best)return console.log('no edge',to)
   B=[best.x,best.z];A??=(o=>[o.x,o.z])(onto(...B))
  }else return console.log('too far',to,round(q.d))
 }
 const f=P.find(A,B);if(!f)return console.log('NO WAY',from,to)
 let way=even(f.path,8)
 // Two roads that leave a town together are one road until they part.
 // Allow a full sample beyond the 25 m verge before smoothing the fork.
 const near=way.map(([x,z])=>roads.length?onto(x,z).d<25+8:false),n=way.length
 let i0=0,i1=n-1,start=null,end=null
 if(roads.length){while(i0<n-1&&near[i0])i0++;while(i1>i0&&near[i1])i1--}
 if(i0>=i1)return console.log('all of it is there already',from,to)
 if(i0>0){start=onto(...way[i0]);way=way.slice(i0);way.unshift([start.x,start.z])}
 if(i1<n-1){const k=way.length-(n-1-i1);end=onto(...way[k-1]);way=way.slice(0,k);way.push([end.x,end.z])}
 const wetAt=way.filter(([x,z])=>water(x,z)!==null)
 const ok=(x,z)=>{for(const [u,v] of [[0,0],[5,0],[-5,0],[0,5],[0,-5]])if(P.shut(x+u,z+v))return false;return water(x,z)===null&&water(x+4,z)===null&&water(x-4,z)===null&&water(x,z+4)===null&&water(x,z-4)===null||wetAt.some(q=>hypot(q[0]-x,q[1]-z)<34)}
 const free=(x,z)=>ok(x,z)
 let p=ease(way,{ok:free,step:8,sigma:w>3?36:20,passes:5});p=widen(p,w>3?46:20,{ok:free,step:8})
 p=ease(p,{ok:free,step:8,sigma:11,passes:1});p=even(p,step)
 // --- levels
 const N=p.length,nat=p.map(([x,z])=>a.height(x,z)),wet=p.map(([x,z])=>water(x,z)),bridges=[],lo=new Float64Array(N).fill(.85)
 for(let i=0;i<N;i++){
  if(wet[i]===null)continue
  let j=i,last=i;while(j<N&&j-last<4){if(wet[j]!==null)last=j;j++}
  let level=0,low=99;for(let k=i;k<=last;k++)if(wet[k]!==null){level=max(level,wet[k]);low=min(low,nat[k])}
  const long=(last-i+1)*step
  if(long<=12&&level-low<1.9)for(let k=i-1;k<=last+1;k++)lo[max(0,min(N-1,k))]=level+1.05
  else{const s=max(1,i-1),e=min(N-2,last+1);for(let k=s-1;k<=e+1;k++)lo[max(0,min(N-1,k))]=level+(long>50?2.3:1.7);bridges.push({s,e,level,long,low})}
  i=last
 }
 const run=p.map((q,i)=>i?hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):step),g=i=>(w>3?.098:.13)*run[i],y=nat.map((v,i)=>wet[i]!==null?wet[i]:v),Y0=start?start.y:nat[0],Y1=end?end.y:nat[N-1]
 {const s=26/step,k=ceil(s*2.4),q=y.map((_,i)=>{let S=0,V=0;for(let j=-k;j<=k;j++){const o=max(0,min(N-1,i+j)),e=Math.exp(-j*j/(2*s*s));S+=e;V+=e*y[o]}return V/S});for(let i=0;i<N;i++)y[i]=q[i]}
 const pin=()=>{y[0]=Y0;y[N-1]=Y1;for(let i=1;i<N-1;i++)y[i]=max(y[i],lo[i])}
 pin()
 const level=()=>{for(let r=0;r<2600;r++){let bad=0;for(let i=1;i<N;i++){const d=y[i]-y[i-1];if(abs(d)>g(i)+1e-4){const m=(abs(d)-g(i))/2*(d>0?1:-1);y[i-1]+=m;y[i]-=m;bad++}}pin();if(!bad)break}}
 level()
 for(let r=0;r<3;r++){const q=y.slice();for(let i=2;i<N-2;i++)y[i]=(q[i-2]+2*q[i-1]+3*q[i]+2*q[i+1]+q[i+2])/9;pin()}
 level()
 const road={from:from||null,to,w,p:p.map(([x,z],i)=>[x,z,y[i]]),bridges,start,end,nat}
 const S=cum(p);let ti=0,cut=0,fill=0,grade=0,tight=1e6
 for(let i=0;i<N;i++){const on=bridges.some(b=>i>=b.s&&i<=b.e);if(!on&&wet[i]===null){cut=max(cut,nat[i]-y[i]);fill=max(fill,y[i]-nat[i])}if(i)grade=max(grade,abs(y[i]-y[i-1])/(S[i]-S[i-1]));if(i>4&&i<N-5){const R=radius(p[i-4],p[i],p[i+4]);if(R<tight){tight=R;ti=i}}}
 let gi=0;for(let i=1;i<N;i++)if(abs(y[i]-y[i-1])/(S[i]-S[i-1])>grade-.001)gi=i
 console.log((from||'·')+'-'+to,round(S.at(-1))+' m','cut '+cut.toFixed(1),'fill '+fill.toFixed(1),'grade '+(100*grade).toFixed(1)+'% at '+gi+'/'+N,'bend '+round(tight)+' at '+ti+' ('+p[ti].map(round)+')',bridges.length?'bridges '+bridges.map(b=>b.long+' m @'+b.level.toFixed(1)+' ('+p[b.s].map(round)+')').join(', '):'',start?'leaves '+(start.r.from||'')+'-'+start.r.to:'',end?'joins '+(end.r.from||'')+'-'+end.r.to:'')
 roads.push(road)
 for(const [x,z] of p){const k=cellOf(x,z);for(const d of [0,1,-1,5400,-5400])P.used[k+d]=1}
}
for(const [from,to,w] of plan)if(!only||only.includes((from||'')+'-'+to))lay(from,to,w)
// --- finger posts, wherever one road leaves another or comes in to a place
const total=roads.map(r=>cum(r.p)),nodes=[]
const node=(x,z,o={})=>{let n=nodes.find(n=>hypot(n.x-x,n.z-z)<14);if(!n){n={x,z,links:[],names:[]};nodes.push(n)}if(o.name)n.names.push(o.name);return n}
const title=id=>atlas.ports.find(p=>p.id===id)?.name||siteById.get(id)?.name
const stops=roads.map((r,k)=>{const S=total[k],list=[{s:0,n:node(r.p[0][0],r.p[0][1],{name:r.start?null:title(r.from)})},{s:S.at(-1),n:node(r.p.at(-1)[0],r.p.at(-1)[1],{name:r.end?null:title(r.to)})}];return list})
roads.forEach((r,k)=>{for(const [q,p] of [[r.start,r.p[0]],[r.end,r.p.at(-1)]])if(q){const o=roads.indexOf(q.r),A=q.r.p[q.i-1],s=total[o][q.i-1]+hypot(p[0]-A[0],p[1]-A[1]);stops[o].push({s,n:node(p[0],p[1])})}})
stops.forEach((list,k)=>{list.sort((a,b)=>a.s-b.s);for(let i=1;i<list.length;i++){const A=list[i-1],B=list[i];if(A.n===B.n)continue;const l={a:A.n,b:B.n,l:B.s-A.s,k,sa:A.s,sb:B.s};A.n.links.push(l);B.n.links.push(l)}})
const at=(k,s)=>{const S=total[k],p=roads[k].p;let i=1;while(i<S.length-1&&S[i]<s)i++;const t=(s-S[i-1])/(S[i]-S[i-1]);return [p[i-1][0]+t*(p[i][0]-p[i-1][0]),p[i-1][1]+t*(p[i][1]-p[i-1][1])]}
const posts=[]
for(const n of nodes){
 if(n.links.length<3||reserveAt(n.x,n.z))continue
 const arms=n.links.map(l=>{
  const out=l.a===n,far=at(l.k,out?min(l.sb,l.sa+26):max(l.sa,l.sb-26)),D=new Map([[n,0],[out?l.b:l.a,l.l]]),todo=[out?l.b:l.a],found=[]
  while(todo.length){todo.sort((p,q)=>D.get(p)-D.get(q));const q=todo.shift();for(const name of q.names)if(name&&!found.some(f=>f[0]===name))found.push([name,round(D.get(q)/100)/10]);for(const m of q.links){const o=m.a===q?m.b:m.a,d=D.get(q)+m.l;if(!D.has(o)||D.get(o)>d){D.set(o,d);if(!todo.includes(o))todo.push(o)}}}
  return {yaw:Math.atan2(far[0]-n.x,n.z-far[1]),names:found.filter(f=>f[1]<60),far,w:roads[l.k].w}
 })
 // Each arm says what is nearest that way and is not nearer another way.
 const lists=arms.map(q=>q.names.filter(([name,d])=>!arms.some(o=>o!==q&&o.names.some(([m,e])=>m===name&&e<d))).slice(0,2))
 arms.forEach((q,i)=>q.names=lists[i])
 // In the widest gap between two arms, clear of the wheels.
 const yaws=arms.map(q=>q.yaw).sort((p,q)=>p-q);let best={g:0}
 yaws.forEach((y,i)=>{const e=i+1<yaws.length?yaws[i+1]:yaws[0]+2*Math.PI;for(const r of [5.2,6.5,8])for(const t of [.5,.35,.65]){const b=y+(e-y)*t,x=n.x+r*Math.sin(b),z=n.z-r*Math.cos(b),far=onto(x,z).d;if(far<3.6||water(x,z)!==null||P.shut(x,z))continue;const g=min(e-y,2.4)-abs(r-5.2)*.1;if(g>best.g)best={g,x,z}}})
 if(!best.g){console.log('no room for a post at',round(n.x),round(n.z));continue}
 if(arms.filter(q=>q.names.length).length<2)continue
 posts.push([round(best.x*10)/10,round(best.z*10)/10,arms.filter(q=>q.names.length).map(q=>[round(q.yaw*100)/100,...q.names.map(([m,d])=>[m,d])])])
}
// --- and the book of it
const dm=v=>round(v*10),deltas=(list,f)=>{const out=[];let was=null;for(const q of list){const v=f(q);out.push(...v.map((n,i)=>was?n-was[i]:n));was=v}return out}
const out=roads.map(r=>{
 const marks=new Set(r.bridges.flatMap(b=>[b.s,b.e]))
 const cuts=[0,...[...marks].sort((p,q)=>p-q),r.p.length-1].filter((v,i,l)=>!i||v!==l[i-1]);let p=[],where=new Map()
 for(let i=1;i<cuts.length;i++){
  const slice=r.p.slice(cuts[i-1],cuts[i]+1)
  if(p.length)p.pop()
  where.set(cuts[i-1],p.length);p.push(...thin(slice));where.set(cuts[i],p.length-1)
 }
 const draw=b=>{
  // Open water under the deck, deep enough for a keel and wide enough for a hull.
  let best=null,from=null,S=0
  for(let i=b.s;i<=b.e;i++){
   const [x,z]=r.p[i],was=r.p[i-1]
   if(i>b.s)S+=hypot(x-was[0],z-was[1])
   if(b.level-a.height(x,z)>1.7){from??=S;if(!best||S-from>best[1]-best[0])best=[from,S]}else from=null
  }
  const long=best?best[1]-best[0]:0
  if(long<20)return []
  const half=min(19,round(long/2)),all=S,mid=max(half+9,min(all-half-9,(best[0]+best[1])/2))
  return all>2*half+18?[[round(mid),half]]:[]
 }
 return [r.from||'',r.to,r.w,deltas(p,q=>[dm(q[0]),dm(q[1])]),deltas(p,q=>[round(q[2]*100)]),r.bridges.map(b=>[where.get(b.s),where.get(b.e),round(b.level*100)/100,...draw(b)]),r.end?'':'open']
})
console.log('points',out.reduce((n,r)=>n+r[4].length,0),'km',round(total.reduce((n,S)=>n+S.at(-1),0)/1000),'posts',posts.length)
if(!process.env.DRY)writeFileSync(new URL('../shared/roadLines.js',import.meta.url),'// Generated by tools/roads.mjs. [from, to, width, centres, heights, bridges]: steps from\n// one point to the next, in decimetres across and centimetres up. The gates and\n// the paths to the camps are in metres and lie on the ground as it is.\nexport const rows=[\n'+[...gates,...camps,...out].map(r=>' '+JSON.stringify(r)).join(',\n')+'\n]\n// Finger posts: where, and for each arm its bearing and what lies that way in kilometres.\nexport const posts=[\n'+posts.map(p=>' '+JSON.stringify(p)).join(',\n')+'\n]\n')
