// Public lanterns, from the quay up the street. Both the glass and the
// lamplighter follow this one timetable, even across the end of a lake day.
import {rounds,way} from './rounds.js'
const {sin,cos,hypot,abs,min,max}=Math
export const raise=4.6,pace=1.48,limit=24
const kept=new WeakMap()
export function roundOf(d){
 if(kept.has(d))return kept.get(d)
 const route=planRound(d)
 for(;;){const step=route.next();if(step.done)return step.value}
}
// The full round tests thousands of positions against the buildings.
// Let street planning yield during a long search for a clear leg.
export function* planRound(d){
 if(kept.has(d))return kept.get(d)
 const {map,ok}=rounds(d),doors=ok.filter(p=>p.act==='knock'),left=[],legs=[]
 const free=(x,z)=>{const w=d.world(x,z);return !d.blocked(w.x,w.z)}
 function lamp(p,u,v,a){
  const c=cos(p.a),s=sin(p.a),X=p.x+c*u+s*v,Z=p.z-s*u+c*v
  // Leave room for the arm and the crook of the pole.
  for(const turn of [0,.55,-.55,1.1,-1.1,1.65,-1.65]){
   const b=a+turn,x=X+.36*sin(b)+.2*cos(b),z=Z+.36*cos(b)-.2*sin(b)
   if(!free(x,z)||abs(d.level(x,z)-p.y)>.36||!map.near(x,z,1))continue
   left.push({x,z,a:b,glass:d.world(X,Z)});break
  }
 }
 for(const p of d.lots){
  if(p.type==='lamp'&&!p.standard&&p.z<=8)lamp(p,p.x>0?-.54:.54,0,p.x>0?-Math.PI/2:Math.PI/2)
  if(p.type!=='house'||p.great||p.use==='outskirts'||p.use==='warehouse')continue
  for(const f of [-1,1])lamp(p,f*(['inn','shop'].includes(p.use)?2.92:1.21),p.d/2+.8,p.a)
 }
 function* path(a,b){
  yield
  const r=way(map,a,b);if(!r||r.length<.1)return null
  // The curve past the shop at Narrow Port just grazes a doorpost.
  // Sample more finely than the clearance at that corner.
  for(let j=1;j<r.points.length;j++){
   const [x,z]=r.points[j-1],[u,v]=r.points[j],n=Math.ceil(hypot(u-x,v-z)*50)
   for(let k=0;k<=n;k++){
    if(k%256===255)yield
    if(!free(x+(u-x)*k/n,z+(v-z)*k/n))return null
   }
  }
  return r
 }
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 function* door(p,out){
  for(const a of doors.slice().sort((u,v)=>dist(u,p)-dist(v,p))){
   const r=yield* (out?path(a,p):path(p,a));if(r)return r
  }
  return null
 }
 let last={x:0,z:6},duration=0,out
 while(left.length&&legs.length<limit){
  left.sort((a,b)=>dist(b,last)-dist(a,last))
  const l=left.pop(),r=yield* (legs.length?path(last,l):door(l,true))
  if(!r||duration+r.length/pace+raise>196)continue
  if(!legs.length)out=r
  else duration+=r.length/pace
  legs.push({...l,r,at:duration});last=l;duration+=raise
 }
 const q={kind:'lamps',x:legs[0]?.x,z:legs[0]?.z,legs,out,home:legs.length&&(yield* door(last,false)),dusk:1462-duration/2,dawn:2340-duration/2}
 kept.set(d,q);return q
}
export const morning=h=>h>1930||h<900
export function elapsed(q,h){return morning(h)?h+(h<900?2400:0)-q.dawn:h-q.dusk}
export function wick(t,dawn){
 const f=min(1,max(0,(t-1.25)*2))
 return dawn?1-f:f
}
