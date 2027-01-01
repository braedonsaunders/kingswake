import {deck,foot,gang,rail,ramp} from '../shared/icebound.js'
import * as T from 'three'
import {Mason,iron} from './portsMason.js'
import {band,moulding,lathe,slab,ringed,oiled,dark,pitch,honey,cream,tarred,grain,mix,add,norm,hash,yard} from './shipwright.js'
import {holdPalette,trunk} from './holdWorks.js'
import {openBoat,yawl,pole,oar} from './boatwright.js'
import {turns} from './cordage.js'
import {seeded} from '../shared/rules.js'
import {craft} from '../shared/traffic.js'
// The boats of the people who live here. Each comes in two cuts: one to look
// down into from the rail, and one of a few hundred triangles for the distance.
// The bow is towards -Z and y=0 is the waterline.
const {sin,cos,PI,abs,min,max,hypot,floor,ceil,round}=Math
const X=[1,0,0],sides=[-1,1]
const linen=[0xeadbbb,0xe2d1ac,0xeee1c4,0xdfcda6],bare=0x9d8468,bark=0xb98a55,ochre=0xb0793a,green=0x46604f,blue=0x4b6473,ox=0x7f3a2c,soot=0x2b2622
export const palette=()=>({...holdPalette(),hull:yard().hull,deck:yard().deck,gilt:yard().gilt})

// ---- Sails ------------------------------------------------------------------
// A sheet of cloth from its rim: at(u,v) is where the flat cloth lies, u along
// the foot and v up it, and it bellies to +X. Both faces, sewn in cloths.
function cloth(b,at,{n=9,m=8,belly=.4,seams=1,stripe=null,reef=true,shade=1}={}){
 const grid=[],norms=[],W=n+1
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/m,p=at(u,v),k=belly*sin(PI*min(1,u*.96+.02))**.8*sin(PI*(.08+.9*v));grid.push([p[0]+k+.018*sin(u*19+v*5),p[1]-.02*sin(PI*u),p[2]])}
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const g=(x,y)=>grid[max(0,min(m,y))*W+max(0,min(n,x))],a=add(g(i+1,j),g(i-1,j),-1),c=add(g(i,j+1),g(i,j-1),-1),N=norm([a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]);norms.push(N[0]<0?N.map(v=>-v):N)
 }
 for(const f of sides)for(let i=0;i<n;i++)band(b,'canvas',m,(j,e)=>{const k=j*W+i+e;return [add(grid[k],norms[k],f*.004),norms[k].map(v=>v*f),(i+e)*.21*seams,j/m*1.5,stripe&&stripe(i,j)||linen[(i*seams|0)%4],shade*(e?.94:1)*(f<0?.86:1)]})
 const rim=(F,r=.011)=>b.cord(Array.from({length:11},(_,i)=>F(i/10)),r,cream,5),p=(u,v)=>{const i=u*n,j=v*m,a=floor(min(n-1e-6,i)),c=floor(min(m-1e-6,j));return mix(mix(grid[c*W+a],grid[c*W+a+1],i-a),mix(grid[(c+1)*W+a],grid[(c+1)*W+a+1],i-a),j-c)}
 rim(t=>p(t,0));rim(t=>p(1,t));rim(t=>p(t,1));rim(t=>p(0,t))
 if(reef)for(const v of [.24,.4])for(let i=1;i<n;i++){const q=p(i/n,v);b.cord([add(q,[.03,.02,0]),add(q,[.05,-.16,.02])],.006,cream,4)}
 return p
}
// Four-sided, on a gaff and a boom, let out a little to +X.
function gaff(b,{z,foot,luff,boom,gaff:G,rise,out=.3,belly=.42,r=.05,...o}){
 const s=sin(out),c=cos(out),tack=[.02,foot,z+.09],throat=[.02,foot+luff,z+.09],clew=[s*boom,foot+.12,z+.09+c*boom],peak=[s*1.25*G,foot+luff+rise,z+.09+c*G]
 const at=(u,v)=>mix(mix(tack,clew,u),mix(throat,peak,u),v)
 cloth(b,at,{belly,...o})
 b.tube('oak',oiled,[[0,foot-.03,z],[s*boom*.5,foot+.01,z+c*boom*.5],[s*(boom+.25),foot+.1,z+c*(boom+.25)]],t=>r*(1.1-.25*t),9)
 b.tube('oak',oiled,[[0,foot+luff+.02,z],mix(throat,peak,.5),mix(throat,peak,1.05)].map(p=>add(p,[-.02,.03,0])),t=>r*(1-.35*t),9)
 // Laced to the gaff, and hoops on the mast.
 const N=norm(add(peak,throat,-1));for(let i=1;i<9;i++)b.cord(ringed(mix(throat,peak,i/9),N,r*1.1,.007,1),.007,cream,4)
 for(let i=0;i<=5;i++)b.cord(turns(0,foot+.12+(luff-.2)*i/5,z,r*1.75,.011,1),.012,honey,5)
 b.cord([[clew[0]*.96,foot+.02,clew[2]-.1],[clew[0]*.4,o.deck??.6,clew[2]+.1]],.012,cream,5)
 return {tack,throat,clew,peak}
}
function jib(b,{bow,head,clew,belly=.24,...o}){
 const at=(u,v)=>mix(mix(bow,clew,u),head,v*.985)
 cloth(b,at,{n:6,m:8,belly,reef:false,...o});b.cord([bow,head],.013,tarred,5);b.cord([clew,[clew[0]*.6,o.deck??.6,clew[2]+.9]],.01,cream,4)
}
// Square, before the wind, hung from one spar.
function square(b,{z,y,w,h,belly=.7,stripe},yard=b){
 yard.tube('oak',oiled,[[-w/2-.25,y,z],[0,y+.05,z],[w/2+.25,y,z]],t=>.065*(1-.4*abs(2*t-1)),9)
 const n=9,m=7,g=(i,j)=>{const u=i/n,v=j/m;return [(u-.5)*w*(1+.06*v),y-.07-h*v,z-.09-belly*sin(PI*v*.92+.12)*sin(PI*(.1+.8*u))]}
 const N=(i,j)=>{const a=add(g(min(n,i+1),j),g(max(0,i-1),j),-1),c=add(g(i,min(m,j+1)),g(i,max(0,j-1)),-1),q=norm([a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]);return q[2]>0?q.map(v=>-v):q}
 for(const f of sides)for(let i=0;i<n;i++)band(b,'canvas',m,(j,e)=>{const q=N(i+e,j);return [add(g(i+e,j),q,f*.004),q.map(v=>v*f),(i+e)*.24,j/m*1.4,stripe?.(i,j)||linen[i%4],f<0?.84:1]})
 for(let i=0;i<=n;i++)yard.cord(ringed([(i/n-.5)*w,y+.03,z],X,.075,.007,1),.007,cream,4)
 for(const e of [0,n]){b.cord(Array.from({length:m+1},(_,j)=>g(e,j)),.012,cream,5);const c=g(e,m);if(b===yard)b.cord([c,[c[0]*.96,.9,z+2.6]],.012,cream,5)}
 b.cord(Array.from({length:n+1},(_,i)=>g(i,m)),.012,cream,5)
}
const stay=(b,a,c,r=.012)=>b.cord([a,c],r,tarred,5)
// An awning over hoops, striped or plain.
function awning(b,{x,from,to,low,high,dye,over=.12}){
 const n=12,m=12,p=(i,j)=>{const u=i/n,q=PI*(.02+.96*j/m),k=abs(sin(u*PI*4));return [x*cos(q)*(1-.015*k),low+(high-low)*sin(q)**.8-.05*k*sin(q),from-over+(to-from+2*over)*u]}
 for(const f of sides)for(let i=0;i<n;i++)band(b,'canvas',m,(j,e)=>{const a=p(i+e,j),q=PI*(.02+.96*j/m);return [[a[0],a[1]+f*.006,a[2]],norm([cos(q)*f,sin(q)*f,0]),(i+e)*.2,j/m*1.6,i%2?dye:cream,f<0?.66:1]})
 for(let i=0;i<=4;i++){const z=from+(to-from)*i/4;b.tube('oak',honey,Array.from({length:13},(_,j)=>{const q=PI*j/12;return [x*.985*cos(q),low+(high-low)*sin(q)**.8-.03,z]}),.016,6);for(const e of sides)b.tube('oak',honey,[[e*x*.985,low-.6,z],[e*x*.985,low,z]],.016,6)}
}
const staff=(b,x,y,z,h=1.5)=>{b.tube('oak',oiled,[[x,y,z],[x,y+h,z]],.021,7);b.tube('plain',iron,[[x,y+h-.02,z],[x+.02,y+h+.05,z+.06],[x,y+h+.03,z+.13]],.009,6);b.lamp(x,y+h+.02,z+.13,.72,{glow:0});return [x,y+h-.27,z+.13]}
const sweepOar=(b,x,y,z,out=1)=>oar(b,[x*.35,y+.72,z-1.5],[x*1.1+.5*out,-.5,z+3.2],{r:.032,wide:.15})

