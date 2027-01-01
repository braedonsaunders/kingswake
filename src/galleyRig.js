import {sides,tau} from './portsMason.js'
import {band,lathe,norm,moulding} from './timbers.js'
import {Y1,Y2,house,mast,sheer,half} from '../shared/galleyDeck.js'

const {PI,sin,cos,abs,pow}=Math
const hemp=0x60482f,tar=0x392720,bone=0xf3e1b5
const yards={
 human:{wood:0x966137,edge:0xd9a049,canvas:0xe7c881,stripe:0x782e23,light:0xffb443,panes:6},
 elf:{wood:0xf2deb1,edge:0xe8e8c3,canvas:0xfff6da,stripe:0x276a58,light:0xffe499,panes:8},
 dwarf:{wood:0x483a31,edge:0xe7a041,canvas:0xc88a37,stripe:0x213449,light:0xff8624,panes:4},
 orc:{wood:0x73442e,edge:bone,canvas:0xad4125,stripe:0x372323,light:0xff7129,panes:5}
}
export const ensign={y:sheer(22.6)+5.1,z:23.9},truck={y:25.4,z:mast}
const points=(n,p)=>Array.from({length:n+1},(_,i)=>p(i/n))
function rig(b,near){
 b.tube('oak',0xb07842,[[0,Y2,mast],[0,25.58,mast]],t=>.34-.205*t,near?14:7)
 b.tube('oak',0x8f5c33,[[0,sheer(22.4)-.04,22.45],[0,ensign.y+.12,ensign.z]],t=>.115-.05*t,7)
 for(const h of [Y2,12,22.2,24])b.round('brass',0xcd9444,0,h,mast,.43-(h-Y2)*.012,.18,.42-(h-Y2)*.012,9)
 for(const f of sides){
  const top=[f*.13,23.8,mast]
  b.cord([top,[f*4.34,Y2+.25,5.6]],.04,tar,5)
  b.cord([top,[f*4.38,Y2+.35,-2]],.05,tar,5)
  if(!near)continue
  for(let i=0;i<4;i++){
   const z=-6+i*1.14
   b.cord([top,[f*4.43,Y2+.25,z]],.031,tar,5)
   b.box('oak',hemp,f*4.43,Y2,z,.21,.46,.21)
  }
  for(let i=0;i<33;i++){
   const t=i/39,x=f*(4.43-4.3*t)
   b.cord([[x,Y2+.25+t*16.05,-6-1.7*t],[x,Y2+.25+t*16.05,-2.58-5.12*t]],.017,hemp,4)
  }
 }
 b.cord([[0,24.3,mast],[0,4.4,-24.1]],.045,tar,6)
 b.cord([[0,24.1,mast],[0,11.1,7.7]],.04,tar,5)
}
// A braced yard. The foot is drawn to the sheets, the belly stands well
// ahead of the mast. The narrow stripe across the foot follows every fold.
function sail(b,id,near,{canvas,stripe,edge}){
 const tilt=-.32,v=b.at(0,0,mast-.55,tilt),elf=id==='elf',orc=id==='orc'
 const span=elf?9.5:8.65,n=near?54:18,rows=near?[0,.026,.09,.2,.35,.5,.65,.8,.9,.938,.957,.99,1]:[0,.25,.5,.75,1]
 const foot=x=>11.6-1.38*x*x-(orc?.72*abs(sin(4.5*PI*(x+1))):0)
 const P=(x,t)=>[x*span*(1-.13*t+.055*sin(t*PI)),22.55*(1-t)+t*foot(x),
  -.13-2.36*pow(sin(PI*t),.78)*(1-.76*x*x)+.9*t*x*x+.13*sin(14*PI*x+.8*sin(6*t))*sin(t*PI)]
 v.tube('oak',0xa3703e,[[-span-.68,22.74,0],[0,22.74,0],[span+.68,22.74,0]],t=>.13+.1*sin(PI*t),8)
 for(const f of sides){
  const end=[f*(span+.58),22.74,0],corner=P(f,1),Q=q=>v.point(...q)
  b.cord([Q(end),[0,24.95,mast]],.037,tar,5)
  b.cord([Q(end),[f*4.45,Y2+.92,6.6]],.035,hemp,4)
  b.cord([Q(corner),[f*4.45,Y2+.75,1.3]],.055,hemp,5)
  v.cord(rows.map(t=>P(f,t)),.041,hemp,4)
  if(near&&f>0)v.cord(points(18,t=>P(t*2-1,1)),.042,hemp,4)
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
  const x=i*2/n-1,d=2/n,c=near&&(j===0||j===9||j===11)?edge:Math.floor(i*9/n)%2?stripe:canvas
  for(const f of sides)band(v,'canvas',1,(k,e)=>{
   const u=x+d*k,t=rows[j+e],q=P(u,t),l=P(u-.002,t),r=P(u+.002,t)
   return [q,norm([f*(l[2]-r[2])/(r[0]-l[0]),f*-.58*cos(t*PI)*(1-.72*u*u),f]),u*5,t*5,c,(.79+.2*sin(PI*t))*(i%3===1?.93:1)]
  })
  if(near&&j===0&&i%6===0){
   const x=i*2/n-1
   for(const f of sides)v.cord(rows.map(t=>{
    const [a,h,z]=P(x,t)
    return [a,h,z+f*.018]
   }),.015,hemp,3)
  }
  if(near&&j===0&&i%2===0){
   const q=P(x,0)
   v.cord([q,[q[0],22.96,-.12],[q[0],22.96,.15],[q[0],22.56,.09]],.034,hemp,5)
  }
 }
}
// Carve the stem out of tapered timbers. Horn, hooked beak, leaf and the
// stepped iron beard all follow the same rake from the waterline.
function carving(b,id,near,{edge,wood,stripe}){
 const p=b.at(0,0,-23),n=near?10:5
 const sweep=(c,path,r)=>p.tube('oak',c,path,t=>r*(1-.985*t*t),n)
 const elf=id==='elf',orc=id==='orc',dwarf=id==='dwarf',h=elf?8.3:dwarf?5.6:6.8
 p.tube('oak',wood,[[0,.26,.06],[0,2.9,-.51],[0,4.2,-1.28],[0,h-.66,-1.1],[0,h,-1.68]],t=>.29+.23*sin(t*PI),n)
 for(const f of sides){
  const x=f*.33
  sweep(edge,[[x,2.9,-.45],[x*1.34,4,-1.12],[x*1.28,h-.6,-.96],[x,h,-1.68]],.123)
  if(elf){
   for(let j=0;j<3;j++){
    const y=4+j*.84
    sweep(j===1?stripe:wood,[[x,y,-1],[x*2,y+.63,-.1],[x*2.5,y+1.1,.36],[x*2.9,y+2,.72]],.27)
    sweep(edge,[[x*1.75,y+.42,-.41],[x*2.9,y+1.89,.72]],.068)
   }
  }else if(orc){
   sweep(bone,[[x,4.32,-1.43],[x*2.6,4.5,-1.88],[x*3.5,5.15,-2.36],[x*3.3,6.1,-2.65],[x*2.7,6.86,-2.46]],.38)
   sweep(bone,[[x,h-.2,-1.35],[x*3,h+.46,-.95],[x*4,h+1.47,-.4]],.24)
  }else if(dwarf){
   for(let j=0;j<4;j++){
    p.box('oak',j%2?edge:0x5d5550,x*(1.1+j*.22),3.2+.33*j,-1.34,.24,2.45-.23*j,.53)
    p.box('oak',edge,x*(1.2+j*.22),5.55,-1.64+.2*j,.24,1.64-.24*j,.3)
   }
  }else{
   for(let j=0;j<5;j++)sweep(j%2?wood:edge,[[x,4.1+j*.34,-1.14],[x*1.8,4.65+j*.36,-.55],[x*2.1,4.86+j*.4,.97-j*.15]],.21)
  }
  const eye=p.at(f*.46,h-.18,-1.58,f*PI/2)
  for(const [c,r,d] of [[tar,.27,.01],[edge,.21,.035],[tar,.105,.051],[bone,.04,.075]])for(let i=0;i<12;i++){
   const pt=k=>[r*cos(k*PI/6),.83*r*sin(k*PI/6),d]
   eye.face('oak',c,[0,0,d],pt(i),pt(i+1))
  }
  sweep(edge,[[x*.9,h+.02,-1.99],[x*1.54,h+.09,-1.58],[x*1.18,h+.14,-.69]],.124)
  sweep(wood,[[x*.73,h-.36,-1.38],[x*.64,h-.43,-1.89],[x*.5,h-.49,-2.38]],.12)
  const rail=points(near?20:6,t=>{
   const z=-23+13*t
   return [f*(half(z)+.08),sheer(z)+.72+2.2*(1-t)**4,z-1.14*(1-t)**3]
  })
  b.tube('oak',wood,rail,.155,n)
  b.tube('oak',edge,rail.map(([x,y,z])=>[x,y+.14,z]),.056,n)
  if(near)for(let j=1;j<12;j++){
   const [x,y,z]=rail[j]
   b.beam('oak',wood,[x,y,z],[x*.93,sheer(z)+.44,z+.15],.126)
  }
 }
 sweep(dwarf?edge:wood,[[0,h-.19,-1.4],[0,h-.02,-1.82],[0,h-.15,-2.35],[0,h-(elf?.3:.78),-2.67]],.49)
}
function canopy(b,near,{stripe,canvas,wood,edge}){
 const n=near?10:4
 for(const f of sides){
  b.beam('oak',wood,[f*4.46,Y1,16.72],[f*4.46,8.01,16.72],.15)
  for(const z of [12.6,16.72])b.beam('oak',wood,[0,9.46,z],[f*4.46,7.93,z],.12)
  for(let i=0;i<n;i++){
   const P=(t,z)=>[4.56*t*f,9.57-1.52*t-.42*sin(t*PI),z]
   const a=P(i/n,12.5),c=P((i+1)/n,12.5),d=P((i+1)/n,16.94),e=P(i/n,16.94)
   for(const q of [[a,c,d,e],[e,d,c,a]])b.face('canvas',i%2?stripe:canvas,...q)
  }
  if(near)for(let i=0;i<8;i++){
   const z=12.5+i*.55,x=f*4.56
   for(const e of sides)b.face('canvas',i%2?stripe:edge,[x,8.05,z+.275+e*.275],[x,8.05,z+.275-e*.275],[x,7.61,z+.275])
  }
 }
 b.beam('oak',wood,[0,9.55,12.35],[0,9.55,17.15],.15)
}
function lantern(b,x,y,z,s,{panes:n,edge,light},near=true){
 const v=b.at(x,y,z)
 if(!near){v.box('fire',light,0,-.54*s,0,.29*s,.39*s,.29*s);return}
 lathe(v,'fire',light,0,0,0,[[.092,-.55],[.184,-.37],[.105,-.14]].map(([r,y])=>[r*s,y*s]),n,.64)
 lathe(v,'oak',edge,0,0,0,[[.23*s,-.15*s],[.052*s,0]],n)
 v.round('oak',tar,0,-.62*s,0,.15*s,.08*s,.13*s,n)
 for(let i=0;i<n;i++){
  const a=i*tau/n
  v.tube('oak',tar,[[.104,-.54],[.19,-.37],[.114,-.13]].map(([r,h])=>[s*r*sin(a),s*h,s*r*cos(a)]),.016*s,4)
 }
 v.effect('halo',0,-.35*s,0,2.65*s)
}
export function dress(b,id,near,lamps){
 const y=yards[id]
 for(const f of sides){
  // Clinker strakes and the darker rubbing wale wrap around the stern.
  for(const [h,c,w] of [[-.77,tar,.17],[-.58,y.wood,.09],[.37,y.wood,.18],[.53,y.edge,.044]]){
   const path=points(near?42:16,t=>{
    const z=-22.9+t*45.9
    return [f*(half(z)*(h<0?.99:1.01)+.026),sheer(z)+h,z]
   })
   moulding(b,'oak',c,path,[f,0,0],[[-.07,0],[.04,.03],[.068,w],[-.06,w]])
   if(f>0)b.box('oak',c,0,sheer(23)+h,23.012,6.92,w,.114)
  }
  if(near){
   for(const z of [-18.4,-15.6,14,17,20.7]){
    const x=half(z)+.11,a=b.at(f*x,sheer(z),z,f*PI/2)
    for(const i of sides)a.beam('oak',y.wood,[i*.52,.56,0],[i*.16,-.52,0],.1)
    a.beam('oak',y.edge,[0,.58,0],[0,-.54,0],.088)
   }
   for(let i=0;i<8;i++){
    const z=-9.8+2.92*i
    b.box('oak',y.wood,4.52*f,Y2+.19,z,.093,.69,1.32)
    b.box('oak',y.stripe,4.59*f,Y2+.24,z,.07,.58,1.22)
    const v=b.at(4.64*f,Y2+.54,z,f*PI/2)
    for(const e of sides)for(const d of sides)v.beam('oak',y.edge,[0,e*.265,0],[d*.44,0,0],.055)
   }
  }
 }
 sail(b,id,near,y);carving(b,id,near,y);canopy(b,near,y)
 for(const [x,h,z,s] of lamps)lantern(b,x,h,z,s,y,near)
 for(const f of sides){
  for(const z of [house.z0,house.z1]){
   b.beam('oak',y.wood,[f*1.7,Y2,z],[f*1.7,Y2+3.25,z],.21)
   b.beam('oak',y.edge,[f*1.7,Y2+2.52,z],[f*2.52,Y2+2.52,z],.114)
   lantern(b,f*2.38,Y2+2.48,z,1.46,y,near)
  }
  for(const [z0,z1,h,x] of [[-10.4,12.7,Y2,4.62],[-12.2,17,Y1,4.77]]){
   const n=near?22:11
   for(let i=0;i<n;i++){
    const z=z0+(i+.5)*(z1-z0)/n,d=(z1-z0)/n,a=b.at(x*f,h,z,f*PI/2)
    a.box('oak',y.wood,0,-.36,.02,d,.35,.145)
    a.box('oak',y.edge,0,-.135,.105,d,.06,.06)
    if(!near)continue
    const m=id==='elf'?.5:id==='orc'?.62:.36
    a.face('canvas',i%2?y.stripe:y.canvas,[-d*.46,0,.11],[0,-m-.26,.11],[d*.46,0,.11])
    a.face('canvas',y.edge,[-.08,-.2,.12],[0,-m-.18,.12],[.08,-.2,.12])
   }
  }
 }
}
export function fittings(b,near){
 rig(b,near)
 for(const f of sides){
  for(const z of [-9,-3,3,9]){
   const q=b.at(f*4.4,Y2,z)
   q.box('oak',tar,0,0,0,.22,1.24,.22)
   q.round('brass',0xcf9c4a,0,1.21,0,.16,.24,.024,7)
  }
 }
}
