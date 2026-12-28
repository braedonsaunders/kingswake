// Everything in a harbour that a boat should not go through: piers, stages,
// whatever stands in the water, and the small boats tied up there.
import {district} from '../../shared/streets.js'
const {sin,cos,abs,hypot,ceil,max}=Math
export function harbourWalls(chart){
 const known=new Map()
 return id=>{
  if(known.has(id))return known.get(id)
  const p=chart.ports.find(p=>p.id===id),d=district(chart,p),cells=new Map()
  const solid=(x,z)=>{
   const k=Math.round(x*2)+','+Math.round(z*2);if(cells.has(k))return cells.get(k)
   const u=Math.round(x*2)/2,v=Math.round(z*2)/2,w=d.world(u,v)
   const y=d.piers.some(q=>abs(u-(q.x||0))<q.w/2&&v>q.back&&v<q.front)||d.boats.some(b=>abs(u-b.x)<.95&&abs(v-b.z)<2.6)||d.reserved(w.x,w.z)&&d.ground(w.x,w.z)>.12||d.blocked(w.x,w.z)
   cells.set(k,y);return y
  }
  // The steps and fenders at the head of the pier, which a packet lies against.
  const front=Math.max(...d.piers.filter(q=>!q.x).map(q=>q.front)),head=(u,v)=>abs(u)<6&&v>front-1.1&&v<front+4.6
  const reach=q=>hypot(q.x-d.world(0,20).x,q.z-d.world(0,20).z)
  const o={d,solid,near:(x,z)=>reach({x,z})<230,
   hits(q,c,air=1.6,calling=false){
    if(reach(q)>200)return false
    const L=c.L/2+air,B=c.B/2+air,s=sin(q.yaw),e=-cos(q.yaw),n=ceil(L/1),m=ceil(B/1)
    for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){
     // The bow is narrower than the middle of her.
     const u=i/n*L,v=j/m*B*(abs(i/n)>.7?.6:1),l=d.local(q.x+s*u-e*v,q.z+e*u+s*v);if(solid(l.x,l.z)&&!(calling&&head(l.x,l.z)))return true
    }
    return false
   }}
  known.set(id,o);return o
 }
}
