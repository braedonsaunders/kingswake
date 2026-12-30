// Leaving a pier and coming back to one. Nobody is put anywhere: her own hands
// pole her off, back her out past the end of the planks, swing her round and set
// a sail; and coming home they do the same thing the other way about. The whole
// of it is laid down when the order is given, so that everybody on the lake can
// work out for themselves where she is, and nobody has to be told twice.
import {specs,beamOf,offset,draught,wrap} from './navy.js'
import {pierside,mooring} from './harbours.js'
import {barriers,touching} from './fending.js'
const {PI,sin,cos,abs,min,max,hypot,atan2,sqrt,round:whole}=Math,TAU=2*PI
const clamp=(v,a,b)=>max(a,min(b,v)),round=v=>Math.round(v*1e4)/1e4
// A plan is a pose and what is done from there, one thing after another:
// [way, seconds, pace at the start, pace at the end, [metres, turn a metre]…].
// Way is 1 ahead, -1 astern, 0 sideways (where the turn is a bearing instead)
// and 2 for standing by while somebody sees to the lines.
// Brief ramps onto and off the sweeps with a steady pull between.
// Integrate the rate exactly so the final position is still the berth.
const ramp=.16
function passage(u,a,b){
 const mid=(1-.5*ramp*(a+b))/(1-ramp)
 if(u<ramp){const v=a+(mid-a)*u/ramp;return [u*(a+v)*.5,v]}
 if(u>1-ramp){const v=b+(mid-b)*(1-u)/ramp;return [1-(1-u)*(b+v)*.5,v]}
 return [u*mid+.5*ramp*(a-mid),mid]
}
function ahead(q,way,d,c){
 const h=q.yaw,e=h+c*d
 if(abs(c)<1e-7){q.x+=way*sin(h)*d;q.z-=way*cos(h)*d}
 else{q.x+=way*(cos(h)-cos(e))/c;q.z-=way*(sin(e)-sin(h))/c}
 q.yaw=e
}
export const lasts=p=>p.runs.reduce((n,r)=>n+r[1],0)
export function pose(p,time){
 const q={x:p.x,z:p.z,yaw:p.yaw,speed:0,sway:0,turn:0,run:p.runs.length,u:1,left:0,done:false};let t=max(0,time-p.at)
 for(let i=0;i<p.runs.length;i++){
  const [way,secs,a,b,...legs]=p.runs[i],u=min(1,t/secs),long=legs.reduce((n,l)=>n+l[0],0)
  const [ratio,pace]=passage(u,a,b),v=long*pace/secs
  let d=long*clamp(ratio,0,1)
  if(way===0){if(i===0&&p.swing){q.yaw+=p.swing*u*u*(3-2*u);if(t<secs)q.turn=p.swing*6*u*(1-u)/secs}const s=legs[0][1];q.x+=sin(s)*d;q.z-=cos(s)*d;if(t<secs)q.sway=v*sin(s-q.yaw)}
  else if(way!==2)for(const [l,c] of legs){const n=min(l,d);ahead(q,way,n,c);if(t<secs&&d<=l&&(d>0||l===legs[0][0])&&!q.at){q.speed=way*v;q.turn=c*v;q.at=1}d-=n;if(d<=0)break}
  if(t<secs){q.run=i;q.u=u;q.left=secs-t;delete q.at;q.yaw=wrap(q.yaw);return q}
  t-=secs
  if(i===p.runs.length-1){q.speed=way===1||way===-1?way*v:0;q.done=true}
 }
 delete q.at;q.yaw=wrap(q.yaw);return q
}
// How much canvas there is on her while it is being done.
export function canvasOf(p,time,q=pose(p,time)){
 if(p.kind==='in'){
  // Keep a little canvas drawing on a long approach, then furl before
  // the sideways pull. A steamer's rig ignores this value.
  const open=q.run===0&&p.runs[0][0]===1?.32*clamp((1-q.u)*4,0,1):0
  return max(0,(p.canvas||0)*(1-(time-p.at)/2.6),open*clamp(time-p.at,0,1))
 }
 const last=p.runs.length-1;return q.done?.5:q.run<last?0:.5*clamp((q.u-.25)/.75,0,1)
}
// From when somebody who would rather do it themselves may have the wheel.
// For the eye: where she lies when she is tied up, and which side of her the lake is.
export function berthed(p){
 const q=p.kind==='off'?{x:p.x,z:p.z,yaw:p.yaw}:end(p),r=p.runs.find(r=>r[0]===0&&!(r===p.runs[0]&&p.kind==='in'&&p.swing!=null&&p.runs.length>1))
 return {x:q.x,z:q.z,yaw:q.yaw,side:r?(sin(r[4][1]-q.yaw)>0?1:-1)*(p.kind==='off'?1:-1):0}
}
// How far her lines and her plank are off the pier, from 0, fast, to 1.
export function loose(p,time){
 const t=time-p.at-(p.wait||0),on=(a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
 if(p.kind==='off')return {plank:on(0,1.2),lines:on(.5,2.4)}
 const all=lasts(p);return {plank:1-on(all-1,all-.1),lines:1-on(all-2.6,all-.8)}
}
export function free(p,q){
 if(p.kind==='off')return q.done||q.run>=p.runs.length-1
 return q.run===0&&p.runs[0][0]===1&&q.u<.62
}

// ---- Laying it down --------------------------------------------------------
const lie=(chart,port,s)=>{const {x,z,yaw}=mooring(port,s,chart);return {x,z,yaw}}
// Which way is off, how far there is room to be poled, and what she must go
// back past before she can turn.
function berthing(chart,port,s,{land,ships}={}){
 const h=specs(s),half=beamOf(h)/2,B=lie(chart,port,s)
 // Piers, boards and moored ships, looked up once in patches.
 const patch=new Map(),near=q=>{const i=whole(q.x/40),j=whole(q.z/40),k=i*4096+j;let l=patch.get(k);if(!l)patch.set(k,l=barriers(chart,{x:i*40,z:j*40},h.L/2+30,land?.builds||(port.own?[port.own]:null),ships,s));return l}
 const o={B,h,side:1,slide:0,back:0,solid:(q,pad)=>touching(near(q),q,h,q.yaw,pad)}
 if(port.own){
  o.side=port.sx*cos(B.yaw)+port.sz*sin(B.yaw)>0?1:-1
  return Object.assign(o,{own:true,slide:3,back:h.L*.6+8})
 }
 const at=chart.source&&pierside(chart,port,s);if(!at)return Object.assign(o,{roads:true})
 const {D,lx,lz}=at,edge=lx+half;let room=2.6
 for(const b of D.boats)if(!b.front&&b.x>lx&&b.z+4>lz-h.L/2)room=min(room,b.x-1.4-edge)
 for(const p of D.piers)if(p.x>lx&&p.front>lz-h.L/2)room=min(room,p.x-p.w/2-.6-edge)
 const base=D.world(0,0),c=cos(D.yaw),n=sin(D.yaw),plain=o.solid
 return Object.assign(o,{slide:clamp(room,.5,2.6),back:D.tip+h.L/2+3-lz,
  solid:(q,pad)=>{for(const k of [-.46,-.23,0,.23,.46]){const e=offset(q,0,k*h.L),dx=e.x-base.x,dz=e.z-base.z,u=dx*c+dz*n,v=dz*c-dx*n;if(D.boats.some(b=>abs(u-b.x)<.95+half&&abs(v-b.z)<4))return 1}return plain(q,pad)}})
}
// Is there water under all of her here, and nothing in the way?
function afloat(chart,o,q,pad=.25,already=0){
 const deep=o.deep??=-min(draught(o.h),1.05)
 for(const k of [-.46,-.23,0,.23,.46]){const e=offset(q,0,k*o.h.L);if(chart.height(e.x,e.z)>deep)return false}
 const d=o.solid(q,pad);return !(d>already)
}
function clear(chart,o,plan,from=0,to=1e9){
 const all=lasts(plan),start=pose(plan,plan.at),was=o.solid(start,.25)
 // A step of a metre or so, however fast she is going.
 for(let t=max(.01,from),q;t<=min(all,to);t+=clamp(1.1/max(abs(q.speed)+abs(q.sway),.1),.08,.4)){
  q=pose(plan,plan.at+t)
  if(!afloat(chart,o,q,.25,hypot(q.x-start.x,q.z-start.z)<6?was+.02:0))return false
 }
 return true
}
const make=(kind,q,time,runs,o={})=>({kind,x:round(q.x),z:round(q.z),yaw:round(q.yaw),at:round(time),runs:runs.map(r=>r.map(v=>Array.isArray(v)?[round(v[0]),Math.round(v[1]*1e7)/1e7]:round(v))),...o})
export const end=p=>pose(p,p.at+lasts(p)+1e-6)
// Ahead over so many metres in so many seconds, with so much way on at the last.
const away=(long,secs,v,...legs)=>[1,secs,0,min(2.8,v*secs/long),...legs]
// taken(q): somebody is already lying there.
// wait: so long with the lines still fast, for somebody else to get out of the way.
export function castOff(chart,port,s,time,{still=false,taken=()=>false,foul=()=>false,wait=0,land,ships}={}){
 const late=p=>{if(wait){p.runs.unshift([2,wait,0,0]);p.wait=wait}return p}
 return late(lay(chart,port,s,time,still,taken,{land,ships},p=>foul(wait?late({...p,runs:[...p.runs]}):p)))
}
function lay(chart,port,s,time,still,taken,around,foul){
 const o=berthing(chart,port,s,around),{B,h,side,slide,back}=o,L=h.L,pace=3.2
 if(o.roads){
  for(const n of [22,14,8]){const p=make('off',B,time,[[2,1.6,0,0],away(n,5,still?.8:pace,[n,0])]);if(clear(chart,o,p))return p}
  return make('off',B,time,[[2,1.6,0,0]])
 }
 const lines=[2,1.3,0,0]
 // Steam straight out between neighbouring fingers before turning.
 if(port.own?.finger){
  const d=16+L*.6,run=make('off',B,time,[lines,away(d,6.4,still?.8:pace,[d,0])])
  if(clear(chart,o,run,4)&&!taken(end(run))&&!foul(run))return run
 }
 const off=[0,2.6,0,0,[slide,B.yaw+side*PI/2]]
 let spare=null
 // Stern away from the pier for choice, or across the end of it if something is lying there.
 for(const more of [0,22,44])for(const way of o.own?[1]:[1,-1])for(const R of [.72,.55,.42].map(k=>clamp(k*L,8.5,24))){
  const c=way*side/R
  // Along one's own pier she only has to go forward. At a town's she lies nose
  // in: back past the end, stern swung away from it, and then round and out.
  const runs=o.own?[lines,off,away(R*.95+L*.5+10+more,5.6,still?.8:pace,[4,0],[R*.95,c],[L*.5+6+more,0])]
   :[lines,off,[-1,clamp((back+R*PI/2)/4,4.6,8.1),0,0,[back,0],[R*PI/2,-c]],away(R*PI/2+8+more,clamp((R*PI/2+8+more)/4,4.6,9.3),still?.8:pace,[R*PI/2,-c],[8+more,0])]
  const p=make('off',B,time,runs)
  if(!clear(chart,o,p,4))continue
  if(!taken(end(p))&&!foul(p))return p
  spare??=p
 }
 if(spare)return spare
 // No room to turn. Then only as far out as there is water.
 for(const n of [back+10,back])if(!o.own){const p=make('off',B,time,[lines,off,[-1,6,0,.4,[n,0]]]);if(clear(chart,o,p,4))return p}
 return make('off',B,time,[lines,off])
}
const reach=(a,legs)=>{const q={...a};for(const [d,c] of legs)ahead(q,1,d,c);return q}
// The ways from one heading to another that a ship can be steered: round,
// straight along whatever touches both circles, and round again. Shortest first.
function ways(a,b,R){
 const list=[],mid=(q,s)=>({x:q.x+s*R*cos(q.yaw),z:q.z+s*R*sin(q.yaw)}),mod=v=>((v%TAU)+TAU)%TAU
 for(const s of [1,-1])for(const e of [1,-1]){
  const A=mid(a,s),C=mid(b,e),dx=C.x-A.x,dz=C.z-A.z,d=hypot(dx,dz);let way,long
  if(s===e){if(d<1e-3)continue;way=atan2(dx,-dz);long=d}
  else{if(d<2*R)continue;long=sqrt(d*d-4*R*R);way=atan2(dx,-dz)+s*atan2(2*R,long)}
  const legs=[[R*mod(s*(way-a.yaw)),s/R],[long,0],[R*mod(e*(b.yaw-way)),e/R]].filter(l=>l[0]>.02).map(l=>l[1]&&l[0]>R*(TAU-.02)?null:l).filter(Boolean)
  const q=reach(a,legs);if(hypot(q.x-b.x,q.z-b.z)<.6)list.push(legs)
 }
 return list.sort((p,q)=>sum(p)-sum(q))
}
const sum=l=>l.reduce((n,q)=>n+q[0],0)
// ---- Finding the way ---------------------------------------------------------
// When no single turn will do it: past the ends of other piers, round ships that
// are lying at them, and astern where there is no room to turn. The hull is tried
// at every step in every direction she could be steered, cheapest first, and
// what is left to go is known from the lake side of everything.
const cell=5
function field(chart,o,goal,from){
 // How far it is by water from anywhere near here to the goal.
 const pad=130,x0=min(goal.x,from.x)-pad,z0=min(goal.z,from.z)-pad,W=min(130,Math.ceil((max(goal.x,from.x)+pad-x0)/cell)),H=min(130,Math.ceil((max(goal.z,from.z)+pad-z0)/cell))
 const cost=new Float32Array(W*H).fill(Infinity),wet=new Int8Array(W*H),deep=-min(draught(o.h),1.05)
 const open=(i,j)=>{const k=j*W+i;if(!wet[k]){const x=x0+i*cell,z=z0+j*cell;wet[k]=chart.height(x,z)<deep&&!o.blocked(x,z)?1:-1}return wet[k]>0}
 const at=(x,z)=>[whole((x-x0)/cell),whole((z-z0)/cell)],[gi,gj]=at(goal.x,goal.z);if(gi<0||gj<0||gi>=W||gj>=H)return null
 let ring=[[gi,gj]];cost[gj*W+gi]=0;wet[gj*W+gi]=1
 const buckets=[ring]
 for(let n=0;n<buckets.length;n++)for(const [i,j] of buckets[n]||[]){
  const c=cost[j*W+i];if(whole(c/cell)<n)continue
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   if(!u&&!v)continue;const I=i+u,J=j+v;if(I<0||J<0||I>=W||J>=H||!open(I,J))continue
   const d=c+cell*(u&&v?1.414:1),k=J*W+I;if(d<cost[k]-1e-3){cost[k]=d;(buckets[whole(d/cell)]??=[]).push([I,J])}
  }
 }
 return (x,z)=>{const [i,j]=at(x,z);return i<0||j<0||i>=W||j>=H?Infinity:cost[j*W+i]}
}
function seek(chart,o,from,goal,R){
 const {h}=o,step=max(R*.3,4),bits=Math.ceil(step/1.6),far=field(chart,o,goal,from);if(!far||far(from.x,from.z)===Infinity)return null
 const seen=new Map(),heap=[],start=o.solid(from,.25)
 const push=n=>{let i=heap.length;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n}
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let k=0;for(;;){let c=2*k+1;if(c>=heap.length)break;if(heap[c+1]?.f<heap[c].f)c++;if(heap[c].f>=last.f)break;heap[k]=heap[c];k=c}heap[k]=last}return top}
 const mark=q=>whole(q.x/3.5)+','+whole(q.z/3.5)+','+(whole(q.yaw/TAU*20)%20+20)%20
 push({x:from.x,z:from.z,yaw:from.yaw,g:0,f:far(from.x,from.z),way:1,c:0,near:0})
 for(let n=0;heap.length&&n<5200;n++){
  const q=pop(),k=mark(q);if(seen.has(k))continue;seen.set(k,1)
  // Straight in from here?
  const left=hypot(goal.x-q.x,goal.z-q.z)
  if(left<R*7&&(n<3||n%3===0||left<R*2))for(const legs of ways(q,goal,R).slice(0,2)){
   if(sum(legs)>left+R*5)continue
   const e={...q};let ok=true
   for(const [d,c] of legs){for(let l=0;l<d&&ok;l+=1.3){ahead(e,1,min(1.3,d-l),c);ok=afloat(chart,o,e,.32)}if(!ok)break}
   if(ok){const list=legs.map(([d,c])=>[1,d,c]);for(let p=q;p.from;p=p.from)list.unshift([p.way,p.d,p.c]);return list}
  }
  for(const way of [1,-1])for(const s of [0,1,-1]){
   if(way<0&&q.way<0&&q.astern>o.h.L*2.4)continue
   const e={x:q.x,z:q.z,yaw:q.yaw},c=s/R,off=q.near||0;let ok=true
   for(let l=0;l<bits&&ok;l++){ahead(e,way,step/bits,c);ok=afloat(chart,o,e,.3,off<8?start+.02:0)}
   if(!ok||seen.has(mark(e)))continue
   const to=far(e.x,e.z);if(to===Infinity)continue
   const g=q.g+step*(way<0?1.9:1)+(way!==q.way?h.L*.45:0)+(s!==whole(q.c*R)?.8:0)+(s?.35:0)
   push({x:e.x,z:e.z,yaw:e.yaw,g,f:g+to*1.05,way,c,d:step,from:q,near:off+step,astern:way<0?(q.astern||0)+step:0})
  }
 }
 return null
}
// One order to the oars after another, from a list of [way, metres, turn].
function orders(list,v){
 const runs=[]
 for(const [way,d,c] of list){const r=runs.at(-1);if(r?.way===way){const l=r.legs.at(-1);if(abs(l[1]-c)<1e-9)l[0]+=d;else r.legs.push([d,c])}else runs.push({way,legs:[[d,c]]})}
 // Way comes off before she is put into a tight turn, and not in it.
 v=min(v,.85/max(.001,...(runs[0]?.legs||[]).map(l=>abs(l[1]))))
 return runs.map((r,i)=>{const all=sum(r.legs),secs=pace(all);return [r.way,secs,i?0:clamp(r.way>0?v*secs/max(all,1):0,0,2.8),0,...r.legs]})
}
// A steady pull, and longer strides when there is a long way to go.
const pace=all=>all<=87?clamp(all/4.35,3,20):20+(all-87)/9
const found=new WeakMap()
export function comeIn(chart,port,s,time,{wait=0,foul=()=>false,land,ships}={}){
 const o=berthing(chart,port,s,{land,ships}),{B,h,side,slide,back}=o,L=h.L,out={...offset(B,side*slide,0),yaw:B.yaw},v=clamp(Math.abs(s.speed||0),0,13)
 const from={x:s.x,z:s.z,yaw:s.yaw},tail={port:port.id,canvas:round(s.canvas||0)},last=o.roads?[]:[[0,2.3,0,0,[slide,B.yaw-side*PI/2]],[2,1.1,0,0]]
 const plan=runs=>{const p=make('in',from,time,runs.length||last.length?[...runs.map(r=>[...r]),...last]:[[2,1,0,0]],tail),r=p.runs[0];if(wait){r[1]=round(r[1]+wait);r[2]=min(2.8,round(r[2]*(1+wait/max(1,r[1]-wait))))}return p}
 // The same ship asking for the same berth in the same moment has the same ways in.
 const key=[port.id,from.x,from.z,from.yaw,time,v].join(),kept=found.get(s)
 const list=kept?.key===key?kept.list:[]
 if(kept?.key!==key){
  // Bow first past the end of her berth and up to it, or, where a walk runs
  // across behind it, stern first from the lake.
  const lanes=[],rings=[]
  for(const way of [1,-1])for(const more of [0,10,22,36]){
   const run=o.roads?0:back+more,e={...offset(out,0,way*run),yaw:B.yaw};let ok=true
   for(let l=0;l<=run&&ok;l+=2.5)ok=afloat(chart,o,{...offset(out,0,way*l),yaw:B.yaw},l<1?.05:.25)
   if(ok)lanes.push({way,run,e});if(o.roads)break
  }
  look:for(const R of [.85,.62,.45].map(k=>clamp(k*L,8,26)))for(const lane of lanes)for(const legs of ways(from,lane.e,R)){
   if(list.length>9)break look
   // Nobody goes twice round the harbour to come alongside, and round it once
   // only where there is no other way at all.
   const spare=sum(legs)-hypot(lane.e.x-from.x,lane.e.z-from.z);if(spare>R*8)continue
   const runs=orders([...legs.map(([d,c])=>[1,d,c]),...(lane.run?[[lane.way,lane.run,0]]:[])],v),p=plan(runs)
   if(clear(chart,o,p,0,p.runs.reduce((n,r)=>n+(r[0]===1||r[0]===-1?r[1]:0),0)))(spare>R*4.6?rings:list).push(runs)
  }
  // The quickest first, and going astern only where it saves a good deal.
  const cost=l=>l.reduce((n,r)=>n+r[1]+(r[0]<0?5:0),0);list.sort((a,b)=>cost(a)-cost(b))
  if(!list.length)list.push(...rings.sort((a,b)=>cost(a)-cost(b)).slice(0,3))
  if(!list.length){
   o.blocked=barriersAt(chart,o,land,ships,port,s)
   for(const lane of [...lanes].sort((a,b)=>a.run-b.run).filter((l,i,all)=>all.findIndex(q=>q.way===l.way)===i||l.run>back+20)){
    const way=seek(chart,o,from,lane.e,clamp(.5*L,8,20));if(way){list.push(orders([...way,...(lane.run?[[lane.way,lane.run,0]]:[])],v));break}
   }
  }
  found.set(s,{key,list})
 }
 let spare=null
 for(const runs of list){const p=plan(runs);if(!foul(p))return p;spare??=p}
 if(spare)return spare
 // Boxed in, with nothing between her and it: warped across on a line, by people with poles.
 const d=hypot(out.x-from.x,out.z-from.z),turn=wrap(B.yaw-from.yaw),steps=max(2,Math.ceil(d/2.5))
 for(let i=1;i<=steps;i++){const u=i/steps;if(!afloat(chart,o,{x:from.x+(out.x-from.x)*u,z:from.z+(out.z-from.z)*u,yaw:from.yaw+turn*u*u*(3-2*u)},.05,i<3?9:0))return null}
 return make('in',from,time,[[0,clamp(d/4,2,19),0,0,[d,atan2(out.x-from.x,from.z-out.z)]],...last],{...tail,swing:round(turn)})
}
// The same obstacles for a point with half her beam around it.
function barriersAt(chart,o,land,ships,port,s){
 const small={L:o.h.B*1.1,B:o.h.B*.8},list=new Map()
 return (x,z)=>{const i=whole(x/40),j=whole(z/40),k=i*4096+j;let l=list.get(k);if(!l)list.set(k,l=barriers(chart,{x:i*40,z:j*40},40,land?.builds||(port.own?[port.own]:null),ships,s));return touching(l,{x,z,yaw:0},small)>0}
}
