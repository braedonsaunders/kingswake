import {eachRig} from './iceFleet.js'
import {furnitureCollision} from './workshop.js'
import {towPlace} from './iceRig.js'
// Nobody walks through a horse, a cart or a wagon, whoever it belongs to and
// whether it stands or rolls. One plan of boxes to each kind, along and across
// the way it faces; the server, the walker's own feet and every other set of
// wheels ask the same question here.
import {vacant,yardStock} from './dealers.js'
const {sin,cos,abs,hypot,max,min}=Math
// from, to: metres ahead of the middle. w: half as wide as it is. top: how high.
// stand: whoever gets up there can stay up there.
const boxes={
 ...eachRig(r=>[{from:-r.half,to:r.half,w:Math.min(.54+r.first*.047,r.width),top:r.seat+.8},{from:-r.axle-.19,to:-r.axle+.19,w:r.width,top:.45}]),
 horse:[{from:-.85,to:.7,w:.34,top:1.62},{from:.7,to:1,w:.2,top:1.9}],
 buggy:[{from:-1.33,to:.92,w:.84,top:.98,stand:true},{from:.92,to:3.15,w:.42,top:1.62},{from:3.15,to:3.65,w:.2,top:1.9}],
 carriage:[{from:-2,to:1.5,w:.9,top:2.28,stand:true},{from:1.5,to:4.05,w:.42,top:1.62},{from:4.05,to:4.55,w:.2,top:1.9}],
 wagon:[{from:-1.75,to:.5,w:.92,top:1.2,stand:true},{from:.5,to:1.66,w:.84,top:.98,stand:true}],
 cart:[{from:-1.35,to:1.35,w:.82,top:.96,stand:true}],
 wagon:[{from:-2.1,to:2.1,w:.95,top:1.1,stand:true},{from:2.1,to:4.5,w:.86,top:1.62}],
}
const long={};for(const [k,list] of Object.entries(boxes))long[k]=max(...list.map(b=>hypot(max(abs(b.from),abs(b.to)),b.w)))
const girth=.28
const lists=[[],[]]
// Everything on wheels or hooves near a spot: people's own, what stands for
// sale, and what belongs to the town. One's own mount is not in one's way.
function about(w,x,z,ride,out){
 out.length=0
 for(const id in w?.vehicles||none){const v=w.vehicles[id];if(!v.carrier&&v.id!==ride&&abs(v.x-x)<9&&abs(v.z-z)<9&&boxes[v.kind])out.push(v)}
 for(const v of yardStock(x,z))if(v.id!==ride&&abs(v.x-x)<9&&abs(v.z-z)<9&&boxes[v.kind]&&!vacant(w,v))out.push(v)
 return out
}
const none={}
// How far inside a box a shoulder is. Nought or less is outside.
function depth(v,b,x,z,pad){
 const s=sin(v.yaw),c=cos(v.yaw),dx=x-v.x,dz=z-v.z,along=dx*s-dz*c,side=dx*c+dz*s
 return min(b.w+pad-abs(side),along-b.from+pad,b.to+pad-along)
}
// The deepest one stands in anything here, at this height of the feet.
export function pressed(w,x,z,y,{ride=null,pad=girth,over=false}={}){
 let most=0
 for(const id in w?.vehicles){
  const v=w.vehicles[id],h=v.hut
  if(!h||v.carrier||ride===v.id)continue
  if(!h.bolted){
   if(v.hauled||abs(x-v.x)>16||abs(z-v.z)>16)continue
   const a=towPlace(v)
   if(y<a.y+1.1&&y>a.y-1.7)most=max(most,depth(a,{w:h.rig==='dread'?1.5:h.hx||1.4,from:-(h.hz||1.8),to:h.hz||1.8},x,z,pad))
   continue
  }
  const u=abs(x-h.x),d=z-h.z,hx=h.hx||1.4,hz=h.hz||1.8
  if(u>hx+.05+pad||abs(d)>hz+.05+pad||y>h.y+2.4||y<h.y-1.7)continue
  most=max(most,pad+.045-abs(u-hx),pad+.045-abs(d+hz))
  if(h.rig==='dread'&&abs(d)>.91-pad)most=max(most,pad+.04-abs(u-1.5))
  if(u>.63-pad)most=max(most,pad+.045-abs(d-hz))
  if(furnitureCollision(h,x,y,z,pad*.64))most=max(most,.05)
 }
 for(const v of about(w,x,z,ride,lists[0])){
  const base=v.y??y
  if(hypot(v.x-x,v.z-z)>long[v.kind]+pad)continue
  for(const b of boxes[v.kind]){
   if(y>base+b.top-(over?0:.62)&&(b.stand||y>base+b.top)||y+1.7<base)continue
   most=max(most,depth(v,b,x,z,pad))
  }
 }
 return most
}
// A step is refused when it goes deeper in. Whoever is inside already, because
// something rolled up to them or an old save left them there, can always get out.
export const bodyBlocked=(w,x,z,y,from,o)=>{const d=pressed(w,x,z,y,o);return d>0&&d>pressed(w,from.x,from.z,from.y,o)+1e-6}
// The bed of a cart, a bonnet, the roof of the mail: a floor for whoever climbs up.
export function bodyFloor(w,x,z,y,step=.62){
 let top=-Infinity
 for(const v of about(w,x,z,null,lists[1])){
  if(hypot(v.x-x,v.z-z)>long[v.kind]+.1)continue
  for(const b of boxes[v.kind]){const h=(v.y??y)+b.top;if(b.stand&&h<=y+step&&h>top&&depth(v,b,x,z,.06)>0)top=h}
 }
 return top
}
// Whether anybody at x, z is under it, or up against it.
export const under=(kind,v,x,z,pad=girth)=>(boxes[kind]||[]).some(b=>depth(v,b,x,z,pad)>0)
// Where somebody has to be so that a vehicle at q can be there too: out by the
// nearest side. Nothing when they are clear of it.
export function aside(v,x,z,y,pad=girth+.03){
 const s=sin(v.yaw),c=cos(v.yaw),dx=x-v.x,dz=z-v.z,along=dx*s-dz*c,side=dx*c+dz*s
 let best=null
 for(const b of boxes[v.kind]||[]){
  if(b.stand&&y>(v.y||0)+b.top-.5||y>(v.y||0)+b.top||y+1.6<(v.y||0)||depth(v,b,x,z,pad)<=0)continue
  for(const [a,q] of [[along,b.w+pad],[along,-b.w-pad],[b.to+pad,side],[b.from-pad,side]]){const d=hypot(a-along,q-side);if(!best||d<best.d)best={d,x:v.x+s*a+c*q,z:v.z-c*a+s*q}}
 }
 return best
}
// Whether a vehicle on its way to a spot would run into another one there. Two
// that stand in each other already can still be driven apart.
export function crowded(w,v,to){
 for(const o of about(w,to.x,to.z,v.id,lists[0])){
  if(hypot(o.x-to.x,o.z-to.z)>long[o.kind]+long[v.kind]||abs((o.y??to.y)-to.y)>1.6||!overlap(o,{...to,kind:v.kind},.1))continue
  if(overlap(o,v,.1)&&hypot(o.x-to.x,o.z-to.z)>=hypot(o.x-v.x,o.z-v.z)-1e-6&&(v.x!==to.x||v.z!==to.z))continue
  return true
 }
 return false
}
// Whether two of them would be standing in one another.
export function overlap(a,b,gap=.2){
 for(const p of boxes[a.kind]||[])for(const q of boxes[b.kind]||[]){
  const mid=(v,o)=>{const m=(o.from+o.to)/2;return {x:v.x+sin(v.yaw)*m,z:v.z-cos(v.yaw)*m,u:(o.to-o.from)/2+gap/2,w:o.w+gap/2,s:sin(v.yaw),c:cos(v.yaw)}}
  const A=mid(a,p),B=mid(b,q),dx=B.x-A.x,dz=B.z-A.z
  const apart=(X,Z)=>{const r=o=>o.u*abs(o.s*X-o.c*Z)+o.w*abs(o.c*X+o.s*Z);return abs(dx*X+dz*Z)>r(A)+r(B)}
  if(![[A.s,-A.c],[A.c,A.s],[B.s,-B.c],[B.c,B.s]].some(([X,Z])=>apart(X,Z)))return true
 }
 return false
}