// ---- Hulls ------------------------------------------------------------------
// A canoe of birch bark: seams of black gum, cedar inside, the ends turned up.
function birch(b,L,B){
 const half=L/2,n=26,rows=6,wide=t=>B/2*max(0,1-abs(t)**2.7)**.7,sheer=t=>.36+.62*abs(t)**5.5+.05*t*t,base=t=>-.2+.42*abs(t)**7
 const at=(side,t,u,pad=0)=>{const w=wide(t)*sin(u*1.42)**.5;return [side*max(0,w+pad),base(t)+(sheer(t)-base(t))*u,half*t*(1-.05*(1-u)*t**6+.02*abs(t)**9*u)]}
 for(const side of sides)for(let j=0;j<rows;j++){
  const u=j/rows,v=(j+1)/rows
  for(const inner of [0,1])band(b,'plain',n,(i,e)=>{
   const t=-1+2*i/n,p=at(side,t,e?v:u,inner?-.016:0),q=(e?v:u)*1.42,s=inner?-1:1,patch=.86+.2*hash(floor(i/3),side*2+j*.3+inner*9)
   return [p,norm([side*s*(.35+.65*sin(q)),-s*cos(q)*.8,.25*t*s]),i/3,j/3,inner?0xc99b62:[bark,0xc49a68,0xad7c49][floor(hash(floor(i/4),side)*3)],patch*(inner?.62+.3*v:.9)]
  })
 }
 // Gum on the seams, spruce root round the rim, ribs and thwarts of cedar.
 for(const side of sides){
  for(let k=0;k<7;k++){const t=-.78+k*.26;b.tube('plain',soot,[.2,.45,.7,.96].map(u=>at(side,t+.01*sin(u*9),u,.006)),.012,5)}
  b.tube('plain',soot,Array.from({length:19},(_,i)=>at(side,-.92+1.84*i/18,.55+.02*sin(i),.006)),.009,5)
  moulding(b,'oak',honey,Array.from({length:23},(_,i)=>at(side,-.97+1.94*i/22,1,0)),[side,0,0],[[-.022,-.018],[.022,-.018],[.022,.018],[-.022,.018]],{ends:false})
  for(let i=0;i<34;i++){const t=-.9+1.8*i/33,p=at(side,t,1);b.cord(ringed(p,[0,0,1],.027,.008,1),.007,cream,4)}
 }
 for(let i=0;i<22;i++){const t=-.8+1.6*i/21;moulding(b,'oak',i%2?honey:bare,[...[.96,.6,.3].map(u=>at(-1,t,u,-.022)),[0,base(t)+.02,half*t],...[.3,.6,.96].map(u=>at(1,t,u,-.022))],[0,1,0],[[-.004,-.026],[.008,-.026],[.008,.026],[-.004,.026]],{up:[0,0,1],ends:false})}
 for(let k=0;k<6;k++){const t=-.62+k*.25,w=wide(t)-.02;moulding(b,'oak',oiled,[[-w,.3,half*t],[0,.29,half*t],[w,.3,half*t]],[0,0,1],[[-.06,-.012],[.06,-.012],[.06,.012],[-.06,.012]])}
 // Slats over the ribs, clear of what gets in.
 for(let k=-3;k<3;k++)band(b,'deck',14,(i,e)=>{const t=-.82+1.64*i/14,w=max(.01,wide(t)*.84),x=max(-w,min(w,(k+e)*.17+(e?-.012:.012)));return [[x,.07,half*t],[0,1,0],half*t/1.8+hash(k),(floor(hash(k,5)*13)+.07+.86*e)/13,honey,.62+.3*hash(k,2)]})
 for(const e of sides){b.tube('oak',dark,[[0,base(e*.96)+.05,e*half*.95],[0,.5,e*half*.985],[0,sheer(1)+.05,e*half*1.0],[0,sheer(1)+.02,e*half*.93]],.024,7)
  // A painted rosette on each cheek of the bow.
  for(const s of sides){const p=at(s,e*.86,.72,.012),N=norm([s,.05,e*.32]),u=norm([-N[2],0,N[0]]);for(const [r,c,k] of [[.13,0xefe3c6,0],[.095,ox,.003],[.05,0xefe3c6,.006]]){const m=b.vertex('plain',c,add(p,N,k),N,0,0,1);let l;for(let i=0;i<=14;i++){const a=i/14*2*PI,q=b.vertex('plain',c,add(add(add(p,N,k),u,r*cos(a)),[0,1,0],r*sin(a)),N,0,0,1);if(i)s>0===(e>0)||true?(b.link('plain',m,l,q),b.link('plain',m,q,l)):0;l=q}}}}
 return {sheer,wide,half}
}
// A flat-bottomed scow with raked ends and a deck to put things on.
function scow(b,L,B,{F=.86,paint=green,deck=.62}={}){
 const h=L/2,w=B/2,rake=1.5,D=.55,strakes=6
 for(const s of sides)for(let j=0;j<strakes;j++){const y0=-D+(D+F)*j/strakes,y1=-D+(D+F)*(j+1)/strakes,e0=h-rake*max(0,1-(y0+D)/(D+.25)),e1=h-rake*max(0,1-(y1+D)/(D+.25)),N=9
  band(b,'hull',N,(i,e)=>{const z=(-1+2*i/N)*(e?e1:e0);return [[s*(w+.012*(1-e)),e?y1:y0,z],[s,.06,0],z/1.8+hash(j,s),(j*5%13+.06+.88*e)/13,y1<.06?pitch:j===strakes-1?paint:grain[(j*2+(s>0?1:0))%5],e?1:.86]})
  band(b,'hull',N,(i,e)=>{const z=(-1+2*i/N)*(e?e1:e0);return y1<deck?[[s*(w-.07),deck,z],[-s,0,0],0,0,bare,.5]:[[s*(w-.07),e?y1:max(deck,y0),z],[-s,0,0],z/1.8,(j+.5*e)/13,bare,.7]})
  for(const f of sides)band(b,'hull',4,(i,e)=>[[(-1+i/2)*w,e?y1:y0,f*(e?e1:e0)],[0,-.15,f],(-1+i/2)*w/1.8,(j*3%13+.06+.88*e)/13,y1<.06?pitch:j===strakes-1?paint:grain[(j*3)%5],e?1:.86])
 }
 const planks=round(B/.24);for(let i=0;i<planks;i++){const x0=-w+.07+(B-.14)*i/planks,x1=-w+.07+(B-.14)*(i+1)/planks,row=floor(hash(i,3)*13);band(b,'deck',6,(j,e)=>[[e?x1-.006:x0+.006,deck+.004*hash(i,8),-h+.05+(L-.1)*j/6],[0,1,0],j*L/6/1.8+hash(i),(row+.07+.86*e)/13,honey,.6+.26*hash(i,5)])}
 for(const s of sides){moulding(b,'oak',dark,[[s*w,F,-h],[s*w,F,0],[s*w,F,h]],[s,0,0],[[-.09,-.03],[.05,-.03],[.05,.045],[-.09,.045]]);b.beam('oak',dark,[s*(w+.03),.2,-h+.5],[s*(w+.03),.2,h-.5],.07,.12)
  for(let i=0;i<4;i++)b.box('oak',dark,s*(w-.09),F-.02,-h+1.4+i*(L-2.8)/3,.13,.34,.13)}
 for(const f of sides)moulding(b,'oak',dark,[[-w,F,f*h],[0,F,f*h],[w,F,f*h]],[0,0,f],[[-.09,-.03],[.06,-.03],[.06,.045],[-.09,.045]])
 return {deck,w,h,F}
}
// A hutch to sleep in, with a door, a window and a pipe.
function hutch(b,x,y,z,w,d,h,{paint=green,pipe=true,roof=ox}={}){
 const W=w/2,D=d/2;for(const [ax,az,bx,bz,nx,nz] of [[-W,D,W,D,0,1],[W,-D,-W,-D,0,-1],[W,D,W,-D,1,0],[-W,-D,-W,D,-1,0]]){const L=hypot(bx-ax,bz-az),n=round(L/.2);for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,p=q=>[x+ax+(bx-ax)*q+nx*.012*hash(i,nx+nz*3),0,z+az+(bz-az)*q+nz*.012*hash(i,nx*2+nz)];const a=p(s),c=p(t-.012);b.face('oak',paint,[a[0],y,a[2]],[c[0],y,c[2]],[c[0],y+h,c[2]],[a[0],y+h,a[2]],.78+.3*hash(i,nz+7))}
  b.face('plain',0x15100c,[x+ax,y,z+az],[x+bx,y,z+bz],[x+bx,y+h,z+bz],[x+ax,y+h,z+az],1)}
 // A low rounded roof of tarred canvas.
 band(b,'canvas',10,(i,e)=>{const q=-1+i/5;return [[x+q*(W+.12),y+h+.26*(1-q*q),z+(e?1:-1)*(D+.14)],norm([q*.5,1,0]),i*.16,e*d*.5,roof,.9]})
 for(const f of sides)band(b,'oak',10,(i,e)=>{const q=-1+i/5;return [[x+q*(W+.12),y+h+.26*(1-q*q)*e-.02*(1-e),z+f*(D+.14)],[0,0,f],q,e*.2,dark,.8]})
 b.box('plain',0x1a130d,x-.12,y+.02,z-D-.012,.6,h-.2,.03);b.box('oak',honey,x-.12,y+.04,z-D-.03,.52,h-.3,.03);b.box('plain',iron,x+.06,y+h*.45,z-D-.055,.04,.07,.03)
 for(const s of sides){b.box('oak',cream,x+s*(W+.02),y+h*.38,z+.1,.03,.42,.5);b.box('plain',0x33261a,x+s*(W+.034),y+h*.38+.05,z+.1,.02,.32,.4)}
 if(!pipe)return null
 lathe(b,'plain',0x3a3634,x+W*.5,y+h+.1,z+D*.5,[[.065,0],[.065,.75],[.1,.76],[.1,.8],[0,.9]],10);return [x+W*.5,y+h+.95,z+D*.5]
}
const stack=(b,x,y,z,w,h,d,colour=0xc7a06a,m='deck')=>{const n=ceil(h/.09);for(let j=0;j<n;j++)for(let i=0;i<ceil(w/.26);i++)b.box(m,colour,x-w/2+.13+i*.26,y+j*.09,z+(hash(i,j)-.5)*.22,.235,.078,d*(.93+.07*hash(j,i)),.72+.4*hash(i*3,j))}

