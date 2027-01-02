import {yardClearance} from './backlots.js'
import {lotCuts,groveRevision} from './lots.js'
import {narrows,rockPlanes,toJoint} from './rockPlanes.js'
import {shoreKind} from './shore.js'
import {reserved,seedAt,nearbyGrove} from './grove.js'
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
 const st=standAt(country,x,z,y);if(st.strength<.34||yardClearance(x,z,st.kind==='blowdown'?10:4))return null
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
  // Check each scattered boulder against roads and cleared ground, not only the plot centre.
  if(reserved(source,x,z,bs))continue
  out.push({x,y:source.height(x,z)-bs*.16,z,ang:a,sx:bs,sy,sz:bs*(.76+.28*q.r0)})
 }
 return out
}
const [bed,...splits]=rockPlanes()
export const breaks=[-.56,.42,.14],heelDepth=3.6
// Slide the lip along the bed until the split in it meets an upright
// joint in the cliff. Stop where there is no wall behind the lip.
function fracture(x,y,z,nx,nz,dip,sx,shift,held){
 let gap=sx*.48,cut=null
 for(const p of splits){
  const along=p.x*nz+p.y*dip-p.z*nx
  if(abs(along)<.25)continue
  const where=toJoint(p,x,y,z)/along
  for(let i=0;i<breaks.length;i++){
   const centre=where-sx*breaks[i],d=abs(centre-shift)
   if(d>=gap||!held(centre)||!held(centre-.8*sx)||!held(centre+.8*sx))continue
   gap=d
   cut={centre,variant:i}
  }
 }
 return cut
}
// A height map cannot fold back under a lip. Trace a section from the
// water uphill and sink the back of each projecting layer into that same
// section. Sampling out from shore also catches a face only a metre deep.
function shelves(a,i,j,out){
 const c=a.country
 const x=(i+.5)*SPAN,z=(j+.5)*SPAN
 // No invented ledges where the laser found the real ones.
 if(!a.surveyAt(x,z)||(c.rimAt?.(x,z)??null)!==null)return
 const d=c.lakeEdge(x,z)
 if(d>6||d<.05)return
 const side=a.water(x,z)?-1:1
 const dx=c.lakeEdge(x+.3,z)-c.lakeEdge(x-.3,z),dz=c.lakeEdge(x,z+.3)-c.lakeEdge(x,z-.3)
 const l=hypot(dx,dz)
 if(l<.26)return
 const nx=dx/l*side,nz=dz/l*side,u=x-nx*side*d,v=z-nz*side*d
 if(shoreKind(c,u+nx*3,v+nz*3)>1||reserved(a,u,v,9))return
 const close=narrows(x,z),ground=a.raw||a.height
 const at=t=>ground(u+nx*t,v+nz*t)
 // High faces already shed big slabs at their feet. On lesser banks
 // leave occasional fans of split stone, seeded from the land side.
 if(close)brokenBank(a,i,j,u,v,nx,nz,out,.8*narrows(u,v))
 else if(side>0&&at(6)<5)brokenBank(a,i,j,u,v,nx,nz,out,.58)
 if(at(9)<3.7&&at(15)<5)return
 const ang=Math.atan2(nx,nz),dip=(bed.z*nx-bed.x*nz)/bed.y
 let last=0
 for(let k=0;k<sections.length;k++){
  const t=sections[k],y=at(t)
  if(y<3||y-last<1.6||y>34)continue
  const drop=y-at(t-1.6),rise=at(t+1.5)-y
  if(drop<(close?.78:1.1)||rise<.55)continue
  // Follow the section to the nearest bedding plane. A very steep
  // face can cross several layers between two survey samples.
  const error=toJoint(bed,u+nx*t,y,v+nz*t)
  const slope=bed.y*(rise+drop)/3.1+bed.x*nx+bed.z*nz
  const r=t+error/slope
  if(r<.4||r>15)continue
  const X=u+nx*r,Z=v+nz*r,h=y+(error-(r-t)*(nx*bed.x+nz*bed.z))/bed.y
  if(h<3.5||h-last<2||abs(at(r)-h)>.85)continue
  const w=(4+5*rng(i,j,k+172))*(1-.35*close),phase=rng(i,j,k+188)
  const reach=Math.min(1.5,.59+drop*.1+.37*close)*(.62+.38*phase)
  if(reserved(a,X,Z,w))continue
  // Follow the measured section at either end. Sink a missing end in
  // the hill instead of projecting the middle of a cliff over a gully.
  const rock=(u,d)=>ground(X+nx*d+nz*u,Z+nz*d-nx*u)-h-dip*u
  const fits=u=>rock(u,reach*2)>-.3
  const half=r=>fits(r)?1:fits(r*.6)?.6:.28
  const left=w*half(-w),right=w*half(w)
  const shift=(right-left)*.5,sx=(left+right)*.5
  const sy=Math.min(h-3-Math.max(dip*left,-dip*right),rise+.7,drop,.7+2.38*phase)
  if(sy<.38)continue
  // Both halves must be keyed into the hill. At the crest a section
  // can be steep at the lip but fall away again immediately behind it.
  const held=u=>fits(u)&&rock(u,heelDepth*reach)>sy*.5+.45
  const cut=fracture(X,h,Z,nx,nz,dip,sx,shift,held)
  if(!cut)continue
  const {centre,variant}=cut
  const x=X+nz*centre,y0=h+centre*dip,z=Z-nx*centre
  if(y0-sy-abs(dip*sx)<3-1e-6||reserved(a,x,z,sx))continue
  last=h+sy*.84
  out.push({x,y:y0,z,ang,sx,sy,sz:reach,dip,variant})
 }
}
const sections=[.62,1.04,1.53,2.28,3.33,4.7,6.4,8.6,11.35,14.5]
// A shelf can reach two plots beyond the section which found it. Both
// walkers and boats use the same groups, including the neighbouring ends.
const ledges=new WeakMap(),stride=SPAN*4
export function eachShelf(chart,x,z,r,visit,block){
 const a=chart.source||chart,c=a.country
 if(!c?.lakeEdge||!a.surveyAt)return
 let cache=ledges.get(a)
 if(!cache||cache.stamp!==c.stamp||cache.groups.size>512){
  cache={stamp:c.stamp,groups:new Map()}
  ledges.set(a,cache)
 }
 const edge=r+24
 for(let i=floor((x-edge)/stride);i<=floor((x+edge)/stride);i++)for(let j=floor((z-edge)/stride);j<=floor((z+edge)/stride);j++){
  const key=i+65536*j
  let list=cache.groups.get(key)
  if(!list){
   list=[]
   // Even the furthest plot centre is within 26 m of the middle.
   if(c.lakeEdge((i+.5)*stride,(j+.5)*stride)<32){
    for(let u=i*4;u<i*4+4;u++)for(let v=j*4;v<j*4+4;v++)shelves(a,u,v,list)
   }
   cache.groups.set(key,list)
  }
  for(const o of list)if((o.x-x)**2+(o.z-z)**2<=(r+o.sx+o.sz)**2){
   if(o.split)block?.(o)
   else visit(o)
  }
 }
}
export function fall(chart,i,j){
 const a=chart.source||chart,c=a.country
 if(!c?.lakeEdge)return
 const x=(i+.5)*SPAN,z=(j+.5)*SPAN
 if(!narrows(x,z)&&(c.rimAt?.(x,z)??null)===null)return foot(a,i,j,x,z,c.lakeEdge(x,z))
}
// Place the largest piece where an upright joint meets the water.
// Leave space between falls. Chips lie close to their parent block.
function brokenBank(a,i,j,u,v,nx,nz,out,chance){
 const c=a.country,roll=k=>rng(i,j,300+k),ground=a.raw||a.height
 if(roll(0)>chance||shoreKind(c,u,v)!==0||ground(u+6*nx,v+6*nz)<.5)return
 let along=Infinity,joint
 for(const p of splits){
  const d=p.x*nz-p.z*nx
  if(abs(d)<.24)continue
  const t=toJoint(p,u,0,v)/d
  if(abs(t)<abs(along)){along=t;joint=p}
 }
 if(abs(along)>5)return
 const x=u+nz*along,z=v-nx*along
 if(c.lakeEdge(x,z)>2.5||reserved(a,x,z,4)||a.treeFree?.(x,z))return
 const stones=nearbyGrove(a,x,z,8).filter(t=>t.type==='rock')
 const span=.86+1.3*roll(1)**1.4,dir=roll(2)>.5?1:-1
 const n=5+floor(10*roll(3))
 for(let k=0;k<n;k++){
  const t=k*7+6
  const w=span*(k===0?1:k<3?.44+.41*roll(t):k===3?.4:.045+.26*roll(t)**2)
  const offset=k===0?0:k<3?(k===1?dir:-dir)*(span*.77+w):span*(roll(t+1)-.5)*5
  const depth=k===0?-.36*span:span*(roll(t+2)*1.9-1.35)
  const X=x+nz*offset+nx*depth,Z=z-nx*offset+nz*depth
  const y=a.height(X,Z),sy=w*(.49+.44*roll(t+3)),sz=w*(.59+.35*roll(t+4))
  if(y<-.36-sy*.72||y>1.4||c.lakeEdge(X,Z)>3.2||reserved(a,X,Z,w)||stones.some(t=>hypot(X-t.x,Z-t.z)<t.radius+w))continue
  const ang=k?roll(t+5)*6.283:Math.atan2(joint.z,joint.x)
  out.push({x:X,y:y-sy*.18,z:Z,sx:w,sy,sz,ang,variant:floor(roll(t+6)*3),split:true})
 }
}
// A fall of jointed stone just above the water, under a high face. Project
// one point per plot onto the shore, then lay the two halves along it.
function foot(a,i,j,x,z,d){
 const c=a.country,ground=a.raw||a.height
 if(d>5||d<.2||rng(i,j,151)>.66)return
 const dx=c.lakeEdge(x+.2,z)-c.lakeEdge(x-.2,z),dz=c.lakeEdge(x,z+.2)-c.lakeEdge(x,z-.2)
 const l=Math.hypot(dx,dz)
 if(l<.33)return
 const side=a.water(x,z)?-1:1,nx=dx/l*side,nz=dz/l*side
 const u=x+nx*(.6-side*d),v=z+nz*(.6-side*d)
 if(shoreKind(c,u,v)!==0||ground(u+nx*6,v+nz*6)<5||reserved(a,u,v,4))return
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
// The rendered features and the walker's obstacles use the same cells.
export function forgetFeatures(source,cache,under){
 for(const map of [cache,known.get(source)?.map])if(map)for(const key of map.keys()){
  const j=Math.round(key/65536),i=key-j*65536
  if(under(i*SPAN,j*SPAN,SPAN))map.delete(key)
 }
}
function solids(chart,ci,cj){
 const source=chart.source||chart,cuts=lotCuts()
 let state=known.get(source)
 if(state?.revision!==groveRevision||state.cuts!==cuts){
  state={revision:groveRevision,cuts,map:new Map()}
  known.set(source,state)
 }
 const {map}=state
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
 eachShelf(chart,x,z,r,o=>{
  if(builds?.some(b=>abs(b.x-o.x)<18&&abs(b.z-o.z)<18))return
  const dx=cos(o.ang),dz=-sin(o.ang),end=o.sx*.83
  const u=Math.max(-end,Math.min(end,(x-o.x)*dx+(z-o.z)*dz))
  const X=o.x+dx*u,Z=o.z+dz*u
  if(hypot(X-x,Z-z)>r+o.sz)return
  if(out===none)out=[]
  out.push({type:'rock',id:'ledge',x:X,y:o.y+u*o.dip,z:Z,radius:o.sz,height:o.sy})
 },o=>{
  if(o.sy<.55||hypot(o.x-x,o.z-z)>r+o.sx||builds?.some(b=>abs(b.x-o.x)<18&&abs(b.z-o.z)<18))return
  if(out===none)out=[]
  out.push({type:'rock',id:'block',x:o.x,y:o.y,z:o.z,radius:(o.sx+o.sz)*.42,height:o.sy*.85})
 })
 return out
}
