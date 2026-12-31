import {shoreKind} from './shore.js'
import {field} from './field.js'
import {track} from './roads.js'

// Cut vertical sections along the chart line. The two plots meeting
// at a crossing use the same section, including its inland direction.
const {abs,sin,cos,floor,min,max,hypot}=Math
const clamp=x=>min(1,max(0,x))
const mix=(a,b,f)=>a+(b-a)*f
const plots=new WeakMap(),empty=[]
export const cliffSpan=8
const steps=[0,.48,1.12,1.8,2.7,4.1,6,8.5,11]
function crossing(a,x,z,X,Z,d,D){
 const t=d/(d-D)
 x=mix(x,X,t);z=mix(z,Z,t)
 const signed=(x,z)=>a.country.lakeEdge(x,z)*(a.water(x,z)?-1:1)
 let u=signed(x+.75,z)-signed(x-.75,z),v=signed(x,z+.75)-signed(x,z-.75)
 const len=hypot(u,v)
 if(len<.53)return
 u/=len;v/=len
 const shift=signed(x,z)
 return {x:x-u*shift,z:z-v*shift,u,v}
}
function section(a,x,z,u,v){
 let h=0,weight=0
 const heights=[0],X=x+u*4,Z=z+v*4,ground=a.raw||a.height
 // Measure natural rock, not road embankments, and leave every carriageway clear.
 if(a.surveyAt(X,Z)&&shoreKind(a.country,X,Z)===0&&a.country.wild(X,Z)>.75&&!a.treeFree?.(X,Z)&&!track(X,Z,6)&&!track(x,z,4)){
  for(let k=1;k<steps.length;k++){
   const d=steps[k]
   const next=ground(x+d*u,z+d*v)
   // A flat or falling back has no inverse. End at the brow instead
   // of stretching the last triangles out across the valley behind it.
   if(h>6&&next<h+.28*(d-steps[k-1]))break
   h=max(h,next)
   heights.push(h)
  }
  // A gently rising hill behind a beach does not make it a cliff.
  weight=clamp((h-6)*.65)*clamp((heights[min(6,heights.length-1)]-3)*.58)
 }
 return {x,z,u,v,heights,h:min(35,h),weight}
}
function bank(a,i,j){
 const x=i*cliffSpan,z=j*cliffSpan,c=a.country
 // Where the laser drew the bank itself there is nothing to add to it.
 if(c.lakeEdge(x+4,z+4)>5.66||(c.rimAt?.(x+4,z+4)??null)!==null)return empty
 const points=[]
 const signed=(x,z)=>c.lakeEdge(x,z)*(a.water(x,z)?-1:1)
 const A=signed(x,z),B=signed(x+8,z),C=signed(x,z+8),D=signed(x+8,z+8)
 const test=(x,z,X,Z,d,e)=>{
  if((d<0)!==(e<0))points.push(crossing(a,x,z,X,Z,d,e))
 }
 test(x,z,x+8,z,A,B)
 test(x,z,x,z+8,A,C)
 test(x+8,z,x+8,z+8,B,D)
 test(x,z+8,x+8,z+8,C,D)
 if(points.length!==2)return empty
 let [p,q]=points
 if(!p||!q||p.u*q.u+p.v*q.v<-.66)return empty
 const length=hypot(q.x-p.x,q.z-p.z)
 if(length<.03)return empty
 if((q.z-p.z)*p.u<(q.x-p.x)*p.v)[p,q]=[q,p]
 const list=[],n=Math.ceil(length/2)
 for(let k=0;k<=n;k++){
  const f=k/n,u=mix(p.u,q.u,f),v=mix(p.v,q.v,f),l=hypot(u,v)
  list.push(section(a,mix(p.x,q.x,f),mix(p.z,q.z,f),u/l,v/l))
 }
 return list.some(s=>s.weight)?list:empty
}
export function cliffPlot(a,i,j){
 if(!a.country?.lakeEdge||!a.surveyAt)return empty
 let cache=plots.get(a)
 if(!cache||cache.stamp!==a.country.stamp||cache.map.size>4096){
  cache={stamp:a.country.stamp,map:new Map()}
  plots.set(a,cache)
 }
 const key=i+65536*j
 let list=cache.map.get(key)
 if(!list)cache.map.set(key,list=bank(a,i,j))
 return list
}

// Invert the survey along the section. Stop at the first crossing so
// that a drop on the back of the ridge cannot form a second lip.
function depth(s,y){
 if(s.heights.length===1)return 6
 for(let k=1;k<s.heights.length;k++)if(s.heights[k]>=y){
  const prev=s.heights[k-1]
  return mix(steps[k-1],steps[k],max(0,y-prev)/max(.001,s.heights[k]-prev))
 }
 return steps[s.heights.length-1]
}
export function column(p,q,f){
 const x=mix(p.x,q.x,f),z=mix(p.z,q.z,f)
 const u=mix(p.u,q.u,f),v=mix(p.v,q.v,f)
 const pocket=field(x*.041+4,z*.041-11)
 const shelf=clamp((pocket-.57)*6)
 const a=.88*x+.475*z,b=.88*z-.475*x
 const dip=.38*b+.15*a+.59*sin(.18*a)+1.13*sin(.27*b-.15*a)
 const bed=dip-11.6*floor(dip/11.6)
 const exposure=field(x*.053-17,z*.062)
 return {p,q,f,x,z,u,v,h:mix(p.h,q.h,f),weight:mix(p.weight,q.weight,f),shelf,a,b,bed,exposure}
}