// ---- The boats --------------------------------------------------------------
// Crew: who, where, which way they look (0 is ahead), and what they are at
// under way and stopped. hands: which oar or paddle goes with them.
const sit=(as,x,y,z,a=0,o={})=>({as,x,y,z,a,go:'sit',stop:'sit',...o}),stand=(as,x,y,z,a,go,stop=go,o={})=>({as,x,y,z,a,go,stop,...o})
const guests=['goodwife','docker','elder','maid','clerk','crone','sailor','priest','smith']
const kinds={
 yawl(b,v){
  yawl({dye:[ox,blue,ochre,green][v%4],trim:[cream,0x3c4a45,ox,cream][v%4]},b)
  b.put('netheap',.1,.14,1.0,v,.8);b.put('fishbasket',-.42,.14,1.6,v*2,.62);b.put('herring',-.4,.24,1.58,.4,1);b.put('herring',-.45,.25,1.63,.9,1);b.put('coil',.12,.14,-2.5,1,.55);b.put('bucket',-.52,.14,.62,2,.72);b.put('keg',.5,.14,-1.5,v,.42)
  return {crew:[sit('sailor',.3,.06,2.75),stand('docker',-.38,.13,.3,1.4,'sit','heave',{dy:-.05}),stand('deckhand',.4,.13,-1.3,-1.2,'gaze','mend')],lamp:staff(b,-.34,.2,3.3,1.5),net:true}
 },
 skiff(b,v){
  openBoat(b,{L:4.84,B:1.62,D:.3,F:.52,rise:.36,strakes:7,paint:[blue,ox,green,cream][v%4],trim:[cream,ochre][v%2],floor:.1,ribs:.4,head:.24,bench:[[-.5,.36],[.02,.36,.27],[.52,.36]],rowing:[-.16]})
  b.put('coil',.02,.11,-1.92,1,.4);v%2?b.put('basket',.3,.11,.75,v,1.0):b.put('sack',.24,.11,.7,v,.46);if(v%3===0)b.put('dog',-.12,.11,.62,2.7,.8)
  return {crew:[stand('sailor',0,0,-1.2,PI,'row','sit',{oars:'pair',pin:[.83,.6,-.39],dy:-.05}),sit(v%2?'goodwife':'maid',.02,-.05,1.27,0,{talk:1})]}
 },
 punt(b,v){
  openBoat(b,{L:4.3,B:1.34,D:.22,F:.42,rise:.16,stern:.72,strakes:5,paint:[ochre,green,blue][v%3],trim:0,floor:.08,ribs:.46,head:.12,bench:[[-.42,.32],[.42,.33,.3]],rowing:[]})
  b.put('fishbasket',-.24,.09,.1,v,.6);b.put('bucket',.32,.09,-.2,1,.66);b.put('coil',0,.09,-1.5,0,.4);if(v%3===1)b.put('dog',.04,.09,-.95,PI*.9,.86);oar(b,[-.42,.44,-1.4],[-.36,.44,1.4])
  return {crew:[stand(['elder','docker','sailor','crone'][v%4],0,-.08,.92,[1.25,-1.25,.9][v%3],'dangle','dangle',{prop:'rod'})],lamp:v%2?staff(b,.3,.1,1.7,1.0):null}
 },
 canoe(b,v){
  birch(b,craft.canoe.L,craft.canoe.B);const crew=[]
  for(let i=0;i<6;i++){const z=-3.35+i*1.12;crew.push(stand(['sailor','docker','deckhand','sailor','docker','sailor'][(i+v)%6],0,-.1,z,0,i%2?'paddle':'paddler','sit',{oars:'paddle',side:i%2?1:-1}))}
  crew.push(stand('elder',0,.07,3.95,0,'steer','gaze',{oars:'paddle',side:1}))
  b.put('case',0,.05,-.05,0,.42);for(const [n,x,z,s] of [['sack',.2,.45,.5],['sack',-.2,.5,.5],['bedroll',.05,2.55,.8],['keg',-.12,2.9,.36],['sack',.14,-1.65,.45]])b.put(n,x,.05,z,z*7,s)
  return {crew,sing:v===0}
 },
 barge(b,v){
  if(v==='gral'){
   const sea=0x195459,bone=0xd6caa2,gold=0xc28b42
   scow(b,17,4.9,{paint:sea})
   hutch(b,0,.62,4.4,3.14,3.05,1.58,{paint:sea,pipe:false,roof:0x273b40})
   for(const s of sides){
    const x=s*2.27
    b.tube('oak',sea,[[x,.72,-8],[x,1.46,-8.34],[x,2,-8.87],[x*.91,2.35,-9.11]],u=>.23-.208*u,8)
    b.tube('brass',gold,[[x,.98,-8.13],[x,1.16,-8.2]],.205,8)
    b.round('fire',0x6aeac8,x,1.17,-8.23,.203,.31,.15)
    b.round('brass',gold,x,1.48,-8.36,.185,.09,.154)
    for(let i=0;i<9;i++){
     const z=i*1.76-7
     b.tube('oak',sea,[[x,.66,z],[x,1.22,z],[x*.94,1.54,z+.42]],u=>.108-.083*u,7)
     b.tube('brass',gold,[[s*2.5,.21,z-.79],[s*2.5,.69,z],[s*2.5,.21,z+.79]],.035,6)
    }
    b.cord([[x,1.2,-7],[x,1.2,7.08]],.067,bone,7)
    for(let i=0;i<3;i++){
     const z=i*1.4+3
     b.tube('oak',bone,[[s*1.63,.61,z],[s*1.78,2.41,z],[s*.68,2.67,z],[0,3.25,z+.28]],t=>.119-.092*t,8)
    }
   }
   for(const z of [-3,0]){
    const u=b.at(0,.61,z)
    u.tube('oak',sea,[[-2,0,0],[-2,1.38,0],[0,1.87,0],[2,1.38,0],[2,0,0]],.12,8)
    for(let i=-3;i<=3;i++){
     const h=1.76-.123*abs(i)
     u.cord([[i*.49,h,0],[i*.49,h-.42,0]],.018)
     u.facets('brass',gold,i*.49,h-.74,0,.145,.32,.069,9)
    }
   }
   sweepOar(b,.6,.87,7.6)
   return {crew:[]}
  }
  const own=v>3?v-4:-1;if(own>=0)v=own
  const o=scow(b,17,4.9,{paint:own>=0?ox:[green,ox,blue,ochre][v%4]}),d=o.deck,smoke=hutch(b,.2,d,5.2,2.6,2.5,1.55,{paint:[0x8a9a7c,0xa9815c,0x7f8f96][v%3],roof:[ox,0x4d4a44][v%2]})
  const mz=-2.2,sail=own>=0?new Mason():b;pole(b,mz,d,9.2,.13);square(sail,{z:mz-.18,y:8.5,w:5.6,h:5.1,stripe:own>=0?i=>i%4===1||i%4===2?ox:0:v%2?i=>i%3===1?[ox,blue][v%2]:0:null},b);for(const e of sides)stay(b,[e*.05,8.8,mz],[e*2.3,o.F,mz+1.5]);stay(b,[0,8.9,mz],[0,o.F,-8.3])
  // One's own carries what was really put aboard her: nothing, half of it or all of it.
  if(own>=0){
   const what=own>>1,full=own&1
   if(what===1)for(const e of sides)stack(b,e*1.15,d,.8,1.9,full?.95:.45,4.7,e<0?0xb58c5c:undefined)
   else if(what===2)for(let i=0;i<(full?16:8);i++){const x=-1.7+(i%4)*1.1,z=-.8+floor(i/4)*1.05;b.put(['sack','barrel','sack','crate'][(i+floor(i/4))%4],x,d,z,i*2,.95)}
   else if(what===3)for(let i=0;i<(full?36:18);i++)b.box('stone',[0xa7a096,0x928b80,0xb6ab9b][i%3],-1.5+(i%6)*.6,d+floor(i/18)*.46,-.8+floor(i%18/6)*1.4,.56,.44,1.3,.9)
   else if(what===4)for(let i=0;i<(full?12:6);i++)b.put('crate',-1.5+(i%3)*1.5,d+floor(i/6)*.68,-.6+floor(i%6/3)*1.3,(i*7%5-2)*.08,.95)
   b.put('coil',0,d,-6.6,1,1);b.put('coil',.9,d,3.3,2,.8)
  }
  else if(v%4===0){stack(b,-1.15,d,.9,1.9,.9,4.6);stack(b,1.15,d,.7,1.9,.7,4.8,0xb58c5c);b.put('coil',0,d,-6.6,1,1)}
  else if(v%4===1)for(let i=0;i<14;i++){const x=-1.7+(i%4)*1.1,z=-.6+floor(i/4)*1.02;b.put(i%5===4?'crate':'barrel',x,d,z,i*2,.95)}
  else if(v%4===2){for(let i=0;i<9;i++)b.put('hay',-1.35+(i%3)*1.3,d+(i>5?.0:0),-.3+floor(i/3)*1.35,i,1);b.put('goose',.4,d,-4.3,2,1);b.put('goose',-.5,d,-4.7,4,1)}
  else{for(let i=0;i<30;i++)b.box('stone',[0xa35c43,0x96523c,0xb06a4d][i%3],-1.5+(i%6)*.6,d+floor(i/12)*.46,-.6+floor(i%12/6)*1.5,.56,.44,1.35,.9)}
  b.put('barrel',-1.9,d,-5.2,1,.9);b.put('crate',1.7,d,-5.4,.3,.8);b.put('bucket',1.6,d,3.4,0,.8)
  // Somebody's washing.
  b.cord([[-2.1,d+2.3,3.7],[0,d+2.12,3.6],[2.1,d+2.3,3.7]],.008,cream,4);for(const e of sides)b.tube('oak',honey,[[e*2.1,d,3.7],[e*2.1,d+2.35,3.7]],.025,6)
  ;[[-1.5,.5,.62,0xd9cdb2],[-.7,.42,.8,0x7f97a3],[.2,.7,.5,0xe6dac0],[1.2,.45,.7,0xb0715a]].forEach(([x,w,h,c],i)=>{for(const f of sides)band(b,'canvas',3,(j,e)=>[[x+(e-.5)*w,d+2.13-h*j/3,3.62+.05*sin(j+i)*j/3],[0,0,f],e*.3,j*.2,c,1])})
  sweepOar(b,.6,d+.25,7.6)
  return {parts:own>=0?{square:sail}:null,crew:[stand('docker',.75,d,7.05,0,'lean','idle'),sit('sailor',-1.2,d-.02,-5.0,.4,{}),stand('goodwife',-1.75,d,4.6,-1.5,'stir','stir'),stand('docker',1.4,d,-7.4,.2,'gaze','angle')],lamp:staff(b,-2.1,d,8.1,1.6),smoke}
 },
 raft(b,v){
  // Four cribs of squared and round logs, pinned with cross timbers.
  const r=seeded(v+9),L=27,B=10;for(let c=0;c<4;c++){const z=-10.1+c*6.75;for(let i=0;i<19;i++){const x=-B/2+.28+i*.525,w=.275+.045*r();trunk(b,[x,.04+.05*r(),z-3.3+r()*.3],[x+(r()-.5)*.08,.04+.05*r(),z+3.3-r()*.3],w,r,{peeled:i%4===0})}
   for(const q of [-2.5,0,2.5]){trunk(b,[-B/2,.36,z+q],[B/2,.36,z+q],.12,r,{peeled:true});for(let i=0;i<7;i++)b.cord(ringed([-4.4+i*1.47,.33,z+q],[1,0,0],.17,.02,2),.02,tarred,5)}}
  // Boards to walk on, a sand hearth, two tents and a stack of oars.
  for(let i=0;i<7;i++)b.box('deck',honey,-1.6+i*.53,.44,1.2,.5,.06,9.4,.7+.3*r())
  b.box('oak',dark,0,.5,-.6,2.1,.22,2.1,.8);b.box('plain',0xb49a6c,0,.66,-.6,1.86,.09,1.86,.9);b.put('cauldron',0,.86,-.6,0,.95);for(const e of sides)b.tube('oak',dark,[[e*.95,.6,-.6],[e*.12,2.1,-.6]],.035,6);b.cord([[0,2.05,-.6],[0,1.25,-.6]],.012,soot,5);b.put('woodpile',1.9,.5,-1.6,1.5,.6)
  const tent=(x,z,w,d,h,c)=>{for(const s of sides)for(const f of sides)band(b,'canvas',5,(i,e)=>[[x+s*(e?0:w/2),.5+(e?h:0)-.07*sin(PI*i/5)*e,z-d/2+d*i/5],norm([s*h*f,w/2*f,0]),i*.3,e*.8,c,f<0?.62:1]);for(const f of sides){b.tube('oak',honey,[[x,.5,z+f*d/2],[x,.62+h,z+f*(d/2+.02)]],.03,6);for(const s of [f])band(b,'canvas',2,(i,e)=>[[x-w/2*(1-e)*(1-.0*i)+(i/2)*w*(1-e),.5+e*h*.99,z+s*(d/2-.03)],[0,0,s],i*.3,e*.8,c,.8])}b.tube('oak',honey,[[x,.5+h,z-d/2-.15],[x,.5+h,z+d/2+.15]],.03,6)}
  tent(-2.7,3.6,2.4,3.1,1.65,cream);tent(2.6,4.1,2.4,2.9,1.6,0xc9b48a);b.put('chest',-1.1,.5,4.9,.3,.7);b.put('barrel',3.9,.5,1.2,0,.85);b.put('sack',-3.8,.5,1.4,1,.7);b.put('axe',-1.2,.5,-2.9,1,1);b.put('stool',1.3,.5,.5,1,.9);b.put('bedroll',-1.6,.5,2.5,.2,.9)
  const mz=-5;pole(b,mz,.4,7.6,.12);square(b,{z:mz-.16,y:6.9,w:5,h:4.3,belly:.8});for(const e of sides)stay(b,[e*.05,7.2,mz],[e*4.4,.45,mz+2])
  const posts=[];for(const [z,f] of [[-13,-1],[13,1]])for(const x of [-2.4,2.4]){b.box('oak',dark,x,.8,z,.24,1.1,.24);posts.push([x,z,f])}
  return {crew:[...posts.slice(0,4).map(([x,z,f],i)=>i===1?null:stand(['docker','sailor','docker','deckhand'][i],x,.47,z-f*2.35,f<0?0:PI,'heave','idle',{oars:'sweep',pin:[x,1.32,z],f})).filter(Boolean),stand('cook',.95,.5,-.35,1.7,'stir','stir'),sit('docker',1.32,.5,.5,2.6)],lamp:staff(b,.9,.45,2.0,1.7),fire:[0,.72,-.6],smoke:[0,1.4,-.6]}
 },
 racer(b,v){
  const o=openBoat(b,{L:6.4,B:1.98,D:.4,F:.56,rise:.3,stern:.6,strakes:7,paint:[ox,blue,ochre,green][v%4],trim:cream,floor:.12,ribs:.45,head:.18,bench:[[-.1,.36,.24]]}),z=-.7
  pole(b,z,.1,7.6,.07);b.tube('oak',oiled,[[0,.62,-2.7],[0,.78,-4.35]],t=>.05-.02*t,8)
  const dye=[ox,blue,ochre,0x3d5a45][v%4],mark=(i,j)=>j>2&&j<5?dye:0
  gaff(b,{z,foot:.95,luff:4.1,boom:3.7,gaff:3,rise:2.1,out:.42,belly:.55,r:.042,stripe:mark,deck:.5});jib(b,{bow:[0,.85,-4.2],head:[.02,6.6,z-.08],clew:[.5,1.0,-.75],belly:.34,deck:.5})
  for(const e of sides){const q=o.at(e,-.02,1,-.02);stay(b,[e*.04,7.1,z],[q[0],q[1]+.03,q[2]])}stay(b,[0,7.3,z],[0,.8,-4.3])
  b.box('hull',dark,0,-.1,3.28,.05,.8,.36);b.tube('oak',honey,[[0,.72,3.2],[-.35,.8,1.9]],.02,6)
  return {crew:[sit('sailor',-.72,.12,1.45,-1.1,{lean:1}),sit(v%2?'deckhand':'docker',-.74,.1,.25,-1.3,{lean:1})]}
 },
 pedlar(b,v){
  const o=openBoat(b,{L:9.4,B:3.1,D:.45,F:.8,rise:.42,strakes:8,paint:[ochre,blue][v%2],trim:ox,floor:.16,ribs:.5,head:.3,bench:[[-.72,.5,.3],[.72,.5,.3]]})
  awning(b,{x:1.32,from:-1.9,to:2.3,low:1.75,high:2.55,dye:[ox,green][v%2]});const m=b
  // Shelves down one side, a counter down the other.
  for(let j=0;j<3;j++)m.box('oak',bare,-1.02,.5+j*.42,.2,.34,.035,3.7);for(const z of [-1.6,.2,2])m.box('oak',dark,-1.18,.16,z,.05,1.5,.06)
  m.box('oak',bare,1.0,.86,.2,.5,.05,3.7);m.box('oak',dark,1.18,.2,.2,.05,.66,3.6);for(let i=0;i<9;i++)m.box('canvas',i%2?ox:cream,1.27,.36,-1.42+i*.4,.012,.5,.4)
  const goods=['jar','pitcher','jug','amphora','pot','stockpot','pewter','vase','books','lantern','bottle','cheese','loaf','candlestick'],r=seeded(v+3)
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)m.put(goods[floor(r()*goods.length)],-1.0,.53+j*.42,-1.45+i*.47,r()*6,.8+r()*.2)
  ;[['apples',-1.3],['cheese',-.75],['loaf',-.3],['pie',.1],['cabbage',.55],['pumpkin',1.05],['ham',1.55],['onions',1.85]].forEach(([n,z],i)=>m.put(n,1.0,.89,z,i,.85))
  for(let i=0;i<5;i++)m.put(['lantern','pan','basket','onions','coil'][i],.9-(i%2)*.1,1.62,-1.5+i*.85,i,.6)
  m.put('crate',-.2,.16,-2.6,.2,.75);m.put('barrel',.45,.16,-3.0,1,.62);m.put('sack',-.4,.16,-3.2,1,.55);m.put('cat',.2,.52,-3.4,1,1);m.put('bell',1.25,1.5,-2.0,0,.4)
  pole(b,-2.4,.16,4.6,.07);for(const [w,f] of [[1.1,1],[1.1,-1]])band(b,'canvas',5,(i,e)=>[[f*.01,4.5-.5*e*(1-i/5*.7),-2.36+w*i/5],[f,0,0],i*.2,e*.3,i%2?ox:cream,1])
  sweepOar(b,.5,.7,3.6)
  return {crew:[stand('goodwife',.35,.16,.2,-1.5,'idle','browse',{shop:1}),stand('elder',.4,.55,3.5,0,'sit','sit',{dy:-.05})],lamp:staff(b,-.9,.2,-2.0,1.7),shop:true}
 },
 packet(b,v){
  const o=openBoat(b,{L:12.6,B:3.3,D:.6,F:.98,rise:.55,stern:.62,strakes:9,paint:[blue,ox,green][v%3],trim:cream,floor:.2,ribs:.55,head:.34,bench:[[-.56,.62,.34],[-.34,.62,.34],[.02,.62,.34],[.24,.62,.34],[.46,.62,.34]]}),z=-1.35
  pole(b,z,.2,10.2,.11);b.tube('oak',oiled,[[0,1.18,-5.6],[0,1.5,-8.1]],t=>.075-.03*t,9)
  // Her sails are pieces of their own: they come down at every pier.
  const main=new Mason(),fore=new Mason(),stowed=new Mason(),s=sin(.3),c=cos(.3)
  gaff(main,{z,foot:2.35,luff:4.6,boom:5.1,gaff:4,rise:2.3,out:.3,belly:.6,r:.06,deck:1.1,n:11});jib(fore,{bow:[0,1.55,-7.9],head:[.02,9.2,z-.1],clew:[.7,1.75,-1.9],belly:.5,deck:1.1})
  b.tube('oak',oiled,[[0,2.32,z],[s*2.55,2.36,z+c*2.55],[s*5.35,2.45,z+c*5.35]],t=>.064*(1.1-.25*t),9)
  stowed.tube('canvas',linen[0],Array.from({length:13},(_,i)=>{const e=.2+i*.4;return [s*e+.012*sin(i*4.1),2.52+.02*e+.02*sin(i*2.3),z+.09+c*e]}),t=>.05+.12*sin(PI*min(1,.12+t*.86))**.7+.014*sin(t*41),12)
  for(let i=0;i<8;i++){const e=.5+i*.58;stowed.cord(ringed([s*e,2.5+.02*e,z+.09+c*e],[s,.02,c],.176-.012*abs(i-3),.012,1),.012,honey,5)}
  stowed.tube('canvas',linen[2],Array.from({length:9},(_,i)=>[.02*sin(i*3),1.62-.012*i,-7.5+i*.5]),t=>.035+.07*sin(PI*min(1,.1+t*.9))**.8,10)
  for(const e of sides)for(const t of [-.16,.0]){const q=o.at(e,t,1,-.02);stay(b,[e*.05,8.6,z],[q[0],q[1]+.05,q[2]],.014)}stay(b,[0,9.6,z],[0,1.5,-8.05],.014)
  awning(b,{x:1.45,from:2.0,to:4.6,low:1.95,high:2.6,dye:[blue,ox,green][v%3]})
  b.put('chest',-.6,.21,-3.0,.2,.75);b.put('crate',.5,.21,-3.1,1,.7);b.put('barrel',.55,.21,-3.9,1,.62);b.put('sack',-.5,.21,-4.2,2,.6);b.put('basket',.9,.21,-.6,1,1.2);b.put('coil',0,.3,-5.1,1,.6);b.put('handbasket',-1.0,.21,.9,1,1)
  slab(b,'hull',dark,[[.035,-.5,6.0],[.035,-.5,6.65],[.035,1.0,6.6],[.035,1.45,6.36]],.07);b.tube('oak',honey,[[0,1.36,6.45],[.12,1.42,5.1]],.03,7)
  const crew=[stand('captain',.35,.21,5.35,0,'idle','idle'),stand('sailor',-.25,.21,-4.5,.1,'gaze','lean')],seats=[[-.7,-2.12],[.72,-2.1],[-.8,.12],[.1,.12],[.85,.14],[-.6,1.5],[.65,1.52],[-.2,2.9]]
  seats.forEach(([x,q],i)=>{if((i*3+v)%5)crew.push(sit(guests[(i*2+v)%guests.length],x,.23,q,[.3,-.3,.2,-.2,PI,.4][i%6]))})
  return {crew,lamp:staff(b,-.95,.6,5.7,1.6),bell:true,parts:{main,fore,stowed}}
 },
 trader(b,v,quarters){
  const o=openBoat(b,{L:18.5,B:5,D:1.05,F:1.62,rise:.9,stern:.66,strakes:12,paint:[soot,green,ox][v%3],trim:[ochre,cream][v%2],floor:.98,ribs:.6,head:.5,bench:[]})
  if(quarters)return winterKetch(b,o,quarters)
  const y=.99;b.box('oak',dark,0,y+.02,-.6,2.6,.42,3.4,.9);for(let i=0;i<8;i++)b.box('deck',bare,-1.12+i*.32,y+.44,-.6,.29,.06,3.3,.7+.3*hash(i));b.put('coil',-1.7,y,-3.6,1,.9);b.put('barrel',1.5,y,-3.4,1,.9);b.put('barrel',1.75,y,-2.5,2,.9);b.put('crate',-1.6,y,-2.5,.2,.9);b.put('crate',-1.7,y+.68,-2.5,.7,.6);b.put('anchor',.9,y+.12,-6.2,.6,.6,null,1.45);b.put('capstan',0,y,-5.0,0,.8)
  const smoke=hutch(b,0,y,4.3,2.5,2.4,1.25,{paint:0x9a7b56,roof:[0x4d4a44,ox][v%2]})
  const mz=-3.3,nz=6.4;pole(b,mz,y,14.6,.16);pole(b,nz,y,11,.12);b.tube('oak',oiled,[[0,2.35,-8.2],[0,3.1,-12]],t=>.13-.05*t,10)
  gaff(b,{z:mz,foot:y+1.65,luff:7.2,boom:6.6,gaff:5,rise:2.9,out:.3,belly:.75,r:.085,n:12,m:10,deck:1.9});gaff(b,{z:nz,foot:y+1.6,luff:5,boom:3.8,gaff:3,rise:1.9,out:.32,belly:.5,r:.065,deck:1.9})
  jib(b,{bow:[0,3.0,-11.6],head:[.03,13.2,mz-.12],clew:[1.0,2.9,-4.6],belly:.7,deck:2});jib(b,{bow:[0,2.6,-8.6],head:[.03,11.2,mz-.1],clew:[.8,2.7,-3.7],belly:.45,deck:2})
  for(const e of sides)for(const [m,t,h] of [[mz,-.3,12.4],[mz,-.2,12.4],[nz,.76,9.4]]){const q=o.at(e,t,1,-.03);stay(b,[e*.06,h,m],[q[0],q[1]+.08,q[2]],.018)}stay(b,[0,14,mz],[0,3.05,-11.8],.018);stay(b,[0,14.1,mz],[0,10.6,nz],.014)
  slab(b,'hull',dark,[[.05,-.9,9.0],[.05,-.9,9.9],[.05,1.6,9.75],[.05,2.5,9.45]],.1);b.tube('oak',honey,[[0,2.35,9.5],[.1,2.2,7.5]],.04,7)
  return {crew:[stand('captain',.5,y,7.7,0,'idle','tally'),stand('sailor',-1.7,y,-1.1,1.45,'mend','lift'),stand('docker',1.7,y,.6,-1.4,'lean','lift'),stand('sailor',-.8,y,-6.4,0,'gaze','wave'),sit('deckhand',.6,y+.0,-2.05,.3)],lamp:staff(b,-1.3,y+.5,8.6,1.7),smoke}
 }
}
const made=new Map()
// One boat of a sort, made the first time somebody comes near enough to see it.
export function model(k,v,quarters=''){
 const key=k+v+quarters;let m=made.get(key)
 if(!m){
  const b=new Mason(),spec=kinds[k](b,v,quarters),goods=b.goods.splice(0),root=b.finish(palette());root.name=craft[k].name
  for(const [n,p] of Object.entries(spec.parts||{})){const r=p.finish(palette());r.name=n;root.add(r)}
  root.traverse(o=>{if(o.isMesh)o.userData.canvas=o.material===palette().canvas})
  made.set(key,m={root,goods,...spec})
 }
 return m
}
export const variants={yawl:4,skiff:4,punt:3,canoe:2,barge:4,raft:1,racer:4,pedlar:2,packet:3,trader:3}

