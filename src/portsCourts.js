import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,navy,tau} from './portsMason.js'
import {flag,banner} from './portsStreet.js'
import {bell,clockFace} from './portsTrades.js'
const {sin,cos,PI,min,abs}=Math

// Paving inlaid with dark setts, traceries of the three voting houses
// and the brass compass on which the royal standards used to be raised.
function inlay(b,r,n,dyed,col){
 const point=(t,u)=>[sin(t)*r*u,.014,cos(t)*r*u]
 for(let i=0;i<n;i++){
  const a=i*tau/n,v=(i+1)*tau/n,c=(a+v)*.5
  const k=i%2?.57:.75
  const p=point(a,.2),q=point(c,k),s=point(v,.2)
  b.face('pave',i%2?granite:col,point(a,1),point(v,1),point(v,.91),point(a,.91))
  b.face('pave',dyed,p,q,s)
  b.face('pave',col,point(a,0),p,s)
  b.face('pave',col,point(a,.82),point(c,.85),q)
  b.face('pave',granite,q,point(c,.85),point(v,.82))
 }
}

function carpets(b,w,d,l){
 for(const f of sides){
  for(let j=0;j<3;j++){
   const z=f*(d/2-1)-j*f*.34
   b.box('pave',j===1?granite:l.trim,0,.003,z,w,.013,j===1?.45:.16)
  }
 }
 inlay(b,min(4.87,d*.144),16,l.dye,lime)
}
function feasting(b,l,d){
 for(let i=0;i<3;i++){
  const z=(i-1)*d*.29
  const n=24,width=13.4
  for(const f of sides){
   b.round('oak',honey,f*width,0,z+.81,.16,10.85,.13,8)
   b.beam('oak',oak,[f*width,9.97,z],[f*width,10.5,z+1.62],.19)
   b.beam('oak',oak,[f*width,7.9,z+.81],[f*(width-1.5),9.16,z+.81],.14)
  }
  for(let j=0;j<n;j++){
   const point=(j,x)=>[width*(j*2/n-1),10-3.14*sin(PI*j/n)+.5*x,z+x*1.62]
   const c=(j+i)%3?l.dye:lime
   b.face('canvas',c,point(j,0),point(j+1,0),point(j+1,1),point(j,1))
   b.face('canvas',c,point(j,1),point(j+1,1),point(j+1,0),point(j,0))
   b.beam('oak',oak,point(j,1),point(j+1,1),.069)
   if(j%2===1){
    const [x,y]=point(j,0)
    b.box('plain',soot,x,y-.27,z,.02,.29,.02)
    b.lamp(x,y-.24,z,1.3,{glow:0})
   }
  }
 }
}

