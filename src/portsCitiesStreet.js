import {sides} from './portsMason.js'

const {PI,sin,cos}=Math
const slate=0x535960,stone=0x969894,light=0xc3c2b9,shadow=0x393e42
const box=(f,c,...p)=>f.box('plain',c,...p)
const beam=(f,c,...p)=>f.beam('plain',c,...p)

// Leave the roof shapes legible through the glass at the end of the shed.
function roof(f,w,d,h,type){
 const x=w/2+.06,z=d/2+.14
 if(type===0){
  box(f,slate,0,h,0,w,.16,d)
  box(f,light,0,h,z-.18,w,.84,.32)
 }else if(type===2){
  for(const side of sides){
   const g=f.at(0,0,0,side<0?PI:0)
   g.face('plain',stone,[-x,h,z],[x,h,z],[0,h+2.95,z])
   g.face('plain',slate,[x,h,z],[x,h,-z],[0,h+2.95,-z],[0,h+2.95,z])
  }
 }else{
  const rise=type===3?3.5:2.37
  for(const side of sides){
   const g=f.at(0,0,0,side<0?PI:0)
   g.face('plain',slate,[-x,h,z],[x,h,z],[x-1.6,h+rise,0],[-x+1.6,h+rise,0])
   g.face('plain',slate,[x,h,z],[x,h,-z],[x-1.6,h+rise,0])
  }
 }
 box(f,stone,x-1.55,h-.37,-1.58,.86,3.7,1.33)
}

function frontage(g,b){
 const {h,walk,roof:type}=b,d=b.d-walk,w=b.w-.14,z=d/2
 const f=g.at(0,0,-walk/2)
 const wall=[0x969b9b,0xb6b5af,0xaaada8,0xbfc1bf][type]
 box(f,wall,0,-1.45,0,w,h+1.45,d)
 box(f,light,0,h-.46,0,w+.13,.46,d+.56)
 box(f,stone,0,3.85,z,w+.07,.42,.62)
 roof(f,w,d,h,type)
 if(type!==3)return
 // A recessed middle and two projecting ends give the hotel a forecourt
 // of its own. The round corner marks the turn off the carriage road.
 for(const side of sides){
  const p=f.at(side*(w/2-3.45),0,z-1.4)
  box(p,light,0,0,0,6.9,h+1.4,5.6)
  roof(p,6.78,5.6,h+1.4,1)
 }
 const t=f.at(w/2-2.82,0,z-.85)
 t.round('plain',stone,0,0,0,2.82,h+2.8,2.82,16)
 t.round('plain',light,0,h+2.79,0,3.12,.51,3.12,16)
 t.round('plain',slate,0,h+3.3,0,3.12,4.2,.23,16)
 box(f,slate,0,3.6,z+1.38,14,.48,2.98)
 for(const x of [-6.5,-3.45,3.45,6.5])box(f,stone,x,0,z+2.53,.29,3.6,.29)
}

function bays(f,b){
 const w=b.w,z=b.d/2-b.walk,hotel=b.roof===3
 const n=hotel?7:Math.max(2,Math.round(w/3))
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*(w-.7)/n
  const face=z+(hotel&&Math.abs(x)>8.8?1.4:0)
  box(f,shadow,x,.22,face,(w-.7)/n-.38,3.22,.085)
  for(let j=1;j<b.n;j++)box(f,slate,x,1.59+j*3.34,face,1.41,2.09,.083)
 }
}

function cab(f){
 box(f,slate,0,.64,-1.72,1.57,1.51,1.76)
 box(f,stone,0,1.36,-.83,1.34,.72,.11)
 box(f,shadow,0,2.13,-1.57,1.74,.16,2.17)
 for(const side of sides){
  const x=side*.89
  const pt=a=>[x,.8+.73*cos(a),-1.58+.73*sin(a)]
  for(let i=0;i<12;i++){
   beam(f,shadow,pt(i*PI/6),pt((i+1)*PI/6),.12)
   if(i%2===0)beam(f,slate,[x,.8,-1.58],pt(i*PI/6),.072)
  }
  beam(f,shadow,[x*.74,.87,-1.4],[x*.62,.99,1.57],.075)
  for(const z of [.41,1.59])beam(f,stone,[side*.24,1.31,z],[side*.22,.02,z+.09*side],.18)
 }
 box(f,stone,0,.94,1.03,.72,.71,1.69)
 beam(f,stone,[0,1.2,1.61],[0,2.12,2.07],.45,.49)
 beam(f,stone,[0,2.06,1.99],[0,1.77,2.64],.32,.32)
}

function stand(f,b){
 if(b.kind==='cab')return cab(f)
 if(b.kind==='bags'){
  box(f,shadow,0,.24,0,1.26,.21,2.21)
  box(f,stone,0,.45,.28,1,.82,1.25)
  box(f,light,0,.45,-.69,1.22,.49,.55)
  return
 }
 box(f,stone,0,0,0,b.w,.96,b.d)
 if(b.kind==='news')box(f,slate,0,.96,-.75,b.w,1.54,.94)
 for(const side of sides)box(f,shadow,side*(b.w/2-.12),.92,0,.12,1.64,.12)
 box(f,light,0,2.53,0,b.w+.37,.17,b.d+.38)
 for(let i=-2;i<=2;i++)box(f,slate,i*b.w*.188,.96,.31,b.w*.17,.29+.1*(i%2),.86)
}

function ramp(f,b){
 const rise=b.plot.floors[0].y
 beam(f,stone,[0,rise-.32,-5.5],[0,-.32,5.5],12,.64)
 for(const side of sides){
  for(let j=0;j<9;j++)box(f,light,side*13.5,b.plot.floors[1+j].y-.55,(j-4)*11/9,15,.55,11/9)
  for(const x of [6,20.8])beam(f,slate,[side*x,rise-.15,-5.5],[side*x,-.15,5.5],.29,.68)
 }
}

export function* stationBlocks(m,s,row){
 for(const b of s.street){
  if(b.plot.gone||b.stand&&row.front)continue
  const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
  if(b.stand)stand(f,b)
  else if(row.front){
   if(b.n)frontage(f,b)
  }else if(b.kind==='ramp')ramp(f,b)
  else{
   box(f,stone,0,-.66,(b.d-b.walk)/2,b.w,.66,b.walk)
   bays(f,b)
  }
  yield
 }
}
