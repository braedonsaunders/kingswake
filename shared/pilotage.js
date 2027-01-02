// Leaving a pier and coming back to one. Nobody is put anywhere: her own hands
// pole her off, back her out past the end of the planks, swing her round and set
// a sail; and coming home they do the same thing the other way about. The whole
// of it is laid down when the order is given, so that everybody on the lake can
// work out for themselves where she is, and nobody has to be told twice.
import {specs,beamOf,offset,draught,wrap,drive,sailing} from './navy.js'
import {pierside,mooring} from './harbours.js'
import {district} from './streets.js'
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
  // the sideways pull. A forge boat's rig ignores this value.
  const open=q.run===0&&p.runs[0][0]===1?.32*clamp((1-q.u)*4,0,1):0
  return max(0,(p.canvas||0)*(1-(time-p.at)/2.6),open*clamp(time-p.at,0,1))
 }
 if(p.still)return 0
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
// Which way is off, how far there is room to be poled, and what she must go
// back past before she can turn.
function berthing(chart,port,s,{land,ships}={}){
 const h=specs(s),half=beamOf(h)/2,{x,z,yaw,buoy}=mooring(port,s,chart),B={x,z,yaw}
 // Piers, boards and moored ships, looked up once in patches.
 const patch=new Map(),near=q=>{const i=whole(q.x/40),j=whole(q.z/40),k=i*4096+j;let l=patch.get(k);if(!l)patch.set(k,l=barriers(chart,{x:i*40,z:j*40},h.L/2+30,land?.builds||(port.own?[port.own]:null),ships,s));return l}
 const o={B,h,side:1,slide:0,back:0,solid:(q,pad)=>touching(near(q),q,h,q.yaw,pad)}
 if(port.own){
  if(buoy)return Object.assign(o,{roads:true})
  o.side=port.sx*cos(B.yaw)+port.sz*sin(B.yaw)>0?1:-1
  return Object.assign(o,{own:true,slide:port.own.finger?.65:3,back:h.L*.6+8})
 }
 const at=chart.source&&pierside(chart,port,s);if(!at)return Object.assign(o,{roads:true})
 const {D,lx,lz}=at,edge=lx+half;let room=2.6
 for(const b of D.boats)if(!b.front&&b.x>lx&&b.z+4>lz-h.L/2)room=min(room,b.x-1.4-edge)
 for(const p of D.piers)if(p.x>lx&&p.front>lz-h.L/2)room=min(room,p.x-p.w/2-.6-edge)
 const base=D.world(0,0),c=cos(D.yaw),n=sin(D.yaw),plain=o.solid
 return Object.assign(o,{slide:clamp(room,.5,2.6),back:D.tip+h.L/2+3-lz,
  solid:(q,pad)=>{for(const k of [-.46,-.23,0,.23,.46]){const e=offset(q,0,k*h.L),dx=e.x-base.x,dz=e.z-base.z,u=dx*c+dz*n,v=dz*c-dx*n;if(D.boats.some(b=>abs(u-b.x)<.95+half&&abs(v-b.z)<4))return max(1,plain(q,pad))}return plain(q,pad)}})
}
// A turning bow and stern can sweep outside the line on the chart.
export function keelClear(chart,q,h){
 const deep=-min(draught(h),1.05)
 for(const k of [-.46,-.23,0,.23,.46]){const e=offset(q,0,k*h.L);if(chart.height(e.x,e.z)>deep)return false}
 return true
}
// Is there water under all of her here, and nothing in the way?
function afloat(chart,o,q,pad=.25,already=0){
 if(!keelClear(chart,q,o.h))return false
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
// The hands put up two sails as they finish the turn. Follow the same
// boat, with the wind and leeway she will have then, until somebody steers.
export function outwards(s,h,plan,visit,limit=120){
 const q=end(plan),at=plan.at+lasts(plan)
 Object.assign(q,{hull:s.hull,fit:s.fit,crew:s.crew??h.hands,rig:s.rig??100,trim:s.trim,
  order:s.order,stations:s.stations,gust:s.gust,canvas:plan.still?0:.5,sail:plan.still?0:2,oars:0,rudder:0,heel:0,turn:0})
 for(let t=.5;t<=limit;t+=.5){
  const to=drive(q,h,sailing(q,at+t,h),0,.5)
  if(!visit(q,to,at+t))return false
  q.x=to.x;q.z=to.z
 }
 return true
}
// Sound across the beam, not just along the keel. Survey the straight
// course too, even if she will be making leeway or carrying no sail.
function waterAhead(chart,o,s,p){
 const q=end(p),{h}=o,need=draught(h),half=beamOf(h)/2
 const dx=sin(q.yaw),dz=-cos(q.yaw),xw=-dz*half,zw=dx*half
 const wet=(x,z)=>chart.height(x,z)<-need&&chart.height(x+xw,z+zw)<-need&&chart.height(x-xw,z-zw)<-need
 for(let d=-h.L*.45;d<=152+h.L/2;d+=2)if(!wet(q.x+dx*d,q.z+dz*d))return
 return plan=>outwards(s,h,plan,(a,b)=>{
  const n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/2)
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
   if(!wet(x,z))return false
  }
  return true
 })
}
// Coarse bearings first. A straight run through the narrows may be
// only a degree wide when seen from the end of the pier.
const coarse=[0],fine=[]
for(const n of [10,5,1])for(let i=n;i<=120;i+=n){
 if(n===5&&i%10===0||n===1&&i%5===0)continue
 const list=n===10?coarse:fine
 list.push(i*PI/180,-i*PI/180)
}
const sweeps=[coarse,fine],angles=sweeps.flat()
const delayed=(p,n)=>n?{...p,wait:n,runs:[[2,n,0,0],...p.runs]}:p
// taken(q): somebody is already lying there. Wait with the lines fast.
export function castOff(chart,port,s,time,{still=false,taken=()=>false,foul=()=>false,wait=0,land,ships}={}){
 const o=berthing(chart,port,s,{land,ships}),{B,h,side,slide,back}=o,L=h.L,v=still?.8:3.2,need=draught(h)
 const lines=[2,1.3,0,0],off=[0,2.6,0,0,[slide,B.yaw+side*PI/2]]
 let busy,short
 function tryWay(runs,from=0){
  const p=make('off',B,time,runs)
  const e=end(p)
  if(taken(e))return
  for(const d of [0,45,100,150]){
   const a=offset(e,0,-d)
   if(chart.height(a.x,a.z)>-need)return
  }
  if(still)p.still=true
  const safe=waterAhead(chart,o,s,p)
  if(!safe)return
  if(!clear(chart,o,p,from))return
  const long=safe(delayed(p,wait))
  if(!long&&short)return
  for(let d=0;d<=150;d+=2)if(o.solid({...offset(e,0,-d),yaw:e.yaw},.5))return
  if(!long){short=p;return}
  // Only the timetable and the wind change when we wait. Keep the turn.
  for(let n=wait;n<=30;n+=2){
   const candidate=delayed(p,n)
   if(!foul(candidate)&&(!n||safe(candidate)))return candidate
  }
  busy=p
 }
 if(port.own?.finger){
  // Keep straight until the stern has cleared the neighbouring fingers.
  const d=16+L*.6,r=max(10,.7*L),straight=away(d,6.4,v,[d,0])
  const p=tryWay([lines,straight],4)
  if(p)return p
  straight[3]=0
  for(const angle of angles){
   if(!angle)continue
   const turn=abs(angle)*r
   const q=tryWay([lines,straight,away(turn+6,2+turn/4,v,[turn,Math.sign(angle)/r],[6,0])],lines[1]+straight[1])
   if(q)return q
  }
  const run=make('off',B,time,[lines,straight])
  if(!short&&!taken(end(run))&&clear(chart,o,run,4))short=run
 }else if(o.roads){
  for(const angle of angles){
   const r=max(10,.56*L),turn=abs(angle)*r
   const p=tryWay([[2,1.6,0,0],away(turn+22,5+abs(angle)*2,v,[turn,Math.sign(angle)/r],[22,0])])
   if(p)return p
  }
 }else{
  // Try the usual side first. If a boat is stopped across the stern,
  // start the turn earlier or pole farther out along the pier.
  const paths=[[0,0],[0,-1],[0,1],[14,0],[24,0],[16,1],[34,0],[7,0],[11,-1],[5,-1]]
  // A wide galley has to back clear of the fishing boats before
  // moving across the channel, even if the packet is in her way.
  if(!o.own)paths.push([14,0,L*.5],[24,0,L*.5],[14,0,L*.32],[24,0,L*.32])
  // Try the full range of backing distances before threading a narrow gap.
  // In a cove a clear stretch to stop in beats hunting for a one-degree exit.
  for(const sweep of sweeps)for(const [across,along,first=0] of paths){
   if(sweep===fine&&(short||busy))break
   const slant=first?4:across?min(back*.65,20):0
   const pull=across?[0,2.6+hypot(across,slant)/4.5,0,0,[hypot(slide+across,slant),B.yaw+side*atan2(slide+across,-slant)]]:off
   const astern=max(0,back+along*L*.5-slant-first)
   const begin=first?[lines,[-1,first/4,0,0,[first,0]],pull]:[lines,pull]
   for(const way of o.own?[1]:[1,-1])for(const k of [.72,.45]){
    const R=clamp(k*L,8.5,24),c=way*side/R
    const start=o.own?begin:[...begin,[-1,clamp((astern+R*PI/2)/4,4.6,8.1),0,0,[astern,0],[R*PI/2,-c]]]
    const initial=make('off',B,time,start)
    if(!clear(chart,o,initial,across?0:4))continue
    const from=lasts(initial),before=busy
    for(const angle of sweep){
     const arc=(o.own?.95:PI/2)+angle
     if(arc<0)continue
     const out=o.own?L*.5+6:8,d=R*arc+out+(o.own?4:0),secs=clamp(d/4,4.6,9.3)
     const run=o.own?away(d,secs,v,[4,0],[R*arc,c],[out,0]):away(d,secs,v,[R*arc,-c],[out,0])
     const p=tryWay([...start,run],from)
     if(p)return p
     if(busy!==before&&abs(angle)>PI/12)break
    }
   }
  }
 }
 // In a boxed-in harbour keep the canvas furled if there is no
 // safe run beyond the first stretch of open water.
 if(short){
  const r=short.runs.at(-1)
  r[3]=0
  short.still=true
  for(let n=wait;n<=30;n+=2){
   const p=delayed(short,n)
   if(!foul(p))return p
  }
  return null
 }
 if(busy)return null
 return make('off',B,time,[lines],{still:true})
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
  // Even a centimetre of turn changes the heading for the full run
  // alongside the pier. Drop only legs that round to zero in make().
  const legs=[[R*mod(s*(way-a.yaw)),s/R],[long,0],[R*mod(e*(b.yaw-way)),e/R]].filter(l=>round(l[0])>0)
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
  // An old berth can leave the longer flagship across the pier. Pole
  // clear first, keeping her heading until the whole keel can swing.
  if(!list.length&&o.solid(from,.25)){
   const pier=o.roads&&!port.own&&chart.source?district(chart.source,port).yaw:B.yaw
   release:for(const turn of [0,.25,.5,.75,1,1.25,1.5,-.5,-1])for(const d of [20,30,42]){
    const angle=pier+side*(PI/2+turn)
    const q={x:from.x+sin(angle)*d,z:from.z-cos(angle)*d,yaw:from.yaw}
    if(!afloat(chart,o,q))continue
    let depth=o.solid(from,.25)
    for(let j=1;j<=d;j++){
     const a={x:from.x+sin(angle)*j,z:from.z-cos(angle)*j,yaw:from.yaw}
     if(!afloat(chart,o,a,.25,depth+.12))continue release
     depth=o.solid(a,.25)
    }
    const pull=[0,d/4,0,0,[d,angle]]
    for(const R of [14,10,20])for(const lane of lanes)for(const legs of ways(q,lane.e,R)){
     const runs=[pull,...orders([...legs.map(([d,c])=>[1,d,c]),...(lane.run?[[lane.way,lane.run,0]]:[])],0)]
     const p=plan(runs)
     if(lasts(p)<47&&clear(chart,o,p,pull[1])){list.push(runs);break release}
    }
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
