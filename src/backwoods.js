import {materialEmissive} from 'three/tsl'
import {live} from './webgpu/land.js'
import {worked} from './webgpu/lightPlain.js'
import * as T from 'three'
import {Mason,tau} from './portsMason.js'
import {norm,add,cross,hash,mix} from './timbers.js'
import {openBoat,oar} from './boatwright.js'
import {yard} from './shipwright.js'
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
 if(lit)mat.kw=worked({key:'lit sign',glow:()=>materialEmissive.mul(live(lamplit).mul(.92).add(.08))},'',{sign:1})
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
export function campfire(b,x,y,z,s=1,{lit=true,smoke=.35}={}){
 for(let i=0;i<9;i++){const a=i*tau/9+.2*hash(i,1);boulder(b,x+.62*s*sin(a),y+.05,z+.62*s*cos(a),.3*s,.24*s,.26*s,{seed:i,fine:1,moss:0,a,tint:0x8d857a})}
 for(let i=0;i<5;i++){const a=i*tau/5+.3;log(b,[x+.42*s*sin(a),y+.03,z+.42*s*cos(a)],[x-.06*s*sin(a),y+.34*s,z-.06*s*cos(a)],.05*s,{tint:0x3a2c22,end:0x221a15,sides:7})}
 b.round('plain',0x16110e,x,y-.02,z,.5*s,.05,.4*s,12)
 if(lit)b.fire(x,y+.1,z,.62*s,.85*s,{smoke,halo:4.5*s})
}
export function tent(b,{w=2.2,d=2.8,h=1.9,dye=0xcfc3a4,open=.7}={}){
 // Crossed poles behind. In front only their tips show over the canvas: whole
 // legs would cross the way in.
 for(const f of [-1,1]){
  log(b,[f*(w/2+.12),-.1,-d/2],[-f*.12,h+.18,-d/2],.035,{tint:peeled[1],sides:7})
  log(b,[f*w*.07,h*.86,d/2],[-f*.12,h+.18,d/2],.035,{tint:peeled[1],sides:7})
 }
 log(b,[0,h+.02,-d/2-.25],[0,h+.02,d/2+.25],.035,{tint:peeled[2],sides:7})
 const n=8,at=(f,i,j)=>{const t=j/6,u=i/n,sag=.09*sin(PI*t)*(.4+.6*sin(PI*u)**2);return [f*(w/2*(1-t)-sag*.8),h*t-sag*.3+(j?0:.01),(u-.5)*d]}
 for(const f of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<6;j++){const q=[at(f,i,j),at(f,i+1,j),at(f,i+1,j+1),at(f,i,j+1)];b.face('canvas',dye,...q,.92);b.face('canvas',dye,...q.reverse(),.66)}
 const back=[[-w/2,0,-d/2],[w/2,0,-d/2],[0,h,-d/2]];b.face('canvas',dye,back[1],back[0],back[2],null,.85);b.face('canvas',dye,...back,null,.6)
 // Flaps tied back high, with the peak closed over them.
 for(const f of [-1,1]){const k=w/2,x=k*(1-open*.75);const q=[[f*k,0,d/2],[f*x*.98,.02,d/2+.28],[f*k*.2,h*.86,d/2]];b.face('canvas',dye,...(f>0?[q[1],q[0],q[2]]:q),null,.9);b.face('canvas',dye,...(f>0?q:[q[1],q[0],q[2]]),null,.7)}
 const peak=[[-w*.1,h*.86,d/2],[w*.1,h*.86,d/2],[0,h,d/2]];b.face('canvas',dye,...peak,null,.9);b.face('canvas',dye,peak[1],peak[0],peak[2],null,.7)
}
export function bench(b,x,y,z,a,L=1.8,{r=.17}={}){
 const m=b.at(x,y,z,a);for(const f of [-1,1])log(m,[f*L*.33,.12,-.22],[f*L*.33,.12,.22],.12,{tint:peeled[3]})
 log(m,[-L/2,.33,0],[L/2,.33,0],r,{tint:peeled[1]});m.box('oak',0xc6a274,0,.44,0,L-.02,.045,r*1.7);m.seat(0,.485,0,0,L)
}

// --- moving water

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
