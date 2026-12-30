import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {norm,add,cross,hash,mix,lathe} from './timbers.js'
import {openBoat,oar} from './boatwright.js'
import {yard} from './shipwright.js'
import {curve} from './masonry.js'
import {has} from './props.js'
import {seeded} from '../shared/rules.js'
import {lamplit} from './lamplit.js'

// What people build out here from what is lying about: log walls, cedar
// shingles, stone chimneys, docks on cribs. And the rocks, falls and pools
// that were here first. Everything is laid into a Mason. +Z is the front.
const {sin,cos,PI,min,max,abs,hypot,round,ceil,floor,sqrt}=Math
export const peeled=[0xb08a5c,0xa37c50,0xbb9566,0x96734b],grey=[0x9a9184,0x8c8376,0xa79d8d,0x7f776b]
const shakes=[0x8d7a64,0x7b6a57,0x9a866e,0x6e5f50,0x857058]

// --- rock
// A boulder is a ball cut down by planes and worn at the edges.
const stones=new Map()
function stone(seed,fine,planes){
 const key=seed+'/'+fine+'/'+planes
 if(stones.has(key))return stones.get(key)
 const rng=seeded(seed*7919+13),cuts=[]
 for(let i=0;i<planes;i++){const y=1-2*(i+.5)/planes,a=i*2.39996+rng()*.9,r=sqrt(1-y*y);cuts.push([...norm([r*cos(a)+.3*(rng()-.5),y+.3*(rng()-.5),r*sin(a)+.3*(rng()-.5)]),.66+.3*rng()])}
 const g=new T.IcosahedronGeometry(1,fine),p=g.attributes.position,v=[],index=new Map(),tris=[]
 for(let i=0;i<p.count;i++){
  const k=[p.getX(i),p.getY(i),p.getZ(i)].map(n=>n.toFixed(4)).join()
  if(!index.has(k)){
   const d=norm([p.getX(i),p.getY(i),p.getZ(i)])
   // A soft minimum over the planes rounds the arrises off.
   let s=0;for(const [a,b,c,r] of cuts){const f=a*d[0]+b*d[1]+c*d[2];if(f>.05)s+=(f/r)**14}
   const n=1+.035*sin(d[0]*9+seed)+.03*sin(d[1]*13+d[2]*7+seed*2)+.02*sin(d[2]*23+d[0]*17)
   const R=min(1.25,s**(-1/14))*n
   index.set(k,v.length);v.push(d.map(q=>q*R))
  }
  tris.push(index.get(k))
 }
 g.dispose()
 const N=v.map(()=>[0,0,0]),faces=[]
 for(let i=0;i<tris.length;i+=3){
  const [a,b,c]=[v[tris[i]],v[tris[i+1]],v[tris[i+2]]],n=cross(add(b,a,-1),add(c,a,-1))
  faces.push(norm(n));for(const j of [0,1,2])N[tris[i+j]]=add(N[tris[i+j]],n)
 }
 const out={v,n:N.map(norm),tris,faces}
 stones.set(key,out);return out
}
export function boulder(b,x,y,z,w,h=w*.7,d=w,{seed=1,fine,planes=15,a=0,tint=0xb8b2a6,moss=.25,m='rock',unit=4}={}){
 fine??=w>5?4:w>1.6?3:2
 const s=stone(seed%23,fine,planes),c=cos(a),k=sin(a),pick=n=>abs(n[1])>.62?1:abs(n[0])>abs(n[2])?0:2
 const at=q=>[x+(q[0]*c+q[2]*k)*w/2,y+q[1]*h/2,z+(q[2]*c-q[0]*k)*d/2],turn=q=>norm([(q[0]*c+q[2]*k)/w,q[1]/h,(q[2]*c-q[0]*k)/d])
 for(let i=0;i<s.tris.length;i+=3){
  const f=turn(s.faces[i/3]),axis=pick(f),mm=m==='rock'&&moss?'moss':m,u=unit
  b.link(mm,...[0,1,2].map(j=>{
   const t=s.tris[i+j],p=at(s.v[t]),n=norm(add(turn(s.n[t]).map(v=>v*1.6),f))
   const uv=axis===1?[p[0],p[2]]:axis===0?[p[2],p[1]]:[p[0],p[1]]
   return b.vertex(mm,tint,p,n,uv[0]/u+seed*.37,uv[1]/u,.62+.38*min(1,max(0,.55+n[1]*.6)))
  }))
 }
}
// A tumble of them, seated on whatever ground there is.
export function rubble(b,ground,list){
 for(const [i,[x,z,w,h=w*.7,sink=.3,o={}]] of list.entries())boulder(b,x,ground(x,z)+h*(.5-sink),z,w,h,w*(.8+.35*hash(i,3)),{seed:i*5+round(x*3+z),a:i*1.9+x,...o})
}

