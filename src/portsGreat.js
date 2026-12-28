import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,navy,tau} from './portsMason.js'
import {banner,colours} from './portsStreet.js'
import {bell,clockFace} from './portsTrades.js'
import {wrought} from './portsIronwork.js'
import {moulding,lathe} from './timbers.js'
import {picture,rug} from './prints.js'
import {high} from './props.js'
import {run,pale,walnut,straw,black,walls,sheet,course,lip,plinth,string,rib,across,along,vault,lid,column,tiles,boards,steps,carpet,stained,cast,wheel,taper,branch,crown,brazier,bench,table,board,seatOf,briar,rose,boat,oar,hash,norm} from './portsGreatWork.js'
// Behind the great doors. Nine ways of putting up a hall, and eighteen towns
// that have each filled theirs with whatever they are proudest of. What stands
// where is settled in shared/greatHalls.js.
const {PI,sin,cos,max,min,floor,abs,round,hypot,sqrt,acos}=Math
const each=(n,f)=>{for(let i=0;i<n;i++)f(i)}
// A bracket with a lantern on it, reaching out along x.
const sconce=(b,x,y,z,f,glow=3.3)=>{b.tube('brass',wrought,[[x-f*.04,y-.32,z],[x+f*.12,y-.1,z],[x+f*.3,y+.08,z],[x+f*.36,y,z]],.014,6);b.box('brass',wrought,x,y-.38,z,.05,.42,.12);b.lamp(x+f*.36,y-.04,z,.85,{a:f,glow})}
const lamp=(b,x,y,z,top,s=1.2,glow=3.4)=>{b.cord([[x,top,z],[x,y,z]],.008,0xbfa67c);b.lamp(x,y,z,s,{a:x+z,glow})}
// Boards standing on end up to a curve or a level.
const upright=(m,side,w,top,c,{k=.34,mat='oak',z=.03,from=0,door=4.2,over=4}={})=>{
 const n=round(w/k),s=w/n
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*s,y=side==='front'&&abs(x)<door/2?over:from,t=typeof top==='function'?top(x):top;if(t-y>.05)m.panel(mat,c[floor(hash(i,w)*c.length)],x,y,z,s-.012,t-y,.7+.25*hash(i,7))}
}

