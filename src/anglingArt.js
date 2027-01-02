// The fish of the lake, painted scale by scale from the measurements in
// anglingFish.js. One canvas is both the plate in the angler's book and the
// skin of the fish on the line; a strip under it holds the paired fins.
import * as T from 'three/webgpu'
import {vec3,uniform,positionPrevious,smoothstep} from 'three/tsl'
import {seeded} from '../shared/rules.js'
import {bodies} from './anglingFish.js'
const {sin,cos,PI,abs,min,max,floor,ceil,sqrt,hypot,exp,round}=Math
const W=1000,H=440,STRIP=112,S=1.25
const lerp=(a,b,t)=>a+(b-a)*t,sat=n=>n<0?0:n>1?1:n,smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),tint=(h,a)=>'rgba('+rgb(h).join()+','+a+')'
const blend=(a,b,t)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>round(lerp(v,q[i],t)).toString(16).padStart(2,'0')).join('')}
const hash=(i,j,k=0)=>{let h=Math.imul(i*374761393^j*668265263^k*1274126177,1103515245);h^=h>>>13;h=Math.imul(h,1597334677);return ((h^h>>>16)>>>0)/4294967296}
function noise(x,y,k=0){
 const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
 return lerp(lerp(hash(i,j,k),hash(i+1,j,k),u),lerp(hash(i,j+1,k),hash(i+1,j+1,k),u),v)
}
const cloud=(x,y,k=0)=>noise(x,y,k)*.58+noise(x*2.1,y*2.1,k+1)*.28+noise(x*4.3,y*4.3,k+2)*.14
// Through every measured point without a bump between them.
function outline(points){
 const n=points.length,d=points.map((p,i)=>i?(p[1]-points[i-1][1])/(p[0]-points[i-1][0]):0),m=points.map((p,i)=>!i?d[1]:i===n-1?d[n-1]:d[i]*d[i+1]<=0?0:2/(1/d[i]+1/d[i+1]))
 const out=new Float32Array(1025);let k=0
 for(let i=0;i<=1024;i++){
  const t=i/1024;while(k<n-2&&t>points[k+1][0])k++
  const [a,p]=points[k],[b,q]=points[k+1],w=b-a,u=(t-a)/w
  out[i]=(1+2*u)*(1-u)*(1-u)*p+u*(1-u)*(1-u)*w*m[k]+u*u*(3-2*u)*q+u*u*(u-1)*w*m[k+1]
 }
 return t=>{const x=sat(t)*1024,i=min(1023,floor(x));return lerp(out[i],out[i+1],x-i)}
}
const cut=new Map()
function anatomy(id){
 if(cut.has(id))return cut.get(id)
 const b=bodies[id],SL=b.L/(1+b.tail.len),x0=(W-b.L)/2,up=outline(b.top),dn=outline(b.bot)
 const rise=max(...b.top.map(p=>p[1]),...b.top_.map(f=>up((f.a+f.b)/2)+max(...f.h)*.95),b.tail.spread),drop=max(...b.bot.map(p=>p[1]),...b.bot_.map(f=>dn((f.a+f.b)/2)+max(...f.h)*.95),b.tail.spread)
 const cy=H/2+(rise-drop)/2*SL
 // Where the gill cover ends, for a place between back and belly.
 const gill=v=>b.op*(1-.09*(v+.05)**2-(v>0?.2*v*v*v:.1*v*v))
 const o={b,id,SL,x0,x1:x0+SL,cy,up,dn,gill,X:t=>x0+t*SL,Y:u=>cy-u*SL,at:(t,v)=>[x0+t*SL,cy+(v<0?v*up(t):v*dn(t))*SL]}
 cut.set(id,o);return o
}
// --- Fins --------------------------------------------------------------------------
// base and tip give the two ends of a ray, 0 the first and 1 the last.
function fan(c,base,tip,n,o){
 const {skin:[deep,pale],edge,bars,specks,spiny,rand}=o,N=o.many||n,P=[],bend=o.bend??.12
 for(let i=0;i<=N;i++){const q=i/N,[a,b]=base(q),[x,y]=tip(q);P.push([a,b,x,y,a+(x-a)*.55-(y-b)*bend*(o.flip||1)*.3,b+(y-b)*.52+(x-a)*bend*(o.flip||1)*.3])}
 const web=new Path2D();web.moveTo(P[0][0],P[0][1]);web.quadraticCurveTo(P[0][4],P[0][5],P[0][2],P[0][3])
 for(let i=1;i<=N;i++){
  const [a,b,x,y]=P[i],p=P[i-1]
  if(spiny){const k=.2;web.quadraticCurveTo(lerp(x,a,k*1.5),lerp(y,b,k*1.5),lerp(x,a,.04),lerp(y,b,.04))}
  else web.quadraticCurveTo((p[2]+x)/2+(x-a)*.012,(p[3]+y)/2+(y-b)*.012,x,y)
 }
 const z=P[N];web.quadraticCurveTo(z[4],z[5],z[0],z[1]);web.closePath()
 const m=P[N>>1],g=c.createLinearGradient(m[0],m[1],m[2],m[3]);g.addColorStop(0,tint(deep,.98));g.addColorStop(.45,tint(blend(deep,pale,.6),.93));g.addColorStop(1,tint(pale,.84))
 c.save();c.fillStyle=g;c.fill(web);c.clip(web)
 // Membrane between the rays catches a little light of its own.
 if(!o.fat)for(let i=0;i<N;i++){const p=P[i],q=P[i+1];c.beginPath();c.moveTo((p[0]+q[0])/2,(p[1]+q[1])/2);c.quadraticCurveTo((p[4]+q[4])/2,(p[5]+q[5])/2,(p[2]+q[2])/2,(p[3]+q[3])/2);c.strokeStyle=tint(blend(pale,'#ffffff',.25),.2);c.lineWidth=max(1,hypot(p[2]-q[2],p[3]-q[3])*.45);c.stroke()}
 if(bars){for(let j=0;j<4;j++)for(let i=0;i<N;i++){if(rand()<.34)continue;const p=P[i],q=P[i+1],k=.24+j*.21+rand()*.09,x=lerp((p[0]+q[0])/2,(p[2]+q[2])/2,k),y=lerp((p[1]+q[1])/2,(p[3]+q[3])/2,k),w=hypot(p[2]-q[2],p[3]-q[3]);c.fillStyle=tint(bars,.34+rand()*.36);c.beginPath();c.ellipse(x,y,w*(.55+rand()*.5),max(1.6,w*(.22+rand()*.3)),Math.atan2(q[3]-p[3],q[2]-p[2]),0,7);c.fill()}}
 if(specks)for(let j=0;j<N*4;j++){const i=floor(rand()*N),p=P[i],q=P[i+1],k=.12+.8*(floor(rand()*6)+.5)/6;c.fillStyle=tint(specks,.45);c.beginPath();c.ellipse(lerp((p[0]+q[0])/2,(p[2]+q[2])/2,k),lerp((p[1]+q[1])/2,(p[3]+q[3])/2,k),2.4,1.6,0,0,7);c.fill()}
 if(o.blot){const [q,k,col]=o.blot,i=min(N-1,floor(q*N)),p=P[i],x=lerp(p[0],p[2],k),y=lerp(p[1],p[3],k),r=hypot(p[0]-p[2],p[1]-p[3])*.7+8,h=c.createRadialGradient(x,y,1,x,y,r);h.addColorStop(0,tint(col,.92));h.addColorStop(.6,tint(col,.75));h.addColorStop(1,tint(col,0));c.fillStyle=h;c.fillRect(x-r,y-r,2*r,2*r)}
 if(edge||o.tip){c.lineWidth=o.tip?15:7;c.strokeStyle=tint(o.tip||edge,o.tip?.9:.6);c.lineJoin='round';c.beginPath();const from=0,to=o.tip?ceil(N*.55):N;for(let i=from;i<=to;i++)i===from?c.moveTo(P[i][2],P[i][3]):c.lineTo(P[i][2],P[i][3]);c.stroke()}
 // Rays: a dark side and a lit one, and the soft ones split towards the edge.
 if(!o.fat)for(let i=0;i<=N;i++){
  const [a,b,x,y,u,v]=P[i],first=i===0,w=spiny?1.9:first?2.6:1.35,s=o.lead&&first?5.5:w
  c.lineCap='round';c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(u,v,x,y);c.strokeStyle=tint(blend(deep,'#0a0c08',.5),spiny?.75:.52);c.lineWidth=s;c.stroke()
  c.beginPath();c.moveTo(a+.9,b);c.quadraticCurveTo(u+.9,v,x+.7,y);c.strokeStyle=o.first&&first?o.first:tint(blend(pale,'#fff6d8',.45),spiny?.75:.5);c.lineWidth=o.first&&first?6:s*.45;c.stroke()
  if(!spiny&&i<N&&!first){const q=P[i+1];for(const k of [.33,.66]){c.beginPath();c.moveTo(lerp(u,x,.25),lerp(v,y,.25));c.lineTo(lerp(x,q[2],k*.62),lerp(y,q[3],k*.62));c.strokeStyle=tint(deep,.3);c.lineWidth=.8;c.stroke()}}
 }
 c.restore();c.strokeStyle=tint(blend(deep,'#0a0c08',.55),.7);c.lineWidth=1.1;c.stroke(web)
 return web
}
const along=(h,q)=>{const x=q*(h.length-1),i=min(h.length-2,floor(x)),u=x-i,p=h[max(0,i-1)],a=h[i],b=h[i+1],n=h[min(h.length-1,i+2)];return a+.5*u*(b-p+u*(2*p-5*a+4*b-n+u*(3*(a-b)+n-p)))}
function median(c,a,f,s,rand){
 const {SL,X,cy}=a,edge=s<0?a.up:a.dn,base=q=>{const t=lerp(f.a,f.b,q);return [X(t),cy+s*(edge(t)*SL-5)]},tip=q=>{const t=lerp(f.a,f.b,q),h=along(f.h,q)*SL;return [X(t)+(f.lean*(.35+.65*q)+(f.spiny?0:.01))*SL*(.5+h/SL*5),cy+s*(edge(t)*SL+h)]}
 fan(c,base,tip,f.n,{...f,rand,flip:s<0?-1:1,bend:.16})
}
function caudal(c,a,rand){
 const {b,SL,x1,cy,up,dn}=a,t=b.tail,L=t.len*SL,R=t.spread*SL,mid=cy+(dn(1)-up(1))*SL/2,hu=up(1)*SL,hd=dn(1)*SL
 const base=q=>{const s=q*2-1;return [x1-.05*SL+4*(1-s*s),s<0?cy+s*hu*.92:cy+s*hd*.92]}
 let tip
 if(t.shape==='round')tip=q=>{const s=q*2-1;return [x1+L*(1-.55*abs(s)**2.4),mid+R*sin(s*PI*.47)*(1.02)]}
 else if(t.shape==='point')tip=q=>{const s=q*2-1;return [x1+L*(1-.42*abs(s)**1.25),mid+R*s*.98]}
 else if(t.shape==='shark')tip=q=>{const s=q*2-1;return s<-.3?[x1+L*lerp(.55,1.02,sat((-.3-s)/.7)**1.1),mid-R*lerp(.2,1.12,sat((-.3-s)/.7)**.9)]:[x1+L*lerp(.55,.47,sat((s+.3)/1.3)**.7)-L*.2*sat((s-.6)/.4),mid+R*lerp(-.2,.62,sat((s+.3)/1.3))]}
 else tip=q=>{const s=q*2-1,k=abs(s);return [x1+L*(1-t.fork*(1-k**1.35)*.86-.05*(1-k)-(k>.93?(k-.93)*1.1:0)),mid+R*Math.sign(s)*k**.92]}
 const n=t.shape==='shark'?30:20
 fan(c,base,tip,n,{...t,rand,bend:0})
 if(t.shape==='shark'){const g=c.createLinearGradient(x1,cy,x1+L,cy-R);g.addColorStop(0,b.skin[1][1]);g.addColorStop(1,b.skin[0][1]);c.fillStyle=g;c.beginPath();c.moveTo(x1-8,cy-hu);c.quadraticCurveTo(x1+L*.4,cy-hu-R*.32,x1+L*1.0,mid-R*1.1);c.quadraticCurveTo(x1+L*.5,mid-R*.2,x1-8,cy+hd*.7);c.closePath();c.fill()}
 // Everybody here knows the white corner of this tail.
 if(t.tipLow){const x=x1+L*.93,y=mid+R*.93,g=c.createRadialGradient(x,y,2,x,y,L*.42);g.addColorStop(0,tint(t.tipLow,1));g.addColorStop(.62,tint(t.tipLow,.92));g.addColorStop(1,tint(t.tipLow,0));c.save();c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(x-L*.5,y-R*.5,L,R);c.restore()}
}
// A paired fin, laid flat with its root at the left, for the strip.
function paired(c,f,x,y,SL,rand){
 const L=f.len*SL,B=f.wide*SL*.34,R=f.wide*SL,base=q=>[x+3*q,y-B+2*B*q]
 const tip=f.round?q=>{const s=q*2-1;return [x+L*(1-.34*s*s),y+R*.62*sin(s*1.35)]}:q=>[x+L*(1-.5*q**1.25)*(q<.08&&f.thread?1+f.thread*(1-q/.08):1),y-B*1.15+(R*.95)*q**.8]
 fan(c,base,tip,f.round?16:12,{...f,rand,bend:.1})
}
// --- Skin ----------------------------------------------------------------------------
let C=[0,0,0]
const mix=(k,[r,g,b])=>{if(k<=0)return;if(k>1)k=1;C[0]+=(r-C[0])*k;C[1]+=(g-C[1])*k;C[2]+=(b-C[2])*k}
const near={d:9,h:0}
// The nearest of a scatter of spots, in radii from its middle.
function spots(x,y,k,lo,hi,some=1){
 const i=floor(x),j=floor(y);near.d=9
 for(let q=j-1;q<=j+1;q++)for(let p=i-1;p<=i+1;p++){const h=hash(p,q,k);if(h>some)continue;const r=lerp(lo,hi,hash(p,q,k+1)),dx=x-p-.18-.64*hash(p,q,k+2),dy=y-q-.18-.64*hash(p,q,k+3),d=sqrt(dx*dx+dy*dy)/r;if(d<near.d){near.d=d;near.h=h/some}}
 return near.d
}
const K=Object.fromEntries(Object.entries({ink:'#1b2010',bark:'#2a2512',gold:'#e0bb4e',orange:'#d9701c',teal:'#58aaa4',bean:'#dcdc98',bronze:'#4c3a1a',pale:'#dcdcc2',cream:'#efe6c4',worm:'#aeb07a',red:'#cf2f1c',halo:'#6f93b4',plum:'#a08fb8',blue:'#8fa9bd',rose:'#d39a6c',net:'#262c12',white:'#faf8ef',black:'#14150c'}).map(([k,v])=>[k,rgb(v)]))
const bar=(t,v,c,w,end,slant=0)=>{const reach=1-smooth(end-.3,end,v);return reach<=0?0:smooth(1,.45,abs(t-c-slant*v)/(w*(.42+.58*reach)))*min(1,reach*1.4)}
const barsOf=(id,n,a,b)=>Array.from({length:n},(_,i)=>[lerp(a,b,i/(n-1))+(hash(i,n)-.5)*.012,.75+.5*hash(i,n,3),hash(i,n,5)])
const sets={perch:barsOf('p',7,.31,.88),bass:barsOf('b',11,.33,.92),muskie:barsOf('m',19,.3,.95),walleye:barsOf('w',6,.36,.88)}
// p: t along, v from back to belly, x y in the plate, s the scale it is on
// (d from its middle, h its own number), n soft noise, head 0..1.
const marks={
 perch(p){const b=sets.perch;let k=0;for(let i=0;i<7;i++)k=max(k,smooth(.62+.3*b[i][2],.3+.3*b[i][2],p.v)*smooth(1,.35,abs(p.t-b[i][0]+.006*p.v+.005*(p.n-.5))/((i>4?.017:.025)*b[i][1]*(1-.9*smooth(-.15,.45+.4*b[i][2],p.v)))));mix(k*.86*(1-p.head*.7),K.ink);mix(.22*p.head*smooth(-.1,.4,p.v),K.gold)},
 walleye(p){let k=0;for(const [c,w,e] of sets.walleye)k=max(k,bar(p.t+.012*(p.n-.5),p.v,c,.036*w,.05+.3*e));mix(k*.5*(.4+p.n),K.ink);const m=cloud(p.x*.055,p.y*.09,7);mix(smooth(.52,.64,m)*.5*smooth(.55,.1,p.v)*(1-p.head*.5),K.bark);if(p.s.h>.55)mix(.42*smooth(.5,.05,p.v)*(1-p.s.d)*(1-p.head),K.gold);mix(.3*p.head*smooth(-.5,-.1,p.v)*smooth(.45,.1,p.v)*smooth(.5,.62,m),K.bark)},
 bass(p){const b=sets.bass;let k=0;for(let i=0;i<11;i++)k=max(k,bar(p.t+.014*(p.n-.5),p.v,b[i][0],.0165*b[i][1],.5+.35*b[i][2]));mix(k*.75*smooth(.28,.56,cloud(p.x*.04,p.y*.05,3))*(1-p.head),K.bark);if(p.s.h>.7)mix(.3*(1-p.s.d)*(1-p.head),K.gold);const m=cloud(p.x*.05,p.y*.05,9);mix(smooth(.5,.68,m)*.3*smooth(.6,.1,p.v),K.bark)
  // Three stripes back from the eye.
  if(p.head>.2)for(const [dx,dy] of [[1,.0],[.86,.52],[.42,.9]]){const u=p.ex*dx+p.ey*dy,w=abs(p.ex*-dy+p.ey*dx);if(u>.02&&u<.17)mix(smooth(.013,.004,w)*.8*p.head*smooth(.19,.14,u),K.bark)}},
 large(p){const c=-.03+.09*(noise(p.x*.012,2,4)-.5),w=.13+.15*(cloud(p.x*.035,p.y*.05,5)-.35),k=smooth(w+.07,w-.04,abs(p.v-c))*smooth(.33,.5,cloud(p.x*.045,p.y*.03,8)+.12);mix(k*.86*smooth(.16,.3,p.t),K.ink);mix(smooth(.6,.7,cloud(p.x*.07,p.y*.09,11))*.5*(p.v<-.15?1:.4)*(1-p.head),K.ink);if(p.head>.2){const u=p.ex*.97+p.ey*.24,q=abs(p.ex*-.24+p.ey*.97);mix((u>.02?1:0)*smooth(.014,.005,q)*.55*p.head,K.ink)}},
 sunfish(p){if(p.head<.5){const h=p.s.h;mix((h<.24?.85:h<.36?.5:0)*smooth(.95,.3,p.s.d)*smooth(-.85,-.4,p.v)*smooth(.75,.3,p.v),K.orange);mix((h>.72?.62:0)*smooth(.95,.35,p.s.d)*smooth(-.95,-.6,p.v)*smooth(.55,.15,p.v),K.teal);mix(.28*smooth(.35,.85,sin(p.t*52+1))*smooth(.3,-.2,p.v),K.ink)}
  // Blue handwriting on the cheek.
  else{const l=sin((p.ey*62-p.ex*17)+2.2*noise(p.x*.05,p.y*.05,6));mix(smooth(.62,.95,l)*.9*smooth(-.35,-.05,p.v)*smooth(.012,.05,p.ex+.09),K.teal);mix(smooth(-.5,-.95,l)*.4*smooth(-.2,.1,p.v),K.orange)}},
 rockbass(p){mix(smooth(.5,.62,cloud(p.x*.022,p.y*.026,2))*.55*smooth(.75,.0,p.v),K.bark);if(p.head<.5)mix(smooth(.62,.3,p.s.d)*.85*smooth(-.55,-.2,p.v)*smooth(1,.6,p.v),K.black);mix(.25*(p.s.h>.8?1-p.s.d:0)*(1-p.head),K.gold)},
 pike(p){const y=(p.y-p.cy)/19+.3*sin(p.x*.03),x=p.x/27+(floor(y)&1)*.5,i=floor(x),j=floor(y),r=hash(i,j,1),dx=(x-i-.5+(r-.5)*.3)/(.3+.12*r),dy=(y-j-.5+(hash(i,j,2)-.5)*.2)/(.2+.07*r),d=dx*dx+dy*dy;mix(smooth(1.1,.7,d)*.88*smooth(-.93,-.6,p.v)*smooth(.66,.45,p.v)*smooth(.14,.2,p.t),K.bean);if(p.s.h>.5)mix(.4*smooth(.6,.2,p.s.d)*smooth(.6,.2,p.v)*(1-p.head*.6),K.gold);if(p.head>.3)mix(smooth(.62,.7,cloud(p.x*.06,p.y*.14,4))*.6*smooth(.5,.2,p.v)*smooth(.07,.15,p.t),K.bean)},
 muskie(p){const b=sets.muskie;let k=0;for(let i=0;i<19;i++)k=max(k,bar(p.t+.01*(p.n-.5),p.v,b[i][0],.0125*b[i][1],.62+.3*b[i][2],.004));mix(k*.82*smooth(.36,.55,cloud(p.x*.045,p.y*.09,3)+.06)*(1-p.head),K.bronze);mix(smooth(.6,.68,cloud(p.x*.08,p.y*.12,6))*.5*smooth(.6,.2,p.v)*(p.head>.3?.7:1),K.bronze)},
 whitefish(p){mix(.25*smooth(-.2,-.8,p.v)*(p.s.h-.2),K.ink);mix(.12*noise(p.x*.02,p.y*.04,2),K.rose)},
 smelt(p){
  const band=smooth(.25,.04,abs(p.v+.072))
  mix(band*.48,K.plum);mix(smooth(.11,.01,abs(p.v))*.89,K.white)
  mix(.4*noise(p.x*.018,p.y*.08,6)*smooth(-.1,-.78,p.v),K.teal)
  spots(p.x*.17,p.y*.15,5,.08,.12,.28)
 },
 cisco(p){spots(p.x*.11,p.y*.11,3,.1,.2,.5);mix(smooth(1,.5,near.d)*.45*smooth(-.35,-.75,p.v),K.ink);mix(.16*noise(p.x*.018,p.y*.05,2)*smooth(.5,-.1,p.v),K.plum)},
 burbot(p){const a=cloud(p.x*.045,p.y*.06,3),r=abs(a-.5);mix(smooth(.07,.02,r)*.5*smooth(1,.6,p.v),K.cream);mix(smooth(.56,.68,a)*.8*smooth(1.05,.6,p.v),K.bark);spots(p.x*.07,p.y*.07,5,.12,.3,.5);mix(smooth(1,.6,near.d)*.6*smooth(.9,.4,p.v),K.bark)},
 sturgeon(p){const g=hash(round(p.x*1.4),round(p.y*1.4),9);mix(.16*(g>.72?1:0),K.cream);mix(.2*(g<.24?1:0),K.black);mix(smooth(.55,.7,cloud(p.x*.03,p.y*.05,3))*.25*smooth(.5,0,p.v),K.black)},
 bullhead(p){const a=cloud(p.x*.03,p.y*.04,3);mix(smooth(.5,.64,a)*.6*smooth(.7,.1,p.v),K.black);mix(smooth(.45,.32,a)*.24*smooth(.7,-.2,p.v),K.gold)},
 sucker(p){mix(.34*exp(-(((p.v+.12)/.16)**2))*(1-p.head*.5),K.rose);mix(.3*smooth(.5,.62,cloud(p.x*.02,p.y*.05,3))*smooth(.1,-.6,p.v),K.ink)},
 drum(p){const q=noise(p.x*.012,p.y*.03,2);mix(.34*smooth(.3,.75,q)*smooth(.75,-.1,p.v),K.plum);mix(.26*smooth(.6,.2,q)*smooth(.6,-.3,p.v),K.blue);mix(.3*(p.s.h>.5?1-p.s.d:0)*smooth(.8,-.3,p.v),K.white);mix(.24*smooth(.5,.95,sin((p.u-p.w*.5)*PI*2/2))*smooth(0,-.6,p.v)*(1-p.head),K.ink)},
 gar(p){spots(p.x*.028,p.y*.05,4,.16,.3,.62);mix(smooth(1,.65,near.d)*.82*smooth(.5,.66,p.t)*smooth(.8,.4,p.v),K.black);spots(p.x*.05,p.y*.09,8,.14,.24,.4);mix(smooth(1,.6,near.d)*.6*(p.t<.45?1:.3)*smooth(.6,.2,p.v),K.black);mix(.3*exp(-((p.v/.2)**2))*smooth(.28,.36,p.t),K.ink)},
 bowfin(p){const r=abs(cloud(p.x*.04,p.y*.065,3)-.5);mix(smooth(.07,.015,r)*.72*smooth(.75,.25,p.v)*(1-p.head*.7),K.net);if(p.head>.2)for(const [y,w] of [[.0,.011],[.034,.0095]])mix(smooth(w,w*.45,abs(p.ey-y-.12*(p.ex-.05)*(y?1:.2)))*.72*smooth(.012,.03,p.ex)*p.head,K.net)},
 brook(p){const r=abs(cloud(p.x*.075,p.y*.12,3)-.5);mix(smooth(.075,.02,r)*.75*smooth(-.12,-.34,p.v),K.worm);spots(p.x*.034,p.y*.052,6,.17,.27,.72);mix(smooth(1,.75,near.d)*.72*smooth(-.4,-.2,p.v)*smooth(.55,.35,p.v)*(1-p.head),K.worm);const d=spots(p.x*.021,p.y*.034,12,.13,.17,.42),k=smooth(-.42,-.3,p.v)*smooth(.5,.36,p.v)*(1-p.head);mix(smooth(1.75,1.25,d)*.62*k,K.halo);mix(smooth(.8,.55,d)*k,K.red)},
 laker(p){spots(p.x*.052,p.y*.075,6,.2,.34,.86);mix(smooth(1,.68,near.d)*.72*smooth(.85,.5,p.v)*(p.head>.4?.62:1),K.pale)}
}
function skin(a,great){
 const {b,id,SL,x0,cy,up,dn,gill}=a,X0=floor((x0-2)*S),X1=ceil((x0+SL*1.03)*S),big=max(...b.top.map(p=>p[1]),...b.bot.map(p=>p[1]))*SL
 const Y0=floor((cy-big-2)*S),w=X1-X0,h=ceil((big*2+4)*S),img=new ImageData(w,h),D=img.data
 const ramp=Array.from({length:257},(_,i)=>{const v=i/128-1,k=max(1,b.skin.findIndex(s=>s[0]>=v)),[p,m]=b.skin[k-1],[q,n]=b.skin[k],u=(v-p)/(q-p),A=rgb(m),B=rgb(n);return [0,1,2].map(j=>lerp(A[j],B[j],u*u*(3-2*u)))})
 const head=rgb(b.head),sheen=rgb(b.sheen),N=b.scales||b.fine||0,sp=N?SL*(1-b.op)/N:9,rows=N?max(4,round(big/(sp*.86))):1,mark=marks[id]
 const p={t:0,v:0,x:0,y:0,u:0,w:0,n:0,head:0,ex:0,ey:0,cy,s:{d:.5,h:.5}},[et,eu]=b.eye
 for(let i=0;i<w;i++){
  const x=(X0+i+.5)/S,t=(x-x0)/SL,end=t>1?sqrt(max(0,1-((t-1)/.024)**2)):t<0?0:1;if(!end)continue
  const T=up(t)*SL*end,B=dn(t)*SL*end,from=max(0,floor((cy-T-1)*S)-Y0),to=min(h-1,ceil((cy+B+1)*S)-Y0)
  for(let j=from;j<=to;j++){
   const y=(Y0+j+.5)/S,dy=y-cy,v=dy<0?dy/T:dy/B,out=(dy<0?-dy-T:dy-B)*S,alpha=sat(.5-out)*(1-.96*smooth(.965,1.022,t+.012*v*v));if(alpha<=0)continue
   const V=v<-1?-1:v>1?1:v,g=gill(V),nape=V<-.5?smooth(-.5,-.95,V)*.24*b.op:0
   p.t=t;p.v=V;p.x=x;p.y=y;p.n=cloud(x*.02,y*.034,1);p.head=smooth(.004,-.004,t-g+nape);p.ex=t-et;p.ey=dy/SL+eu
   const c=ramp[round(sat((V+(p.n-.5)*.16+1)/2)*256)];C[0]=c[0];C[1]=c[1];C[2]=c[2]
   mix(p.head*.62*smooth(.55,-.05,V),head)
   let edge=0,mid=0
   if(N&&(p.head<.98||id==='pike')){
    const u=(x-x0-b.op*SL)/sp,q=V*rows;p.u=u;p.w=q;let best=1e9,d=1,hh=.5
    if(b.diamond){const P=u*.9+q*.5,Q=u*.9-q*.5,fp=P-floor(P),fq=Q-floor(Q);d=1-2*min(fp,1-fp,fq,1-fq);hh=hash(floor(P),floor(Q),5)}
    else{const r0=floor(q);for(let r=r0;r<=r0+1;r++){const off=(r&1)*.5,ww=(q-r)/1.04,room=1-ww*ww;if(room<=0)continue;const i0=ceil(u-.86*sqrt(room)-off),ci=i0+off;if(ci<best){best=ci;const du=(u-ci)/.86;d=sqrt(du*du+ww*ww);hh=hash(i0,r,5)}}}
    p.s.d=d;p.s.h=hh;edge=smooth(b.diamond?.72:.66,1,d);mid=1-d
   }else{p.s.d=.5;p.s.h=.5}
   mark?.(p)
   // The break in the largemouth's stripe is a patch of ordinary
   // scales. Leave their sheen, shading and lateral line intact.
   if(great&&id==='large'){
    const gap=abs(t-.6-.022*V+.016*(p.n-.5))+.009*p.s.h
    mix(smooth(.058,.033,gap)*smooth(.62,.3,abs(V)),ramp[round(128+68*V+26)])
   }
   const own=1-p.head,fine=b.fine?.35:1
   let k=(.8+.2*sqrt(1-V*V))*(1+(p.s.h-.5)*.12*own*fine)
   k*=1-edge*own*fine*(.3-.16*smooth(-.2,.7,V));k*=1-.1*smooth(.72,1,V)
   k*=.965+.07*hash(X0+i,j,2)
   // Behind the gill cover it is in the shade of it.
   k*=1-.34*exp(-max(0,t-g)/.012)*own*smooth(-.75,-.3,V)
   C[0]*=k;C[1]*=k;C[2]*=k
   const wet=exp(-(((V+.44)/.13)**2))*.2*(.5+p.n)+mid*own*fine*.13*smooth(-.95,-.3,V)+p.head*.1*exp(-(((V-.18)/.22)**2))
   mix(wet,sheen);mix(smooth(-.93,-1,V)*.35,K.black)
   const o=(j*w+i)*4;D[o]=C[0];D[o+1]=C[1];D[o+2]=C[2];D[o+3]=alpha*255
  }
 }
 const s=document.createElement('canvas');s.width=w;s.height=h;s.getContext('2d').putImageData(img,0,0)
 return {canvas:s,x:X0/S,y:Y0/S,w:w/S,h:h/S}
}
// --- The face --------------------------------------------------------------------------
function face(c,a,rand){
 const {b,id,SL,X,Y,at,gill,up,dn,cy}=a,dark='#14150e'
 const line=(pts,col,w,al=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=tint(col,al);c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke()}
 const dot=(x,y,rx,ry,col,al=1,turn=0)=>{c.fillStyle=tint(col,al);c.beginPath();c.ellipse(x,y,rx,ry,turn,0,7);c.fill()}
 const skinny=!b.scales&&!b.fine,cover=[];for(let v=-.55;v<=.97;v+=.04)cover.push(at(gill(v),v))
 line(cover.map(([x,y])=>[x-3,y]),b.sheen,2.2,skinny?.16:.34);line(cover,dark,skinny?1.6:2.3,skinny?.6:.8)
 // The bone in front of it, and the seams between.
 const pre=[],[et,eu,er]=b.eye,k=lerp(et+er,b.op,.46);for(let v=-.12;v<=.86;v+=.05)pre.push(at(k-.11*b.op*max(0,v-.1)**1.5-.02*b.op*v*v,v));line(pre,dark,1.5,skinny?.25:.42);line(pre.map(([x,y])=>[x-2,y+1]),b.sheen,1.1,.24)
 if(!skinny){const [p,q]=[at(k,.12),at(gill(.34),.36)];line([p,[lerp(p[0],q[0],.5),lerp(p[1],q[1],.4)],q],dark,1.2,.34)}
 for(let i=0;i<4;i++){const u=.72+i*.07;line([at(lerp(.4,.62,i/4)*b.op,min(.98,u+.1)),at(b.op*(.86-.05*i),min(.97,u+.09))],dark,1,.28)}
 if(b.mouth){
  const [y0,mt,mu,jaw]=b.mouth,p=[X(jaw<0?.012:.002),Y(y0)],q=[X(mt),Y(mu)],m=[lerp(p[0],q[0],.55),lerp(p[1],q[1],.3)]
  // A lip above, a jaw below, and the dark between them.
  c.beginPath();c.moveTo(...p);c.quadraticCurveTo(...m,...q);c.strokeStyle=tint(b.skin.at(-2)[1],.55);c.lineWidth=max(3,SL*.011);c.lineCap='round';c.save();c.translate(0,SL*.007);c.stroke();c.restore()
  c.strokeStyle=tint(dark,.95);c.lineWidth=max(1.8,SL*.0034);c.stroke()
  if(['perch','walleye','bass','large','sunfish','rockbass','brook','laker','whitefish','cisco','drum'].includes(id)){
   const L=hypot(q[0]-p[0],q[1]-p[1]),s=[lerp(p[0],q[0],.28),lerp(p[1],q[1],.12)],w=L*(id==='large'||id==='rockbass'?.1:.085),nx=(q[1]-p[1])/L,ny=-(q[0]-p[0])/L
   c.beginPath();c.moveTo(...s);c.quadraticCurveTo(m[0]+nx*w*1.6,m[1]+ny*w*1.6,q[0]+nx*w*1.7,q[1]+ny*w*1.7);c.quadraticCurveTo(q[0]+w*1.1,q[1]+w*.1,q[0],q[1]+w*.42);c.quadraticCurveTo(m[0]+2,m[1],...s);c.fillStyle=tint(blend(b.head,b.skin[4]?.[1]||b.skin[3][1],.42),.9);c.fill();c.strokeStyle=tint(dark,.62);c.lineWidth=1.3;c.stroke()
  }
  // Teeth, for the ones that have to be unhooked with pliers.
  if(id==='gar')for(let i=0;i<34;i++){const t=.012+i*.0062,y=Y(lerp(y0,mu,t/mt));line([[X(t),y],[X(t+.0008),y+(i%2?3.4:-3.2)]],'#f6f0dc',1,.8)}
  if(id==='walleye'||id==='pike'||id==='muskie')for(let i=0;i<(id==='walleye'?6:9);i++){const t=lerp(.012,mt*.72,i/8),y=Y(lerp(y0,mu,(t/mt)**1.3));line([[X(t),y+1],[X(t)+1,y+(i%3===1?5.5:3.4)]],'#fbf8ea',1.3,.75)}
  if(id==='pike'||id==='muskie')for(let i=0;i<(id==='pike'?5:7);i++)dot(X(.05+i*.024),Y(-.022-.0026*i),1.8,1.4,dark,.6)
 }
 const ex=X(et),ey=Y(eu),r=er*SL
 dot(ex,ey,r*1.2,r*1.17,blend(b.head,'#0c0d08',.55),.75);dot(ex,ey,r*1.04,r*1.02,'#0f100b')
 const g=c.createRadialGradient(ex-r*.25,ey-r*.3,r*.2,ex,ey,r);g.addColorStop(0,blend(b.eye[3],'#ffffff',.38));g.addColorStop(.62,b.eye[3]);g.addColorStop(1,blend(b.eye[3],'#140c06',.5));c.fillStyle=g;c.beginPath();c.ellipse(ex,ey,r*.94,r*.92,0,0,7);c.fill()
 for(let i=0;i<22;i++){const q=i/22*PI*2,u=.6+rand()*.12;line([[ex+cos(q)*r*u,ey+sin(q)*r*u],[ex+cos(q)*r*.88,ey+sin(q)*r*.88]],dark,.7,.22)}
 // The glass in this one's eye is how it hunts at dusk.
 if(b.glass){dot(ex,ey,r*.62,r*.6,'#23291f');const m=c.createRadialGradient(ex-r*.1,ey-r*.12,1,ex,ey,r*.6);m.addColorStop(0,'rgba(226,236,214,.92)');m.addColorStop(.6,'rgba(168,186,160,.6)');m.addColorStop(1,'rgba(90,104,84,.1)');c.fillStyle=m;c.beginPath();c.ellipse(ex,ey,r*.6,r*.58,0,0,7);c.fill()}
 else{dot(ex,ey,r*.56,r*.55,'#060807');dot(ex-r*.42,ey+r*.02,r*.16,r*.14,'#060807')}
 dot(ex-r*.26,ey-r*.32,r*.2,r*.14,'#ffffff',.92,-.6);dot(ex+r*.3,ey+r*.34,r*.12,r*.07,'#dff3ff',.4,-.6)
 const nose=[X(et*.52),Y(lerp(0,up(et*.52),.62))];if(id!=='gar'){dot(...nose,2.6,1.9,dark,.85);dot(nose[0]+5,nose[1]-1.4,2,1.6,dark,.7)}
 // The line along the side that hears for them.
 const LL=[];for(let t=b.op;t<=(b.longLine?1+b.tail.len*.85:1.005);t+=.006){const q=sat((t-b.op)/(1-b.op)),arch=['sunfish','rockbass','drum','perch','bass','large'].includes(id)?.62:.3;LL.push([X(t),t>1?Y((up(1)-dn(1))/2):cy-SL*lerp(up(t)*arch*(1-q)**.9,(up(1)-dn(1))/2,q**1.6)])}
 if(id!=='sturgeon'&&id!=='gar'){c.setLineDash(skinny||b.fine?[]:[3.4,2.6]);line(LL,dark,1.5,skinny?.3:.5);c.setLineDash([]);line(LL.map(([x,y])=>[x,y+1.6]),b.sheen,1,.3)}
 extras[id]?.({c,a,line,dot,rand,LL,dark,...a})
}
const whisker=(c,x,y,dx,dy,w,col)=>{c.lineCap='round';for(let i=0;i<14;i++){const f=u=>[x+dx*u,y+dy*u*(1.5-.5*u)],[p,q]=[f(i/14),f((i+1)/14)];c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=col;c.lineWidth=max(1.1,w*(1-i/15));c.stroke()}}
const extras={
 sunfish({c,X,Y,at,b,dot}){
  // The ear: black, a white rim, and a spot of red that no other sunfish has.
  const [x,y]=at(b.op-.004,-.1);c.save();c.translate(x,y);c.rotate(.1);dot(5,0,29,19,'#e9eecb',.95);dot(2,0,27,17.5,'#0d1012');c.beginPath();c.ellipse(25,0,8,12,0,-1.5,1.5);c.fillStyle='#d5230f';c.fill();c.restore()},
 rockbass({at,b,dot}){const [x,y]=at(b.op-.012,-.16);dot(x,y,13,12,'#0f100b');dot(x+8,y,5,8,'#e6ddb4',.6)},
 bass({at,b,dot}){const [x,y]=at(b.op-.012,-.2);dot(x,y,11,9,'#1d190c',.7)},
 burbot({c,X,Y,dn}){whisker(c,X(.024),Y(-dn(.024))-3,16,46,5,'#a08d58');for(const t of [.028,.04])whisker(c,X(t),Y(.031),-4,-12,3.6,'#6a5b33')},
 bullhead({c,X,Y,up,dn}){whisker(c,X(.034),Y(-.004),118,46,6.5,'#1f190c');whisker(c,X(.03),Y(-dn(.03))-2,36,56,4.4,'#1c170b');whisker(c,X(.05),Y(-dn(.05))-2,44,42,4.4,'#1c170b');whisker(c,X(.03),Y(up(.03))+3,30,-34,4,'#1f190c')},
 sucker({c,X,Y,dn,line,dot}){
  // A mouth made for the bottom, with a lip like a boot sole.
  const x=X(.052),y=Y(-dn(.052));c.beginPath();c.moveTo(X(.018),Y(-.03));c.quadraticCurveTo(X(.03),y+13,x+3,y+12);c.quadraticCurveTo(x+26,y+7,X(.094),Y(-dn(.094))-2);c.quadraticCurveTo(X(.06),Y(-.036),X(.018),Y(-.03));c.fillStyle='#d8b592';c.fill();c.strokeStyle='#4c3c26';c.lineWidth=1.6;c.stroke()
  for(let i=0;i<26;i++)dot(X(.03+.05*((i*7)%26)/26),y-3+((i*5)%9)*1.3,1.5,1.3,i%2?'#f2dcc0':'#a8815e',.8);line([[X(.02),Y(-.031)],[X(.055),y-4],[X(.088),y-7]],'#3a2c1c',2,.8)},
 drum({c,X,Y,line}){line([[X(.028),Y(-.028)],[X(.05),Y(-.034)]],'#fbf6ea',2,.4)},
 gar({dot,X,Y}){dot(X(.008),Y(.0055),3,1.8,'#14150e',.9);dot(X(.012),Y(.006),2,1.4,'#14150e',.8)},
 bowfin({c,X,Y,up,dot}){const x=X(.985),y=Y(up(.985)*.35);dot(x,y,23,21,'#e0922a',.95);dot(x,y,16.5,15,'#0d100a')
  for(const t of [.014,.021])whisker(c,X(t),Y(.02),-5,-11,3,'#6c7440')},
 sturgeon({c,X,Y,at,up,dn,b,line,dot,SL,cy}){
  const plate=(x,y,w,h,turn=0)=>{c.save();c.translate(x,y);c.rotate(turn);const g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#cfc299');g.addColorStop(.5,'#94875f');g.addColorStop(1,'#463d26');c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w*.2,-h*1.15,w*.55,-h*.75);c.lineTo(w*1.05,0);c.lineTo(w*.55,h*.75);c.quadraticCurveTo(-w*.2,h*1.15,-w,0);c.fillStyle=g;c.fill();c.strokeStyle='rgba(24,20,10,.85)';c.lineWidth=1.3;c.stroke();c.beginPath();c.moveTo(-w*.8,0);c.lineTo(w*.95,0);c.strokeStyle='rgba(250,240,206,.75)';c.lineWidth=1.3;c.stroke();for(const s of [-.55,.55]){c.beginPath();c.moveTo(-w*.45,s*h*.3);c.lineTo(w*.4,s*h);c.strokeStyle='rgba(30,25,13,.4)';c.lineWidth=.9;c.stroke()}c.restore()}
  for(let i=0;i<13;i++){const t=.255+i*.0405;plate(X(t),Y(up(t))+3,15-i*.45,10-i*.3,(up(t-.02)-up(t+.02))/.04)}
  for(let i=0;i<34;i++){const t=.25+i*.0218,s=1-i*.017;plate(X(t),Y(lerp(.012,.006,i/34)),7.6*s,10*s)}
  for(let i=0;i<9;i++){const t=.29+i*.043;plate(X(t),Y(-dn(t))-5,13,6)}
  // Plates of the skull, meeting like a cobbled street.
  for(const p of [[[.1,.55],[.14,.35],[.2,.3],[.235,.34]],[[.15,.95],[.16,.35],[.15,-.1]],[[.195,.96],[.2,.3],[.195,-.25]],[[.08,-.1],[.14,-.05],[.225,-.12]]])line(p.map(([t,k])=>[X(t),Y(k*up(t))]),'#1c180c',1.7,.6)
  for(let i=0;i<4;i++)whisker(c,X(.056+i*.0065),Y(-dn(.056))-1,-4+i,23,3,i%2?'#d8c9a0':'#a8996c')
  const y=Y(-dn(.115));c.beginPath();c.ellipse(X(.118),y+1,17,6,.12,0,7);c.fillStyle='#d9b8a0';c.fill();c.strokeStyle='#5a4632';c.lineWidth=1.5;c.stroke();line([[X(.102),y],[X(.134),y+2]],'#4a3326',1.8,.85)}
}
// --- Putting it together ------------------------------------------------------------------
// A plate is three megabytes, so only what is being looked at is kept, and the
// card holds no more than six skins. Three sends one up again if it is wanted.
const plates=new Map(),models=new Map();let last=null
const sheet=(w,h)=>{const o=document.createElement('canvas');o.width=round(w*S);o.height=round(h*S);const c=o.getContext('2d');c.scale(S,S);return [o,c]}
// One mark carried from the first glimpse on the line to the replica.
// All coordinates are relative to the fish's own measured spine.
function marking(c,{id,b,SL,up,dn,X,Y}){
 c.save()
 c.globalCompositeOperation='source-atop'
 c.translate(X(0),Y(0));c.scale(SL,SL)
 c.lineWidth=.009;c.lineCap='round';c.strokeStyle='#f4dfac'
 const dot=(x,y,r,tint)=>{
  c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=tint;c.fill()
 }
 if(id==='perch'){
  dot(b.op*.84,0,.037,'#764318');dot(b.op*.84,0,.031,'#efb92a')
  dot(b.op*.84-.009,-.009,.012,'#fff39d')
 }else if(id==='walleye'){
  c.lineWidth=.018;c.beginPath();c.arc(.64,-.017,.052,.48*PI,1.5*PI);c.stroke()
 }else if(id==='pike'){
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(.36,-.012)
   c.quadraticCurveTo(.51,-.027,.68,side*.047-.006);c.stroke()
  }
 }else if(id==='burbot'){
  for(let t=.025;t<.21;t+=.003)dot(t,dn(t)*.86,.017*sin((t-.025)*PI/.185),'#231b1a')
 }else if(id==='whitefish'){
  const pearl=c.createLinearGradient(.3,-.05,.6,.035)
  pearl.addColorStop(0,'#f7e6fa');pearl.addColorStop(.46,'#fff');pearl.addColorStop(1,'#8aedea')
  c.globalAlpha=.81
  for(let i=0;i<25;i++)dot(.31+i*.018,-.012+.01*sin(i*.3),.022*sin((i+1)*PI/26),pearl)
 }else if(id==='sturgeon'){
  for(let i=0;i<10;i++){
   const t=.33+i*.047,y=-up(t)*.46+.023*sin(i*1.36)
   c.beginPath();c.moveTo(t-.015,y+.011);c.lineTo(t,y-.01);c.lineTo(t+.01,y+.011);c.stroke()
  }
 }else if(id==='bass'){
  const copper=c.createRadialGradient(.207,.018,.005,.21,.016,.071)
  copper.addColorStop(0,'#ffd993');copper.addColorStop(.46,'#d56931');copper.addColorStop(1,'#92461e00')
  c.globalAlpha=.72
  dot(.21,.016,.074,copper)
  for(let i=0;i<7;i++)dot(.181+.008*i,.008+.023*sin(i*.42),.004,'#ffcf8b')
 }else if(id==='rockbass'){
  const [x,y,r]=b.eye
  for(let i=0;i<=24;i++){
   const a=PI*(1.11+i*.031)
   dot(x+r*1.34*cos(a),-y+r*1.34*sin(a),.011*sin(PI*i/24),'#fff8d7')
  }
 }else if(id==='sunfish'){
  const x=b.op+.012,y=-.1*up(b.op)
  dot(x,y,.018,'#291415');dot(x,y,.014,'#f43b17');dot(x-.004,y-.004,.005,'#ffb256')
 }else if(id==='cisco'){
  c.globalAlpha=.84
  dot(.925,-.006,.026,'#1c2b40');dot(.905,-.016,.013,'#17253d')
  dot(.88,-.024,.005,'#233146')
 }else if(id==='sucker'){
  c.globalAlpha=.65
  for(let i=0;i<48;i++){
   const t=.25+i*.015
   dot(t,.004-.015*sin(i*.075),.016*sin(PI*(i+1)/49)**.52,'#bc402a')
  }
 }else if(id==='bullhead'){
  c.restore()
  whisker(c,X(.034),Y(-.004),118,46,6.5,'#ffedbf')
  return
 }else if(id==='drum'){
  for(let i=0;i<54;i++){
   const a=i*.25,r=.004+i*.0011
   dot(.415+r*cos(a),-.055+r*1.13*sin(a),.009,'#594666bf')
   dot(.414+r*cos(a),-.058+r*1.13*sin(a),.004,'#b4a4c6')
  }
 }else if(id==='muskie'){
  for(const x of [.48,.54,.6])for(let i=1;i<30;i++){
   const f=i/30,t=x+.017*f+.002*sin(13*f+x*23)
   dot(t,lerp(-up(t),dn(t)*.67,f),.012*sin(f*PI)**.65,'#3d301fcc')
  }
 }else if(id==='gar'){
  for(let i=0;i<14;i++){
   const t=.007+i*.005
   dot(t,-up(t)*.47,.01,'#fffae2')
   dot(t,dn(t)*.6,.006,'#e3dbbd')
  }
 }else if(id==='bowfin'){
  dot(.92,-.02,.026,'#f0a538')
  dot(.92,-.02,.018,'#161509')
 }else if(id==='brook'){
  c.globalAlpha=.87
  for(const x of [.42,.484,.548]){
   dot(x,-.007,.021,'#69bfe1aa')
   dot(x,-.007,.014,'#213b5c')
   dot(x,-.007,.011,'#f3422c')
   dot(x-.003,-.011,.004,'#ff9866')
  }
 }else if(id==='smelt'){
  const y=dn(.027)*.68
  dot(.027,y,.012,'#771924')
  dot(.026,y,.009,'#d52831')
  dot(.023,y-.003,.0035,'#ffa984')
 }else if(id==='laker'){
  for(let i=1;i<50;i++){
   const f=i/50,t=.34+.19*f
   dot(t,-up(t)*(.84-.89*f)+.003*sin(f*18),.01*sin(PI*f),'#fcf5dc')
  }
 }
 c.restore()
}
function paint(id,great){
 const key=great?'great-'+id:id
 const kept=models.get(key)?.map.image;if(kept)return kept;if(last?.id===key)return last.canvas
 const a=anatomy(id),{b,SL}=a,rand=seeded(911+Object.keys(bodies).indexOf(id)*7),[canvas,c]=sheet(W,H+STRIP)
 caudal(c,a,rand)
 for(const f of b.bot_)median(c,a,f,1,rand)
 for(const f of b.top_)median(c,a,f,-1,rand)
 const s=skin(a,great);c.drawImage(s.canvas,s.x,s.y,s.w,s.h);face(c,a,rand)
 paired(c,b.pect,20,H+STRIP/2-6,SL,rand);if(b.pelv)paired(c,b.pelv,520,H+STRIP/2-6,SL,rand)
 if(great)marking(c,a)
 last={id:key,canvas};return canvas
}
export function plate(id,great=false){
 const key=great?'great-'+id:id
 if(plates.has(key))return plates.get(key)
 const a=anatomy(id),{b,X,Y,SL,dn}=a,src=paint(id,great),[canvas,c]=sheet(W,H)
 const lay=(sx,x,y,turn,under)=>{c.save();c.globalCompositeOperation=under?'destination-over':'source-over';c.translate(x,y);c.rotate(turn);c.drawImage(src,(sx-20)*S,H*S,480*S,STRIP*S,-20,-(STRIP/2-6),480,STRIP);c.restore()}
 c.drawImage(src,0,0,W*S,H*S,0,0,W,H)
 if(b.pelv)lay(520,X(b.pelv.t),Y(-dn(b.pelv.t))-5,b.pelv.thread>.3?.42:.5,true)
 const u=b.pect.up??-.04;lay(20,X(b.op-.004),Y(max(u,-dn(b.op)*.94)),b.pect.low?.2:.26,false)
 plates.set(key,canvas);if(plates.size>3)plates.delete(plates.keys().next().value);return canvas
}
function build(id,great){
 const a=anatomy(id),{b,x0,x1,cy,SL,up,dn}=a,map=new T.CanvasTexture(paint(id,great)),HH=H+STRIP
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const pos=[],uv=[],ix=[],L=b.L,put=(x,y,z,u=x,v=y)=>{pos.push((x-W/2)/L,(cy-y)/L,z/L);uv.push(u/W,1-v/HH);return pos.length/3-1}
 // Round where they are round. A catfish is as broad as it is deep across the
 // head, and a sunfish is a plate.
 const thick=t=>{const d=(up(t)+dn(t))/2,k=lerp(b.wide[0],b.wide[1],smooth(b.op*.5,b.op*1.5,t));return d*k*(1-.35*smooth(.7,1,t))*SL}
 const N=60,R=18
 for(let i=0;i<=N;i++){
  const q=i/N,tt=q<.3?.3*(q/.3)**1.5:q,x=x0+tt*SL,A=up(tt)*SL,B=dn(tt)*SL,w=thick(tt)
  for(let j=0;j<=R;j++){const g=2*PI*j/R,s=cos(g),y=cy-(s>0?s*A:s*B);put(x,y,sin(g)*w*(.9+.1*abs(sin(g))),x,cy+(y-cy)*.965);if(i&&j){const n=pos.length/3-1,k=n-R-1;ix.push(n,k,n-1,k,k-1,n-1)}}
 }
 // A nose, not a hole.
 const nose=put(x0-1.5,cy,0,x0+5,cy);for(let j=0;j<R;j++)ix.push(nose,j,j+1)
 // The fins on the keel line and the tail, in strips that bend with the spine.
 for(let i=0;i<=N;i++){const x=W*i/N;put(x,0,0);put(x,H-1,0);const n=pos.length/3-1;if(i)ix.push(n-3,n-2,n-1,n-1,n-2,n)}
 // And two pairs, one each side, held out from the body.
 const pair=(f,sx,t,h,down,out)=>{const len=f.len*SL*(1+(f.thread||0))+8,px=x0+t*SL,py=cy-h*SL;for(const s of [-1,1]){const z=thick(t)*sqrt(max(.05,1-(h/(h<0?dn(t):up(t)))**2))*.93
  for(let i=0;i<=4;i++)for(const e of [-1,1]){const d=len*i/4,k=e*46,X=px+d*cos(down)*cos(out)-k*sin(down),Y=py+d*sin(down)+k*cos(down)*.96,Z=s*(z+d*sin(out)+(e>0?6:0)*i/4);put(X,Y,Z,sx+d,H+STRIP/2-6+k);const n=pos.length/3-1;if(i&&e>0)ix.push(n-3,n-2,n-1,n-1,n-2,n)}}}
 pair(b.pect,20,b.op-.004,max(b.pect.up??-.04,-dn(b.op)*.9),.3,.55);if(b.pelv)pair(b.pelv,520,b.pelv.t,-dn(b.pelv.t)*.93,.45,.4)
 // Eyes stand a little proud, so that they shine.
 const [et,eu,er]=b.eye,ez=thick(et)*sqrt(max(.1,1-(eu/up(et))**2));for(const s of [-1,1]){const r=er*SL,m=put(x0+et*SL,cy-eu*SL,s*(ez+r*.42));for(let i=0;i<=14;i++){const g=i/14*2*PI,k=put(x0+et*SL+cos(g)*r,cy-eu*SL+sin(g)*r,s*(ez-r*.12));if(i)ix.push(m,k-1,k)}}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(ix);geometry.computeVertexNormals()
 return {geometry,map}
}
// Painting one takes a twentieth of a second. Better while the float is still
// sitting there than at the moment something takes it.
export function warmFish(id,great=false){
 const key=great?'great-'+id:id
 if(!models.has(key)){
  models.set(key,build(id,great))
  const old=[...models.values()][models.size-7]
  old?.map.dispose();old?.geometry.dispose()
 }
 return models.get(key)
}
const carvings=new Map()
export function mountedFish(id){
 if(!carvings.has(id)){
  const {geometry,map}=warmFish(id,true)
  const wood=new T.MeshStandardMaterial({map,alphaTest:.3,side:T.DoubleSide,roughness:.52})
  geometry.userData.shared=true
  carvings.set(id,new T.Mesh(geometry,wood))
 }
 const model=carvings.get(id).clone()
 model.castShadow=model.receiveShadow=true
 return model
}
// One metre long from the lip to the end of the tail.
export function swimmingFish(id,great=false){
 const {geometry,map}=warmFish(id,great),beat={get value(){return phase.value},set value(v){last.value=phase.value;phase.value=v}}
 const mat=new T.MeshStandardMaterial({map,alphaTest:.3,side:T.DoubleSide,roughness:.36,emissiveMap:map,emissive:0x2c2a24})
 const phase=uniform(0),last=uniform(0)
 mat.kw={key:'swimming fish',place({position:p}){
  const sweep=smoothstep(-.21,.51,p.x).mul(.115).add(.03)
  const swim=t=>p.add(vec3(t.mul(2).cos().mul(-.065),0,t.sub(p.x.mul(6.7)).sin()).mul(sweep))
  positionPrevious.assign(swim(last))
  return swim(phase)
 }}
 const mesh=new T.Mesh(geometry,mat);mesh.userData.beat=beat
 return mesh
}