// Four worn paths between grass and curb, cut into the same mesh as the
// paving. The well remains accessible from every direction.
function common(b,r,id){
 const n=id==='pine'?16:id==='oak'?24:20
 for(let i=0;i<n;i++){
  const a=i*tau/n,v=(i+1)*tau/n
  const tile=(lo,hi,hue,mat='plain')=>{
   const p=(t,u)=>[sin(t)*u,.037,cos(t)*u]
   b.face(mat,hue,p(a,hi),p(v,hi),p(v,lo),p(a,lo))
  }
  tile(r,r+.26,i%2?0x97866a:0xb2a587,'pave')
  if(i%(n/4)===0||i%(n/4)===n/4-1)continue
  tile(2.2,r,0x718445,'moss')
  // Seed heads and clumps of short grass on the verge.
  for(let j=0;j<16;j++){
   const t=a+(v-a)*((j*.618)%1),u=2.36+(r-2.55)*((j*.766+i*.43)%1)
   const x=sin(t)*u,z=cos(t)*u,h=.09+.115*((j*.657)%1)
   for(const f of sides)b.face('plain',j%2?0x899545:0x556533,
    [x-.07,.04,z-f*.045],[x+.07,.04,z+f*.045],[x+f*.08,h,z+.025])
  }
 }
}
export function square(b,p,l,stage){
 const {w,d,type}=p,{id,kind}=l.port
 if(stage!==1)return
 const plan=p.square
 if(plan?.green){common(b.at(plan.centre,0,0),plan.radius,id);return}
 if(plan?.bend){
  inlay(b.at(plan.centre,0,1.1),3.27,kind==='abbey'?16:8,l.dye,lime)
  return
 }
 if(plan?.strand){
  for(const f of sides)b.box('pave',granite,0,.008,f*2,w-.8,.012,.24)
  if(id==='salt')feasting(b,l,d)
  return
 }
 if(type==='bridge'&&w>8){
  const point=(x,t)=>[x,(p.end-p.y)*t+.012,d*(.5-t)]
  for(const f of sides){
   for(const [x,u,col] of [[2.94,3.39,l.trim],[3.39,3.47,brass],[3.47,4.79,granite]]){
    const a=f>0?x:-u,c=f>0?u:-x
    b.face('pave',col,point(a,0),point(c,0),point(c,1),point(a,1))
   }
  }
  const n=id==='crown'?8:3
  for(let i=1;i<n;i++){
   const t=i/n
   for(const f of sides){
    // The bands along the sides, met again in a brass-edged lozenge.
    const set=(k,c,up)=>b.face('pave',c,...[[f*.62*k,0],[0,f*1.08*k],[-f*.62*k,0]].map(([x,z])=>{const q=point(x,t+z/d);q[1]+=up;return q}))
    set(1,brass,.001);set(.87,l.trim,.005);set(.4,granite,.009)
    b.face('pave',granite,point(f*.64,t),point(f*1.41,t-f*.13/d),point(f*2.93,t),point(f*1.41,t+f*.13/d))
   }
  }
 }
 if(type==='court'){
  if(id==='crown'||kind==='abbey'||kind==='market')carpets(b,w,d,l)
  else if(kind==='fort'){
   inlay(b,3.5,8,granite,l.dye)
   for(const f of sides){
    b.box('pave',granite,f*3.6,.002,0,.48,.012,d)
    b.box('pave',l.trim,f*4.03,.002,0,.14,.012,d)
   }
  }else if(kind==='forge'){
   inlay(b,2.74,12,0x99401e,0x805136)
  }else inlay(b,2.8,8,l.trim,0xb49059)
 }
 if(type==='stairs'&&p.front<-20&&(kind==='abbey'||kind==='fort'||id==='crown')){
  const y=p.end-p.y
  const n=Math.ceil(y/.165)
  const half=id==='crown'?4.33:2.38
  for(let i=0;i<n;i++){
   // Fold over each stone nosing. Keep the gold woven edges continuous
   // on the risers even when seen from the base of the procession.
   const t=(i+.5)/n,z=d*(.5-t)+.053,run=d/n
   const cloth=id==='white'?0xe1c27b:l.dye
   b.box('canvas',cloth,0,t*y-.159,z,half*2,.18,run+.003)
   for(const f of sides){
    b.box('plain',gilt,f*half*.93,t*y-.151,z+.005,.136,.18,run+.003)
    if(i%5===2)b.box('brass',brass,f*half*.81,t*y+.022,z,.22,.007,run*.63)
   }
  }
 }
}

function bellGallery(b,l,x,y,z,scale){
 const m=b.at(x,y,z)
 const r=scale
 for(const f of sides){
  m.box('oak',oak,f*1.3*r,0,0,.33*r,3.6*r,.44*r)
  m.beam('oak',oak,[f*1.3*r,-1.45*r,-r],[f*1.3*r,.03,0],.17*r)
  m.box('oak',oak,f*1.3*r,0,-r,.29*r,.31*r,r*2.2)
  m.beam('oak',honey,[f*1.29*r,2*r,0],[f*.51*r,3.42*r,0],.16*r)
 }
 m.box('oak',honey,0,3.38*r,0,3.68*r,.32*r,.67*r)
 bell(m,0,.97*r,0,.88*r)
}

// An oriel supported by a row of stone corbels and open arcades.
function gallery(b,l,y,z,count,step){
 const w=count*step
 const m=b.at(0,y,z)
 m.box('stone',lime,0,0,.72,w+.51,.45,2.47)
 m.box('stone',granite,0,4.67,.72,w+.57,.67,2.69)
 for(let i=0;i<=count;i++){
  const x=i*step-w/2
  m.beam('stone',granite,[x,-1.52,0],[x,.11,1.51],.68,.51)
  m.round('stone',lime,x,.32,1.6,.36,2.61,.25,8)
  m.round('stone',granite,x,2.72,1.6,.4,.32,.41,8)
  if(i===count)break
  const u=x+step/2
  m.arch(u,2.92,1.6,step/2-.29,.31,.54,l.rock,4.95,9)
  m.panel('plain',0x221d19,u,.49,.45,step-.72,3.31)
  for(const f of sides){
   m.panel(i%3===0?'lit':'pane',i%3===0?0xe07936:navy,u+f*(step-.75)*.24,.75,.48,(step-.96)*.46,2.67,.59)
  }
  for(let j=0;j<4;j++)m.box('stone',granite,u,.75+.78*j,.56,step-.77,.131,.16)
  for(let j=-2;j<=2;j++)m.round('stone',lime,u+j*.39,.41,1.58,.087,.85,.091,6)
  m.box('stone',lime,u,1.21,1.58,step,.165,.28)
  if(i%2===0)banner(m,u,.61,2.07,1.35,2.23,l.dye)
 }
}