// --- The nine shells ---------------------------------------------------------
// A ship's hull turned over: ribs, strakes and a keel for a ridge.
function hullShell(b,o,stage,wood){
 const {q}=o,{X,Z}=q,top=11.6,P=t=>{const a=t*PI/2;return [X*max(0,cos(a))**.8,top*sin(a)**.9]},n=17
 const height=x=>{const a=acos(min(1,(abs(x)/X)**1.25));return top*sin(a)**.9}
 if(stage===1){
  boards(b,X,Z,[0x9a7450,0x8b6644,0xa67f58])
  for(const f of sides)for(let i=0;i<n;i++){
   const [x0,y0]=P(i/n),[x1,y1]=P((i+1)/n)
   for(let j=0;j<5;j++){
    const shift=(hash(i,1)-.5)*1.6,z0=max(-Z,-Z+j*2*Z/4-1.6+shift),z1=min(Z,-Z+(j+1)*2*Z/4-1.6+shift);if(z1-z0<.05)continue
    const c=wood[floor(hash(i*3+j,f)*wood.length)],a=[f*x0,y0+.006,z0],e=[f*x0,y0+.006,z1],g=[f*x1,y1-.006,z1],h=[f*x1,y1-.006,z0],s=.62+.3*hash(i,j+2)
    f>0?b.face('oak',c,a,e,g,h,s):b.face('oak',c,e,a,h,g,s)
   }
  }
  each(9,i=>{const z=-Z+.35+i*(2*Z-.7)/8;rib(b,'oak',i%4?0x6a4a31:0x5b3e29,run(22,t=>{const s=t*2,[x,y]=P(s>1?2-s:s);return [(s>1?-1:1)*x,y,z]}),.17,.24,[0,4,z])})
  b.box('oak',0x5b3e29,0,top-.42,0,.34,.42,2*Z);b.box('oak',honey,0,top-.5,0,.2,.1,2*Z)
  for(const f of sides)for(const t of [.2,.42,.7]){const [x,y]=P(t);moulding(b,'oak',0x7a5638,[[f*x,y,-Z],[f*x,y,Z]],[-f,-.3,0],[[.0,-.09],[.2,-.09],[.24,0],[.2,.09],[0,.09]],{ends:false})}
  for(const [m,w,side] of walls(b,q))if(side==='back'||side==='front')upright(m,side,w,x=>height(x)-.02,wood)
 }
 return {height,P}
}
// Logs, notched at the corners, under a roof on tree trunks.
// back: the window at the far end, as x, sill, width and height.
function logShell(b,o,stage,c,[bx,by,bw,bh]){
 const {q}=o,{X,Z,h,rise}=q,d=.39,rows=floor((h-.35)/d),half=[[0,-.19],[.1,-.165],[.165,-.09],[.185,0],[.165,.09],[.1,.165],[0,.19]]
 if(stage!==1)return
 boards(b,X,Z,[0x8a6242,0x7b5638,0x94694a],{k:.3})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'plain',0x2a1b13,w,0,h,.012,.7)
  const long=side==='left'||side==='right',holes=long?[-3.6,.2,3.8].map(x=>[x-.78,x+.78,1.4,3.5]):side==='front'?[[-2.1,2.1,-1,4.05]]:[[bx-bw/2-.16,bx+bw/2+.16,by-.1,by+bh]]
  for(let i=0;i<rows;i++){
   const y=.2+i*d,C=c[floor(hash(i,w)*c.length)],go=(x0,x1)=>moulding(m,'oak',C,[[x0,y,.02],[x1,y,.02]],[0,0,1],half,{ends:false,shade:.78+.2*hash(i,side.length)})
   let from=-w/2;for(const [x0,x1,y0,y1] of holes)if(y>y0&&y<y1){go(from,x0);from=x1}
   go(from,w/2)
  }
  for(const [x0,x1,y0,y1] of holes)if(side!=='front'){m.panel('oak',walnut,(x0+x1)/2,y0-.1,.02,x1-x0+.1,y1-y0+.2,.7);for(const x of [x0,x1])m.box('oak',walnut,x,y0-.12,.1,.13,y1-y0+.24,.24);for(const y of [y0-.16,y1+.02])m.box('oak',walnut,(x0+x1)/2,y,.1,x1-x0+.34,.14,.27)}
  if(side==='front'){for(const f of sides)m.box('oak',walnut,f*2.12,0,.12,.26,4.1,.26);m.box('oak',walnut,0,4,.12,4.6,.3,.28)}
  if(long)for(const x of [-3.6,.2,3.8])stained(m,x,1.55,1.25,1.75,{point:0,frame:'oak',tone:walnut,cols:[0xdfe9e2,0xf4e9c4],field:0xeef0dc,edge:0xb9a070,heart:0xf0d79a,cell:.42,heads:1,seed:x*3+w})
 }
 // Rafters, purlins and three ties across.
 for(const f of sides){
  each(9,i=>{const z=-Z+.25+i*(2*Z-.5)/8;b.tube('bark',0x9a7a5c,[[f*(X+.4),h-.35,z],[f*.05,h+rise-.55,z]],.12,9)})
  for(const t of [.3,.64])b.tube('bark',0x8f7052,[[f*(X+.5)*(1-t),h-.62+rise*t,-Z],[f*(X+.5)*(1-t),h-.62+rise*t,Z]],.13,9)
 }
 b.tube('bark',0x8f7052,[[0,h+rise-.75,-Z],[0,h+rise-.75,Z]],.17,10)
}
// Reeds in bundles as thick as a man, bent over and tied at the top.
function reedShell(b,o,stage,{mat=0xcdab6a,light=[0xe9f0c4,0xd6e6b0]}={}){
 const {q}=o,{X,Z}=q,top=9.6,P=t=>{const a=t*PI/2;return [(X-.18)*max(0,cos(a))**.72,top*sin(a)**.92]},height=x=>{const a=acos(min(1,(abs(x)/(X-.18))**(1/.72)));return top*sin(a)**.92}
 if(stage!==1)return {height}
 boards(b,X,Z,[0xb79a66,0xa98a58,0xc2a672],{k:.5})
 const n=14
 for(const f of sides){
  for(let i=0;i<n;i++)for(let j=0;j<10;j++){
   const [x0,y0]=P(i/n),[x1,y1]=P((i+1)/n),z0=-Z+j*2*Z/10,z1=z0+2*Z/10,w=(i+j)%2,s=(w?.66:.84)*(1-.3*i/n),c=w?mat:0xdcc083,A=[f*x0,y0,z0],B=[f*x0,y0,z1],C=[f*x1,y1,z1],D=[f*x1,y1,z0]
   f>0?b.face('canvas',c,A,B,C,D,s):b.face('canvas',c,B,A,D,C,s)
  }
  for(let i=1;i<n;i+=2){const [x,y]=P(i/n);b.tube('oak',0xc79f5a,[[f*(x-.05),y,-Z],[f*(x-.05),y,Z]],.055,7)}
 }
 each(6,k=>{
  const z=-Z+.5+k*(2*Z-1)/5,path=run(30,t=>{const s=t*2,[x,y]=P(s>1?2-s:s);return [(s>1?-1:1)*(x-.26*(1-.4*y/top)),y*.975,z]})
  b.tube('oak',straw,path,t=>.33-.13*sin(t*PI),14,(p,a)=>.72+.28*abs(sin(a*7)))
  for(let i=2;i<29;i+=3){const p=path[i],v=path[i+1],e=norm(v.map((c,j)=>c-p[j]));b.tube('hemp',0x9c7a48,[p.map((c,j)=>c-e[j]*.05),p.map((c,j)=>c+e[j]*.05)],.35-.13*sin(i/30*PI),14)}
 })
 // Both ends: mats below, and above them a lattice with the day behind it.
 for(const [m,w,side] of walls(b,q))if(side==='back'||side==='front'){
  const base=side==='front'?4.15:3.3,k=round(w/.5)
  for(let i=0;i<k;i++)for(let j=0;j<ceil_(top/.5);j++){
   const x=-w/2+(i+.5)*w/k,y=j*.5,t=min(y+.5,height(x)-.02);if(t-y<.04||side==='front'&&abs(x)<2.1&&y<4)continue
   if(y>=base&&y<7.6)m.panel('stained',light[(i+j)%2],x,y,.02,w/k,t-y,.8);else m.panel('canvas',(i+j)%2?mat:0xdcc083,x,y,.03,w/k,t-y,(i+j)%2?.66:.84)
  }
  for(const f of sides)for(let i=-16;i<=16;i++){
   const c=i*.55,a=[],lo=base-.05,H=x=>min(7.7,height(x));let last=null
   for(let s=0;s<=26;s++){const y=lo+s*.18,x=c+f*(y-lo)*.8;if(abs(x)<w/2&&y<H(x)){a.push([x,y,.06+.03*(f>0)])}else if(a.length)break}
   if(a.length>1)m.tube('oak',f>0?0xb98f4e:0xcaa462,[a[0],a.at(-1)],.035,6)
  }
  m.tube('oak',0xb98f4e,[[-w/2,base-.05,.09],[w/2,base-.05,.09]],.09,8);const e=5.6;m.tube('oak',0xb98f4e,[[-e*.62,7.65,.09],[e*.62,7.65,.09]],.07,8)
  if(side==='front')for(const f of sides)m.tube('oak',straw,[[f*2.18,0,.08],[f*2.18,4.2,.08]],.16,10)
 }
 return {height}
}
const ceil_=Math.ceil
// Cut stone, with great arches across it and a boarded ceiling over them.
function keepShell(b,o,stage,{stone=o.l.rock,arch=lime,at=[-6.6,-2.2,2.2,6.6],glass={},floor=[0x8f8577,0x7d7468],sconces=true}={}){
 const {q}=o,{X,Z,H}=q
 if(stage!==1)return
 tiles(b,X,Z,1.2,floor[0],floor[1],{m:'stone'})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'stone',stone,w,0,H,.02,.62);course(m,side,'stone',granite,w,.2,plinth);course(m,side,'stone',arch,w,4.7,string);course(m,side,'stone',arch,w,H-.3,lip)
  if(side==='left'||side==='right')for(let i=0;i<at.length-1;i++){const x=(side==='left'?-1:1)*(at[i]+at[i+1])/2;stained(m,x,5.6,.95,3,{heads:2,seed:i+w,...glass});cast(m,x,5.6,1.1,3.4,2.4,glass.cols||[0xf3e6c0],{k:.22,shaft:.05,slant:.2,floor:.035})}
 }
 for(const z of at){
  for(const f of sides){b.box('stone',arch,f*(X-.2),0,z,.42,6,.72,.75);b.box('stone',arch,f*(X-.24),5.9,z,.62,.3,.95);b.box('stone',granite,f*(X-.24),0,z,.55,.5,.9)}
  if(sconces)for(const f of sides)sconce(b,f*(X-.42),2.9,z,-f,3.6)
  rib(b,'stone',arch,across(-X+.08,X-.08,6.15,H-6.9,z,20),.62,.5,[0,6,z]);rib(b,'stone',granite,across(-X+.5,X-.5,6.15,H-7.4,z,20),.3,.14,[0,6,z])
 }
 lid(b,'oak',0x4a3324,X,Z,H,.55)
 each(9,i=>b.box('oak',0x5a3f2b,-X+.8+i*(2*X-1.6)/8,H-.34,0,.26,.34,2*Z))
}
// Two storeys round a trading floor, with a gallery on three sides.
function exchangeShell(b,o,stage,{floor=[0xe6dcc6,0x4f4a48],trim=lime,wall=0xeadfc6,glass={}}={}){
 const {q}=o,{X,Z,H}=q,g=4.75,in_=4.7,zs=[-3.6,.1,3.8]
 if(stage!==1)return
 tiles(b,X,Z,.92,floor[0],floor[1],{rim:0x6d6258})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'stone',o.l.rock,w,0,1.1,.02,.7);sheet(m,side,'plain',wall,w,1.1,H,.02,.9);course(m,side,'oak',walnut,w,1.12,string);course(m,side,'stone',trim,w,H-.36,lip);if(side!=='back')course(m,side,'stone',trim,w,g-.5,string)
  if(side==='left'||side==='right'){for(const x of [-3.7,0,3.7]){stained(m,x,6.6,1.5,3.6,{cell:.3,heads:1,seed:x+w,...glass});cast(m,x,6.6,1.5,3.4,3.1,glass.cols||[0xf3e6c0],{k:.24,shaft:.045,slant:.15,floor:.04})}for(const x of [-4,-1.6,1.6,4])m.box('stone',trim,x*1.0,g+.3,.06,.32,H-g-.8,.14)}
 }
 // The gallery: floor, joists, balustrade.
 const S=[[-(X+in_)/2,0,X-in_,2*Z],[(X+in_)/2,0,X-in_,2*Z],[0,Z-.75,2*in_,1.5]]
 for(const [x,z,w,d] of S){b.box('oak',0x7a5436,x,g-.22,z,w,.22,d,.6);b.face('oak',0x9a7450,[x-w/2,g+.004,z+d/2],[x+w/2,g+.004,z+d/2],[x+w/2,g+.004,z-d/2],[x-w/2,g+.004,z-d/2])}
 const line=[[-in_,-Z],[-in_,Z-1.5],[in_,Z-1.5],[in_,-Z]]
 for(let i=0;i<3;i++){
  const [ax,az]=line[i],[cx,cz]=line[i+1],l=hypot(cx-ax,cz-az),n=round(l/.27),out=i===1?[0,0,-1]:[i?-1:1,0,0]
  for(const [y,p] of [[g+.02,[[-.07,-.05],[.07,-.05],[.09,0],[.07,.06],[-.07,.06]]],[g+.94,[[-.09,-.04],[.09,-.04],[.11,.01],[.07,.055],[-.07,.055],[-.11,.01]]]])moulding(b,'oak',walnut,[[ax,y,az],[cx,y,cz]],out,p)
  moulding(b,'stone',trim,[[ax,g-.2,az],[cx,g-.2,cz]],out,[[-.02,-.16],[.06,-.16],[.12,-.06],[.12,.1],[.18,.14],[.18,.2],[-.02,.2]])
  each(n,j=>{const t=(j+.5)/n;lathe(b,'oak',honey,ax+(cx-ax)*t,g+.07,az+(cz-az)*t,[[.028,0],[.04,.05],[.022,.13],[.045,.32],[.05,.42],[.025,.6],[.03,.72],[.024,.84]],7)})
 }
 for(const f of sides){
  for(const z of zs){column(b,'marble',0xe9dfcc,f*in_,z,.27,g-.2,{band:brass});lathe(b,'oak',walnut,f*in_,g,z,[[.12,0],[.12,1],[.09,1.06],[.085,H-g-1.1],[.16,H-g-.8],[.2,H-g-.3]],12)}
  for(const [z0,z1] of [[-3.6,.1],[.1,3.8]])rib(b,'stone',trim,along(z0+.3,z1-.3,3.1,1.15,f*in_,12),.3,.16,[f*in_,3,(z0+z1)/2],[1,0,0])
 }
 // Coffers, and a chandelier in the middle one.
 lid(b,'oak',0x6a4a31,X,Z,H,.6);each(6,i=>b.box('oak',0x7d583a,-X+i*2*X/5,H-.4,0,.24,.4,2*Z));each(5,i=>b.box('oak',0x7d583a,0,H-.36,-Z+i*2*Z/4,2*X,.36,.24))
 crown(b,0,6.2,.9,1.45,16,H,{two:true,glow:7,metal:brass})
 for(const f of sides)for(const z of zs)sconce(b,f*(in_-.3),2.75,z,-f)
}
// A nave and two aisles.
function naveShell(b,o,stage,{stone=0xe9dfc8,floor=[0xded2b8,0x8f8a80],glass={},cz=[-4.6,-1,2.6,6.2],ribs=lime,web=0xe4d9c2}={}){
 const {q}=o,{X,Z,H}=q,cx=4.1,sp=8.3,A=6.9
 if(stage!==1)return
 tiles(b,X,Z,1.02,floor[0],floor[1],{turn:true,rim:0xb5a88f})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'marble',stone,w,0,H,.02,.8);course(m,side,'stone',granite,w,.2,plinth);course(m,side,'stone',lime,w,2.1,string)
  if(side==='left'||side==='right')for(const z of [-2.8,.8,4.4]){const x=side==='left'?-z:z;stained(m,x,2.6,1.35,2.9,{cell:.21,heads:3,seed:z+w,...glass});cast(m,x,2.6,1.4,3.2,1.6,glass.cols,{k:.42,shaft:.07,slant:.22,floor:.04})}
 }
 const at=[-Z,...cz,Z]
 for(const f of sides){
  for(const z of cz)column(b,'marble',stone,f*cx,z,.36,5.4,{n:16});
  for(let i=0;i<at.length-1;i++){const a=at[i]+(i?.3:0),e=at[i+1]-(i<at.length-2?.3:0),r=min(1.35,(e-a)*.48);if(e-a<.8)continue;rib(b,'stone',ribs,along(a,e,5.3,r,f*cx,14),.62,.22,[f*cx,5,(a+e)/2],[1,0,0])
   // The wall over the arch.
   const P=along(a,e,5.3,r+.02,f*cx,14);for(let j=0;j<14;j++)for(const s of sides){const p=P[j],v=P[j+1],x=f*cx+s*.31,y=8.4;const Q=[[x,p[1],p[2]],[x,v[1],v[2]],[x,y,v[2]],[x,y,p[2]]];s>0?b.face('marble',stone,Q[1],Q[0],Q[3],Q[2],.8):b.face('marble',stone,Q[0],Q[1],Q[2],Q[3],.8)}
  }
  for(const z of cz)for(const s of sides)b.box('marble',stone,f*cx+s*.0,5.35,z,.62,3.05,.62,.85)
  moulding(b,'stone',ribs,[[f*(cx-.31),8.25,-Z],[f*(cx-.31),8.25,Z]],[-f,0,0],lip,{ends:false})
  // Aisle ceilings.
  b.face('marble',web,...(f>0?[[cx,A+.5,-Z],[X,A+.5,-Z],[X,A+.5,Z],[cx,A+.5,Z]]:[[-X,A+.5,-Z],[-cx,A+.5,-Z],[-cx,A+.5,Z],[-X,A+.5,Z]]),.5)
  for(const z of cz)rib(b,'stone',ribs,across(f>0?cx+.3:-X,f>0?X:-cx-.3,5.6,1.7,z,10),.3,.18,[f*(cx+X)/2,5.4,z])
 }
 vault(b,'marble',web,-cx+.3,cx-.3,-Z,Z,sp,5.4,{bays:4,n:16,p:.82,shade:.6})
 for(const z of at)rib(b,'stone',ribs,across(-cx+.3,cx-.3,sp,5.36,z,18,.82),.34,.2,[0,sp,z])
 // Ribs corner to corner over every bay, and a gilt boss where they meet.
 for(let i=0;i<at.length-1;i++){
  for(const f of sides)rib(b,'stone',ribs,run(18,t=>{const a=PI*t;return [-(cx-.3)*cos(a),sp+5.34*sin(a)**.82,at[i]+(at[i+1]-at[i])*(f>0?t:1-t)]}),.17,.17,[0,sp,(at[i]+at[i+1])/2])
  lathe(b,'brass',gilt,0,sp+5.05,(at[i]+at[i+1])/2,[[.0001,0],[.12,.03],[.2,.1],[.2,.16]],12)
 }
 for(const s of [-1,1])b.face('marble',stone,[s>0?cx:-cx,sp,s*Z],[s>0?-cx:cx,sp,s*Z],[0,H,s*Z],null,.7)
}
// Tall and narrow, and most of the wall is window.
function glassShell(b,o,stage,{cols,field,edge,heart,back}){
 const {q}=o,{X,Z,H}=q
 if(stage!==1)return
 tiles(b,X,Z,.7,0xd8d2c4,o.l.trim,{turn:true,rim:navy})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'stone',o.l.rock,w,0,1.5,.02,.7);sheet(m,side,'plain',0xe8e0d0,w,1.5,H,.02,.85);course(m,side,'oak',walnut,w,1.5,string);course(m,side,'brass',brass,w,H-.3,lip)
  if(side==='left'||side==='right')for(const x of [-3.9,0,3.9]){stained(m,x,1.9,2.3,6.6,{cols,field,edge,heart,heads:4,cell:.27,frame:'oak',tone:walnut,seed:x+w});cast(m,x,1.9,2.3,5.4,1.1,cols,{k:.55,shaft:.075,slant:.25,floor:.04})}
  if(side==='back')back?back(m):stained(m,0,3.1,3.6,5.6,{cols,field,edge,heart,heads:2,cell:.3,frame:'oak',tone:walnut,seed:4})
 }
 for(const z of [-5.95,-1.95,1.95,5.95]){for(const f of sides)b.box('oak',walnut,f*(X-.1),0,z,.24,H-2.6,.3,.8);rib(b,'oak',walnut,across(-X+.05,X-.05,H-2.7,2.3,z,16),.22,.24,[0,H-4,z])}
 lid(b,'plain',navy,X,Z,H,.7);each(60,i=>{const x=(hash(i,1)*2-1)*(X-.4),z=(hash(i,2)*2-1)*(Z-.4),r=.03+.05*hash(i,3);for(let k=0;k<2;k++)b.face('brass',gilt,[x-r*(k?1:.3),H-.012,z],[x,H-.012,z-r*(k?.3:1)],[x+r*(k?1:.3),H-.012,z],[x,H-.012,z+r*(k?.3:1)])})
}
// Brick, iron and smoke.
function forgeShell(b,o,stage,{brick=0xa8938a}={}){
 const {q}=o,{X,Z,h,rise}=q
 if(stage!==1)return
 tiles(b,X,Z,.62,0x9a8a82,0x857770,{m:'brick',rim:0x4b4542})
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'brick',brick,w,0,h,.02,.7);course(m,side,'brick',0x857068,w,.24,plinth);course(m,side,'brick',0xc4aa9c,w,h-.6,string)
  if(side==='left'||side==='right')for(const x of [-3.7,0,3.7]){m.box('brick',0x97827a,x+1.85,0,.1,.5,h-.5,.2);stained(m,x,3.6,1.5,1.9,{cols:[0xffd9a0,0xf0c080],field:0xffe8c0,edge:0xc98a50,heart:0xffc060,frame:'plain',tone:iron,cell:.36,heads:1,seed:x+w});cast(m,x,3.6,1.5,2.6,1.6,[0xffcf90],{k:.3,shaft:.06,slant:.2})}
 }
 for(const f of sides)for(let i=0;i<20;i++){const z=-Z+(i+.5)*2*Z/20;b.beam('oak',i%2?0x3b2a20:0x33241b,[f*(X+.9),h-.4,z],[0,h+rise-.35,z],2*Z/20-.02,.04)}
 // Iron trusses, bolted.
 for(const z of [-4.6,-1.5,1.5,4.6]){
  b.beam('plain',iron,[-X,h-.9,z],[X,h-.9,z],.12,.1);for(const f of sides){b.beam('plain',iron,[f*X,h-.9,z],[0,h+rise-1.1,z],.16,.1);b.beam('plain',iron,[0,h-.9,z],[f*X*.5,h+rise*.5-1,z],.08,.08);b.box('plain',iron,f*(X-.14),h-2.2,z,.3,1.3,.3)}
  b.beam('plain',iron,[0,h-.9,z],[0,h+rise-1.1,z],.09,.09);for(let i=-4;i<=4;i++)b.round('brass',wrought,i*1.1,h-.84,z+.05,.035,.03,.02,6)
 }
}
// Corvenne: marble, two orders of columns and a dome of stars.
function palaceShell(b,o,stage){
 const {q,l}=o,{X,Z,H}=q,cx=5.6,cz=[-7.6,-3.8,0,3.8,7.6,11.4],G=11.4,R=6.6,D=-2
 if(stage!==1)return
 tiles(b,X,Z,1.38,0xf0e8da,0x9d3440,{turn:true,rim:0x53423a})
 const glass={cols:[0x9b2636,0xf2c75c,0x3a5a92],field:0xf4e6c2,edge:0x7e1f2c,heart:0xffcf5e}
 for(const [m,w,side] of walls(b,q)){
  sheet(m,side,'marble',0xf6e6cc,w,0,5.5,.02,.86);sheet(m,side,'plain',0xf1dfc0,w,5.5,H,.02,.9);course(m,side,'brass',gilt,w,5.5,string);course(m,side,'stone',0x6d5a50,w,.24,plinth);course(m,side,'stone',lime,w,G-.6,lip);course(m,side,'brass',gilt,w,H-.4,lip)
  if(side==='left'||side==='right')for(const z of [-5.7,-1.9,1.9,5.7,9.5]){const x=side==='left'?-z:z;stained(m,x,13,2,5.8,{...glass,cell:.34,heads:3,seed:z+w});cast(m,x,13,2,4.6,3.8,glass.cols,{k:.5,shaft:.05,slant:.12,floor:.04});m.panel('marble',0xc9b79c,x,1,.05,2.1,3.7);moulding(m,'brass',gilt,[[x-1.05,1,.06],[x+1.05,1,.06],[x+1.05,4.7,.06],[x-1.05,4.7,.06],[x-1.05,1,.06]],[0,0,1],[[-.01,-.03],[.03,-.03],[.045,0],[.03,.03],[-.01,.03]],{ends:false})}
 }
 // The chancel is closed in on both sides, behind the towers.
 for(const f of sides){for(const [m,c,y,t] of [['marble',0xf6e6cc,0,5.5],['plain',0xf1dfc0,5.5,H-5.5]]){b.box(m,c,f*7.6,y,-11.2,2.8,t,8.2,.86);b.box(m,c,f*8,y,12,1.2,t,6.6,.86)};moulding(b,'brass',gilt,[[f*6.19,5.5,-Z],[f*6.19,5.5,-7.1]],[-f,0,0],string);moulding(b,'stone',lime,[[f*6.18,G-.6,-Z],[f*6.18,G-.6,-7.1]],[-f,0,0],lip);moulding(b,'brass',gilt,[[f*6.18,H-.4,-Z],[f*6.18,H-.4,-7.1]],[-f,0,0],lip)}
 rib(b,'plain',0xf1dfc0,across(-6.2,6.2,14.5,6.6,-7.3,24),1,.7,[0,14,-7.3]);rib(b,'brass',gilt,across(-5.5,5.5,14.5,5.9,-6.8,24),.12,.08,[0,14,-6.8])
 for(const f of sides){
  for(const z of cz){column(b,'marble',0xd9b9a6,f*cx,z,.5,G-1.4,{n:22,band:gilt,head:gilt});column(b,'marble',0xefe6d6,f*cx,z,.34,H-G-.6,{y:G+.1,n:16,head:lime});b.box('marble',0xf3ead9,f*cx,G-1.45,z,1.35,.35,1.35)}
  b.box('plain',0xf1dfc0,f*cx,G-1.1,2.2,1.2,1.1,21.2,.85);for(const s of sides)moulding(b,'brass',gilt,[[f*cx+s*.6,G-.25,-8.4],[f*cx+s*.6,G-.25,12.8]],[s,0,0],string)
  b.face('plain',0xe9d6b6,...(f>0?[[cx,G-.6,-8.4],[X,G-.6,-8.4],[X,G-.6,12.8],[cx,G-.6,12.8]]:[[-X,G-.6,-8.4],[-cx,G-.6,-8.4],[-cx,G-.6,12.8],[-X,G-.6,12.8]]),.5)
  // A gallery with a gilt rail, where nobody has stood since the funeral.
  moulding(b,'brass',gilt,[[f*(cx-.5),G+.98,-8.4],[f*(cx-.5),G+.98,12.8]],[-f,0,0],[[-.05,-.03],[.05,-.03],[.06,.02],[-.06,.02]]);each(60,i=>lathe(b,'stone',lime,f*(cx-.5),G+.02,-8.2+i*.355,[[.05,0],[.03,.08],[.07,.36],[.03,.7],[.05,.94]],6))
 }
 // The ceiling, open in the middle to the dome.
 const S=0xe9ddc6,ring=(r,y,n=36)=>run(n,t=>[r*cos(t*tau),y,D+r*sin(t*tau)])
 for(let i=0;i<36;i++){const a=i/36*tau,c=(i+1)/36*tau,far=t=>{const u=cos(t),v=sin(t),k=min(abs(u)>1e-6?X/abs(u):99,(v>0?Z-D:Z+D)/max(1e-6,abs(v)));return [u*k,H,D+v*k]};b.face('plain',S,[R*cos(a),H,D+R*sin(a)],[R*cos(c),H,D+R*sin(c)],far(c),far(a),.62)
  b.face('plain',0xf1dfc0,[R*cos(c),H,D+R*sin(c)],[R*cos(a),H,D+R*sin(a)],[R*cos(a),H+4.2,D+R*sin(a)],[R*cos(c),H+4.2,D+R*sin(c)],.85)
  for(let j=0;j<8;j++){const u=j/8*PI/2,v=(j+1)/8*PI/2,p=(a,e)=>[R*cos(e)*cos(a),H+4.2+R*.98*sin(e),D+R*cos(e)*sin(a)];b.face('plain',j>6?0xf0c860:[0x24365e,0x1f2f54,0x1a2949][j%3],p(c,u),p(a,u),p(a,v),p(c,v),.9)}
 }
 for(let i=0;i<12;i++){
  const a=(i+.5)/12*tau,m=b.at(R*cos(a),H+.5,D+R*sin(a),-a-PI/2);stained(m,0,0,1.5,2.5,{...glass,cell:.3,heads:1,seed:i})
  rib(b,'brass',gilt,run(12,t=>{const e=t*PI/2*.94,A=i/12*tau;return [(R-.05)*cos(e)*cos(A),H+4.2+R*.97*sin(e),D+(R-.05)*cos(e)*sin(A)]}),.14,.12,[0,H+4,D],[-sin(i/12*tau),0,cos(i/12*tau)])
 }
 for(let i=0;i<90;i++){const e=.1+1.2*hash(i,4)**.8,a=hash(i,5)*tau,r=R*.965,c=[r*cos(e)*cos(a),H+4.2+r*sin(e),D+r*cos(e)*sin(a)],s=.05+.06*hash(i,6),u=[-sin(a),0,cos(a)],v=[-sin(e)*cos(a),cos(e),-sin(e)*sin(a)],p=(x,y)=>c.map((k,j)=>k+(u[j]*x+v[j]*y)*s);b.face('brass',gilt,p(-1,0),p(0,.25),p(1,0),p(0,-.25));b.face('brass',gilt,p(0,-1),p(-.25,0),p(0,1),p(.25,0))}
 for(const [r,y] of [[R+.02,H],[R+.02,H+4.1]])moulding(b,'brass',gilt,ring(r,y),i=>[-cos(i/36*tau),0,-sin(i/36*tau)],[[-.05,-.16],[.12,-.16],[.2,-.02],[.2,.1],[-.05,.16]],{ends:false})
 // What comes down from it falls on the chair.
 for(let i=0;i<4;i++){const x=(i-1.5)*1.1;const N=[0,0,1],v=(p,k)=>b.vertex('shaft',0xffe2a8,p,N,0,0,k),T0=[x*1.2,H+3,D+2],T1=[x*.7,1.3,-Z+2.4+i*.3],w=.9;const A=[v([T0[0]-w,T0[1],T0[2]],0),v(T0,.06),v([T0[0]+w,T0[1],T0[2]],0)],B=[v([T1[0]-w,T1[1],T1[2]],0),v(T1,.03),v([T1[0]+w,T1[1],T1[2]],0)];each(2,j=>b.link('shaft',A[j],B[j],B[j+1],A[j],B[j+1],A[j+1]))}
}
export {lamp,upright,each,hullShell,logShell,reedShell,keepShell,exchangeShell,naveShell,glassShell,forgeShell,palaceShell}
