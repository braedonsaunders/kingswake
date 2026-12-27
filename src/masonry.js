import {band,cross,norm,add,lathe} from './timbers.js'
import {tau,sides} from './portsMason.js'

// Bigger shapes for halls and towers, laid into a Mason. An angle is measured
// from +Z towards +X, the same way the plans in shared/sites.js measure it.
const {sin,cos,PI,min,max,abs,ceil,round,hypot}=Math
// A smooth line through a few points.
export function curve(points,n=6){
 const out=[],at=i=>points[max(0,min(points.length-1,i))]
 for(let i=0;i<points.length-1;i++){const [a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];for(let j=0;j<n;j++){const t=j/n,u=t*t,v=u*t;out.push(b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*u+(3*b[k]-a[k]-3*c[k]+d[k])*v)))}}
 out.push(points.at(-1));return out
}
export const spot=(a,r,y=0)=>[r*sin(a),y,r*cos(a)]
export const arcs=(from,length,n)=>Array.from({length:n+1},(_,i)=>from+length*i/n)
const wrap=a=>((a+PI)%tau+tau)%tau-PI

// One curved sheet of wall. face=1 looks out, -1 looks in.
export function shell(b,m,colour,r,y0,y1,from=0,length=tau,{face=1,top=r,n=ceil(length*Math.max(5,r*1.1)),shade=1,low=shade}={}){
 const unit={stone:4.7,lime:4,brick:2.6,slate:3.7}[m]||2,tall=hypot(y1-y0,r-top),up=(r-top)/(tall||1),out=(y1-y0)/(tall||1)
 band(b,m,n,(i,e)=>{
  const a=from+length*i/n,R=e?top:r
  return [spot(a,R,e?y1:y0),[sin(a)*out*face,up*face,cos(a)*out*face],a*max(r,top)/unit,(e?y1:y0)/unit,colour,e?shade:low]
 })
}
// A flat ring, or a slice of one, seen from above (face=1) or below.
export function plate(b,m,colour,r0,r1,y,from=0,length=tau,{face=1,n=ceil(length*Math.max(5,r1*1.1)),shade=1}={}){
 const unit={stone:4.7,lime:4,pave:4.3,oak:1.5}[m]||2
 band(b,m,n,(i,e)=>{const a=from+length*i/n,R=e?r1:r0,p=spot(a,R,y);return [p,[0,face,0],p[0]/unit,p[2]/unit,colour,shade]})
}
// Boards laid straight across a round floor.
export function boards(b,colours,r,y,{hole=0,w=.34,from=0,length=tau}={}){
 const inside=(x,z)=>{const d=hypot(x,z),t=((Math.atan2(x,z)-from)%tau+tau)%tau;return d<=r&&d>=hole&&t<=length}
 for(let k=-ceil(r/w);k<=r/w;k++){
  const x=(k+.5)*w;let start=null
  for(let z=-r;z<=r+.12;z+=.12){
   const on=z<=r&&inside(x,z)
   if(on&&start==null)start=z
   if(!on&&start!=null){if(z-start>.2)b.box('oak',colours[(k*7+60)%colours.length],x,y-.05,(start+z)/2,w-.012,.05,z-start,.7);start=null}
  }
 }
}
// A round wall with a thickness, and openings. gaps: {a,half,y0,y1}, arched when arch is set.
export function ringwall(b,m,colour,{inner,outer,y,h,gaps=[],inside=colour,insideM=m,top=outer,n=64,caps=true,shade=1}){
 const cuts=new Set(arcs(0,tau,n).slice(0,-1).map(a=>+a.toFixed(5)))
 for(const g of gaps)for(let j=0;j<=(g.arch?14:1);j++)cuts.add(+(((g.a-g.half*cos(PI*j/(g.arch?14:1)))%tau+tau)%tau).toFixed(5))
 const list=[...cuts].sort((p,q)=>p-q);list.push(list[0]+tau)
 for(let i=1;i<list.length;i++){
  const a0=list[i-1],a1=list[i],mid=(a0+a1)/2
  if(a1-a0<1e-4)continue
  let runs=[[y,y+h]]
  for(const g of gaps){
   const off=abs(wrap(mid-g.a))
   if(off>=g.half-1e-4)continue
   // An arch is cut to its curve, with a soffit that follows it round.
   const head=a=>g.y1+(g.arch?g.arch*Math.sqrt(max(0,1-(wrap(a-g.a)/g.half)**2)):0),low=[head(a0),head(a1)],o=k=>outer+(top-outer)*(k-y)/h
   runs=runs.flatMap(([p,q])=>[[p,min(q,g.y0)],...(q>g.y1&&!g.arch?[[max(p,g.y1),q]]:[])].filter(([u,v])=>v-u>.001))
   if(g.arch)for(const [R,f,mm,cc] of [[outer,1,m,colour],[inner,-1,insideM,inside]])band(b,mm,1,(i,e)=>{const a=i?a1:a0,k=e?y+h:low[i],r=f>0?o(k):R;return [spot(a,r,k),[sin(a)*f,0,cos(a)*f],a*outer/4.7,k/4.7,cc,.95]})
   band(b,m,1,(i,e)=>{const a=i?a1:a0,s=(low[1]-low[0])/((a1-a0)*outer);return [spot(a,e?outer:inner,low[i]),norm([cos(a)*s,-1,-sin(a)*s]),a*outer/4.7,e*.3,colour,.62]})
   if(g.y0>y)facet(b,m,colour,a0,a1,inner,outer,g.y0,1)
  }
  const o=k=>outer+(top-outer)*(k-y)/h
  for(const [p,q] of runs){
   shell(b,m,colour,o(p),p,q,a0,a1-a0,{top:o(q),n:1,shade})
   shell(b,insideM,inside,inner,p,q,a0,a1-a0,{face:-1,n:1,shade:.92})
  }
  if(caps)facet(b,m,colour,a0,a1,inner,top,y+h,1)
 }
 for(const g of gaps)for(const e of [-1,1]){
  // Jambs.
  const a=g.a+e*g.half,p=spot(a,inner),q=spot(a,outer),N=[-e*cos(a),0,e*sin(a)],id=[[p,g.y0,0],[q,g.y0,1],[q,g.y1,1],[p,g.y1,0]].map(([v,k,u])=>b.vertex(m,colour,[v[0],k,v[2]],N,u*(outer-inner)/4.7,k/4.7,.86))
  e<0?b.link(m,id[0],id[2],id[1],id[0],id[3],id[2]):b.link(m,id[0],id[1],id[2],id[0],id[2],id[3])
 }
}
function facet(b,m,colour,a0,a1,r0,r1,y,face){plate(b,m,colour,r0,r1,y,a0,a1-a0,{face,n:1,shade:face>0?1:.6})}