function belfry(b,l,stage,white){
 const c=white?lime:0xe2c895
 for(const f of sides){
  const m=b.at(f*5.8,0,10)
  if(!stage){
   m.box('stone',c,0,0,0,1.06,11,1.92)
   m.round('stone',c,0,11,0,.76,1.65,.72,8)
   m.round('slate',l.roof,0,12.6,0,.94,3.21,0,8)
  }else{
   m.box('stone',lime,0,1.32,0,1.45,.22,2.34)
   m.beam('stone',c,[0,5.6,0],[-f*2.21,9.7,-.38],.69)
   for(let j=0;j<4;j++)m.box('stone',granite,0,3.7+j*1.74,.91,1.33,.17,.43)
  }
 }
 if(stage===1){
  b.arch(0,4.04,10.09,3.33,.52,.62,c)
  for(const f of sides)b.round('stone',lime,f*3.58,0,10.11,.36,4,.32,8)
  for(const f of sides)bellGallery(b,l,f*12,10,9.92,1.39)
 }
}

function parapet(b,l,h,stage){
 const thorn=l.port.id==='thorn',rook=l.port.id==='rook'
 const z=10.93
 if(!stage){
  b.box('stone',granite,0,h-.72,z,26,.94,1.77)
  for(let i=-6;i<=6;i++){
   b.box('stone',l.rock,i*2,h,z,1.19,1.62,.87)
   b.box('stone',lime,i*2,h+1.55,z,1.31,.17,1.05)
   if(thorn)b.round('plain',iron,i*2,h+1.65,z,.33,1.71,0,6)
  }
 }else{
  gallery(b,l,rook?10:7,z,5,3.53)
  for(const f of sides){
   b.box('stone',granite,f*3.38,0,z,1.23,6.75,1.74)
   b.box('stone',lime,f*3.38,5.83,z,1.72,.33,1.92)
   banner(b,f*5.79,6.95,z+.64,1.64,4.55,l.dye,l.port.id)
  }
  b.box('stone',granite,0,6.15,z,8.16,.72,1.72)
  for(let i=-5;i<=5;i++){
   b.box('plain',iron,i*.52,5.29,z,.13,1.38,.134)
   b.round('plain',iron,i*.52,4.93,z,.025,.39,.17,5)
  }
 }
}

function lodge(b,l,id){
 const sign=id==='pine'?-1:1,m=b.at(sign*3,0,7.33)
 for(const f of sides){
  for(let i=0;i<4;i++){
   m.box('oak',honey,5.91*f,1+i*1.9,0,.81,.24,1.59)
   m.beam('oak',oak,[f*(5.8-i*1.25),7.96,0],[f*(5.8-i*1.25),8+i*1.09,0],.18)
  }
  m.round('oak',honey,f*5.91,0,.23,.36,8,.37)
  m.beam('oak',oak,[f*7.11,7.54,0],[-f*1.67,14,0],.46)
  m.beam('oak',honey,[0,9.15,0],[f*1.83,10.92,0],.32)
 }
 m.box('oak',honey,0,7.71,0,15.15,.33,.73)
 if(id==='pine'){
  for(const f of sides)for(let j=0;j<3;j++){
   const x=f*(7.37+j*.87)
   const h=12+j*4
   b.round('oak',honey,x,0,6,.32,h,.14,9)
   flag(b,x,h,6,2.1,2.6,j%2?l.dye:l.trim)
  }
 }
}
function hull(b){
 // Rib cage of the upturned hull above Driftwood's lintel.
 for(let j=-8;j<=8;j++){
  const t=j/8,x=3+t*6.6
  const h=7+2.23*t*t
  const w=1.8*(1-t*t)
  const A=[x,h,7.27],B=[x,h+.35,7.45+w],C=[x,h+1.55,7.38+w*.37]
  b.beam('oak',honey,A,B,.15);b.beam('oak',honey,B,C,.15)
  if(j===8)continue
  const v=t+.125,s=x+.825,u=7+2.23*v*v,d=1.8*(1-v*v)
  b.face('oak',0x9c3421,B,[s,u+.35,7.45+d],[s,u+1.55,7.38+d*.37],C)
  b.face('oak',oak,[s,u+.35,7.45+d],B,A,[s,u,7.27])
 }
}

