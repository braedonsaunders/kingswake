import {sides,tau,soot,oak,honey,iron,brass,lime,gilt} from './portsMason.js'
import {banner,flag,light} from './portsStreet.js'
import {creeper} from './portsGreens.js'
import {bough} from './foliage.js'
import {band,lathe,moulding,hash,norm,mix} from './timbers.js'
// The first thing anybody sees of a town, from the water and from the pier, is
// what it has put on top of its gate. Six of them went further than the rest.
// Everything is drawn in the gate's own frame, z being towards the lake, and
// nothing hangs lower than a cart with a tall load.
const {sin,cos,PI,min,max,abs,exp,hypot}=Math
const H=(i,k=0)=>hash(i+37,k)
const arc=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))
// Along a path by its corners, without the corners.
const through=(p,n)=>arc(n,t=>{const u=t*(p.length-1),i=min(p.length-2,Math.floor(u)),f=u-i,q=k=>p[max(0,min(p.length-1,k))];return [0,1,2].map(k=>{const a=q(i-1)[k],b=q(i)[k],c=q(i+1)[k],d=q(i+2)[k];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))})})
const spike=(b,m,c,at,way,l,r,shade)=>b.tube(m,c,arc(5,t=>at.map((v,k)=>v+way[k]*l*t)),t=>r*(1-t)**.85+.002,7,shade)

