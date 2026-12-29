import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'
import {moulding,lathe,hash,norm} from './timbers.js'
import {wrought} from './portsIronwork.js'
import {high,has} from './props.js'
// What the great halls are made of: ribs, vaults, coloured windows and the light
// that falls through them, seats of office, candles by the dozen.
const {PI,sin,cos,max,min,floor,abs,round,hypot,sqrt}=Math
export const run=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
export const pale=0xd8b483,walnut=0x5b3a26,straw=0xd6b878,black=0x26262b
// Each wall as a frame that looks into the room: x along it, z out of it.
export const walls=(b,q)=>[[b.at(0,0,-q.Z),2*q.X,'back'],[b.at(q.X,0,0,-PI/2),2*q.Z,'right'],[b.at(-q.X,0,0,PI/2),2*q.Z,'left'],[b.at(0,0,q.Z,PI),2*q.X,'front']]
// A flat finish from y0 to y1, leaving the doorway open.
export function sheet(m,side,mat,col,w,y0,y1,z=.03,shade=.8,door=4.2,top=4){
 if(side!=='front'||y0>=top)return m.panel(mat,col,0,y0,z,w,y1-y0,shade)
 for(const f of sides)m.panel(mat,col,f*(w+door)/4,y0,z,(w-door)/2,y1-y0,shade)
 if(y1>top)m.panel(mat,col,0,top,z,door,y1-top,shade)
}
// The same for a moulding along the wall.
export function course(m,side,mat,col,w,y,profile,z=.03,door=4.2,top=4){
 const go=(a,b)=>moulding(m,mat,col,[[a,y,z],[b,y,z]],[0,0,1],profile,{ends:false})
 if(side!=='front'||y>=top)go(-w/2,w/2);else{go(-w/2,-door/2);go(door/2,w/2)}
}
export const lip=[[-.02,-.09],[.06,-.09],[.1,-.05],[.1,.02],[.17,.06],[.17,.11],[-.02,.11]],plinth=[[-.02,-.2],[.12,-.2],[.12,.12],[.07,.19],[-.02,.19]],string=[[-.02,-.05],[.05,-.05],[.08,-.02],[.08,.03],[.04,.06],[-.02,.06]]
// A bent rib of w by d, its flat to the room. path lies in a plane; to says where the middle is.
export const rib=(b,m,c,path,w,d,to,up=[0,0,1],shade=1)=>moulding(b,m,c,path,i=>norm(path[i].map((v,k)=>to[k]-v)),[[-.03,-w/2],[d,-w/2],[d,w/2],[-.03,w/2]],{up,ends:false,shade})
// An arch across the room from x0 to x1, springing at y and h high.
export const across=(x0,x1,y,h,z,n=16,p=1)=>run(n,t=>{const a=PI*t;return [(x0+x1)/2-(x1-x0)/2*cos(a),y+h*sin(a)**p,z]})
export const along=(z0,z1,y,h,x,n=12,p=1)=>run(n,t=>{const a=PI*t;return [x,y+h*sin(a)**p,(z0+z1)/2-(z1-z0)/2*cos(a)]})
// A vault seen from underneath.
export function vault(b,m,c,x0,x1,z0,z1,y,h,{n=14,p=.9,shade=.62,bays=1}={}){
 const P=run(n,t=>{const a=PI*t;return [(x0+x1)/2-(x1-x0)/2*cos(a),y+h*sin(a)**p]})
 for(let k=0;k<bays;k++){const a=z0+(z1-z0)*k/bays,e=z0+(z1-z0)*(k+1)/bays;for(let i=0;i<n;i++)b.face(m,c,[P[i][0],P[i][1],a],[P[i+1][0],P[i+1][1],a],[P[i+1][0],P[i+1][1],e],[P[i][0],P[i][1],e],shade)}
}
export const lid=(b,m,c,X,Z,y,shade=.6)=>b.face(m,c,[-X,y,-Z],[X,y,-Z],[X,y,Z],[-X,y,Z],shade)
export function column(b,m,c,x,z,r,h,{head=lime,foot=lime,n=18,y=0,band=null}={}){
 lathe(b,'stone',foot,x,y,z,[[r*1.42,0],[r*1.42,.2],[r*1.22,.29],[r*1.27,.38],[r*1.02,.5]],n,.86)
 lathe(b,m,c,x,y+.48,z,[[r,0],[r*1.02,h*.3],[r*.88,h-1.06]],n,.92)
 lathe(b,'stone',head,x,y+h-.6,z,[[r*.88,0],[r*1.02,.04],[r*1.02,.1],[r*.92,.14],[r*1.1,.3],[r*1.5,.46],[r*1.56,.6]],n)
 if(band)for(const u of [.32,.62])lathe(b,'brass',band,x,y+h*u,z,[[r*.98,-.05],[r*1.08,-.04],[r*1.08,.04],[r*.98,.05]],n)
}
// Squares of two colours, a little uneven, and a border.
export function tiles(b,X,Z,s,a,c,{m='marble',rim=null,y=.014,turn=false}={}){
 const nx=max(1,round((2*X-(rim?1.2:0))/s)),nz=max(1,round((2*Z-(rim?1.2:0))/s)),W=(X-(rim?.6:0)),D=(Z-(rim?.6:0)),w=2*W/nx,d=2*D/nz
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const x=-W+(i+.5)*w,z=-D+(j+.5)*d,k=.86+.14*hash(i,j),u=w/2-.006,v=d/2-.006
  if(turn){b.face(m,a,[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],k);const p=u*.62,q=v*.62;b.face(m,c,[x-p,y+.002,z],[x,y+.002,z+q],[x+p,y+.002,z],[x,y+.002,z-q],k)}
  else b.face(m,(i+j)%2?a:c,[x-u,y,z+v],[x+u,y,z+v],[x+u,y,z-v],[x-u,y,z-v],k)
 }
 if(rim){const R=(x0,x1,z0,z1)=>b.face(m,rim,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],.9);R(-X,X,D+.01,Z);R(-X,X,-Z,-D-.01);R(-X,-W-.01,-D,D);R(W+.01,X,-D,D)}
}
// Floorboards along z.
export function boards(b,X,Z,c,{k=.24,m='oak',y=.014}={}){
 const n=round(2*X/k),w=2*X/n
 for(let i=0;i<n;i++){const x=-X+(i+.5)*w,cut=(i*.618%1-.5)*Z*1.3,g=.8+.2*hash(i,3);for(const [z0,z1] of [[-Z,cut],[cut,Z]])b.face(m,c[floor(hash(i,z0)*c.length)],[x-w/2+.004,y,z1-.004],[x+w/2-.004,y,z1-.004],[x+w/2-.004,y,z0],[x-w/2+.004,y,z0],g)}
}
// The raised floors of the plan, cut stone or timber.
export function steps(b,q,m,c,edge=lime,{skip=()=>false}={}){
 for(const s of q.steps){
  if(s.end!==undefined||skip(s))continue
  b.box(m,c,s.x,0,s.z,s.w,s.y-.05,s.d,.8);b.box(m==='oak'?'oak':'stone',edge,s.x,s.y-.05,s.z,s.w+.06,.055,s.d+(s.z<0?.06:0),.95)
 }
}
// Cloth laid from the doors to the high seat and up whatever steps there are.
export function carpet(b,q,w,dye,trim,from=q.Z-.5,to=null){
 const S=q.steps.filter(s=>!s.x&&s.end===undefined).sort((a,b)=>a.y-b.y),P=[[from,.024]]
 for(const s of S){const z=s.z+s.d/2+.035;P.push([z,P.at(-1)[1]],[z,s.y+.012])}
 P.push([to??q.seat[2]+.7,P.at(-1)[1]])
 for(let i=1;i<P.length;i++){
  const [a,y]=P[i-1],[c,v]=P[i];if(hypot(a-c,y-v)<.01)continue
  const strip=(x0,x1,m,col,o)=>b.face(m,col,[x0,y+o,a+o],[x1,y+o,a+o],[x1,v+o,c+o],[x0,v+o,c+o],.9)
  strip(-w/2,w/2,'canvas',dye,0);for(const f of sides){const u=f*(w/2-.17);strip(min(u,u+f*.09),max(u,u+f*.09),'canvas',trim,.004)}
 }
}
// A window of coloured glass in the frame of a wall: x, sill, width, height.
export function stained(m,x,y,w,h,{cols=[0x9fc4e8,0xf3e6c0],field=0xe9dfc0,edge=0x8d2f35,heart=0xe8b04a,point=1,frame='stone',tone=lime,seed=0,cell=.24,heads=2}={}){
 const n=max(3,round((w-.1)/cell)),k=max(4,round(h/cell)),dx=w/n,dy=h/k,half=w/2
 // How high the opening goes at u across it.
 const crown=u=>h+(point?half*(point>1?1.25*(1-(abs(u)/half)**1.55):sqrt(max(0,1-(u/half)**2))):0)
 m.panel('plain',0x14110f,x,y-.03,.034,w+.12,h+.03)
 if(point){const c=m.vertex('plain',0x14110f,[x,y+h,.034],[0,0,1],0,0);let last;for(let i=0;i<=14;i++){const u=half*1.04*cos(PI*i/14),v=m.vertex('plain',0x14110f,[x+u,y+crown(min(half,max(-half,u))),.034],[0,0,1],0,0);if(i)m.link('plain',c,last,v);last=v}}
 for(let i=0;i<n;i++)for(let j=0;j<k+(point?floor(half*1.3/dy)+1:0);j++){
  const u=-half+(i+.5)*dx,v=(j+.5)*dy,q=(a,e)=>{const U=u+a*(dx/2-.012),V=v+e*(dy/2-.012);return [x+U,y+min(V,crown(U)-.02),.045]},c=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)]
  if(c[2][1]-c[1][1]<.02&&c[3][1]-c[0][1]<.02)continue
  const rim=i===0||i===n-1||j===0||v>crown(u)-dy*1.1;let col=rim?edge:(i+j)%2?field:cols[floor(hash(i*7+seed,j*3+seed)*cols.length)]
  if(!rim)for(let t=0;t<heads;t++){const d=hypot(u,v-h*(t+.5)/heads)/(half*.72);if(d<.34)col=heart;else if(d<.66)col=cols[(t+seed)%cols.length];else if(d<.9)col=edge}
  m.face('stained',col,...c,.72+.28*hash(i+seed*3,j))
 }
 const arc=point?run(12,t=>{const u=half*1.0*cos(PI*t);return [x+u,y+crown(u),.05]}):[[x+half,y+h,.05],[x-half,y+h,.05]],jamb=[[x+half,y,.05],...arc,[x-half,y,.05]]
 moulding(m,frame,tone,jamb,i=>{const p=jamb[i];return norm([p[0]-x,point&&p[1]>y+h?p[1]-y-h+.02:.02,0])},[[-.03,-.04],[-.03,.1],[.02,.14],[.13,.14],[.16,.1],[.16,-.04]],{up:[0,0,1],ends:false})
 moulding(m,frame,tone,[[x-half-.16,y-.02,.05],[x+half+.16,y-.02,.05]],[0,0,1],[[-.04,-.1],[.14,-.1],[.2,-.04],[.2,.03],[-.04,.05]])
}
// Light through such a window, lying on the floor d metres into the room.
export function cast(m,x,y,w,h,d,colours,{k=.3,floor=.03,shaft=.05,slant=.35}={}){
 const nx=7,nz=9,z0=d,z1=d+min(3.4,h*.6)
 let last
 for(let j=0;j<=nz;j++){
  const row=[]
  for(let i=0;i<=nx;i++){const u=i/nx*2-1,v=j/nz*2-1,a=max(0,1-u*u)*max(0,1-v*v)*k*(.6+.7*hash(i*3+x,j*5));row.push(m.vertex('shaft',colours[(i+j*2)%colours.length],[x+slant*z0+u*w*.62,floor,z0+(z1-z0)*j/nz],[0,1,0],0,0,a))}
  if(last)for(let i=0;i<nx;i++)m.link('shaft',last[i],row[i],row[i+1],last[i],row[i+1],last[i+1])
  last=row
 }
 if(!shaft)return
 // The beam itself: sheets of it, brightest at the glass.
 for(let s=0;s<3;s++){
  const o=(s-1)*w*.27,c=colours[s%colours.length],A=[[x+o-w*.2,y+h*.96,.1],[x+o+w*.2,y+h*.96,.1]],B=[[x+slant*z0+o-w*.26,floor,z1],[x+slant*z0+o+w*.26,floor,z1]],C=[[x+o-w*.2,y+.1,.1],[x+o+w*.2,y+.1,.1]],D=[[x+slant*z0+o-w*.26,floor,z0],[x+slant*z0+o+w*.26,floor,z0]]
  for(const [P,Q] of [[A,B],[C,D]]){const N=[0,0,1],mid=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),R=[0,.5,1].map((t,i)=>[m.vertex('shaft',c,mid(P[0],Q[0],t),N,0,0,0),m.vertex('shaft',c,mid(mid(P[0],P[1],.5),mid(Q[0],Q[1],.5),t),N,0,0,shaft*[1,.6,.12][i]),m.vertex('shaft',c,mid(P[1],Q[1],t),N,0,0,0)])
   for(let i=0;i<2;i++)for(let j=0;j<2;j++)m.link('shaft',R[i][j],R[i+1][j],R[i+1][j+1],R[i][j],R[i+1][j+1],R[i][j+1])}
 }
}
// A round window of petals.
export function wheel(m,x,y,r,cols,{heart=0xf0b444,n=12,tone=lime,frame='stone'}={}){
 const P=(a,h,z=.045)=>[x+sin(a)*r*h,y+cos(a)*r*h,z],N=[0,0,1]
 const back=m.vertex('plain',0x14110f,[x,y,.036],N,0,0);let last;for(let i=0;i<=28;i++){const a=-i/28*tau,v=m.vertex('plain',0x14110f,P(a,1,.036),N,0,0);if(i)m.link('plain',back,last,v);last=v}
 for(let i=0;i<n;i++){
  const a=i/n*tau,d=PI/n
  for(const [h0,h1,w0,w1,c,s] of [[.12,.36,.5,.72,heart,1],[.4,.62,.78,.84,cols[i%cols.length],.9],[.66,.93,.86,.9,cols[(i+1)%cols.length],.8]])m.face('stained',c,P(a-d*w0,h0),P(a+d*w0,h0),P(a+d*w1,h1),P(a-d*w1,h1),s)
  moulding(m,frame,tone,[P(a+d,.1,.05),P(a+d,.98,.05)],[0,0,1],[[-.02,-.035],[.05,-.03],[.07,0],[.05,.03],[-.02,.035]],{up:[cos(a+d),-sin(a+d),0]})
 }
 for(const [h,w] of [[1.02,.16],[.64,.045],[.38,.04],[.11,.05]])moulding(m,frame,tone,run(36,t=>P(t*tau,h,.05)),i=>[sin(i/36*tau),cos(i/36*tau),0],[[-w/2,-.03],[-w/2,.07],[-w*.2,.11],[w*.2,.11],[w/2,.07],[w/2,-.03]],{up:[0,0,1],ends:false})
}
// Candles: one, a standing branch of them, and an iron crown on a chain.
export function taper(b,x,y,z,s=1,glow=0){b.put('candle',x,y,z,x*7+z*3,s);b.effect('wick',x,y+high('candle')*s,z,.035*s,.08*s);if(glow)b.effect('halo',x,y+.2,z,glow)}
export function branch(b,x,z,{h=1.55,n=5,y=0,glow=2.6}={}){
 const m=b.at(x,y,z,x*1.7+z)
 lathe(m,'brass',wrought,0,0,0,[[.2,0],[.2,.02],[.06,.06],[.02,.12],[.018,h*.45],[.04,h*.5],[.018,h*.55],[.018,h]],10)
 for(let i=0;i<3;i++){const a=i/3*tau;m.tube('brass',wrought,[[.04*cos(a),.1,.04*sin(a)],[.2*cos(a),.09,.2*sin(a)],[.27*cos(a),0,.27*sin(a)]],.014,5)}
 for(let i=0;i<n;i++){const u=n===1?0:i/(n-1)*2-1,X=u*.42,Y=h+.16-abs(u)*.12;m.tube('brass',wrought,[[0,h*.8+.02*i,0],[X*.6,h*.82,0],[X,h*.92,0],[X,Y,0]],.012,5);lathe(m,'brass',wrought,X,Y,0,[[.012,-.02],[.05,0],[.055,.015],[.0001,.016]],8);taper(m,X,Y+.012,0,.9)}
 m.effect('halo',0,h+.3,0,glow)
}
export function crown(b,x,y,z,R,n,top,{glow=4.5,metal=wrought,two=false}={}){
 const m=b.at(x,y,z)
 for(const [r,o,k] of two?[[R,0,n],[R*.58,.75,round(n*.6)]]:[[R,0,n]]){
  moulding(m,'brass',metal,run(28,t=>[r*cos(t*tau),o,r*sin(t*tau)]),i=>[cos(i/28*tau),0,sin(i/28*tau)],[[-.012,-.07],[.014,-.07],[.014,.07],[-.012,.07]],{ends:false})
  for(let i=0;i<k;i++){const a=i/k*tau;lathe(m,'brass',metal,r*cos(a),o+.07,r*sin(a),[[.02,-.03],[.06,0],[.065,.02],[.0001,.021]],8);taper(m,r*cos(a),o+.09,r*sin(a),.95)}
  for(let i=0;i<4;i++){const a=(i+.5)/4*tau;m.tube('brass',metal,[[r*cos(a),o+.06,r*sin(a)],[.04*cos(a),1.5,.04*sin(a)]],.011,5)}
 }
 m.tube('brass',metal,[[0,1.45,0],[0,top-y,0]],.016,6);m.effect('halo',0,.35,0,glow)
}
export function brazier(b,x,z,{y=0,glow=5}={}){b.put('brazier',x,y,z,x+z);b.fire(x,y+.98,z,.34,.5,{n:4,depth:1,halo:glow})}
// A plank bench that can be sat on: a says which way.
export function bench(b,x,z,w,a=0,{y=0,c=honey,back=0,h=.46,d=.36}={}){
 const m=b.at(x,y,z,a);m.box('oak',c,0,h-.06,0,w,.06,d)
 for(const f of sides){m.box('oak',walnut,f*(w/2-.16),0,0,.07,h-.06,d-.06);m.box('oak',walnut,f*(w/2-.16),h-.14,0,.2,.08,d-.1)}
 if(w>2.4)m.box('oak',walnut,0,0,0,.07,h-.06,d-.06)
 if(back){m.box('oak',c,0,h+.18,-d/2+.02,w,back-.2,.045);for(const f of sides)m.box('oak',walnut,f*(w/2-.1),h-.04,-d/2+.01,.07,back+.06,.06)}
 b.seat(x,y+h,z,a,w,back?'bench':'log')
}
// A board on turned legs.
const leg=[[.06,0],[.075,.03],[.07,.08],[.045,.12],[.05,.24],[.08,.34],[.085,.42],[.055,.5],[.06,.6],[.07,.7]]
export function table(b,x,z,w,d,{h=.76,c=honey,a=0,y=0}={}){
 const m=b.at(x,y,z,a);m.box('oak',c,0,h-.06,0,w,.06,d);m.box('oak',walnut,0,h-.17,0,w-.2,.11,d-.16)
 for(const f of sides)for(const g of sides)lathe(m,'oak',oak,f*(w/2-.13),0,g*(d/2-.12),leg.map(([r,v])=>[r,v*(h-.17)/.7]),10)
 return m
}
// A flat shape with some thickness, gilt round its edge. pts go counter-clockwise.
export function board(b,m,c,pts,z,thick,{edge=gilt,r=.022,centre=[0,0]}={}){
 // Sawn from one plank: the grain runs up it, whatever its outline.
 const [X,Y]=centre,up=(...q)=>q.flatMap(([x,y])=>[y/2.8+.13,x/2.8+.31])
 for(let i=0;i<pts.length;i++){
  const p=pts[i],q=pts[(i+1)%pts.length]
  b.face(m,c,[p[0],p[1],z],[q[0],q[1],z],[X,Y,z],null,1,up(p,q,[X,Y]));b.face(m,c,[q[0],q[1],z-thick],[p[0],p[1],z-thick],[X,Y,z-thick],null,.8,up(q,p,[X,Y]))
  b.face(m,c,[p[0],p[1],z-thick],[q[0],q[1],z-thick],[q[0],q[1],z],[p[0],p[1],z],.75)
 }
 if(edge)b.tube('brass',edge,[...pts,pts[0]].map(([x,y])=>[x,y,z+.004]),r,6)
}
// The seat of a big chair, without its back: legs, rails, arms and a cushion.
// The seat itself is at y.
export function seatOf(b,x,y,z,{w=.9,d=.74,m='oak',c=walnut,dye=0x8b1e2b,trim=gilt,arms=true,foot=.5}={}){
 const s=b.at(x,y-foot,z)
 for(const f of sides)for(const g of sides)if(m==='oak')lathe(s,'oak',c,f*(w/2-.05),0,g*(d/2-.05),leg.map(([r,v])=>[r*.8,v*(foot-.09)/.7]),10);else s.box(m,c,f*(w/2-.09),0,g*(d/2-.09),.18,foot-.08,.18)
 s.box(m,c,0,foot-.17,0,w,.11,d);s.box('brass',trim,0,foot-.09,d/2+.002,w-.06,.022,.01)
 // A cushion with some give in it.
 const n=8,W=w/2-.05,D=d/2-.03,P=(u,v)=>[u*W,foot-.06+.085*(1-u**4)*(1-v**4)-.018*(1-min(1,hypot(u,v)*1.5)),v*D]
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const u=i/n*2-1,v=j/n*2-1,q=2/n;s.face('canvas',dye,P(u,v+q),P(u+q,v+q),P(u+q,v),P(u,v),.95)}
 if(arms)for(const f of sides){
  s.box(m,c,f*(w/2-.03),foot-.08,d/2-.08,.075,.3,.075);moulding(s,m==='oak'?'oak':m,c,[[f*(w/2-.03),foot+.24,-d/2],[f*(w/2-.03),foot+.25,0],[f*(w/2-.03),foot+.24,d/2+.02]],[f,0,0],[[-.05,-.03],[.05,-.03],[.055,.01],[.03,.035],[-.03,.035],[-.055,.01]])
  s.round('brass',trim,f*(w/2-.03),foot+.215,d/2+.03,.035,.05,.02,10)
 }
 b.seat(x,y,z,0,0,'throne');return s
}
// A thorny stem along a path.
export function briar(b,path,r,{c=wrought,thorn=.09,every=.22,roses=0,dye=0x8b1e2b,seed=0}={}){
 b.tube('brass',c,path,typeof r==='function'?r:t=>r*(1-.55*t),7)
 let far=0,k=0
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i],l=hypot(...q.map((v,j)=>v-p[j]))
  while(far<l){const t=far/l,o=p.map((v,j)=>v+(q[j]-v)*t),a=k*2.4+seed,D=norm(q.map((v,j)=>v-p[j])),u=norm(abs(D[1])<.9?[D[2],0,-D[0]]:[1,0,0]),v=[D[1]*u[2]-D[2]*u[1],D[2]*u[0]-D[0]*u[2],D[0]*u[1]-D[1]*u[0]],n=u.map((e,j)=>e*cos(a)+v[j]*sin(a))
   b.tube('brass',c,[o,o.map((e,j)=>e+n[j]*thorn*.6+D[j]*.02),o.map((e,j)=>e+n[j]*thorn*1.15-D[j]*.05)],t=>.016*(1-t)+.001,4);k++;far+=every}
  far-=l
 }
 for(let i=0;i<roses;i++){const p=path[floor((i+.6)/roses*(path.length-1))];rose(b,p,.09,dye,i+seed)}
}
export function rose(b,[x,y,z],r,c,seed=0){for(let k=0;k<3;k++)for(let i=0;i<5;i++){const a=i/5*tau+k*.6+seed,R=r*(1-k*.27),h=r*(.1+k*.32),P=(u,v)=>[x+cos(a+u)*R*v,y+h+v*r*.5,z+sin(a+u)*R*v];b.face('canvas',c,P(0,.15),P(-.75,.8),P(0,1.1),P(.75,.8),.75);b.face('canvas',c,P(.75,.8),P(0,1.1),P(-.75,.8),P(0,.15),.9)}}
// An open boat, keel along z, x,y,z its middle at the keel. Strakes both ways round.
export function boat(b,x,y,z,L,B,D,c,{a=0,rail_=honey,over=false,n=14}={}){
 const m=b.at(x,y,z,a),k=5,S=(t,s)=>{const u=t*2-1,w=B/2*(1-abs(u)**2.6),h=D*(.86+.34*u*u)*s**1.5,lift=.16*D*abs(u)**3;return [w*sin(s*PI/2)**.85,h+lift,u*L/2]}
 const flip=([X,Y,Z])=>over?[X,-Y,Z]:[X,Y,Z]
 for(const f of sides)for(let i=0;i<n;i++)for(let j=0;j<k;j++){
  const q=[S(i/n,j/k),S((i+1)/n,j/k),S((i+1)/n,(j+1)/k),S(i/n,(j+1)/k)].map(([X,Y,Z])=>flip([f*X,Y,Z])),C=c[j%c.length]
  m.face('oak',C,q[0],q[1],q[2],q[3],.8);m.face('oak',C,q[3],q[2],q[1],q[0],.62)
 }
 for(const f of sides)m.tube('oak',rail_,run(n,t=>flip([f*S(t,1)[0],S(t,1)[1],S(t,1)[2]])),.028,6)
 m.tube('oak',rail_,run(n,t=>flip([0,S(t,0)[1]-.02,S(t,0)[2]])),.03,6)
 for(const u of [.26,.5,.72]){const [w,h,Z]=S(u,.72);m.box('oak',rail_,0,over?-h-.02:h,Z,w*2,.03,.2)}
 return m
}
export function oar(b,A,B,dye=0xf0e3c4){
 const d=norm(B.map((v,i)=>v-A[i])),l=hypot(...B.map((v,i)=>v-A[i])),at=t=>A.map((v,i)=>v+d[i]*t),s=abs(d[2])>.6?[1,0,0]:[-d[1],d[0],0],k=norm(s),W=.075
 b.tube('oak',pale,[A,at(l*.4),at(l*.8)],.024,7);b.tube('oak',walnut,[A,at(.32)],.03,7)
 const P=(t,u,o)=>at(t).map((v,i)=>v+k[i]*u+(i===2&&abs(d[2])<.6?o:i===1&&abs(d[2])>=.6?o:0))
 for(const o of [.012,-.012]){const q=[P(l*.74,-.03,o),P(l*.74,.03,o),P(l*.82,W,o),P(l*.82,-W,o)],r=[P(l*.82,-W,o),P(l*.82,W,o),P(l,W*.9,o),P(l,-W*.9,o)];for(const [e,c] of [[q,pale],[r,dye]]){b.face('oak',c,...e);b.face('oak',c,...[...e].reverse())}}
}
export {hash,norm}