// The steep breaks run through several beds. Between them the ice
// has rounded the stone almost smooth. Darken only the recessed side.
function slip(out,t,spacing,strength){
 const d=t-spacing*Math.round(t/spacing),r=abs(d)
 if(r>3.5)return
 const edge=d>0,cut=clamp((r-.018)/(edge?.45:.86))
 out.d+=strength*mix(-.61,(edge?.57:-.34)*(1-r/3.5),cut)
 out.light*=1-strength*(1-clamp(r/(edge?.31:.83)))*.91
}
export function face(s,y,out){
 const {x,z,u,v,h,p,q,f,weight,shelf,a,b,bed,exposure}=s
 const r=sin(a*.18+y*.051)*cos(b*.16-y*.07)
 const lines=sin(a*.78+b*.66+y*.37)
 const w=weight*clamp((h-y)/1.42)
 const j=.085*lines+.033*sin(b*4.1+y*1.61)+.037*cos(a*2.1+b*2.2-y*2.35)
 out.d=1.19+.32*r+.074*lines+j*.56
 out.light=.59+.13*r+.045*lines
 slip(out,a-.24*y+.42*sin(b*.15)+j,10.37,.4+.53*abs(cos(.13*b+.09*y)))
 slip(out,b+.19*y+.36*sin(a*.21)+j,13.7,.65+.3*sin(a*.19+.14*y))
 slip(out,bed-y+j,11.6,clamp(.07+exposure+.41*cos(.39*b+.23*y)))
 const toe=clamp(1-abs(y-.42-.14*lines-j)/.34)
 out.light*=1-.68*toe
 const vHeight=y/max(.1,h)
 const front=mix(depth(p,p.h*vHeight),depth(q,q.h*vHeight),f)
 const cap=shelf*(2.32+.39*sin(b*.44)+.11*lines)
 const lip=clamp((cap-y)*1.1)*clamp(3*shelf)
 const cheek=clamp(out.d*.5)*1.96-.24*toe-.85*shelf*clamp(1-abs(y-cap)*.64)
 const amount=mix(cheek,front+1.96-.19*y,lip)
 out.d=front-mix(-.46,amount,w)
 out.light=mix(1,mix(out.light,1.94,clamp(lip*3)),w)
 out.x=x+u*out.d;out.z=z+v*out.d
 return out
}

// Measure clearance in the same cross sections at the feet and shoulders.
// Project a second time at the player's depth where two shore normals fan
// apart. This keeps the end of a headland out of the next cove.
export function cliffGap(a,x,y,z,head){
 const c=a?.country
 if(!c?.lakeEdge||!a.surveyAt||y>35||y+head<-.8||c.lakeEdge(x,z)>12||track(x,z,1.5))return Infinity
 let gap=Infinity
 const out={}
 for(let i=floor((x-12)/8);i<=floor((x+12)/8);i++)for(let j=floor((z-12)/8);j<=floor((z+12)/8);j++){
  const list=cliffPlot(a,i,j)
  for(let k=1;k<list.length;k++){
   const p=list[k-1],q=list[k]
   if(max(p.h,q.h)<y+.14)continue
   const d=(x-p.x)*p.u+(z-p.z)*p.v
   if(d< -3||d>12)continue
   const dx=q.x-p.x+d*(q.u-p.u),dz=q.z-p.z+d*(q.v-p.v)
   const t=((x-p.x-d*p.u)*dx+(z-p.z-d*p.v)*dz)/(dx*dx+dz*dz)
   if(!(t>=-.05&&t<=1.05))continue
   const s=column(p,q,clamp(t))
   if(s.weight<.14||y+.14>=s.h||hypot(s.x-x,s.z-z)>12)continue
   const along=(x-s.x)*s.u+(z-s.z)*s.v
   for(let h=.14;h<head+.45;h+=.45){
    const level=y+min(h,head)
    if(level>=s.h)break
    if(level>=-.8)gap=min(gap,face(s,level,out).d-along)
   }
  }
 }
 return gap
}

// Find a break with enough room for a trunk and a clear rise above
// the root. Keep the stem in the survey cell that owns its axe hits.
export function perch(a,i,j,size,x,z){
 const list=cliffPlot(a,floor(x/8),floor(z/8))
 const foot={},top={}
 for(let k=1;k<list.length;k++){
  const s=column(list[k-1],list[k],.5)
  if(s.weight<.9)continue
  for(let y=s.bed;y<s.h-2;y+=11.6){
   if(y<3)continue
   face(s,y-.56,foot)
   if(floor((foot.x+s.u*.19)/size)!==i||floor((foot.z+s.v*.19)/size)!==j)continue
   if(face(s,y,top).d-foot.d<.48||face(s,y+1.5,top).d-foot.d<.26||face(s,y+3,top).d-foot.d<.24)continue
   return {x:foot.x+s.u*.19,y:y-.68,z:foot.z+s.v*.19}
  }
 }
}
