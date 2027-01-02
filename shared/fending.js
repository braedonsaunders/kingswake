import {slip,yardPiers} from './longSlip.js'
import {siteById} from './sites.js'
import {bridgeBarriers} from './roads.js'
import {bridgeTime,plannedLifts} from './bridgePlan.js'
// What a hull can touch along a shore: town piers, piers and boards people have
// built out over the water, and ships that are tied up. A hull is measured as
// she is drawn, narrow at the bow, and not as the box she would be sold in. She
// leans on what she touches, turns off it and slides along it. She does not stop
// because a corner of the air beside her bow has met a post.
import {district} from './streets.js'
import {sizeOf} from './works.js'
const {cos,sin,abs,min,max,hypot,round,PI}=Math
const shapes=new Map()
// Circles along the keel, [how far aft, how wide].
export function shape(h){
 const key=h.L+' '+h.B+' '+(h.guard||0)+' '+!!h.tall+' '+(h.cut?Object.values(h.cut).join():''),old=shapes.get(key)
 if(old)return old
 const c=h.cut||{},half=h.L/2,beam=h.B/2,n=max(5,min(13,round(h.L/(h.B*.42)))),list=[]
 const width=t=>beam*(t<0?max(.0005,1-(-t)**(c.bow??2.12))**(c.bluff??.71):1-(c.tail??(h.tall?.27:.38))*t**2.3)
 for(let i=0;i<n;i++){
  const t=-.93+i*1.86/(n-1),r=max(.3,min(width(t)+(abs(t)<.4?h.guard||0:0),half*(1-abs(t))+beam*.34))
  list.push([t*half,r])
 }
 shapes.set(key,list);return list
}
const fronts=new WeakMap()
function waterfront(chart,port){
 const d=district(chart,port);let list=fronts.get(d)
 if(!list){
  list=d.decks.filter(b=>b.front>=-5&&max(b.y,b.end)>=0&&b.type!=='trail').map(b=>({...d.world(b.x,b.z),w:b.w/2,d:b.d/2,a:d.yaw-(b.a||0),material:b.kind==='boom'||b.kind==='raft'?'raft':'pier',round:b.round}))
  for(const b of d.decks)for(const {rock:r,a,timber}of b.breakwater||[]){
   list.push({...d.world(r.x,r.z),w:r.u,d:r.v,a:d.yaw-a,material:timber?'pier':'rock'})
  }
  for(const p of d.front?.list||[])if(p.hazard)
   list.push({...d.world(p.x,p.z),w:p.w/2,d:p.d/2,a:d.yaw-p.a,material:p.hazard})
  fronts.set(d,list)
 }
 return list
}
const pieces=new WeakMap()
function sections(b){
 const old=pieces.get(b)
 if(old&&old.l===b.jetty&&old.f===b.finger&&old.x===b.x&&old.z===b.z)return old.list
 const j=sizeOf(b),l=b.jetty||0,end=j.back+l,a=(b.r&3)*PI/2,at=(z,w,d)=>({x:b.x+sin(a)*z,z:b.z+cos(a)*z,w:w/2,d:d/2,a:-a})
 const list=[at(0,j.half*2,j.back*2),at(j.back+l/2,j.w,l),at(end+j.deep/2,j.head,j.deep)].filter(o=>o.w>.01&&o.d>.01)
 pieces.set(b,{list,l:b.jetty,f:b.finger,x:b.x,z:b.z});return list
}
// Boards and foundations that stand in the lake. A house on dry land is no
// concern of a ship's.
const standing=new WeakMap()
function builtOver(chart,works){
 const old=standing.get(works);if(old&&old.n===works.length)return old.list
 const list=works.filter(b=>b.done&&b.kind!=='wharf'&&b.kind!=='harbour'&&chart.height(b.x,b.z)<-.35).map(b=>({x:b.x,z:b.z,w:1.5,d:1.5,a:-(b.r&3)*PI/2}))
 standing.set(works,{n:works.length,list});return list
}
// Everything within reach of a place. ships: hulls that are not going anywhere,
// each with L and B. A pilot surveying a route supplies the ship to
// omit and sees the raised channel. A moving hull sees the actual steel.
export function barriers(chart,q,reach,works,ships,skip){
 const out=[],near=b=>{const r=reach+hypot(b.w,b.d);if(abs(b.x-q.x)<r&&abs(b.z-q.z)<r)out.push(b)}
 if(chart.source){
  if(abs(q.x-slip.x)<reach+30&&abs(q.z-slip.z)<reach+100&&!siteById.get('long-slip').gone)yardPiers.forEach(near)
  const clock=bridgeTime(works)
  // Only a planned delivery can use its bookings on the static chart.
  // A live clock always takes precedence over the forecast.
  bridgeBarriers(q.x,q.z,reach,clock,near,!!skip||(!clock&&plannedLifts.get(q)))
 }
 const port=chart.source&&chart.nearest?.(q.x,q.z)
 if(port&&abs(port.landX-q.x)<200+reach&&abs(port.landZ-q.z)<200+reach)waterfront(chart,port).forEach(near)
 if(works){
  for(const b of works)if(b.done&&(b.kind==='wharf'||b.kind==='harbour')&&abs(b.x-q.x)<200+reach&&abs(b.z-q.z)<200+reach)sections(b).forEach(near)
  builtOver(chart,works).forEach(near)
 }
 for(const s of ships||[])if(s!==skip&&abs(s.x-q.x)<reach+s.L/2&&abs(s.z-q.z)<reach+s.L/2)out.push({x:s.x,z:s.z,yaw:s.yaw,ship:s.id,material:'moored',keel:shape(s),r:s.L/2+1})
 return out
}
// How far one circle is into one of them, and which way is out.
function into(b,x,z,r){
 if(b.keel){
  if(hypot(x-b.x,z-b.z)>b.r+r)return null
  const s=sin(b.yaw),c=cos(b.yaw);let best=null
  for(const [l,w] of b.keel){const dx=x-b.x+s*l,dz=z-b.z-c*l,d=hypot(dx,dz),k=r+w-d;if(k>0&&(!best||k>best.depth))best={depth:k,nx:d>1e-6?dx/d:c,nz:d>1e-6?dz/d:s}}
  return best
 }
 const c=cos(b.a),s=sin(b.a),dx=x-b.x,dz=z-b.z,u=dx*c+dz*s,v=dz*c-dx*s
 if(b.round){const d=hypot(dx,dz),k=r+b.w-d;return k>0?{depth:k,nx:d>1e-6?dx/d:1,nz:d>1e-6?dz/d:0}:null}
 const p=max(-b.w,min(b.w,u)),q=max(-b.d,min(b.d,v)),du=u-p,dv=v-q,d=hypot(du,dv)
 if(d>=r)return null
 let nu,nv,depth
 if(d>1e-6){nu=du/d;nv=dv/d;depth=r-d}
 else if(b.w-abs(u)<b.d-abs(v)){nu=u<0?-1:1;nv=0;depth=r+b.w-abs(u)}
 else{nu=0;nv=v<0?-1:1;depth=r+b.d-abs(v)}
 return {depth,nx:nu*c-nv*s,nz:nu*s+nv*c}
}
// Height above still water, including the tallest mast with canvas down.
export const airDraft=h=>(h.H||0)+max(.85,...(h.masts||[]).map(m=>m[1]))
// The deepest a hull is into anything, or 0. pad keeps her that much further off.
export function touching(list,q,h,yaw=q.yaw,pad=0){
 let deep=0;if(!list.length)return deep
 const s=sin(yaw),c=cos(yaw),air=airDraft(h)
 for(const [l,r] of shape(h)){const x=q.x-s*l,z=q.z+c*l;for(const b of list){if(b.clearance>=air)continue;const k=into(b,x,z,r+pad);if(k&&k.depth>deep)deep=k.depth}}
 return deep
}
// Put her back outside whatever she has touched and take off only the way that
// was going into it. Returns how hard it was, in metres a second, or 0.
export function fend(list,s,h){
 if(!list.length)return null
 const air=airDraft(h),astern=s.speed<0,keel=shape(h),inertia=h.L*h.L*.11;let hard=0,met=null
 for(let pass=0;pass<4;pass++){
  const sn=sin(s.yaw),c=cos(s.yaw);let worst=null
  for(const [l,r] of keel){
   const x=s.x-sn*l,z=s.z+c*l
   for(const b of list){if(b.clearance>=air)continue;const k=into(b,x,z,r);if(k&&(!worst||k.depth>worst.depth))worst={...k,ship:b.ship,material:b.material||'pier',x:x-k.nx*r,z:z-k.nz*r}}
  }
  if(!worst||worst.depth<.004)break
  const {nx,nz,depth}=worst,rx=(worst.x-s.x)*c+(worst.z-s.z)*sn,rl=(worst.x-s.x)*sn-(worst.z-s.z)*c
  const nr=nx*c+nz*sn,nl=nx*sn-nz*c,arm=rl*nr-rx*nl
  s.x+=nx*depth;s.z+=nz*depth;met={ship:worst.ship,material:worst.material,x:worst.x,z:worst.z,nx,nz}
  const vn=(s.speed||0)*nl+(s.sway||0)*nr+(s.turn||0)*arm
  if(vn>=0)continue
  hard=max(hard,-vn)
  const j=-1.12*vn/(1+arm*arm/inertia)
  s.speed+=j*nl;s.sway=(s.sway||0)+j*nr;s.turn=max(-.4,min(.4,(s.turn||0)+j*arm/inertia))
  // Fenders and wet wood. She keeps nearly all of what was going past.
  s.speed*=1-min(.05,.012+hard*.004)*(astern?.2:1)
 }
 return met&&{hard,...met}
}
// A bump that costs nothing, and one that does.
const firm=2.8
export const bruise=hard=>hard>firm?min(32,.95*(hard-firm)**2+1.5):0
