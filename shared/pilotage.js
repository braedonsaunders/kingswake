// Leaving a pier and coming back to one. Nobody is put anywhere: her own hands
// pole her off, back her out past the end of the planks, swing her round and set
// a sail; and coming home they do the same thing the other way about. The whole
// of it is laid down when the order is given, so that everybody on the lake can
// work out for themselves where she is, and nobody has to be told twice.
import {specs,beamOf,offset,draught,wrap} from './navy.js'
import {pierside,mooring} from './harbours.js'
import {onWharf} from './works.js'
const {PI,sin,cos,abs,min,max,hypot,atan2,sqrt}=Math,TAU=2*PI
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
function berthing(chart,port,s){
 const h=specs(s),half=beamOf(h)/2,B=lie(chart,port,s)
 if(port.own){
  const side=port.sx*cos(B.yaw)+port.sz*sin(B.yaw)>0?1:-1
  return {B,h,side,own:true,slide:3,back:h.L*.6+8,solid:(x,z,pad)=>onWharf(port.own,x,z,half+pad)}
 }
 const at=chart.source&&pierside(chart,port,s);if(!at)return {B,h,side:1,roads:true,slide:0,back:0,solid:()=>false}
 const {D,lx,lz}=at,edge=lx+half;let room=2.6
 for(const b of D.boats)if(!b.front&&b.x>lx&&b.z+4>lz-h.L/2)room=min(room,b.x-1.4-edge)
 for(const p of D.piers)if(p.x>lx&&p.front>lz-h.L/2)room=min(room,p.x-p.w/2-.6-edge)
 const base=D.world(0,0),c=cos(D.yaw),n=sin(D.yaw)
 return {B,h,side:1,slide:clamp(room,.5,2.6),back:D.tip+h.L/2+3-lz,
  solid:(x,z,pad)=>{const dx=x-base.x,dz=z-base.z,u=dx*c+dz*n,v=dz*c-dx*n;return D.piers.some(p=>abs(u-p.x)<p.w/2+half+pad&&v<p.front+half+pad)||D.boats.some(b=>abs(u-b.x)<.95+half&&abs(v-b.z)<4)}}
}
// Is there water under all of her, and nothing in the way?
function clear(chart,o,plan,from=0,to=1e9){
 const deep=-min(draught(o.h),1.05),all=lasts(plan)
 for(let t=max(.01,from);t<=min(all,to);t+=.4){
  const q=pose(plan,plan.at+t)
  for(const k of [-.46,-.23,0,.23,.46]){const e=offset(q,0,k*o.h.L);if(chart.height(e.x,e.z)>deep||o.solid(e.x,e.z,.25))return false}
 }
 return true
}
const make=(kind,q,time,runs,o={})=>({kind,x:round(q.x),z:round(q.z),yaw:round(q.yaw),at:round(time),runs:runs.map(r=>r.map(v=>Array.isArray(v)?[round(v[0]),Math.round(v[1]*1e7)/1e7]:round(v))),...o})
export const end=p=>pose(p,p.at+lasts(p)+1e-6)
// Ahead over so many metres in so many seconds, with so much way on at the last.
const away=(long,secs,v,...legs)=>[1,secs,0,min(2.8,v*secs/long),...legs]
// taken(q): somebody is already lying there.
// wait: so long with the lines still fast, for somebody else to get out of the way.
export function castOff(chart,port,s,time,{still=false,taken=()=>false,foul=()=>false,wait=0}={}){
 const late=p=>{if(wait){p.runs.unshift([2,wait,0,0]);p.wait=wait}return p}
 return late(lay(chart,port,s,time,still,taken,p=>foul(wait?late({...p,runs:[...p.runs]}):p)))
}
function lay(chart,port,s,time,still,taken,foul){
 const o=berthing(chart,port,s),{B,h,side,slide,back}=o,L=h.L,pace=3.2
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
export function comeIn(chart,port,s,time,{wait=0,foul=()=>false}={}){
 const o=berthing(chart,port,s),{B,h,side,slide,back}=o,L=h.L,out={...offset(B,side*slide,0),yaw:B.yaw},v=clamp(Math.abs(s.speed||0),0,13)
 const from={x:s.x,z:s.z,yaw:s.yaw},tail={port:port.id,canvas:round(s.canvas||0)},last=o.roads?[]:[[0,2.3,0,0,[slide,B.yaw-side*PI/2]],[2,1.1,0,0]]
 let spare=null,tried=0
 for(const R of [.85,.62,.45].map(k=>clamp(k*L,8,26)))for(const more of [0,10,22,36]){
  const run=back+more
  for(const legs of ways(from,{...offset(out,0,run),yaw:B.yaw},R)){
   const all=sum(legs)+run,secs=clamp(all/4.35,4,20),p=make('in',from,time,[[1,secs+wait,clamp(v*(secs+wait)/max(all,1),0,2.8),0,...legs,...(run?[[run,0]]:[])],...last],tail)
   if(clear(chart,o,p,0,secs)){if(!foul(p))return p;spare??=p;if(++tried>5)return spare}
  }
 }
 if(spare)return spare
 // Boxed in: warped across the shortest way, on a line, by people with poles.
 const d=hypot(out.x-from.x,out.z-from.z)
 return make('in',from,time,[[0,clamp(d/4,2,19),0,0,[d,atan2(out.x-from.x,from.z-out.z)]],...last],{...tail,swing:round(wrap(B.yaw-from.yaw))})
}