// --- timber
// A round log with its ends sawn, from p to q.
export function log(b,p,q,r,{tint=peeled[0],end=0xd8b98a,sides=9,top=r,m='oak'}={}){
 const d=norm(add(q,p,-1)),L=hypot(...add(q,p,-1)),u=norm(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),v=cross(d,u),slide=hash(p[0]*7+p[1]*3,p[2])*3
 let last
 for(let i=0;i<=sides;i++){
  const a=i*tau/sides,n=[0,1,2].map(k=>u[k]*cos(a)+v[k]*sin(a)),shade=.72+.28*max(0,min(1,.6+n[1]))
  const g=[[p,r,0],[q,top,L]].map(([o,R,t])=>b.vertex(m,tint,add(o,n,R),n,t/1.6+slide,a*.3+slide,shade))
  if(last)b.link(m,last[0],g[0],g[1],last[0],g[1],last[1])
  last=g
 }
 if(end!==null)for(const [o,R,f] of [[p,r,-1],[q,top,1]]){
  const N=d.map(k=>k*f),mid=b.vertex('plain',end,o,N,0,0,.86);let j
  for(let i=0;i<=sides;i++){const a=i*tau/sides,k=b.vertex('plain',end,add(o,[0,1,2].map(t=>u[t]*cos(a)+v[t]*sin(a)),R),N,0,0,.7);if(j!=null)f>0?b.link('plain',mid,j,k):b.link('plain',mid,k,j);j=k}
 }
}
// Courses of split cedar, each lying over the one below. From eave to ridge.
export function shingles(b,eave0,eave1,ridge0,ridge1,{rows,seed=1,colours=shakes}={}){
 const up=add(ridge0,eave0,-1),L=hypot(...up),along=norm(add(eave1,eave0,-1)),n=norm(cross(along,norm(up)));if(n[1]<0)n.forEach((v,i)=>n[i]=-v)
 rows??=max(4,round(L/.27))
 for(let j=0;j<rows;j++){
  const t0=j/rows,t1=min(1,(j+1.35)/rows),A=mix(eave0,ridge0,t0),B=mix(eave1,ridge1,t0),C=mix(eave1,ridge1,t1),D=mix(eave0,ridge0,t1),W=hypot(...add(B,A,-1))
  let s=0,i=0
  while(s<W-.01){
   const w=min(W-s,.17+.24*hash(i*3+j*17,seed)),e=min(W,s+w),lift=.055+.02*hash(i,j+seed),drop=.03*(hash(i+5,j)-.5)
   const lo=mix(A,B,s/W),hi=mix(A,B,e/W),q=[add(add(lo,n,lift),norm(up),drop),add(add(hi,n,lift),norm(up),drop),add(mix(D,C,e/W),n,.012),add(mix(D,C,s/W),n,.012)]
   const c=colours[floor(hash(i,j*3+seed)*colours.length)],flip=cross(add(q[1],q[0],-1),add(q[3],q[0],-1)),ok=flip[0]*n[0]+flip[1]*n[1]+flip[2]*n[2]>0,u=hash(i,j)*3,v=L/rows*1.35/1.5
   if(ok)b.face('oak',c,...q,.8+.3*hash(j,i),[0,u,0,u+w/1.3,v,u+w/1.3,v,u]);else b.face('oak',c,q[1],q[0],q[3],q[2],.8+.3*hash(j,i),[0,u,0,u+w/1.3,v,u+w/1.3,v,u])
   const f=[add(q[0],n,-.05),add(q[1],n,-.05)]
   ok?b.face('oak',c,f[0],f[1],q[1],q[0],.55):b.face('oak',c,f[1],f[0],q[0],q[1],.55)
   s=e;i++
  }
 }
}
// A log house. Plan w across x, d deep, walls h high, ridge along x.
// holes: {side:'f|b|l|r',at,w,y0,y1,kind:'door|window',lit}
export function cabin(b,{w,d,h=2.5,r=.14,rise=w*.0+d*.36,holes=[],tints=peeled,chimney,porch=0,seed=1,lit=true,base=.35,inside=true}){
 const rows=ceil(h/(r*1.82)),step=h/rows,X=w/2,Z=d/2
 // Laid stone under the sills.
 for(const [x,z,W,D] of [[0,Z,w+.3,.5],[0,-Z,w+.3,.5],[X,0,.5,d+.3],[-X,0,.5,d+.3]])b.box('rock',0xb5ada0,x,-base-1.2,z,W,base+1.2-.02,D,.8)
 for(const [side,L,to] of [['f',w,(u)=>[u,0,Z]],['b',w,u=>[u,0,-Z]],['l',d,u=>[-X,0,u]],['r',d,u=>[X,0,u]]]){
  const mine=holes.filter(o=>o.side===side),shift=side==='l'||side==='r'?.5:0
  for(let j=shift?-1:0;j<rows;j++){
   const y=(j+.5+shift)*step;if(y>h+step*.6)continue
   let runs=[[-L/2-.24-.1*hash(j,L),L/2+.24+.1*hash(j+4,L)]]
   for(const o of mine)if(y+r*.8>o.y0&&y-r*.8<o.y1)runs=runs.flatMap(([p,q])=>[[p,min(q,o.at-o.w/2)],[max(p,o.at+o.w/2),q]].filter(([u,v])=>v-u>.12))
   for(const [p,q] of runs)log(b,add(to(p),[0,y,0]),add(to(q),[0,y,0]),r*(1+.06*(hash(j,p)-.5)),{tint:tints[floor(hash(j*3+L,seed)*tints.length)]})
  }
  for(const o of mine){
   const at=b.at(...to(o.at),{f:0,b:PI,l:-PI/2,r:PI/2}[side]),H=o.y1-o.y0,t=.09
   for(const f of [-1,1])at.box('oak',0x6b4d33,f*(o.w/2+.02),o.y0,0,t,H,r*2.5)
   at.box('oak',0x6b4d33,0,o.y1-.02,0,o.w+.28,.12,r*2.7);at.box('oak',0x75563a,0,o.y0-.08,.02,o.w+.24,.09,r*2.9)
   if(o.kind==='window'){
    const pane=lit&&o.lit!==false?'lit':'pane'
    for(const f of [1,-1]){const q=at.at(0,0,0,f>0?0:PI);q.panel(pane,pane==='lit'?0xffc98a:0x6f8a92,0,o.y0,.03,o.w,H)}
    at.box('oak',0x4a3524,0,o.y0,0,.045,H,.1);at.box('oak',0x4a3524,0,o.y0+H*.5-.02,0,o.w,.045,.1)
    for(const f of [-1,1])for(let k=0;k<3;k++)at.box('oak',o.dye||0x3f5f4a,f*(o.w/2+.1+(k+.5)*.13),o.y0-.02,r+.05,.12,H+.04,.035,.8)
   }else if(o.kind==='door'){
    const m=at.at(-o.w/2+.03,0,-.02,o.ajar?? -1.2);for(let k=0;k<4;k++)m.box('oak',o.dye||0x6e4a30,(k+.5)*(o.w-.06)/4,o.y0,0,(o.w-.06)/4-.008,H-.06,.055)
    for(const y of [.3,H-.5])m.box('plain',iron,o.w*.36,o.y0+y,.036,o.w*.66,.06,.014);m.box('brass',brass,o.w-.2,o.y0+H*.47,.06,.05,.12,.05)
   }
  }
 }
 // Gables of shorter logs, then purlins, boards and shingles.
 const eave=h-.05,slope=rise/Z
 for(const f of [-1,1])for(let j=0;;j++){const y=h+(j+.5)*step,half=Z-(y-h+.12)/slope;if(half<.25)break;log(b,[f*X,y,-half],[f*X,y,half],r,{tint:tints[j%tints.length]})}
 const over=.55,out=.62,E=Z+out,ey=h-out*slope+.12
 for(const f of [-1,1]){
  const a=[-X-over,ey,f*E],c=[X+over,ey,f*E],e=[-X-over,h+rise+.12,0],g=[X+over,h+rise+.12,0]
  if(f>0)b.face('oak',0x7a5e42,e,g,c,a,.7);else b.face('oak',0x7a5e42,g,e,a,c,.7)
  shingles(b,a,c,e,g,{seed:seed+f})
  for(const t of [.2,.6])log(b,mix(a,e,t).map((v,i)=>i===1?v-.1:v),mix(c,g,t).map((v,i)=>i===1?v-.1:v),.075,{tint:tints[1]})
  for(const s of [-1,1])b.beam('oak',0x5b432e,[s*(X+over),ey-.06,f*E],[s*(X+over),h+rise+.06,0],.05,.22)
 }
 log(b,[-X-over-.1,h+rise+.03,0],[X+over+.1,h+rise+.03,0],.1,{tint:tints[2]});b.box('oak',0x6e5f50,0,h+rise+.14,0,w+over*2,.05,.3)
 if(inside)for(let i=0,n=round(d/.24);i<n;i++)b.box('oak',peeled[i%4],0,-.05,-Z+(i+.5)*d/n,w-.1,.055,d/n-.01,.75)
 if(chimney){
  // Field stone, gathered in above the hearth. It may stand on a range instead of the ground.
  const [cx,cz]=[chimney.x,chimney.z],top=h+rise+1.1,deep=1.02*(chimney.deep||1)
  for(let j=0,y=chimney.from??-1;y<top;j++){const k=y<h*.8?1:y<h*1.05?.8:.62,H=.27+.08*hash(j,2);for(const [i,q] of [[-1,0],[0,1],[1,0]].entries())boulder(b,cx+q[0]*.42*k*(chimney.wide||1),y+H/2,cz,.72*k*(chimney.wide||1),H*1.35,deep*k,{seed:i+j*3,fine:2,planes:9,moss:0,a:(hash(i,j)-.5)*.3,tint:[0xb8ae9d,0xa59b8c,0xc4b9a5][(i+j)%3],unit:2.4});y+=H}
  b.box('rock',0x9b9183,cx,top-.05,cz,1.15,.14,1.05);b.effect('smoke',cx,top+.2,cz,.45,.3)
 }
 if(porch){
  for(let i=0,n=round(w/.22);i<n;i++)b.box('oak',grey[i%4],-X+(i+.5)*w/n,-.07,Z+porch/2+.1,w/n-.012,.06,porch)
  for(const f of [-1,-.33,.33,1]){log(b,[f*(X-.12),-.9,Z+porch],[f*(X-.12),2.32,Z+porch],.085,{tint:tints[1]});if(abs(f)===1||0)for(const y of [.45,.9])log(b,[f*(X-.12),y,Z+.15],[f*(X-.12),y,Z+porch],.045,{tint:tints[2]})}
  log(b,[-X-.35,2.36,Z+porch],[X+.35,2.36,Z+porch],.1,{tint:tints[0]})
  const a=[-X-.45,2.38,Z+porch+.4],c=[X+.45,2.38,Z+porch+.4],e=[-X-.45,min(h+.1,3.0),Z-.05],g=[X+.45,min(h+.1,3.0),Z-.05]
  b.face('oak',0x7a5e42,e,g,c,a,.7);shingles(b,a,c,e,g,{seed:seed+7})
 }
}
// --- on the water
// Logs crossed and pinned, filled with stone and sunk. Every old dock on the
// lake stands on these.
export function crib(b,x,z,w,d,y0,y1,{r=.15,seed=1}={}){
 const n=max(2,ceil((y1-y0)/(r*1.8)))
 for(let j=0;j<n;j++){
  const y=y0+(j+.5)*(y1-y0)/n
  if(j%2)for(const f of [-1,1])log(b,[x+f*w/2,y,z-d/2-.2],[x+f*w/2,y,z+d/2+.2],r,{tint:grey[(j+seed)%4]})
  else for(const f of [-1,1])log(b,[x-w/2-.2,y,z+f*d/2],[x+w/2+.2,y,z+f*d/2],r,{tint:grey[(j+seed)%4]})
 }
 const m=max(2,round(w*d*.9));for(let i=0;i<m*2;i++)boulder(b,x+(hash(i,seed)-.5)*(w-.5),y0+(y1-y0)*(.2+.62*(i/(m*2))),z+(hash(i+9,seed)-.5)*(d-.5),.7+.4*hash(i,2),.55,.7,{seed:i+seed,fine:1,planes:10,moss:0,tint:0x9c968b})
}
// Planks from a to b, w wide with their tops at y, on posts or on cribs.
export function dock(b,a,c,w,y,ground,{cribs=0,posts=2.6,seed=1,worn=grey,rail=0,y1=y,skip=-1}={}){
 const L=hypot(c[0]-a[0],c[1]-a[1]),t=Math.atan2(c[0]-a[0],c[1]-a[1]),m=b.at(a[0],0,a[1],t),n=round(L/.2),Y=s=>y+(y1-y)*s/L
 const bed=(u,s)=>{const x=a[0]+cos(t)*u+sin(t)*s,z=a[1]-sin(t)*u+cos(t)*s;return ground(x,z)}
 for(let i=0;i<n;i++){if(i===skip)continue;const s=(i+.5)*L/n;m.at(0,0,s,(hash(i,seed)-.5)*.012).box('oak',worn[floor(hash(i,seed+3)*4)],(hash(i,5)-.5)*.05,Y(s)-.05,0,w+.06*hash(i,8),.05,L/n-.012,.75)}
 for(const f of [-1,1])m.beam('oak',0x6b6256,[f*(w/2-.15),y-.14,0],[f*(w/2-.15),y1-.14,L],.12,.17)
 if(cribs)for(let s=1;s<L;s+=cribs){const g=min(bed(0,s),bed(-w/2,s),bed(w/2,s));if(g<Y(s)-.5)crib(m,0,s,w-.3,min(2,cribs*.45),g-.2,Y(s)-.22,{seed:round(s)})}
 else for(let s=.4;s<=L;s+=posts)for(const f of [-1,1]){const g=bed(f*w/2,s);log(m,[f*w/2,g-.4,s],[f*w/2,Y(s)+(rail?1:.35*hash(s,f+2)),s],.085,{tint:grey[floor(hash(s,f+4)*4)]})}
 if(rail)for(const f of [-1,1])for(const h of [.5,.95])log(m,[f*w/2,y+h,.2],[f*w/2,y1+h,L-.2],.045,{tint:grey[1]})
}
// A rowing boat with its gear, riding at its own mooring. Local bow is -Z.
export function rowboat(kit,x,z,a,{L=4.6,B=1.55,paint=0x2f6d5e,trim=0xe9dcc0,stern=.62,y=0,rest=false,load,oars=true}={}){
 const m=new Mason();openBoat(m,{L,B,D:.26,F:.42,rise:.28,stern,strakes:6,paint,trim,floor:.08,ribs:.42,head:.14,bench:[[-.45,.27],[.05,.27,.25],[.62,.29]],rowing:[-.14]})
 if(oars){oar(m,[-.3,.34,-1.3],[-.42,.34,1.3]);oar(m,[.36,.34,-1.25],[.3,.35,1.35])}
 load?.(m)
 const o=m.finish(yard());o.position.set(x,y,z);o.rotation.y=a;o.rotation.order='YXZ';kit.root.add(o);o.userData.moves=true
 o.bob=t=>{if(rest)return;const s=t*1.5+x*3+z;o.position.y=y+.035*sin(s)+.02*sin(s*1.7);o.rotation.z=.035*sin(s*.83);o.rotation.x=.018*sin(s*.61+1)}
 return o
}

