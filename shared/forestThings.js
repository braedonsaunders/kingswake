import {shoreKind} from './shore.js'
import {reserved,seedAt} from './grove.js'
import {standAt} from './forestStand.js'
// What lies about in a stand of bush that somebody could walk into: the heaps
// of boulders the ice left, and the roots of a tree that the wind has laid over.
// The picture and the lake both work it out from the ground, so what is drawn is
// what stops you.
const {floor,abs,sin,cos,hypot}=Math
export const SPAN=12
export const rng=(i,j,salt)=>seedAt(i*13+salt,j*17-salt)/4294967296
// One plot of it: where its middle is, what sort of bush, and how much of it.
export function plot(chart,ci,cj){
 const source=chart.source||chart,country=source.country;if(!country)return null
 const r0=rng(ci,cj,11),r1=rng(ci,cj,23),r2=rng(ci,cj,37),r3=rng(ci,cj,53)
 const x=(ci+.18+.64*r0)*SPAN,z=(cj+.18+.64*r1)*SPAN
 if(source.fast(x,z)<-1||reserved(source,x,z,2))return null
 const y=source.height(x,z);if(y<.15)return null
 const pool=country.still(x,z);if(pool!==null&&pool-y>.12)return null
 const st=standAt(country,x,z,y);if(st.strength<.34)return null
 return {x,y,z,r0,r1,r2,r3,k:st.kind,s:st.strength,
  slope:hypot(source.height(x+2,z)-source.height(x-2,z),source.height(x,z+2)-source.height(x,z-2))/4}
}
// Clusters of moss-capped glacial boulders half-sunk in the soil.
export function talus(chart,ci,cj,q){
 const out=[];if(q.k!=='boulder_field'||!(q.r2<.74*q.s)||!(q.slope<.65))return out
 const source=chart.source||chart
 for(let m=0,n=2+(q.r3>.45?1:0);m<n;m++){
  const a=q.r3*6.283+m*2.15,d=m?1.2+1.8*rng(ci+m,cj,41):0,x=q.x+cos(a)*d,z=q.z+sin(a)*d
  const bs=(.55+1.15*rng(ci,cj+m,67))*(.85+.3*q.s),sy=bs*(.46+.36*rng(ci+m,cj+m,83))
  out.push({x,y:source.height(x,z)-bs*.16,z,ang:a,sx:bs,sy,sz:bs*(.76+.28*q.r0)})
 }
 return out
}
// A height map cannot fold back under a lip. Bed the split ends of
// the upper layers in the surveyed face, clear of the landing below.
function shelves(a,i,j,x,z,d){
 if(d>17||rng(i,j,165)>.76||!a.surveyAt?.(x,z)||a.water(x,z))return
 const y=a.height(x,z)
 if(y<3.6||y>30||a.treeFree?.(x,z))return
 const dx=a.height(x+1,z)-a.height(x-1,z),dz=a.height(x,z+1)-a.height(x,z-1),l=hypot(dx,dz)
 if(l<2.14||shoreKind(a.country,x,z)>1||reserved(a,x,z,5))return
 const nx=dx/l,nz=dz/l,ang=Math.atan2(nx,nz),out=[]
 const width=3.35+1.95*rng(i,j,170),pitch=.24*(rng(i,j,171)-.5)
 for(let k=0;k<3;k++){
  const t=rng(i,j,174+k),u=k===0?0:k===1?-1.6:1.25,v=k===0?0:(t-.5)*width
  const X=x+nx*u+nz*v,Z=z+nz*u-nx*v,h=a.height(X,Z)
  const sy=.66+t*.74,sz=.93+t*.48
  if(h<3.2+sy||h-a.height(X-nx*2,Z-nz*2)<1.9||a.height(X+nx,Z+nz)<h+.6)continue
  out.push({x:X+.47*nx,y:h-sy*.16,z:Z+.47*nz,ang:ang+pitch,sx:width*(k?.58+t*.29:1),sy,sz,tilt:pitch,lip:true})
 }
 return out
}
export function fall(chart,i,j){
 const a=chart.source||chart,c=a.country
 if(!c?.lakeEdge)return
 const x=(i+.5)*SPAN,z=(j+.5)*SPAN,d=c.lakeEdge(x,z)
 const ledges=shelves(a,i,j,x,z,d),blocks=foot(a,i,j,x,z,d)
 if(!ledges?.length)return blocks
 return blocks?.length?ledges.concat(blocks):ledges
}
// A fall of jointed stone just above the water, under a high face. Project
// one point per plot onto the shore, then lay the two halves along it.
function foot(a,i,j,x,z,d){
 const c=a.country
 if(d>5||d<.2||rng(i,j,151)>.66)return
 const dx=c.lakeEdge(x+.2,z)-c.lakeEdge(x-.2,z),dz=c.lakeEdge(x,z+.2)-c.lakeEdge(x,z-.2)
 const l=Math.hypot(dx,dz)
 if(l<.33)return
 const side=a.water(x,z)?-1:1,nx=dx/l*side,nz=dz/l*side
 const u=x+nx*(.6-side*d),v=z+nz*(.6-side*d)
 if(shoreKind(c,u,v)!==0||a.height(u+nx*6,v+nz*6)<5||reserved(a,u,v,4))return
 // Leave long stretches of clean water. Where the wall has shed a
 // block it may have tipped on end, or lie almost under the surface.
 const roll=rng(i,j,153),s=1.52+1.7*roll,ang=Math.atan2(nx,nz),out=[]
 const shelf=rng(i,j,157)<.42
 for(const sign of [1,-1]){
  if(sign<0&&rng(i,j,159)<.46)break
  const w=sign>0?s:s*.53,offset=sign*w*.91
  const X=u+nz*offset,Z=v-nx*offset,y=a.height(X,Z)
  if(y<0||y>1.25||c.lakeEdge(X,Z)>2||reserved(a,X,Z,w+1))continue
  const flat=sign>0&&shelf,sy=w*(flat?.46:.79+.43*rng(i+sign,j,155))
  const tilt=flat?-.08:.54*(rng(i+sign,j,163)-.5)
  out.push({x:X,z:Z,y:y-sy*.21,ang:ang+tilt,sx:w,sy,sz:w*.8,tilt,split:true})
 }
 return out
}
// Windthrown trunks lie mostly north-west to south-east, roots in the air.
export const thrown=q=>q.k==='blowdown'&&q.r2<.68*q.s&&q.slope<.55
export const lies=q=>.72+(q.r3-.5)*1.25
const known=new WeakMap(),none=[]
function solids(chart,ci,cj){
 const source=chart.source||chart;let map=known.get(source);if(!map)known.set(source,map=new Map())
 const key=ci+65536*cj;let l=map.get(key);if(l)return l
 const q=plot(chart,ci,cj);l=none
 if(q&&thrown(q)){const s=.85+.75*q.r0;l=[{type:'rock',id:'roots',x:q.x,y:q.y,z:q.z,radius:.5*s,height:1.1*s}]}
 else if(q){
  // Whatever is no higher than a stair is stepped over.
  l=talus(chart,ci,cj,q).map(o=>({type:'rock',id:'talus',x:o.x,y:o.y,z:o.z,radius:(o.sx+o.sz)*.39,height:o.sy*.85})).filter(o=>o.height>.6)
  if(!l.length)l=none
 }
 const blocks=fall(chart,ci,cj)
 if(blocks?.length){
  if(l===none)l=[]
  for(const o of blocks)if(o.sy>.6)l.push({type:'rock',id:'talus',x:o.x,y:o.y,z:o.z,radius:o.sz,height:o.sy*.85})
 }
 if(map.size>4096)map.clear()
 map.set(key,l);return l
}
// Everything within reach of a place, but never beside something that was
// built: the ground there has been cleared.
export function bushNear(chart,x,z,r,builds){
 let out=none
 for(let i=floor((x-r-4)/SPAN);i<=floor((x+r+4)/SPAN);i++)for(let j=floor((z-r-4)/SPAN);j<=floor((z+r+4)/SPAN);j++)for(const o of solids(chart,i,j)){
  if(hypot(o.x-x,o.z-z)>r+o.radius||builds?.some(b=>abs(b.x-o.x)<18&&abs(b.z-o.z)<18))continue
  if(out===none)out=[];out.push(o)
 }
 return out
}
