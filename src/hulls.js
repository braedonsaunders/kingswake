import {privateIce} from './iceHulls.js'
import {berthKey} from '../shared/flotilla.js'
import {craftOf} from '../shared/traffic.js'
import {specs} from '../shared/navy.js'
import {hull as galley} from '../shared/galleys.js'
// Ships are solid from the outside too. Somebody swimming comes up against the
// planks, and if she is their own ship there is a ladder down her side.
const {sin,cos,abs,hypot,min,max}=Math
// Along her and across her, from amidships.
const inside=(s,q)=>{const dx=q.x-s.x,dz=q.z-s.z,a=sin(s.yaw),b=-cos(s.yaw);return [dx*a+dz*b,dz*a-dx*b]}
const waist=(s,u)=>{const t=min(1,abs(u)/(s.L/2));return s.B/2*Math.sqrt(max(0,1-t**(u>0?2.4:5)))}
export function makeHulls(g){
 let list=[],at=-9
 function gather(q){
  if(g.clock-at<.4&&g.clock>=at)return list
  at=g.clock;list=[];const seen=new Set(),add=(id,s,L,B,own)=>{if(seen.has(id)||hypot(s.x-q.x,s.z-q.z)>L/2+30)return;seen.add(id);list.push({at:s,L,B,own})}
  const piers=new Set()
  // One ship lies at each pier, however many call it home.
  for(const s of [g.p.ship,...(g.players||[]).map(p=>p.ship),...g.w.province?.berths||[]]){if(s?.hp>0&&(!s.active||s.id===g.p.ship?.id||!privateIce(g))&&g.w.province?.damageAtSea?.['m'+s.id]?.sunk==null&&(s.active||!piers.has(berthKey(s)))){if(!s.active)piers.add(berthKey(s));const h=specs(s);add(s.id,s,h.L,h.B,s.id===g.p.ship?.id&&!s.eta?s:null)}}
  if(!privateIce(g))for(const e of g.w.fleet?.enemies||[])if(e.hp>0){const h=specs(e);add(e.id,e,h.L,h.B)}
  for(const l of g.traffic?.near||[])if(l.damage?.sunk==null&&l.x!=null&&craftOf(l.o))add('t'+l.o.id,l,craftOf(l.o).L,craftOf(l.o).B)
  for(const l of g.galleys?.list||[])if(l.damage?.sunk==null&&l.d<200)add('s'+l.s.id,l.at,galley.L,galley.B)
  return list
 }
 // Under her keel is a way through, for whoever has the breath.
 function fend(q){
  if(!q.swim||q.depth>1.7)return false
  let hit=false
  for(const h of gather(q)){
   const s=h.at,[u,v]=inside(s,q);if(abs(u)>h.L/2+.5)continue
   // A barge lies 42 cm off the landing. A wider buffer shoves a
   // swimmer back under the pier before the lake sees them jump off.
   const tied=s.o?.k==='barge'&&s.s?.leg==='home'
   const need=waist(h,u)+(tied ? .34 : .55)
   if(abs(v)>=need)continue
   const f=v<0?-1:1,ends=h.L/2+.5-abs(u),out=need-abs(v)
   const a=sin(s.yaw),b=-cos(s.yaw),step=min(.5,min(ends,out)),along=ends<out?(u<0?-1:1)*step:0,over=ends<out?0:f*step
   q.x+=a*along-b*over;q.z+=b*along+a*over;hit=true
  }
  return hit
 }
 function ladder(q){
  if(!q.swim||q.depth>1.2||g.p.hp<=0)return null
  for(const h of gather(q)){if(!h.own)continue;const [u,v]=inside(h.at,q);if(abs(u)<h.L/2+1.5&&abs(v)<h.B/2+2.6&&abs(h.at.speed||0)<5)return h.own}
  return null
 }
 // Close enough to one's own ship to take hold of the ladder from a skiff.
 function beside(q){
  if(g.p.hp<=0)return null
  for(const h of gather(q)){if(!h.own)continue;const [u,v]=inside(h.at,q);if(abs(u)<h.L/2+1&&abs(v)<h.B/2+3.2&&abs(h.at.speed||0)<3)return h.own}
  return null
 }
 // A small boat comes up against bigger ones: three places along her, and the
 // deepest of them says which way she goes.
 function shove(b){
  let best=null;const a=sin(b.yaw),c=-cos(b.yaw)
  for(const h of gather(b))for(const u0 of [1.9,0,-1.7]){
   const s=h.at,q={x:b.x+a*u0,z:b.z+c*u0},[u,v]=inside(s,q);if(abs(u)>h.L/2+.5)continue
   const need=waist(h,u)+(u0?.6:.9),out=need-abs(v);if(out<=0)continue
   const f=v<0?-1:1,ends=h.L/2+.5-abs(u),p=sin(s.yaw),r=-cos(s.yaw),deep=min(ends,out)
   if(best&&deep<best.deep)continue
   const step=min(.6,deep),along=ends<out?(u<0?-1:1)*step:0,over=ends<out?0:f*step,way=s.active&&!s.anchor?s.speed||0:0
   best={deep,x:p*along-r*over,z:r*along+p*over,vx:p*way,vz:r*way}
  }
  const raft=g.meetings?.sofaShove?.(b)
  if(raft&&(!best||raft.deep>best.deep))best=raft
  return best
 }
 return {fend,ladder,shove,beside}
}