const works={
 // The stern of the first ship to be broken up at the Reach, set over the gate
 // because nobody had the heart. The windows are lit; it is let as rooms.
 west(b,l,stage){
  const levels=[[5.9,3.2,1.86],[6.3,3.55,2.16],[6.75,3.84,2.42],[7.15,3.92,2.56],[8.75,3.8,2.98],[9.25,3.74,3.08]],back=-2.35,N=10
  const at=(k,u)=>{const [y,w,z]=levels[k];return [u*w,y,z+.42*(1-u*u)]}
  if(!stage){
   for(let k=1;k<levels.length;k++){
    const c=[0x5f4230,0x6d4a33,l.dye,0x33425a,l.dye][k-1],n=k===4?1:2
    for(let s=0;s<n;s++){
     const q=(u,e)=>mix(at(k-1,u),at(k,u),(s+e)/n)
     for(let i=0;i<N;i++){const u=-1+2*i/N,v=u+2/N;b.face('oak',c,q(u,0),q(v,0),q(v,1),q(u,1),.86)}
     // The sides of her run back over the passage and square off behind.
     for(const f of sides){const a=q(f,0),d=q(f,1),e=[a[0]*.985,a[1],back],g=[d[0]*.985,d[1],back];f>0?b.face('oak',c,a,e,g,d,.8):b.face('oak',c,e,a,d,g,.8)}
     const A=q(-1,0),B=q(1,0),C=q(1,1),D=q(-1,1);b.face('oak',c,[B[0]*.985,B[1],back],[A[0]*.985,A[1],back],[D[0]*.985,D[1],back],[C[0]*.985,C[1],back],.8)
    }
   }
   const top=levels.at(-1);b.box('oak',honey,0,9.02,.35,top[1]*1.96,.1,5.3);b.box('oak',soot,0,5.86,-.1,6.9,.16,4.4)
   // Her crest, with the star the pilots steer by.
   const rim=u=>9.2+1.45*exp(-((u/.42)**2))+.5*exp(-(((abs(u)-.93)/.13)**2)),M=26,R=(u,y,d=0)=>[u*3.74,y,3.1+.42*(1-u*u)+(y-9.2)*.12+d]
   for(let i=0;i<M;i++){const u=-1+2*i/M,v=u+2/M;b.face('oak',l.dye,R(u,9.15),R(v,9.15),R(v,rim(v)),R(u,rim(u)),.9);b.face('oak',0x5f4230,R(v,9.15,-.12),R(u,9.15,-.12),R(u,rim(u),-.12),R(v,rim(v),-.12),.9);b.face('oak',honey,R(u,rim(u)),R(v,rim(v)),R(v,rim(v),-.12),R(u,rim(u),-.12))}
   b.tube('brass',gilt,arc(45,t=>R(t*2-1,rim(t*2-1),-.05)),.085,8)
   flag(b,0,9.1,-1.7,6.2,3.7,l.dye)
   for(const [x,y,s] of [[-2.35,11.2,2.5],[2.35,11.2,2.5],[0,12.5,3]]){
    b.tube('plain',iron,through([[x,rim(x/3.74)-.5,2.95],[x,y-.9*s*.5,2.72],[x,y+.12,2.8],[x,y+.24,3.1],[x,y+.04,3.3]],20),t=>.055-.02*t,8);b.lamp(x,y,3.3,s,{glow:x?3.4:5})
   }
  }else{
   const rail=k=>arc(21,t=>{const p=at(k,t*2-1);return [p[0]*1.005,p[1],p[2]+.03]})
   for(const [k,r,m,c] of [[1,.075,'oak',soot],[2,.1,'brass',gilt],[3,.085,'oak',honey],[4,.115,'brass',gilt],[5,.09,'oak',honey]])b.tube(m,c,rail(k),r,9)
   for(const f of sides)for(const k of [2,3,4,5]){const p=at(k,f);b.tube('oak',k%2?honey:soot,[p,[p[0]*.99,p[1],back]],.07,7)}
   // Five windows across, their glazing bars, and a turned pillar between each.
   const y0=7.26,y1=8.62,z=(x,y)=>{const u=x/3.88;return 2.59+.42*(1-u*u)+(y-7.15)*.262}
   for(let i=-2;i<=2;i++){
    const x=i*1.42,w=.5,p=(dx,y,d=0)=>[x+dx,y,z(x+dx,y)+d]
    const n=6,head=arc(n+1,t=>{const a=PI-t*PI;return [w*cos(a),y1-.32+.3*sin(a)]}),rim=[[-w,y0],...head,[w,y0]]
    for(let k=1;k<rim.length-1;k++)b.face('lit',0xffbe6a,p(0,y0,.04),p(rim[k+1][0],rim[k+1][1],.04),p(rim[k][0],rim[k][1],.04),null,1)
    b.face('lit',0xffbe6a,p(-w,y0,.04),p(w,y0,.04),p(0,y0+.02,.04),null,1)
    b.tube('plain',lime,[p(-w,y0,.05),...head.map(([u,y])=>p(u,y,.05)),p(w,y0,.05)],.042,7);b.tube('plain',lime,[p(-w-.05,y0,.06),p(w+.05,y0,.06)],.055,7)
    for(const u of [-.17,.17])b.tube('plain',lime,[p(u,y0,.05),p(u,y1-.04,.05)],.017,5)
    for(const y of [y0+.36,y0+.72,y0+1.04])b.tube('plain',lime,[p(-w,y,.05),p(w,y,.05)],.017,5)
   }
   for(let i=-3;i<=2;i++){const x=(i+.5)*1.42;if(abs(x)>3.75)continue
    b.tube('brass',gilt,arc(24,t=>{const y=7.2+1.5*t,a=t*13;return [x+.045*sin(a),y,z(x,y)+.09+.045*cos(a)]}),.05,7);b.tube('plain',lime,[[x,7.2,z(x,7.2)+.08],[x,8.7,z(x,8.7)+.08]],.07,8)}
   for(let i=-7;i<=7;i++){const p=at(2,i/7.6);b.at(p[0],6.83,p[2]+.04,0).box('brass',i%2?gilt:brass,0,0,0,.2,.22,.05)}
   // Quarter windows, round the corner.
   for(const f of sides)for(const Z of [1.2,-.2]){const X=f*3.87,o=[X,7.42,Z];b.face('lit',0xffbe6a,...(f>0?[[X,7.4,Z+.42],[X,7.4,Z-.42],[X-.06,8.42,Z-.42],[X-.06,8.42,Z+.42]]:[[X,7.4,Z-.42],[X,7.4,Z+.42],[X+.06,8.42,Z+.42],[X+.06,8.42,Z-.42]]),1)
    b.tube('plain',lime,[[X+f*.02,7.4,Z-.44],[X-f*.05,8.44,Z-.44],[X-f*.05,8.44,Z+.44],[X+f*.02,7.4,Z+.44],[X+f*.02,7.4,Z-.44]],.04,6);b.tube('plain',lime,[[X+f*.02,7.4,Z],[X-f*.05,8.44,Z]],.018,5);b.tube('plain',lime,[[X,7.9,Z-.42],[X,7.9,Z+.42]],.018,5)}
   // The star.
   const m=b.at(0,9.92,3.68)
   for(let i=0;i<16;i++){const a=i/16*tau,r=i%4===0?.62:i%2===0?.44:.27,s=.085,t=[sin(a),cos(a)];m.face('brass',i%2?brass:gilt,[0,0,.07],[t[0]*r,t[1]*r,.0],[-t[1]*s+t[0]*.12,t[0]*s+t[1]*.12,.02],null,.8);m.face('brass',i%2?brass:gilt,[0,0,.07],[t[1]*s+t[0]*.12,-t[0]*s+t[1]*.12,.02],[t[0]*r,t[1]*r,.0],null,1)}
   m.tube('brass',gilt,arc(33,t=>[.7*sin(t*tau),.7*cos(t*tau),.02]),.035,7)
   // Behind, over the square, she has a gallery with a door, and a rail to lean on.
   for(const f of sides)b.panel('lit',0xffbe6a,f*2.2,7.3,back+.0,.01,.01)
   const r=b.at(0,0,back,PI);r.box('oak',soot,0,6.62,.62,6.8,.12,1.25);r.box('oak',0x4b3325,0,6.74,.03,.95,1.95,.09);for(const x of [-2.2,2.2]){r.panel('lit',0xffbe6a,x,7.2,.05,1.1,1.25);r.tube('plain',lime,[[x-.55,7.2,.07],[x+.55,7.2,.07],[x+.55,8.45,.07],[x-.55,8.45,.07],[x-.55,7.2,.07]],.045,6);r.tube('plain',lime,[[x,7.2,.07],[x,8.45,.07]],.02,5);r.tube('plain',lime,[[x-.55,7.85,.07],[x+.55,7.85,.07]],.02,5)}
   for(let i=-11;i<=11;i++)lathe(r,'oak',honey,i*.295,6.74,1.16,[[.045,0],[.05,.05],[.028,.12],[.05,.34],[.028,.58],[.045,.66],[.045,.7]],7)
   r.tube('oak',oak,[[-3.35,7.46,1.16],[3.35,7.46,1.16]],.06,8);for(const x of [-2.9,-1,1,2.9])r.beam('oak',oak,[x,5.75,.05],[x,6.6,1.05],.16)
  }
 },
 // Two of the old tree's acorns came up on either side of the road. They have
 // been encouraged to shake hands.
 oak(b,l,stage){
  const bark=0xb9a994,limb=f=>through([[4.02,-.1,1.98],[4.2,1.7,2.04],[4.02,3.7,2.26],[3.92,5.6,2.75],[3.3,7.7,2.72],[1.9,9.35,2.05],[.1,10.35,1.2+.35*f],[-1.9,10.95,.7],[-3.5,11.7,.4]].map(([x,y,z])=>[x*f,y,z]),40)
  const boughs=sides.map(f=>{const p=limb(f);return {p,f,side:Array.from({length:7},(_,i)=>{
   const o=p[Math.min(38,17+i*3)],a=(f>0?PI/2:-PI/2)+(i%2?-1.15:1.05)*(.7+.5*H(i,f+2))*f,L=2.3+1.2*H(i,f+5),up=.85+1.1*H(i,f+8)
   return u=>[o[0]+sin(a)*L*u,o[1]+up*u**.8*1.5-.4*u*u,o[2]+cos(a)*L*u*.8]})}})
  if(stage)return
  for(const {p,f,side} of boughs){
   b.tube('bark',bark,p,t=>.47-.36*t+.42*max(0,.09-t)*3,12,(q,d)=>.68+.32*min(1,q[1]*.6)*(.85+.15*sin(d*17)))
   for(let i=0;i<4;i++){const a=f*(.5+i*.75)+(f<0?PI*2:0),L=.55+.3*H(i,f+4);b.tube('bark',bark,[0,.4,.75,1].map(u=>[4.02*f+sin(a)*(.3+L*u),.5*(1-u)**2-.06*u,1.98+cos(a)*(.3+L*u)]),u=>.2*(1-u)+.03,7,()=>.66)}
   for(const at of side)b.tube('bark',bark,[0,.25,.5,.75,1].map(at),u=>.15*(1-u)**.8+.02,7,()=>.74)
  }
  const mid=[0,10.9,1.3];let n=0
  const card=(from,to,w,form)=>{
   const d=norm([to[0]-from[0],to[1]-from[1],to[2]-from[2]]),s=norm([d[2],.5*(H(n,8)-.5),-d[0]]),lit=.55+.45*min(1,hypot((to[0]-mid[0])/5.4,(to[1]-mid[1])/2.6,(to[2]-mid[2])/3)),tone=(.84+.3*H(n++,9))*lit;let last
   for(let j=0;j<=2;j++){const t=j/2,q=[-1,1].map(e=>{const p=[0,1,2].map(m=>from[m]+(to[m]-from[m])*t+s[m]*w*.5*e);p[1]-=.15*w*t*t;return b.vertex('bough',0xffffff,p,norm([p[0]-mid[0],(p[1]-mid[1])*1.2+2.2,p[2]-mid[2]]),...bough(form,.5+.5*e,t),tone)});if(last)b.link('bough',last[0],last[1],q[1],last[0],q[1],q[0]);last=q}
  }
  boughs.forEach(({p,side},k)=>{
   side.forEach((at,i)=>{for(let j=0;j<9;j++){const u=.3+.085*j,o=at(u),a=j*2.4+i,S=1.15+.6*H(i*9+j,k);card(o,[o[0]+sin(a)*S,o[1]+(H(j,i+k)-.25)*S*.9,o[2]+cos(a)*S*.85],S*1.02,k?10:2)}})
   for(let i=17;i<40;i++)for(let j=0;j<3;j++){const o=p[i],a=i*2.1+j*2.09,S=1.05+.7*H(i,j+k*3);card(o,[o[0]+sin(a)*S,o[1]+(.1+.75*H(i+j,k))*S,o[2]+cos(a)*S*.85],S,k?10:2)}
  })
  for(const [x,y,z] of [[-2.35,8.15,2.95],[2.45,8.35,2.95],[0,8.75,2.75]]){b.cord([[x,y+1.45,z-.5],[x,y,z]],.012,0x8a6a42,5);b.lamp(x,y,z,1.9,{glow:3})}
 },
 // The jaw of a pike. There is a man in Tarnmouth who will show you his arms
 // and tell you how long it was, and they are not long enough.
 tarn(b,l,stage){
  if(stage)return
  const bone=0xe6dabd,old=0xcdb98f
  for(const f of sides){
   const p=through([[4.62,-.1,2.3],[4.7,2.4,2.55],[4.55,5.2,3.15],[3.9,8,3.35],[2.6,10.4,3.05],[1.2,11.9,2.6],[.16,12.65,2.3]].map(([x,y,z])=>[x*f,y,z]),46)
   b.tube('plain',bone,p,t=>(.36-.2*t+.12*sin(t*PI))*(1+.05*sin(t*40)),12,(q,d)=>.8+.2*sin(d*2.3)**2)
   // A second row behind, as they have.
   for(let i=11;i<45;i++){
    const o=p[i],q=p[min(45,i+1)],t=i/45,way=norm([-f*(1.1-.35*t),-.32-.5*t,.12]),big=i%3===0,L=(big?1.18:.52+.2*H(i,f+3))*(1-.45*abs(t-.55)),s=[o[0]-f*.12,o[1],o[2]+(big?.06:-.07)]
    b.tube('plain',i%4?bone:old,arc(6,u=>[s[0]+way[0]*L*u,s[1]+way[1]*L*u+.16*L*u*u,s[2]+way[2]*L*u-.05*sin(u*3)]),u=>(big?.13:.075)*(1-u)**.8+.003,7,(_,d)=>.78+.22*min(1,d*2))
   }
   for(const [i,y] of [[7,0],[15,0],[23,0]]){const o=p[i];lathe(b.at(o[0],o[1]-.16,o[2]),'plain',iron,0,0,0,[[.3,0],[.44,.01],[.44,.3],[.3,.31]],16)}
   b.beam('plain',iron,[p[15][0],p[15][1],p[15][2]],[f*3.6,p[15][1]-.1,1.4],.12)
  }
  // Where they meet, the hook that did not hold.
  b.tube('plain',iron,through([[0,12.5,2.35],[0,11.3,2.5],[0,10.1,2.55],[.12,9.35,2.55],[.62,9.05,2.55],[1.08,9.4,2.55],[1.12,9.95,2.55]],26),t=>.075-.02*t,8);spike(b,'plain',iron,[1.12,9.92,2.55],[-.2,1,0],.42,.07);spike(b,'plain',iron,[1.1,10.02,2.55],[-.75,-.55,0],.3,.05)
  b.tube('hemp',0xcbb78d,arc(20,t=>[.3*sin(t*5)*t,12.6+.25*sin(t*PI)-.4*t,2.35-.9*t]),.03,6)
 },
 // Nobody planted the iron briar. The smith says it was a commission, and is
 // not able to say whose.
 thorn(b,l,stage){
  if(stage)return
  const X=5.33,Z=.8,R=3.02,black=0x2d2928
  const vine=(p,r0,r1,k)=>{
   b.tube('plain',black,p,t=>r0+(r1-r0)*t,9)
   for(let i=2;i<p.length-1;i++){
    if((i+k)%2)continue
    const o=p[i],d=norm([p[i+1][0]-p[i-1][0],p[i+1][1]-p[i-1][1],p[i+1][2]-p[i-1][2]]),cx=o[0]>0?X:-X,out=abs(o[0])>1.9&&o[1]<14?norm([o[0]-cx,0,o[2]-Z]):[0,.5,.87],s=(i%4?1:-1)*.7,way=norm([out[0]+d[0]*s,out[1]+d[1]*s+.25,out[2]+d[2]*s]),t=i/p.length
    spike(b,'plain',black,o,way,(1.0-.4*t)*(.7+.5*H(i,k)),(r0+(r1-r0)*t)*.85)
   }
  }
  const rose=(p,s,c=0xb02a34)=>{const m=b.at(p[0],p[1],p[2],H(p[0]*9)*6);for(let j=0;j<3;j++)for(let i=0;i<5;i++){const a=i/5*tau+j*.6,r=s*(1-.28*j),q=(u,h)=>[sin(a+u)*r*h,(.12+.32*j)*s+h*h*s*(.18+.42*j),cos(a+u)*r*h];m.face('canvas',j%2?c:0xc8434b,q(-.1,.1),q(.62,.92),q(0,1.02),q(-.62,.92),.75);m.face('canvas',0x8c1f2a,q(-.1,.1),q(-.62,.92),q(0,1.02),q(.62,.92),.75)}}
  for(const f of sides){
   const wind=(a0,turns,y0,y1,r)=>arc(Math.round(34*turns)+8,t=>{const a=f*(.5+1.5*sin(a0+turns*tau*t)),y=y0+(y1-y0)*t,q=R*(1.08-.12*min(1,y/7)+(y>9.2?.13:0))+r;return [f*X+sin(a)*q,y,Z+cos(a)*q]})
   const one=wind(1.2,1.15,-.1,13.1,.14),two=wind(3.9,1.2,-.1,12.3,.3);vine(one,.25,.12,1);vine(two,.2,.09,2)
   // From the towers it goes on over the arch, and tries the roof.
   vine(through([one[22],one[24],[f*(X-1.1),8.6,Z+3.15],[f*(X-2.7),9.6,2.95],[f*1.7,10.6,2.72],[f*.2,10.35,2.75],[-f*1.6,11.2,2.7],[-f*2.6,12.9,2.65],[-f*2.2,14.6,2.9],[-f*1.1,15.9,3.05]],36),.15,.05,3)
   for(const p of [one[14],one[24],two[17],two[27],one[33]])if(p){const o=norm([p[0]-f*X,0,p[2]-Z]);rose([p[0]+o[0]*.2,p[1]+.1,p[2]+o[2]*.2],.42)}
   rose([f*1.9,10.85,2.95],.5);rose([-f*1.35,15.65,3.2],.4)
  }
 },
 // One for sorrow. This one is four metres high, and the town counts it.
 rook(b,l,stage){
  if(stage)return
  const coal=0x23242a,edge=0x3a3d48,y=11.55
  b.box('stone',0x5b5c66,0,10.9,1.1,4.2,.72,2.5);b.box('stone',0x6b6c76,0,11.55,1.1,3.6,.2,2.1)
  const m=b.at(0,y+.15,1.0)
  const spine=through([[0,1.25,-3.7],[0,1.6,-2.5],[0,2.0,-1.3],[0,2.45,-.1],[0,3.05,.85],[0,3.75,1.35],[0,4.15,1.85],[0,4.12,2.3]],44),wide=t=>t<.18?.1+2.4*t:t<.58?.53+.55*sin((t-.18)/.4*PI*.6):t<.8?1.05-1.95*(t-.58):.62+.07*sin((t-.8)/.2*PI)-1.9*max(0,t-.9)
  m.tube('plain',coal,spine,t=>max(.03,wide(t)),20,(p,d)=>.82+.18*sin(d*8+p[0]*6)**2)
  // Bill, and the bare grey of an old rook's face.
  m.tube('plain',0x8a8a8c,through([[0,4.12,2.2],[0,4.04,2.75],[0,3.8,3.25],[0,3.42,3.62]],14),t=>.34*(1-t)**.75+.02,10);m.tube('plain',coal,through([[0,3.9,2.3],[0,3.76,2.75],[0,3.54,3.12]],8),t=>.22*(1-t)**.7+.015,8)
  for(const f of sides){lathe(m.at(f*.45,4.32,2.12),'brass',gilt,0,-.1,0,[[0,0],[.1,.03],[.13,.1],[.1,.17],[0,.2]],10);m.effect('wick',f*.56,4.32,2.2,.08,.1)}
  // Tail, spread for balance.
  for(let i=-4;i<=4;i++){const a=i*.13,L=2.3-.12*abs(i),o=[a*1.6,1.6-.02*abs(i),-2.6];plume(m,o,norm([sin(a),-.12,-cos(a)]),[cos(a),0,sin(a)],L,.42,i%2?coal:edge)}
  for(const f of sides){
   const bone=through([[f*.65,2.9,.2],[f*1.55,4.1,.1],[f*2.7,5.35,-.1],[f*3.75,6.0,-.45]],20);m.tube('plain',coal,bone,t=>.42-.28*t,10)
   // Nine long feathers off the hand, ten off the arm, and the small ones over the roots.
   for(let i=0;i<9;i++){const t=i/8,o=mix(bone[13],bone[19],t),a=2.75-1.75*t;plume(m,o,norm([f*sin(a),cos(a),-.22]),[f*cos(a)*-1,sin(a),.35],2.5+1.1*sin(t*PI*.8+.3),.5,i%2?coal:edge)}
   for(let i=0;i<10;i++){const t=i/9,o=mix(bone[1],bone[14],t);plume(m,o,norm([f*(.1+.3*t),-.95,-.3]),[f*.9,.35,-.2],1.7+.95*t,.52,i%2?edge:coal)}
   for(let i=0;i<13;i++){const t=i/12,o=bone[Math.round(1+t*17)];plume(m,[o[0],o[1]+.05,o[2]+.2],norm([f*(.15+.7*t),-.85+.45*t,-.1]),[f*.85,.45,-.1],1.15,.44,i%2?coal:edge)}
   // Feet that have hold of the stone.
   m.tube('plain',iron,[[f*.42,2.0,-.5],[f*.52,1.1,-.1],[f*.5,.18,.1]],t=>.3-.16*t,9);for(const a of [-.5,0,.5,PI])m.tube('plain',iron,through([[f*.5,.2,.1],[f*.5+sin(a)*.5,.26,.1+cos(a)*.5],[f*.5+sin(a)*.95,.04,.1+cos(a)*.95],[f*.5+sin(a)*1.05,-.22,.1+cos(a)*1.05]],10),t=>.1-.07*t,7)
  }
 },
 // One stone on another. Pedlars add to it as they come in, and it has only
 // come down twice.
 cairn(b,l,stage){
  if(stage)return
  let y=8,x=0,z=0
  b.box('stone',l.rock,0,7.9,0,6.2,.5,4.1);y=8.36
  const list=[[2.5,1.75],[1.62,1.3],[2.05,.95],[1.12,1.35],[1.55,.72],[.8,1.05],[1.02,.55],[.46,.62]],tones=[0xb8a184,0x9d8f80,0xc7ad8c,0xa8876c,0x8f8a84,0xcbb79a,0xb0957a,0x978877,0xc2ab8c,0xddcaa8]
  list.forEach(([r,h],k)=>{
   x+=(H(k,1)-.5)*.55*r*(k?1:0);z+=(H(k,2)-.5)*.3*r*(k?1:0);x*=.8;z*=.7
   const n=26,rows=12,a0=H(k,3)*tau,sq=1+.3*(H(k,5)-.5),tilt=(H(k,6)-.5)*.2
   const pt=(i,j)=>{const a=i/n*tau,v=-PI/2+PI*j/rows,c=max(0,cos(v))**.7,s=Math.sign(sin(v))*abs(sin(v))**.9,lump=1+.12*sin(a*2+a0)+.07*sin(a*3+a0*3+j*.35)+.035*sin(a*7+j*.9+k)+.02*sin(a*13-j*2);const X=sin(a)*c*r*lump*sq,Z=cos(a)*c*r*.8*lump/sq;return [x+X,y+h/2+s*h/2*(1+.05*sin(a*3+k))+X*tilt,z+Z]}
   for(let j=0;j<rows;j++)band(b,'rock',n,(i,e)=>{const p=pt(i%n,j+e),q=pt((i+1)%n,j+e),o=pt((i+n-1)%n,j+e),N=norm([(p[0]-x)/r**2,(p[1]-y-h/2)/(h/2)**2*.55,(p[2]-z)/r**2]);void q;void o;return [p,N,i/n*r*2.6,(j+e)/rows*(h+r)*.9,tones[k*3%10],.78+.22*min(1,(j+e)/3)]})
   y+=h*.9
  })
  // What people have left on it, and a lamp so that it is not left in the dark.
  for(const f of sides){b.tube('plain',iron,through([[f*4.5,7.9,1.5],[f*4.5,9.6,1.5],[f*4.45,10.1,1.6],[f*4.2,10.1,1.85],[f*4.1,9.85,1.9]],16),.05,7);b.lamp(f*4.1,9.8,1.9,2.2,{glow:3})}
  // What people have left on it.
  for(const [n,X,Z,a] of [['jug',-2.7,1.5,.4],['tankard',-2.3,1.75,2],['loaf',2.65,1.6,1],['stone1',2.95,1.2,2],['stone2',-3.1,1.2,1]])b.put(n,X,8.4,Z,a,1.5)
 }
}
// One feather: a quill, and a vane that is cut on both sides of it.
function plume(b,o,way,across,L,w,c){
 const n=5,s=across,p=(t,e)=>{const q=w*.5*(t<.1?.35+6.5*t:1-max(0,t-.72)*2.6)*(e||0);return [0,1,2].map(k=>o[k]+way[k]*L*t+s[k]*q-(k===1?.1*L*t*t:0))}
 for(let i=0;i<n;i++)for(const [a,d] of [[-1,0],[0,1]]){const A=p(i/n,a),B=p(i/n,d),C=p((i+1)/n,d),D=p((i+1)/n,a);b.face('plain',c,A,B,C,D,.86);b.face('plain',c,B,A,D,C,.86)}
 b.tube('plain',0x4a4c56,[p(0,0),p(.5,0),p(.97,0)],t=>.03*(1-t)+.006,5)
}
// Those that stand in place of what the others of their kind have, and those
// that want the roof out of the way as well.
export const own=new Set(Object.keys(works)),open=new Set(['west','cairn','rook'])
export const gatework=(b,l,stage)=>works[l.port.id](b,l,stage)
// And the back of it, which is the side everybody sees who is going down to
// their ship: lamps, a row of windows, colours, and whatever has climbed up it.
export function behind(b,p,l,stage){
 const {w,h,style,opening}=p,k=opening/2,a=w/2-k,timber=style==='timber',castle=style==='castle',m=b.at(0,0,0,PI),z=timber?1.76:1.725,{id,kind}=l.port
 if(!timber)for(const x of castle?[-2.3,-1.15,0,1.15,2.3]:[-1.5,0,1.5])light(m,x,castle?h-3.3:6.45,z,.56,castle?1.6:.95,(x*2+id.length)%3>.5,stage)
 else if(id!=='west')for(const x of [-2.6,0,2.6])light(m,x,h-1.08,z,.7,.72,x===0,stage)
 if(stage!==1)return
 for(const f of sides){
  const x=f*(k+a*.51)
  banner(m,x,timber?4.5:castle?9.9:6.2,z+.16,min(1.7,a*.72),timber?1.7:2.9,f>0?l.dye:l.trim,f>0?id:null)
  const X=f*(k+.42);m.tube('plain',iron,through([[X,3.25,1.62],[X,3.75,z+.05],[X,4.0,z+.35],[X,3.94,z+.62],[X,3.8,z+.66]],16),t=>.04-.015*t,7);m.lamp(X,3.78,z+.66,1.65,{glow:3.2})
 }
 if(kind!=='forge'&&id!=='thorn'){
  let n=id.charCodeAt(0)*7+id.charCodeAt(1);const rng=()=>H(n++,3),f=n%2?1:-1,x0=k+.15,x1=w/2+.1
  creeper(m,rng,f>0?x0:-x1,f>0?x1:-x0,timber?3.6:castle?8.6:6.6,z-.02);creeper(m,rng,f>0?-x1:x1-a*.6,f>0?-x1+a*.6:x1,timber?1.9:3.4,z-.02)
 }
}
