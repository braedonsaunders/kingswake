// The game and the stage ask for the same 256 m patch of roadside posts.
// Only the ground outside the ditch decides whether there is a drop.
import {spans,roadLines,track,posts} from './roads.js'
import {reserveAt} from './reserves.js'
const {hypot,abs,floor,min,max,atan2}=Math
const tile=256,cache=new WeakMap()
export const junctions=[]
const key=(i,j)=>i+2048*j
function sample(r,s){
 const [,,,l,y]=r
 let a=0,b=y.length-1
 while(b-a>1){const k=(a+b)>>1;if(r.S[k]<s)a=k;else b=k}
 const dx=l[b*2]-l[a*2],dz=l[b*2+1]-l[a*2+1],d=r.S[b]-r.S[a],t=(s-r.S[a])/d
 return {x:l[a*2]+t*dx,z:l[a*2+1]+t*dz,y:y[a]+t*(y[b]-y[a]),u:dx/d,v:dz/d}
}
for(const [n,r] of roadLines.entries())if(r.number){
 const [i,j]=r.wide||[0,r.S.length-1]
 for(const [a,f] of [[i,1],[j,-1]]){
  const p=sample(r,r.S[a])
  // Mark a real junction, never the bare end of the survey.
  const joins=[...spans(p.x,p.z,2)].some(s=>{
   if(!s.on||s.road===n)return false
   const x=p.x-s.u,z=p.z-s.v,t=max(0,min(1,(x*s.dx+z*s.dz)/s.rr))
   return hypot(x-s.dx*t,z-s.dz*t)<1.5
  })
  if(!joins)continue
  for(const offset of [18,26,36]){
   const d=r.S[a]+offset*f,q=sample(r,d)
   if(r[5].some(([l,h])=>d>=r.S[l]-4&&d<=r.S[h]+4))continue
   const x=q.x+q.v*f*3.82,z=q.z-q.u*f*3.82
   if(reserveAt(x,z)||track(x,z,.7)||junctions.some(o=>hypot(o.x-x,o.z-z)<5))continue
   junctions.push({x,z,a:atan2(q.u*f,q.v*f),number:r.number})
   break
  }
 }
}
export function verge(chart,i,j){
 const a=chart.source||chart,k=key(i,j)
 if(!cache.has(a))cache.set(a,new Map())
 const tiles=cache.get(a)
 if(tiles.has(k))return tiles.get(k)
 const inside=(x,z)=>floor(x/tile)===i&&floor(z/tile)===j
 const list=junctions.filter(q=>inside(q.x,q.z)).map(q=>({...q,y:chart.height(q.x,q.z)}))
 for(const s of spans(i*tile+128,j*tile+128,136)){
  if(!s.on||s.bridge||s.r<1.6)continue
  const r=roadLines[s.road]
  for(let at=Math.ceil(s.at/12)*12;at<s.at+s.long;at+=12){
   if(at<15||at>r.length_-15)continue
   const q=sample(r,at),l=sample(r,at-12),h=sample(r,at+12),turn=l.u*h.v-l.v*h.u
   for(const f of [-1,1]){
    const x=q.x+f*q.v*(s.r+.68),z=q.z-f*q.u*(s.r+.68)
    if(!inside(x,z))continue
    const low=a.height(x+q.v*f*4,z-q.u*f*4)
    if(turn*f<.16&&q.y-low<1.8)continue
    if(track(x,z,.4)||reserveAt(x,z)||posts.some(p=>hypot(p[0]-x,p[1]-z)<4)||junctions.some(p=>hypot(p.x-x,p.z-z)<4))continue
    list.push({x,z,y:chart.height(x,z),a:atan2(q.u,q.v)})
   }
  }
 }
 tiles.set(k,list)
 return list
}
export function vergeBlocked(chart,x,z,y){
 if(!track(x,z,1.8))return false
 for(let u=floor((x-.4)/tile);u<=floor((x+.4)/tile);u++)for(let v=floor((z-.4)/tile);v<=floor((z+.4)/tile);v++){
  for(const q of verge(chart,u,v))if(y>=q.y-.5&&y<=q.y+(q.number?2.2:.93)&&abs(x-q.x)<.29&&hypot(x-q.x,z-q.z)<.29)return true
 }
 return false
}