// --- small things
// Words cut into a board and picked out in paint.
// The boards big enough to fill a screen, for whatever has to look past them.
export const boardsUp=new Set()
export function sign(kit,text,{x,y,z,a=0,w=1.6,h=.5,ink='#f0dfb8',wood=['#6b4b30','#4e3521'],font='700 {}px Cinzel, Georgia, serif',size=.5,draw,double=true,px=256,lit=false,border=false}={}){
 const c=document.createElement('canvas');c.height=px;c.width=round(px*w/h)
 const g=c.getContext('2d'),W=c.width,H=c.height,k=g.createLinearGradient(0,0,0,H);k.addColorStop(0,wood[0]);k.addColorStop(1,wood[1]);g.fillStyle=k;g.fillRect(0,0,W,H)
 const rng=seeded(text.length*31+7);for(let i=0;i<90;i++){g.strokeStyle=rng()<.6?'rgba(30,15,5,.13)':'rgba(255,220,170,.06)';g.lineWidth=1+2*rng();const q=rng()*H;g.beginPath();g.moveTo(0,q);g.bezierCurveTo(W*.3,q+9*(rng()-.5),W*.6,q+14*(rng()-.5),W,q+6*(rng()-.5));g.stroke()}
 if(border){g.strokeStyle='rgba(236,198,128,.55)';g.lineWidth=max(3,round(H*.032));g.strokeRect(round(H*.06),round(H*.06),W-round(H*.12),H-round(H*.12))}
 g.textAlign='center';g.textBaseline='middle'
 const lines=text.split('\n'),fs=H*size/lines.length*(lines.length>1?1.42:1)
 lines.forEach((s,i)=>{g.font=font.replace('{}',round(fs));const q=H*(i+.5)/lines.length*.86+H*.07;for(const [dx,dy,f] of [[-2,-2,'rgba(15,6,0,.8)'],[1.5,2,'rgba(255,225,180,.22)'],[0,0,ink]]){g.fillStyle=f;g.fillText(s,W/2+dx,q+dy,W*.88)}})
 draw?.(g,W,H)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshStandardMaterial({name:'Sign',map,roughness:.76,...(lit?{emissive:new T.Color(0xffe0aa),emissiveMap:map,emissiveIntensity:.82}:{})})
 if(lit){mat.onBeforeCompile=s=>{s.uniforms.lamplit=lamplit;s.fragmentShader='uniform float lamplit;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.08+.92*lamplit;')};mat.customProgramCacheKey=()=>'lit-sign'}
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat),o=new T.Group();m.castShadow=false
 m.position.z=.031;o.add(m)
 if(double){const q=m.clone();q.rotation.y=PI;q.position.z=-.031;o.add(q)}
 const e=new Mason();e.box('oak',0x4a3322,0,-h/2-.03,0,w+.06,h+.06,.056);o.add(e.finish(kit.palette))
 o.position.set(x,y,z);o.rotation.y=a;kit.root.add(o)
 if(w*h>.7){o.userData.board=[w/2,h/2];boardsUp.add(o)}
 m.release=()=>{boardsUp.delete(o);map.dispose();m.material.dispose();m.geometry.dispose()}
 return o
}
// A sagging line with lights along it.
export function lanternLine(b,p,q,n,{sag=.5,size=.55,r=.012,glow=1.2,colours,tint=0xffb759}={}){
 const at=t=>{const v=mix(p,q,t);v[1]-=sag*4*t*(1-t);return v}
 b.cord(Array.from({length:13},(_,i)=>at(i/12)),r,0x6a5a45,5)
 for(let i=0;i<n;i++){
  const v=at((i+.5)/n)
  if(colours){
   // Paper, with a candle in it.
   const c=colours[i%colours.length],s=size*.32
   b.cord([v,[v[0],v[1]-.08,v[2]]],.005,0x6a5a45,4)
   lathe(b,'fire',c,v[0],v[1]-.08-s*1.7,v[2],[[s*.35,0],[s*.8,s*.25],[s,s*.8],[s*.8,s*1.4],[s*.35,s*1.7]],12)
   for(const y of [0,s*1.7])b.round('plain',0x3a2a1c,v[0],v[1]-.09-s*1.7+y,v[2],s*.38,.02,s*.38,8)
   if(glow)b.effect('halo',v[0],v[1]-.08-s*.8,v[2],glow)
  }else b.lamp(v[0],v[1]-.02,v[2],size,{glow,tint})
 }
}
export function campfire(b,x,y,z,s=1,{lit=true,smoke=.35}={}){
 for(let i=0;i<9;i++){const a=i*tau/9+.2*hash(i,1);boulder(b,x+.62*s*sin(a),y+.05,z+.62*s*cos(a),.3*s,.24*s,.26*s,{seed:i,fine:1,moss:0,a,tint:0x8d857a})}
 for(let i=0;i<5;i++){const a=i*tau/5+.3;log(b,[x+.42*s*sin(a),y+.03,z+.42*s*cos(a)],[x-.06*s*sin(a),y+.34*s,z-.06*s*cos(a)],.05*s,{tint:0x3a2c22,end:0x221a15,sides:7})}
 b.round('plain',0x16110e,x,y-.02,z,.5*s,.05,.4*s,12)
 if(lit)b.fire(x,y+.1,z,.62*s,.85*s,{smoke,halo:4.5*s})
}
export function tent(b,{w=2.2,d=2.8,h=1.9,dye=0xcfc3a4,open=.7}={}){
 for(const f of [-1,1])for(const e of [-1,1])log(b,[f*(w/2+.12),-.1,e*d/2],[-f*.12,h+.18,e*d/2],.035,{tint:peeled[1],sides:7})
 log(b,[0,h+.02,-d/2-.25],[0,h+.02,d/2+.25],.035,{tint:peeled[2],sides:7})
 const n=8,at=(f,i,j)=>{const t=j/6,u=i/n,sag=.09*sin(PI*t)*(.4+.6*sin(PI*u)**2);return [f*(w/2*(1-t)-sag*.8),h*t-sag*.3+(j?0:.01),(u-.5)*d]}
 for(const f of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<6;j++){const q=[at(f,i,j),at(f,i+1,j),at(f,i+1,j+1),at(f,i,j+1)];b.face('canvas',dye,...q,.92);b.face('canvas',dye,...q.reverse(),.66)}
 const back=[[-w/2,0,-d/2],[w/2,0,-d/2],[0,h,-d/2]];b.face('canvas',dye,back[1],back[0],back[2],null,.85);b.face('canvas',dye,...back,null,.6)
 for(const f of [-1,1]){const k=w/2,x=k*(1-open*.75);const q=[[f*k,0,d/2],[f*x*.98,.02,d/2+.28],[0,h,d/2]];b.face('canvas',dye,...(f>0?[q[1],q[0],q[2]]:q),null,.9);b.face('canvas',dye,...(f>0?q:[q[1],q[0],q[2]]),null,.7)}
}
export function bench(b,x,y,z,a,L=1.8,{r=.17}={}){
 const m=b.at(x,y,z,a);for(const f of [-1,1])log(m,[f*L*.33,.12,-.22],[f*L*.33,.12,.22],.12,{tint:peeled[3]})
 log(m,[-L/2,.33,0],[L/2,.33,0],r,{tint:peeled[1]});m.box('oak',0xc6a274,0,.44,0,L-.02,.045,r*1.7);m.seat(0,.485,0,0,L)
}

