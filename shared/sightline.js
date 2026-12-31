import {siteBlocked} from './sites.js'
// Whether a wall stands between two people. Words do not go through one, and
// neither does the offer to say them. Doors do let them by.
const {abs,min,max}=Math
function cut(a,b,u,v){
 let lo=0,hi=1
 for(const [p,d,h] of [[a.x,b.x-a.x,u],[a.z,b.z-a.z,v]]){
  if(abs(d)<1e-6){if(abs(p)>h)return null;continue}
  const s=(-h-p)/d,t=(h-p)/d;lo=max(lo,min(s,t));hi=min(hi,max(s,t))
 }
 return lo<hi?[lo,hi]:null
}
export function walled(town,a,b){
 if(!town)return false
 const from=town.local(a.x,a.z),to=town.local(b.x,b.z)
 for(const l of town.lots){
  if(l.type!=='house'&&l.type!=='tower'&&l.type!=='great')continue
  const c=Math.cos(l.a||0),s=Math.sin(l.a||0),own=q=>({x:(q.x-l.x)*c-(q.z-l.z)*s,z:(q.x-l.x)*s+(q.z-l.z)*c})
  const p=own(from),q=own(to),u=l.w/2-.2,v=l.d/2-.2,hit=cut(p,q,u,v)
  if(!hit)continue
  const within=o=>abs(o.x)<u&&abs(o.z)<v,i=within(p),j=within(q)
  if(!l.inside){if(i||j)continue;return true}
  if(i&&j)continue
  // In or out: the line has to go by way of the door.
  const gate=t=>{const x=p.x+(q.x-p.x)*t,z=p.z+(q.z-p.z)*t;return z>v-.4&&abs(x)<l.inside.door/2+.15}
  if(!i&&!gate(hit[0])||!j&&!gate(hit[1]))return true
 }
 return false
}
// Something solid close in front, on the way to a thing: a pillar, a cart, a gate.
export function behind(town,a,b,far=3,spare=.9){
 if(!town?.blocked)return false
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),end=min(far,d-spare)
 for(let s=.35;s<end;s+=.2)if(town.blocked(a.x+dx/d*s,a.z+dz/d*s))return true
 return false
}

// A shop counter is low enough to talk over. A partition is not.
// lift is negative for somebody who has made themselves small behind it.
// Use the same solids and moving gates as the walk up to the counter.
export function screened(a,b,state,lift=0){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
 if(d<.32||!Number.isFinite(b.y))return false
 const n=Math.ceil(d/.38)
 for(let i=1;i<n;i++){
  const t=i/n
  if(siteBlocked(a.x+dx*t,a.y+(b.y-a.y)*t+.59+lift*t,a.z+dz*t,state,true))return true
 }
 return false
}