export function frontage(b,p,l,stage){
 const {kind,id}=l.port
 if(stage===2)return
 if(id==='crown'&&stage){
  gallery(b,l,8.41,16.12,6,3.49)
  gallery(b,l,26.09,16.12,5,3.74)
  for(const f of sides){
   banner(b,f*7.49,25.97,17.08,3.13,10.83,l.dye,l.port.id)
   for(let j=0;j<3;j++){
    const m=b.at(f*(19.74+j*3.4),0,11.95)
    m.box('stone',granite,0,0,0,.82,18.47,.74)
    m.round('brass',gilt,0,18.46,0,.71,3.61,0,8)
   }
  }
 }else if(kind==='fort')parapet(b,l,id==='rook'?24:id==='elm'?16:19,stage)
 else if(kind==='abbey')belfry(b,l,stage,id==='white')
 else if(!stage)return
 else if(id==='oak'||id==='pine')lodge(b,l,id)
 else if(id==='west'){
  clockFace(b.at(-3,8.49,7.41),2.25)
  for(const f of sides)b.beam('oak',honey,[-3+f*5,5.67,7.31],[-3-f*4.52,10.04,7.31],.176)
 }else if(id==='drift')hull(b)
 else if(kind==='market'){
  const m=b.at(id==='cairn'?-3:3,0,7.26)
  gallery(m,l,5.06,0,5,3.08)
  if(id==='cairn')clockFace(b.at(9.7,14,5.68),3.46)
  else for(const f of sides)flag(m,f*6.4,13,0,6,3.41,l.dye)
 }else if(id==='bell'){
  bellGallery(b,l,14.1,13,4.49,2.37)
 }else if(id==='lamp'){
  for(let i=-3;i<=3;i++){
   const h=8.16-abs(i)*.54,x=-4+i*1.93
   b.box('brass',brass,x,h,7.69,.05,2.06,.041)
   b.round('lit',i%2?0x50b493:0xf5954e,x,h-.59,7.69,.38,.72,.32,8)
   b.round('brass',brass,x,h+.12,7.69,.43,.33,.09,8)
  }
 }else if(kind==='forge'){
  const x=id==='ash'?4:-4
  for(const f of sides){
   b.beam('plain',iron,[x+6*f,4.11,7.41],[x,9.5,7.41],.22)
   b.beam('plain',iron,[x+6*f,2.68,7.09],[x+6*f,5.26,8.85],.26)
  }
  b.box('slate',iron,x,5.17,8.11,13.68,.41,2.35)
  for(let i=-8;i<=8;i++)b.box('plain',brass,x+i*.76,5.25,9.31,.155,.157,.112)
 }else if(kind==='marsh'){
  const v=id==='veil'?-3:3
  for(let j=0;j<31;j++){
   const x=v-7.5+j*.5
   b.beam('oak',j%2?honey:0xb8945c,[x,8.7,7.09],[x,6.33+.13*sin(j),9.45],.51,.27)
   if(j%3===0){
    b.box('plain',soot,x,5.6,9.23,.03,.89,.03)
    b.lamp(x,5.64,9.23,1.6,{glow:2.4})
   }
  }
 }
}

// An observer on one side signals the boats, on the other records
// arrivals. Each bench looks outwards and can be sat on.
export function lookout(b,p,l,k){
 if(k!==1)return
 const m=b.at(1.47,0,.72),wood=l.trim
 b.put('bench',0,0,-.22,0,1.15)
 for(const s of sides){
  b.box('stone',granite,s*1.58,0,1.92,.27,.78,.27)
  b.box('stone',lime,s*1.58,.78,1.92,.33,.08,.33)
 }
 b.cord([[-1.58,.72,1.92],[0,.48,1.92],[1.58,.72,1.92]],.031,honey,7)
 b.put('coil',-1.37,.01,.16,.54,.82)
 if(p.f<0){
  for(const f of sides)for(const e of sides)m.box('oak',oak,f*.27,0,e*.31,.08,.89,.08)
  m.box('oak',honey,0,.88,0,.78,.08,.88)
  m.put('inkwell',-.22,.96,-.2,0,.84);m.put('scrolls',.18,.96,.07,1.2,.78)
  m.put('books',0,.01,-.1,1.4,.72)
 }else{
  m.round('stone',granite,0,0,0,.34,.25,.29,8)
  flag(m,0,.22,0,4.2,1.93,l.dye)
  m.put('coil',0,.26,0,.1,.66)
 }
 const scope=b.at(-1.5,0,1.1,-.24)
 for(let i=0;i<3;i++)scope.at(0,0,0,i*2*PI/3).beam('oak',wood,[0,0,.36],[0,1.25,0],.056)
 scope.round('brass',brass,0,1.22,0,.1,.13,.09,10)
 for(const [a,z,r,c] of [[-.5,.35,.065,oak],[-.56,-.31,.045,brass],[.29,.55,.087,gilt],[-.59,-.55,.054,iron]])
  scope.tube('brass',c,[[0,1.38+a*.13,a],[0,1.38+z*.13,z]],r,12)
}