// Treads of a winding stair as described by a plan's floor entry.
export function winder(b,m,colour,f,{each=.2,thick=.16,riser=colour,nose=.03,under=true}={}){
 const n=round(f.rise/each),total=round(n*f.turns),step=tau/n,h=f.rise/n
 for(let i=0;i<total;i++){
  const a=(f.from||0)+i*step*(f.hand||1),y=f.y+(i+1)*h-h*.5,from=f.hand===-1?a-step:a
  plate(b,m,colour,f.hole,f.r,y,from-nose/f.r,step+nose/f.r,{n:2,shade:.94+.08*((i*7)%5)/5})
  if(under)plate(b,m,colour,f.hole,f.r,y-thick-h*.4,from,step,{n:2,face:-1,shade:.5})
  // Risers and the inner string.
  const p=spot(a,f.hole),q=spot(a,f.r),N=[-cos(a),0,sin(a)]
  const foot=y-h-thick-h*.4,id=[[p,foot],[q,foot],[q,y],[p,y]].map(([v,k],j)=>b.vertex(m,riser,[v[0],k,v[2]],N,j===1||j===2?.4:0,k/4.7,j<2?.55:.8))
  b.link(m,id[0],id[1],id[2],id[0],id[2],id[3]);b.link(m,id[0],id[2],id[1],id[0],id[3],id[2])
  shell(b,m,colour,f.hole,y-thick-h*.4,y,from,step,{face:-1,n:2,shade:.8})
 }
}
// A handrail on turned posts following any path of points.
export function railing(b,points,{h=.95,post='plain',rail='brass',colour=0x2f2b28,cap=0xc99a55,every=1,r=.022,mid=true}={}){
 b.tube(rail,cap,points.map(p=>[p[0],p[1]+h,p[2]]),.032,8)
 if(mid)b.tube(post,colour,points.map(p=>[p[0],p[1]+.12,p[2]]),.014,6)
 for(let i=0;i<points.length;i+=every){const p=points[i];b.round(post,colour,p[0],p[1],p[2],r,h,r*.8,6);if(i%(every*4)===0)b.round(rail,cap,p[0],p[1]+h*.46,p[2],r*1.9,.07,r*1.9,8)}
}
// A tall pointed window, seen from +Z. Returns nothing. sill at y.
export function lancet(b,{w=.9,h=2.6,y=0,z=0,glass='pane',tint=0x5c7f92,stone=0xe6dcc6,depth=.24,mullion=true,m='stone'}){
 const n=9,rise=w*.95,pts=[]
 for(let i=0;i<=n;i++){const t=i/n;pts.push([-w/2+w/2*(1-cos(t*PI/2))*1,h-rise+rise*sin(t*PI/2)])}
 const left=[[-w/2,0],...pts],all=[...left,...left.slice(0,-1).reverse().map(([x,v])=>[-x,v])]
 const mid=b.vertex(glass,tint,[0,y+h*.4,z],[0,0,1],0,h*.4,1);let last,first
 for(const [x,v] of all){const j=b.vertex(glass,tint,[x,y+v,z],[0,0,1],x,v,1);if(last!=null)b.link(glass,mid,j,last);else first=j;last=j}
 b.link(glass,mid,first,last)
 // The surround stands clear of the glass on every side.
 for(let i=1;i<all.length;i++){
  const [p,q]=[all[i-1],all[i]],d=norm([q[1]-p[1],-(q[0]-p[0]),0]).map(v=>-v),out=.15
  const A=[p[0],y+p[1],z],B=[q[0],y+q[1],z],a=add(A,[0,0,depth]),c=add(B,[0,0,depth]),e=add(a,d,out),f=add(c,d,out)
  b.face(m,stone,A,a,c,B,.7);b.face(m,stone,a,e,f,c);b.face(m,stone,e,[e[0],e[1],z-.1],[f[0],f[1],z-.1],f,.9)
 }
 b.box(m,stone,0,y-.16,z+depth*.5,w+.5,.16,depth+.16)
 if(mullion){b.box(m,stone,0,y,z+.05,.07,h-.12,.1);b.box(m,stone,0,y+h*.48,z+.05,w,.06,.09)}
}
// Compass bearing (0 north, clockwise) to an angle in a site's own frame.
export const bearing=(s,deg)=>{const h=deg*PI/180,X=sin(h),Z=-cos(h);return Math.atan2(s.c*X-s.n*Z,s.n*X+s.c*Z)}
export {lathe}
