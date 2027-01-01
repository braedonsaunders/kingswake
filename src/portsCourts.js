import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'
import {flag} from './portsStreet.js'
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
