import {route,aloft} from './flight.js'
import {siteById} from './sites.js'
const {sin,cos,atan2,min,max,floor,hypot,abs}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function curve(points,n=6){
 const out=[],at=i=>points[max(0,min(points.length-1,i))]
 for(let i=0;i<points.length-1;i++){const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t;out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v)))}}
 out.push(points.at(-1));return out
}
// Everything up there. The three that carry people, and the Wednesday Club,
// who go round and round the lake and have never been known to land.
export const clubs=[
 {id:'club0',long:1500,phase:.12,high:95,pts:[[-21500,1900],[-24800,2600],[-28200,2300],[-30800,3000],[-32400,1300],[-33700,-300],[-31500,-1500],[-27500,-700],[-23500,-900]]},
 {id:'club2',long:1700,phase:.6,high:150,pts:[[-20500,2300],[-23600,1000],[-27300,1700],[-31500,2300],[-34600,700],[-33200,-1900],[-28600,-1700],[-24300,-200]]},
 {id:'club1',long:2600,phase:.3,high:130,pts:[[-15500,300],[-9500,-1800],[-2500,-5200],[3000,-3000],[9500,-4200],[14500,-2200],[9500,2600],[1500,2000],[-6500,1700]]},
 {id:'club0',long:2300,phase:.72,high:160,pts:[[20500,-700],[24500,-3300],[27500,-5600],[33000,-5200],[36500,-1800],[38600,1900],[36000,5400],[30000,4300],[24000,3600]]}
]
const loops=clubs.map(c=>{const n=c.pts.length,p=curve([...c.pts,...c.pts,...c.pts].map(([x,z])=>[x,z,0]),16);return p.slice(n*16,n*32+1)})
export const clubAt=(i,time)=>{const c=clubs[i],l=loops[i],u=((time/c.long+c.phase)%1+1)%1*(l.length-1),k=floor(u),f=u-k,p=l[k],q=l[min(k+1,l.length-1)];return {x:p[0]+(q[0]-p[0])*f,z:p[1]+(q[1]-p[1])*f,y:c.high+18*sin(time*.021+i*2)+7*sin(time*.05+i)}}

 // Once it is up it turns to face the way it is going.
export const heading=(plan,t)=>{
  const a=siteById.get(plan.from).yaw||0,k=min(t,plan.time-34),p=aloft(plan,max(16,k-10)),q=aloft(plan,max(30,k+10)),b=atan2(q.x-p.x,q.z-p.z)
  return a+atan2(sin(b-a),cos(b-a))*smooth((t-13)/22)
 }

export function airPeople(w,players,eye,reach){
 const list=[],seen=new Set()
 function add(id,at,a,i,as){
  if(seen.has(id)||hypot(at.x-eye.x,at.z-eye.z)>reach+2)return
  seen.add(id)
  list.push({id,key:'aloft.'+id,as,role:'pilot',saved:true,seed:i+736,mobile:true,yield:false,walk:false,
   at:{x:at.x-.52*cos(a)-.58*sin(a),z:at.z+.52*sin(a)-.58*cos(a),a:a+.25,y:at.y+.02}})
 }
 for(const p of players){
  const f=p.flight,plan=f&&route(f.key)
  if(!plan)continue
  const t=w.time-f.at
  if(t>=0)add(f.key+'@'+f.at,aloft(plan,t),heading(plan,t),plan.from.length,'lord')
 }
 for(let i=0;i<clubs.length;i++)add('club'+i,clubAt(i,w.time),i+w.time*.006,i,'merchant')
 return list
}
