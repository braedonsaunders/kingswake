// Finds level, dry, unclaimed ground beside a road, or on a shore with water in
// front of it, for one place at a time.
import {district} from '../../shared/streets.js'
import {clearings} from '../../shared/clearings.js'
import {reserveAt} from '../../shared/reserves.js'
import {sites} from '../../shared/sites.js'
import {homeAt} from '../../shared/farms.js'
import {lotAt} from '../../shared/farmland.js'
import {awake} from '../../shared/echoes.js'
import {roadLines,isRoad,track,bridges} from '../../shared/roads.js'
import {posts} from '../../shared/roadLines.js'
const {hypot,abs,min,max,atan2,sin,cos,PI,round}=Math
export function spotter(atlas,{holds=[]}={}){
 const a=atlas,raw=(x,z)=>a.raw(x,z),taken=[]
 const towns=a.ports.map(p=>({p,d:district(a,p),r:p.kind==='capital'?560:300}))
 const camps=Object.values(clearings),marks=posts.map(p=>({x:p[0],z:p[1]}))
 const farm=(x,z,r)=>{const l=lotAt(x,z);for(let i=l.i-1;i<=l.i+1;i++)for(let j=l.j-1;j<=l.j+1;j++){const h=homeAt(a,i,j);if(h&&(hypot(h.x-x,h.z-z)<r+64||h.pens.some(p=>hypot(p.x-x,p.z-z)<r+22)))return true}return false}
 // Whoever or whatever has a better claim to it.
 function claimed(x,z,r,own){
  for(const t of taken)if(hypot(t.x-x,t.z-z)<t.r+r+(t.gap??26))return 'place '+t.id
  for(const s of sites)if(!s.way&&hypot(s.x-x,s.z-z)<min(s.r,70)+r+(s.small?12:30))return s.id
  for(const e of awake)if(hypot(e.x-x,e.z-z)<(e.stand==='water'?30:52)+r)return e.id
  for(const c of camps)if(hypot(c[0]-x,c[1]-z)<r+48)return 'camp'
  for(const h of holds)if(hypot(h.x-x,h.z-z)<h.r+r)return 'hold'
  for(const m of marks)if(hypot(m.x-x,m.z-z)<r+7)return 'post'
  for(const b of bridges)if(b.p.some(q=>hypot(q[0]-x,q[2]-z)<r+5))return 'bridge'
  for(const {p,d,r:R} of towns)if(abs(p.landX-x)<R+r&&abs(p.landZ-z)<R+r)for(let k=0;k<=12;k++){const u=k?x+(r+(own?1.5:10))*sin(k*PI/6):x,v=k?z+(r+(own?1.5:10))*cos(k*PI/6):z;if(d.test?.(u,v)||d.reserved(u,v)||d.blocked(u,v)||d.yard?.(u,v)||d.pens?.some(b=>hypot(b.x-u,b.z-v)<13))return p.id}
  for(let k=0;k<8;k++)if(reserveAt(x+r*sin(k*PI/4),z+r*cos(k*PI/4)))return 'reserve'
  if(reserveAt(x,z))return 'reserve'
  if(farm(x,z,r))return 'farm'
  return ''
 }
 // The lie of a rectangle: how far it is from flat at y, how wet, and whether a road is in it.
 function lie(x,z,yaw,w,d,y,{pad=2,dry=.9}={}){
  const c=cos(yaw),n=sin(yaw);let worst=0,sum=0,k=0
  for(let u=-w/2-pad;u<=w/2+pad+.1;u+=(w+2*pad)/6)for(let v=-d/2-pad;v<=d/2+.1;v+=(d+pad)/6){
   const X=x+c*u+n*v,Z=z-n*u+c*v,h=raw(X,Z),s=a.still(X,Z)
   if(h<dry||s!==null&&s>h-.35||track(X,Z,1.2))return null
   const e=abs(h-y);worst=max(worst,e);sum+=e;k++
  }
  return {worst,mean:sum/k}
 }
 // Every road as a walk: point, heading and level at each metre.
 const lines=roadLines.map((r,n)=>({r,n})).filter(o=>isRoad(o.r)).map(({r,n})=>({n,from:r[0],to:r[1],w:r[2],long:r.length_,at(s){const S=r.S,p=r[3],y=r[4];let i=1,j=S.length-1;while(i<j){const m=(i+j)>>1;S[m]<s?i=m+1:j=m}const t=min(1,max(0,(s-S[i-1])/(S[i]-S[i-1]||1))),dx=p[2*i]-p[2*i-2],dz=p[2*i+1]-p[2*i-1];return {x:p[2*i-2]+t*dx,z:p[2*i-1]+t*dz,y:y[i-1]+t*(y[i]-y[i-1]),a:atan2(dx,-dz)}}}))
 // Beside a road between two marks on it: w along it, d back from it.
 function beside(line,s0,s1,{w,d,r,gap=3,want=(s0+s1)/2,pull=.002,step=7,most=2.2,rise=0,own=false,side}){
  let best=null
  for(let s=max(0,s0);s<=min(line.long,s1);s+=step)for(const f of side?[side]:[-1,1]){
   const q=line.at(s),off=line.w/2+gap+d/2,rx=cos(q.a)*f,rz=sin(q.a)*f,x=q.x+rx*off,z=q.z+rz*off,yaw=atan2(-rx,-rz),y=q.y+rise
   const l=lie(x,z,yaw,w,d,y);if(!l||l.worst>most)continue
   // The road is straight enough past the gate for the front to stand along it.
   const e=[-w/2,w/2].map(u=>line.at(s+u)),bow=max(...e.map(p=>abs((p.x-q.x)*rx+(p.z-q.z)*rz)));if(bow>1.6)continue
   const v=l.worst*1.4+l.mean*2+abs(s-want)*pull+bow*.5
   if(best&&v>=best.v)continue
   const no=claimed(x,z,r,own);if(no)continue
   best={v,x,z,y,yaw,s,side:f,worst:l.worst,line}
  }
  return best
 }
 // On the shore below a road: the back of the place stands to the lake, which has
 // to be deep enough close in and open far enough out.
 function ashore(line,s0,s1,{w,d,r,want=s0,out=27,deep=1.1,run=420,reach=170,pull=.004}){
  let best=null
  for(let s=max(0,s0);s<=min(line.long,s1);s+=9)for(let k=0;k<24;k++){
   const q=line.at(s),t=k*PI/12,ux=sin(t),uz=cos(t);let g=0
   for(g=14;g<reach;g+=2)if(raw(q.x+ux*g,q.z+uz*g)<0)break
   if(g>=reach)continue
   // z of the plan runs up from the water: the edge is at -8.
   const x=q.x+ux*(g-8),z=q.z+uz*(g-8),yaw=atan2(-ux,-uz)
   const at=(u,v)=>raw(x+cos(yaw)*u+sin(yaw)*v,z-sin(yaw)*u+cos(yaw)*v)
   let bad=false,worst=0;const y=1.15
   for(let u=-w/2;u<=w/2+.1&&!bad;u+=w/6)for(let v=-3;v<=d-8;v+=4){const h=at(u,v),X=x+cos(yaw)*u+sin(yaw)*v,Z=z-sin(yaw)*u+cos(yaw)*v,l=a.still(X,Z);if(h<.25||h>3.4||l!==null||track(X,Z,2)){bad=true;break}worst=max(worst,abs(h-y))}
   if(bad)continue
   for(const u of [-6,0,6])if(at(u,-out)>-deep||at(u,-out-10)>-deep)bad=true
   for(let v=out+10;v<run&&!bad;v+=9)for(const u of [-.12*v,0,.12*v])if(at(u,-v)>-.9)bad=true
   if(bad)continue
   const v=worst*2+abs(s-want)*pull+g*.012
   if(best&&v>=best.v)continue
   if(claimed(x,z,r,false))continue
   best={v,x,z,y,yaw,s,worst,g,line}
  }
  return best
 }
 const take=(id,q,r,gap)=>{taken.push({id,x:q.x,z:q.z,r,gap});return q}
 return {lines,beside,ashore,claimed,lie,take,taken,raw,towns}
}