// ---- From far off -----------------------------------------------------------
// The same boats in a few hundred triangles of plain colour. cloth marks what
// takes the dye of her sails.
export function silhouette(k){
 const c=craft[k],p=[],col=[],cl=[],n=[],o=new T.Color()
 const tri=(a,b,d,hex,w=0)=>{const u=add(b,a,-1),v=add(d,a,-1),N=norm([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);o.set(hex);for(const q of [a,b,d]){p.push(...q);n.push(...N);col.push(o.r,o.g,o.b);cl.push(w)}}
 const quad=(a,b,d,e,hex,w)=>{tri(a,b,d,hex,w);tri(a,d,e,hex,w)}
 const box=(x,y,z,w,h,d,hex)=>{const X0=x-w/2,X1=x+w/2,Z0=z-d/2,Z1=z+d/2,Y=y+h;quad([X0,y,Z1],[X1,y,Z1],[X1,Y,Z1],[X0,Y,Z1],hex);quad([X1,y,Z0],[X0,y,Z0],[X0,Y,Z0],[X1,Y,Z0],hex);quad([X1,y,Z1],[X1,y,Z0],[X1,Y,Z0],[X1,Y,Z1],hex);quad([X0,y,Z0],[X0,y,Z1],[X0,Y,Z1],[X0,Y,Z0],hex);quad([X0,Y,Z1],[X1,Y,Z1],[X1,Y,Z0],[X0,Y,Z0],hex)}
 const hull=(L,B,F,D,{stern=0,rise=.3,side=0x7d5b3f,band:strip=0x3d4a48,floor=.12,inside=0x8f7352}={})=>{
  const N=10,H=L/2,w=t=>B/2*(t<0||!stern?max(0,1-abs(t)**2.25)**.74:1-(1-stern)*t**2.5),y=t=>F+rise*abs(t)**2.4,at=(s,t,q)=>[s*w(t)*(q?1:.8),q>1?y(t):q?y(t)*.62:-D*.6,H*t*(q?1:.95)]
  for(const s of sides)for(let i=0;i<N;i++){const a=-1+2*i/N,b=-1+2*(i+1)/N,f=(g,h,hex)=>s>0?quad(at(s,b,g),at(s,a,g),at(s,a,h),at(s,b,h),hex):quad(at(s,a,g),at(s,b,g),at(s,b,h),at(s,a,h),hex);f(0,1,side);f(1,2,strip)
   quad([0,floor,H*a],[0,floor,H*b],s>0?[w(b)*.93,floor,H*b]:[-w(a)*.93,floor,H*a],s>0?[w(a)*.93,floor,H*a]:[-w(b)*.93,floor,H*b],inside)
   const I=q=>[s*w(q)*.93,floor,H*q],J=q=>[s*w(q)*.96,y(q),H*q];s>0?quad(I(a),I(b),J(b),J(a),inside):quad(I(b),I(a),J(a),J(b),inside)}
  if(stern){const W=w(1);quad([-W*.8,-D*.6,H],[W*.8,-D*.6,H],[W,y(1),H],[-W,y(1),H],strip)}
 }
 const sail=(q,belly=.4)=>{const N=3,at=(i,j)=>{const a=mix(q[0],q[1],i/N),b=mix(q[3],q[2],i/N),r=mix(a,b,j/N);r[0]+=belly*sin(PI*i/N)*sin(PI*(.1+.85*j/N));return r};for(let i=0;i<N;i++)for(let j=0;j<N;j++){const v=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];quad(...v,0xe6d8b8,1);quad(...v.slice().reverse(),0xd2c3a2,1)}}
 const mast=(x,y,z,h,r=.09)=>box(x,y,z,r*2,h,r*2,0x7f6044)
 const soul=(x,y,z,seated,hex=0x5b5a58)=>{const h=seated?.62:1.05,b=seated?.3:.42;if(!seated)box(x,y,z,.28,.75,.2,0x4a4038);box(x,y+(seated?.35:.72),z,.42,h*.62,.28,hex);box(x,y+(seated?.35:.72)+h*.62,z,.2,.27,.22,0xb98d6e)}
 const gaffAt=(z,foot,luff,boom,G,rise,out,belly)=>{const s=sin(out),q=cos(out);sail([[0,foot,z],[s*boom,foot+.1,z+q*boom],[s*1.25*G,foot+luff+rise,z+q*G],[0,foot+luff,z]],belly)}
 const jibAt=(bow,head,clew,belly)=>sail([bow,clew,head,head],belly),dyes=[0x5b5a58,0x7a4b3c,0x55707a,0x8a7a58,0x6b4b5a,0x4d5f4a]
 const crew=list=>list.forEach(([x,y,z,s],i)=>soul(x,y,z,s,dyes[(i*5+k.length)%6]))
 if(k==='yawl'){hull(7.66,2.2,.74,.4,{rise:.52});mast(0,.1,-.78,8);sail([[0,3.2,-4.3],[.5,2.4,1.9],[0,7.45,2.6],[0,5.3,-.9]],.6);crew([[.3,.05,2.75,1],[-.38,.1,.3,1],[.4,.13,-1.3,0]])}
 else if(k==='skiff'){hull(4.84,1.62,.52,.3,{rise:.36,strip:0x4b6473});crew([[0,0,-1.2,1],[0,-.02,1.27,1]])}
 else if(k==='punt'){hull(4.3,1.34,.42,.22,{stern:.72,rise:.16,band:0x8a6a3c});crew([[0,-.05,.92,1]])}
 else if(k==='canoe'){hull(10.4,1.45,.4,.2,{rise:.6,side:bark,band:bark,inside:0x8a6a44});for(let i=0;i<6;i++)soul(0,-.2,-3.35+i*1.12,1,dyes[i]);soul(0,0,3.95,0)}
 else if(k==='barge'){box(0,-.4,0,4.9,1.0,16.2,0x6b4f39);box(0,.6,0,4.95,.24,17,0x46604f);box(.2,.62,5.2,2.6,1.6,2.5,0x8a9a7c);box(.2,2.2,5.2,2.85,.2,2.8,0x5a3a30);mast(0,.62,-2.2,8.6,.12);sail([[-2.9,3.4,-2.9],[2.9,3.4,-2.9],[2.8,8.4,-2.4],[-2.8,8.4,-2.4]],0);box(-1.05,.62,.9,1.8,.95,4.4,0xb58c5c);box(1.15,.62,.7,1.8,.8,4.6,0xa1794b);crew([[.75,.62,7.05,0],[-1.2,.6,-5,1],[-1.75,.62,4.6,0],[1.4,.62,-7.4,0]])}
 else if(k==='raft'){for(let c0=0;c0<4;c0++)for(let i=0;i<9;i++)box(-4.44+i*1.11,-.15,-10.1+c0*6.75,.95,.42,6.3,i%2?0x6d543d:0x82694c);for(const [x,z] of [[-2.7,3.6],[2.6,4.1]]){quad([x-1.2,.4,z+1.5],[x-1.2,.4,z-1.5],[x,2.1,z-1.5],[x,2.1,z+1.5].reverse&&[x,2.1,z+1.5],0xd8c8a4);quad([x+1.2,.4,z-1.5],[x+1.2,.4,z+1.5],[x,2.1,z+1.5],[x,2.1,z-1.5],0xcdbb95);tri([x-1.2,.4,z+1.5],[x+1.2,.4,z+1.5],[x,2.1,z+1.5],0xa99a7a);tri([x+1.2,.4,z-1.5],[x-1.2,.4,z-1.5],[x,2.1,z-1.5],0xa99a7a)}box(0,.5,-.6,2,.3,2,0x4a3c2c);mast(0,.4,-5,7.2,.11);sail([[-2.6,2.7,-5.8],[2.6,2.7,-5.8],[2.5,6.8,-5.2],[-2.5,6.8,-5.2]],0);crew([[-2.4,.45,-10.6,0],[-2.4,.45,10.6,0],[2.4,.45,10.6,0],[.95,.5,-.35,0],[1.3,.5,.5,1]])}
 else if(k==='racer'){hull(6.4,1.98,.56,.4,{stern:.6,strip:0x7f3a2c});mast(0,.1,-.7,7.5,.06);gaffAt(-.7,.95,4.1,3.7,3,2.1,.42,.55);jibAt([0,.85,-4.2],[0,6.6,-.78],[.5,1,-.75],.34);crew([[-.72,.12,1.45,1],[-.74,.1,.25,1]])}
 else if(k==='pedlar'){hull(9.4,3.1,.8,.45,{rise:.42,strip:0xb0793a});for(const s of sides){const q=[[s*1.35,1.75,2.4],[s*1.35,1.75,-2],[0,2.55,-2],[0,2.55,2.4]];quad(...(s>0?q:q.reverse()),s>0?0xb8745f:0xd9c5a0);quad(...(s>0?q.slice().reverse():q.slice().reverse()),0x7a5a48)}box(-1.05,.4,.2,.4,1.1,3.7,0x7d6245);box(1.05,.4,.2,.5,.5,3.7,0x9a7a58);mast(0,.2,-2.4,4.4,.06);crew([[.35,.16,.2,0],[.4,.5,3.5,1]])}
 else if(k==='packet'){hull(12.6,3.3,.98,.6,{stern:.62,rise:.55,strip:0x4b6473,floor:.2});mast(0,.2,-1.35,10,.1);gaffAt(-1.35,2.35,4.6,5.1,4,2.3,.3,.6);jibAt([0,1.55,-7.9],[0,9.2,-1.45],[.7,1.75,-1.9],.5);for(const s of sides){const q=[[s*1.45,1.95,4.7],[s*1.45,1.95,1.9],[0,2.6,1.9],[0,2.6,4.7]];quad(...(s>0?q:q.reverse()),0xa8b0a8)}crew([[.35,.21,5.35,0],[-.9,.21,-4.9,0],[-.7,.2,-2.1,1],[.72,.2,-2.1,1],[-.8,.2,.12,1],[.6,.2,1.5,1]])}
 else{hull(18.5,5,1.62,1.05,{stern:.66,rise:.9,strip:0x2f3a36,floor:1});box(0,1,-.6,2.6,.5,3.4,0x6e5338);box(0,1,4.3,2.5,1.5,2.4,0x9a7b56);mast(0,1,-3.3,13.6,.14);mast(0,1,6.4,10,.11);gaffAt(-3.3,2.65,7.2,6.6,5,2.9,.3,.75);gaffAt(6.4,2.6,5,3.8,3,1.9,.32,.5);jibAt([0,3,-11.6],[0,13.2,-3.4],[1,2.9,-4.6],.7);jibAt([0,2.6,-8.6],[0,11.2,-3.4],[.8,2.7,-3.7],.45);quad([-.08,2.3,-8.2],[.08,2.3,-8.2],[.05,3.1,-12],[-.05,3.1,-12],0x7f6044);crew([[.5,1,7.7,0],[-1.7,1,-1.1,0],[1.7,1,.6,0],[-.8,1,-6.4,0]])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('cloth',new T.Float32BufferAttribute(cl,1));return g
}

// Same ketch, canvas off the spars. A temporary floor covers the cargo
// and cleated planks lead straight to it from either side of the sheet.
function winterKetch(b,o,kind){
 const {half,width}=o
 for(let j=0;j<68;j++){
  const z=-8.55+(j+.5)*.26,w=width(z/half)
  b.box('deck',j%4?bare:0xb89970,0,deck-.09,z,w*2,.09,.253)
  for(const side of sides){
   const x=side*(w-.12)
   if(Math.abs(z-gang)<.9)continue
   b.box('plain',0xd5e4ed,x,deck,z,.22,.04+hash(j)*.055,.28)
  }
 }
 for(const side of sides){
  for(let j=-2;j<=2;j++){
   const z=gang+j*.31
   b.beam('oak',j%2?bare:honey,[side*rail,deck-.05,z],[side*foot,ramp(foot)-.05,z],.11,.3)
  }
  for(let j=0;j<11;j++){
   const u=rail+(j+.4)*(foot-rail)/11
   b.box('oak',bare,side*u,ramp(u),gang,.072,.037,1.55)
   if(j%5===0){
    b.tube('oak',honey,[[side*u,ramp(u)-.18,gang+.78],[side*u,ramp(u)+1.02,gang+.78]],.055)
    if(j===10)b.lamp(side*u,ramp(u)+1.13,gang+.78,.81,{glow:0})
   }
  }
  b.cord([0,.25,.5,.75,1].map(f=>{
   const u=rail+(.4+10*f)*(foot-rail)/11
   return [side*u,ramp(u)+.96-(f===.25||f===.75?.19:0),gang+.78]
  }),.033,cream,7)
  for(const z of [-6.7,-3.3,5.2,7]){
   const x=side*(width(z/half)-.14)
   b.tube('oak',dark,[[x,deck,z],[x,deck+.76,z]],.064)
   stay(b,[x,deck+.66,z],[0,z<0?12.4:10.3,z<0?-3.3:6.4],.018)
  }
 }
 pole(b,-3.3,deck,14.6,.16);pole(b,6.4,deck,11,.12)
 stay(b,[0,14,-3.3],[0,10.6,6.4],.018)
 b.put('coil',1.1,deck,6.8,.6,.9)
 b.put('barrel',-1.22,deck,5.8,.3,.9)
 b.put('crate',1.48,deck,4.75,.12,.83)
 if(kind==='trade')b.put('sack',1.52,deck,5.6,0,.8)
 if(kind==='trap'){
  b.cord([[-.85,deck+.18,1.42],[-1.3,deck+.08,3],[-1.22,deck+.38,5.8]],.038,0xcb3721,8)
  b.round('gilt',0xd59a31,-1.25,deck+.5,5.82,.31,.11)
 }
 if(kind==='silent'||kind==='trap')b.put('chest',-.9,deck,1.16,Math.PI,.94)
 const k={L:18.5,B:5,H:deck,h:{},half,width,sheer:()=>deck,waist:.46,cover:[-.55,.13],
  skinAt:(side,t,u)=>o.at(side,t,u)}
 return {k,crew:[stand('captain',-1.43,deck,3.86,1.98,'gaze'),stand('sailor',1.53,deck,1.51,-1.36,'lean'),
  stand('docker',.62,deck,6.8,.32,'idle'),stand('sailor',-.94,deck,-.33,.6,'mend')],
  lamp:staff(b,-1.18,deck,6.08,2.35)}
}