// --- moving water
const flowing={value:0}
export const flow=t=>{flowing.value=t%3600}
const noise=`
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1,0),vec2(127.1,311.7)),dot(i+vec2(0,1),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
`
let sheet
function fallMaterial(){
 if(sheet)return sheet
 sheet=new T.MeshStandardMaterial({name:'Falling water',color:0xffffff,roughness:.32,metalness:0,transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true})
 sheet.onBeforeCompile=s=>{
  s.uniforms.flowing=flowing
  s.vertexShader='attribute vec3 run;varying vec3 vRun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRun=run;')
  s.fragmentShader='uniform float flowing;varying vec3 vRun;'+noise+s.fragmentShader
   .replace('#include <color_fragment>',`
    // run: metres across, metres along, and how steeply it falls.
    // Heaps of water come over the lip, stretch into cords and break to
    // beads, each size a little faster than the last.
    float drop=vRun.z,t=flowing,x=vRun.x,y=vRun.y;
    float sway=.35*wn(vec2(x*.7,y*.3-t*.8));
    float heaps=wn(vec2(x*.95+sway,mix(y*.55-t*.8,y*.27-t*1.45,drop)));
    float cords=wn(vec2(x*4.1+sway*2.,mix(y*1.1-t*1.7,y*.46-t*2.6,drop)));
    float hairs=wn(vec2(x*11.5+sway*3.,mix(y*2.3-t*3.6,y*.8-t*4.9,drop)));
    float beads=wn(vec2(x*19.,mix(y*7.-t*9.,y*4.6-t*29.,drop)));
    float thick=heaps*.38+cords*.34+hairs*.2+beads*.12;
    float white=mix(smoothstep(.5,.74,thick+.1*(hairs-.5)),smoothstep(.3,.68,thick),drop);
    // Ragged at the sides, where it is thinnest.
    float edge=smoothstep(.02,.34,vColor.r*1.25-.62*(1.-thick)-.16*drop*(1.-cords));
    float gap=drop*smoothstep(.34,.2,thick)*.7;
    diffuseColor.rgb=mix(vec3(.052,.056,.034),mix(vec3(.3,.36,.36),vec3(.72,.78,.8),smoothstep(.42,.8,thick+.12*(beads-.5))),white);
    diffuseColor.a=edge*mix(.5,.97,white)*(1.-gap)*vColor.g;`)
   .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    {
     vec3 along=dFdx(vViewPosition),down=dFdy(vViewPosition);
     vec3 u=cross(down,normal),v=cross(normal,along);float d=dot(along,u);
     vec3 g=sign(d)*(dFdx(thick)*u+dFdy(thick)*v)*mix(.16,.42,drop);
     normal=normalize(abs(d)*normal-clamp(g,-abs(d)*1.4,abs(d)*1.4));
    }`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.12,.6,white);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.012,.018,.02)*white;')
 }
 return sheet
}
// Water running over a path of points, wide enough at each to be given its own
// width as a fourth number.
export function falls(kit,points,{fine=5,cross:n=8,bulge=.16}={}){
 const path=curve(points,fine),pos=[],nor=[],run=[],col=[],index=[];let s=0
 for(const [i,p] of path.entries()){
  const a=path[max(0,i-1)],c=path[min(path.length-1,i+1)],d=norm([c[0]-a[0],c[1]-a[1],c[2]-a[2]]),flat=norm([d[0],0,d[2]]),side=hypot(d[0],d[2])<.05?(nor.side||[1,0,0]):[flat[2],0,-flat[0]]
  nor.side=side;const N=norm(cross(d,side).map(v=>v)),up=N[1]<0?N.map(v=>-v):N;if(i)s+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])
  const steep=min(1,max(0,-d[1]*1.25))
  for(let j=0;j<=n;j++){const u=j/n*2-1,k=(1-u*u)*bulge+.03*sin(j*2.1+i*.9);pos.push(...[0,1,2].map(q=>p[q]+side[q]*u*p[3]/2+up[q]*k));const m=norm(add(up,side,u*.5));nor.push(...m);run.push(u*p[3]/2,s,steep);col.push(1-abs(u)**3,min(1,i/2)*min(1,(path.length-1-i)/2),1)}
  if(i)for(let j=0;j<n;j++){const q=i*(n+1)+j,o=q-n-1;index.push(o,q,o+1,o+1,q,q+1)}
 }
 const g=new T.BufferGeometry();for(const [k,v] of [['position',pos],['normal',nor],['run',run],['color',col]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));g.setIndex(index);g.computeBoundingSphere()
 const o=new T.Mesh(g,fallMaterial());o.name='Falls';o.renderOrder=2;o.receiveShadow=true;kit.root.add(o);return o
}
// The white boil where a fall goes in: rings of broken water, shoved outwards.
let churn
export function boil(kit,x,y,z,w,d,{a=0}={}){
 if(!churn){
  churn=new T.MeshStandardMaterial({name:'Boiling water',color:0xffffff,roughness:.7,transparent:true,depthWrite:false})
  churn.onBeforeCompile=s=>{
   s.uniforms.flowing=flowing
   s.vertexShader='varying vec2 vQ,vM;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vQ=position.xz;vM=position.xz*vec2(length(modelMatrix[0].xyz),length(modelMatrix[2].xyz));`)
   s.fragmentShader='uniform float flowing;varying vec2 vQ,vM;'+noise+s.fragmentShader.replace('#include <color_fragment>',`
    float r=length(vQ),t=flowing;vec2 out_=vQ/max(r,.05);
    // Two copies slide outwards by turns, so that nothing stretches.
    float p0=fract(t*.42),p1=fract(t*.42+.5),k=abs(1.-2.*p0);
    vec2 m0=vM-out_*p0*2.1,m1=vM-out_*p1*2.1+7.3;
    float f0=wn(m0*1.5)*.5+wn(m0*4.1+3.)*.33+wn(m0*9.7)*.2,f1=wn(m1*1.5)*.5+wn(m1*4.1+3.)*.33+wn(m1*9.7)*.2;
    float lace=mix(f0,f1,k),need=mix(.18,.86,smoothstep(.05,1.,r));
    float foam=smoothstep(need,need+.2,lace+.12*sin(r*9.-t*3.4)*(1.-r));
    diffuseColor.rgb=mix(vec3(.34,.4,.38),vec3(.76,.82,.83),smoothstep(.35,.7,lace));
    diffuseColor.a=foam*(1.-smoothstep(.72,1.,r))*.94;`)
  }
 }
 const g=new T.CircleGeometry(1,28);g.rotateX(-PI/2)
 const o=new T.Mesh(g,churn);o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w/2,1,d/2);o.renderOrder=3;o.receiveShadow=true;o.name='Boil';kit.root.add(o);return o
}
// The same, finding its own way down whatever rock is really there. from and to
// are [x,z,width]; it stops at the water it falls into.
export function cataract(kit,a,c,{end=.05,lift=.22,start,step=.55,leap=.5,...o}={}){
 const L=hypot(c[0]-a[0],c[1]-a[1]),n=ceil(L/step),pts=[],u=[(c[1]-a[1])/L,-(c[0]-a[0])/L]
 let y=start??1e3
 for(let i=0;i<=n;i++){
  const t=i/n,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,w=a[2]+(c[2]-a[2])*t,g=max(...[-.38,-.19,0,.19,.38].map(k=>kit.ground(x+u[0]*w*k,z+u[1]*w*k)))+lift
  // It leaves the lip with some way on, so it stands clear of a steep face.
  const next=min(y,max(end,g)),drop=y-next;y=i&&drop>step*1.2?y-min(drop,step*(1.2+leap*pts.length*0+(pts.at(-1)?.[4]||0)*1.6)):next
  pts.push([x,y,z,w,i&&drop>step*1.2?(pts.at(-1)?.[4]||0)+.55:0]);if(y<=end+.01)break
 }
 return falls(kit,pts.map(p=>p.slice(0,4)),{fine:2,...o})
}
// Still water above the lake: a tarn, a basin, a hot spring.
const tarns=new Map()
export function pool(kit,x,y,z,r,{edge,colour=0x173c3a,shallow=0x4f8b80,clear=.86,warm=0}={}){
 const key=[colour,shallow,clear,warm].join()
 let m=tarns.get(key)
 if(!m){
  tarns.set(key,m=new T.MeshStandardMaterial({name:'Pool',color:colour,roughness:.07,metalness:.0,transparent:true,depthWrite:false,opacity:clear}))
  m.onBeforeCompile=s=>{
   s.uniforms.flowing=flowing;s.uniforms.thin={value:new T.Color(shallow)}
   s.vertexShader='attribute float rim;varying vec3 vP;varying float vRim;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vRim=rim;')
   s.fragmentShader='uniform float flowing;uniform vec3 thin;varying vec3 vP;varying float vRim;'+noise+s.fragmentShader
    .replace('#include <color_fragment>',`diffuseColor.rgb=mix(diffuseColor.rgb,thin,smoothstep(.45,1.,vRim)*.8);diffuseColor.a*=1.-.75*smoothstep(.72,1.,vRim);`)
    .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
     {vec2 q=vP.xz*1.7;float e=.09,t=flowing*.7;float a=wn(q+t*.4)+.6*wn(q*2.3-t*.7);float bx=wn(q+vec2(e,0.)+t*.4)+.6*wn((q+vec2(e,0.))*2.3-t*.7);float bz=wn(q+vec2(0.,e)+t*.4)+.6*wn((q+vec2(0.,e))*2.3-t*.7);
     normal=normalize(normal+mat3(viewMatrix)*vec3(a-bx,0.,a-bz)*${(warm?.5:.32).toFixed(2)});}`)
  }
 }
 const n=40,g=new T.BufferGeometry(),pos=[0,0,0],rim=[0],index=[]
 for(let k=1;k<=4;k++)for(let i=0;i<n;i++){const a=i*tau/n,R=(edge?edge(a):r)*k/4;pos.push(R*sin(a),0,R*cos(a));rim.push(k/4)}
 for(let i=0;i<n;i++){index.push(0,1+i,1+(i+1)%n);for(let k=0;k<3;k++){const a=1+k*n+i,b=1+k*n+(i+1)%n;index.push(a,a+n,b,b,a+n,b+n)}}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setAttribute('rim',new T.Float32BufferAttribute(rim,1));g.setIndex(index);g.computeBoundingSphere()
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.renderOrder=1;o.receiveShadow=true;o.name='Pool';kit.root.add(o);return o
}
// Spray hanging where water lands, or steam over a warm pool.
export function mist(kit,list,{tint=0xffffff,power=.3}={}){
 const n=list.length*9,g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=[],seed=[];for(const [i,[x,y,z,r,h=r]] of list.entries())for(let j=0;j<9;j++){site.push(x,y,z,r);seed.push(hash(i,j),j/9,h)}
 g.setAttribute('site',new T.InstancedBufferAttribute(new Float32Array(site),4));g.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seed),3));g.instanceCount=n
 const m=new T.ShaderMaterial({name:'Mist',transparent:true,depthWrite:false,uniforms:{flowing,tint:{value:new T.Color(tint)},power:{value:power}},
  vertexShader:`attribute vec4 site;attribute vec3 seed;uniform float flowing;varying vec2 q;varying float a;void main(){float t=fract(flowing*(.09+.05*seed.x)+seed.y);vec3 p=site.xyz+vec3(sin(seed.x*40.+seed.y*9.),0.,cos(seed.x*70.+seed.y*5.))*site.w*(.25+.6*t);p.y+=seed.z*t*1.3;vec4 v=modelViewMatrix*vec4(p,1.);q=position.xy*2.;v.xy+=position.xy*site.w*(1.1+1.5*t);a=sin(3.14159*t)*smoothstep(1.,5.,-v.z)*(1.-smoothstep(120.,260.,-v.z));gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform vec3 tint;uniform float power;varying vec2 q;varying float a;void main(){float d=max(0.,1.-dot(q,q));float f=d*d*a*power;if(f<.003)discard;gl_FragColor=vec4(tint,f);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;o.name='Mist';o.release=()=>{g.dispose();m.dispose()};kit.root.add(o)
 o.day=(d)=>m.uniforms.tint.value.set(tint).multiplyScalar(.07+.75*d)
 return o
}

// Small lights that wander about a box w by h by d and blink when they like.
const spark=new Map()
export function fireflies(kit,x,y,z,w,h,d,n,{colours=[0xd6ff6a],size=1,always=false}={}){
 let m=spark.get(size)
 if(!m)spark.set(size,m=new T.ShaderMaterial({name:'Fireflies',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{flowing,power:{value:0},dpr:{value:Math.min(2,globalThis.devicePixelRatio||1)}},
  vertexShader:`attribute vec4 way;attribute vec3 tint;uniform float flowing,dpr,power;varying vec3 c;void main(){float t=flowing;vec3 p=position+vec3(sin(t*way.x+way.w)*1.1+.5*sin(t*way.y*1.7),.45*sin(t*way.y+way.w*2.),cos(t*way.z+way.w)*1.1);float b=smoothstep(.1,.9,sin(t*(.7+way.x)+way.w*7.));c=tint*b*power;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(26.,${(150*size).toFixed(1)}/-v.z)*dpr*step(.02,b*power);}`,
  fragmentShader:`varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q)*4.;if(d>1.)discard;gl_FragColor=vec4(c*(max(0.,.08/(d+.05)-.076)+.4*smoothstep(.06,.0,d))*2.4,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}))
 const g=new T.BufferGeometry(),p=[],way=[],tint=[],c=new T.Color()
 for(let i=0;i<n;i++){p.push(x+(kit.rng()-.5)*w,y+kit.rng()*h,z+(kit.rng()-.5)*d);way.push(.25+.5*kit.rng(),.3+.5*kit.rng(),.25+.5*kit.rng(),kit.rng()*6.28);c.set(colours[i%colours.length]);tint.push(c.r,c.g,c.b)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('way',new T.Float32BufferAttribute(way,4));g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));g.computeBoundingSphere();g.boundingSphere.radius+=2
 const o=new T.Points(g,m);o.name='Fireflies';o.renderOrder=6;kit.root.add(o)
 return {o,night(v){m.uniforms.power.value=v;o.visible=v>.02}}
}
// The hollow shell of a very old tree, open towards +z, r across and h tall.
export function hollow(b,r,h,{gap=.62,seed=1,roots=8,tint=0xb8ab9a,moss=true}={}){
 const n=26,rows=9,R=(a,t)=>r*(1.28-.42*t+.5*Math.max(0,.16-t)*3)*(1+.07*Math.sin(a*5+seed)+.045*Math.sin(a*11+seed*2+t*4)),top=a=>h*(.72+.28*hash(Math.floor((a+9)*4),seed)),gate=t=>gap*(1-Math.max(0,(t-.18)/.34)**2)
 const at=(a,t,k)=>{const y=t*top(a),q=R(a,t)*k;return [q*Math.sin(a),y,q*Math.cos(a)]}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const t0=j/rows,t1=(j+1)/rows,edge=t=>{const w=gate(t);return Number.isFinite(w)&&w>0?w:0},A=(u,t)=>edge(t)+u*(2*Math.PI-2*edge(t)),u0=i/n,u1=(i+1)/n
  b.face('bark',tint,at(A(u0,t0),t0,1),at(A(u1,t0),t0,1),at(A(u1,t1),t1,1),at(A(u0,t1),t1,1),.75+.2*t0);b.face('bark',0x5a4636,at(A(u1,t0),t0,.8),at(A(u0,t0),t0,.8),at(A(u0,t1),t1,.8),at(A(u1,t1),t1,.8),.6)
  if(j===rows-1)b.face('oak',0x9a7a54,at(A(u0,1),1,1),at(A(u1,1),1,1),at(A(u1,1),1,.8),at(A(u0,1),1,.8))
  if(edge(t0)>0){if(i===0)b.face('oak',0x8a6a47,at(A(0,t0),t0,.8),at(A(0,t0),t0,1),at(A(0,t1),t1,1),at(A(0,t1),t1,.8));if(i===n-1)b.face('oak',0x8a6a47,at(A(1,t0),t0,1),at(A(1,t0),t0,.8),at(A(1,t1),t1,.8),at(A(1,t1),t1,1))}
 }
 for(let i=0;i<roots;i++){const a=gap+.25+i*(2*Math.PI-2*gap-.5)/(roots-1),L=r*(1.1+.7*hash(i,seed)),k=r*1.25;b.tube('bark',tint,[[k*.8*Math.sin(a),h*.13,k*.8*Math.cos(a)],[(k+L*.35)*Math.sin(a),h*.05,(k+L*.35)*Math.cos(a)],[(k+L)*Math.sin(a+.15),-.18,(k+L)*Math.cos(a+.15)]],t=>r*.2*(1-t*.75),7)}
}
// A birchbark canoe, bow towards +z, keel at y 0. Everything on it is bark,
// split cedar or spruce root.
export function canoe(b,{L=9.4,B=1.5,D=.62,bark=0xd9bd8c,end=0x8f3a2b,mark=0xf0e6cc}={}){
 const n=30,m=7,half=s=>B/2*Math.max(0,1-abs(s)**2.5)**.72,sheer=s=>D+.62*abs(s)**6,keel=s=>.02+.22*abs(s)**7,at=(s,v,f,k=1)=>{const w=half(s)*k;return [f*w*v**.5*(1-.1*v**4),keel(s)+(sheer(s)-keel(s))*v**1.7+(k<1?.012:0),s*L/2+(abs(s)>.96?(s>0?1:-1)*.16*sin(v*PI):0)]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const f of [-1,1]){
  const s0=-1+2*i/n,s1=-1+2*(i+1)/n,v0=j/m,v1=(j+1)/m,e=abs(s0+s1)/2>.86,c=e?end:[0xffffff,0xf3ead8,0xe9dcc2][(floor(i/3)+j)%3],q=[at(s0,v0,f),at(s1,v0,f),at(s1,v1,f),at(s0,v1,f)],r=[at(s0,v0,f,.965),at(s1,v0,f,.965),at(s1,v1,f,.965),at(s0,v1,f,.965)],hull=e?end:new T.Color(bark).multiply(new T.Color(c)).getHex(),sh=.66+.34*v1
  if(f>0){b.face('lime',hull,q[1],q[0],q[3],q[2],sh);b.face('oak',0xb98e58,...r,.55+.3*v1)}else{b.face('lime',hull,...q,sh);b.face('oak',0xb98e58,r[1],r[0],r[3],r[2],.55+.3*v1)}
 }
 const line=(v,f,k=1,s0=-1,s1=1,c=24)=>Array.from({length:c+1},(_,i)=>at(s0+(s1-s0)*i/c,v,f,k))
 for(const f of [-1,1]){b.tube('oak',0x8a6238,line(1,f),.026,5);b.tube('oak',0xa87c48,line(.99,f,.95,-.95,.95),.02,5);for(let i=1;i<10;i++){if(i%3)continue;b.tube('plain',0x1c1713,Array.from({length:7},(_,j)=>{const p=at(-1+i/5,j/6,f);return [p[0]*1.006+f*.004,p[1],p[2]]}),.011,4)}}
 for(let i=1;i<22;i++){const s=-.88+i*.08;for(const f of [-1,1])b.tube('oak',0xc79a62,Array.from({length:6},(_,j)=>at(s,j/5,f,.95)),.016,4)}
 for(const s of [-.62,-.34,-.06,.22,.5]){const w=half(s)*.97,y=sheer(s)-.05;b.box('oak',0xa87c48,0,y,s*L/2,2*w,.032,.11)}
 for(const f of [-1,1])for(const e of [-1,1]){const p=at(e*.925,.7,f),c=b.at(p[0]+f*.05,p[1],p[2],f*PI/2-e*f*.32);for(let i=0;i<8;i++){const a=i*tau/8,R=i%2?.055:.13;c.face('plain',mark,[0,0,.05],[R*cos(a),R*sin(a),.05],[(i%2?.13:.055)*cos(a+tau/8),(i%2?.13:.055)*sin(a+tau/8),.05])}}
 return {sheer,half}
}
export function paddle(b,{L=1.45}={}){
 b.tube('oak',0xb98a52,[[0,.5,0],[0,-.55,0]],.017,6);b.tube('oak',0xb98a52,[[-.06,.5,0],[.06,.5,0]],.017,6)
 for(const f of [1,-1]){const z=f*.009,q=[[-.03,-.5,z],[.03,-.5,z],[.075,-.7,z],[.075,-1.02,z],[0,-1.09,z],[-.075,-1.02,z],[-.075,-.7,z]];for(let i=1;i<6;i++)f>0?b.face('oak',i%2?0x8f3a2b:0x9a4232,q[0],q[i+1],q[i]):b.face('oak',i%2?0x8f3a2b:0x9a4232,q[0],q[i],q[i+1])}
}
// The inside of a cave: rough rock over a round floor, seen only from within.
export function cavern(b,x,y,z,r,h,{seed=1,gaps=[],tint=0x7d7870,rows=9,n=34}={}){
 const at=(i,j)=>{const a=i*tau/n,t=j/rows,k=cos(t*PI/2*.96)**.55,w=1+.09*sin(a*3+seed+t*3)+.06*sin(a*7+t*9+seed)+.05*(hash(i%n,j+seed*9)-.5)*2;return [x+r*k*w*sin(a),y+h*sin(t*PI/2)*(1+.06*(hash(i%n+3,j+seed)-.5)),z+r*k*w*cos(a)]}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const a=(i+.5)*tau/n;if(gaps.some(([g,half,top])=>abs(Math.atan2(sin(a-g),cos(a-g)))<half&&h*sin((j+.4)/rows*PI/2)<top))continue
  const A=at(i,j),B=at(i+1,j),C=at(i+1,j+1),E=at(i,j+1),s=.62+.3*hash(i,j+seed);b.face('rock',tint,B,A,E,undefined,s);b.face('rock',tint,B,E,C,undefined,s*.94)}
 const top=[x,y+h*1.02,z];for(let i=0;i<n;i++)b.face('rock',tint,at(i+1,rows),at(i,rows),top,undefined,.6)
 return {at,n,rows}
}
