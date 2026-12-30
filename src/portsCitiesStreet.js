import {yardBlock} from './portsCitiesYard.js'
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
 const wall=[0x898e90,0xb6b5af,0x9d9f9d,0xbfc1bf,0xaeb1af][b.bay%5]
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

function bays(f,b,sign){
 const {w,h,bay,step}=b,z=b.d/2-b.walk,hotel=b.roof===3
 const n=hotel?7:Math.max(2,Math.round(w/(2.8+bay%3*.54)))
 const width=(w-.7)/n
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*width
  const face=z+(hotel&&Math.abs(x)>8.8?1.4:0)
  const deep=(i+bay)%3===0&&!hotel
  const span=Math.min(width-.58,1.37+(i+bay)%3*.35)
  box(f,shadow,x,.22,face,width-.38,i===bay%n?3.53:2.85,.11)
  if(deep){
   box(f,light,x,4.08,face,width-.17,h-4.52,1.45)
   box(f,slate,x,h-.51,face,width-.11,.27,1.65)
  }
  for(let j=1;j<b.n;j++){
   const y=4.83+(j-1)*step,F=face+(deep?.74:0)
   box(f,slate,x,y,F,span,step*.62,.11)
   if(span>1.85)box(f,stone,x,y,F+.08,.12,step*.62,.09)
   if(!deep&&j===1&&(bay%2||hotel)){
    box(f,light,x,y-.25,F+.47,width-.04,.19,1.19)
    box(f,stone,x,y-.06,F+1,width-.08,.62,.13)
    for(const side of sides)box(f,stone,x+side*(width-.16)/2,y-.06,F+.52,.09,.62,1.01)
   }
  }
 }
 for(const side of b.ends||[]){
  const g=f.at(side*(w-.14)/2,0,-b.walk/2,side*PI/2),d=b.d-b.walk
  const count=Math.max(2,Math.floor(d/3.3))
  box(g,stone,0,3.85,0,d,.42,.62)
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*(d-.8)/count
   box(g,shadow,x,.22,0,(d-.8)/count-.44,2.91,.11)
   if(bay%2===0)for(let j=1;j<b.n;j++)box(g,slate,x,4.83+(j-1)*step,0,1.52,step*.63,.1)
  }
  if(bay%2)sign(g,10+bay%4,0,4.63,.13,d*.89,Math.min(3.7,h-5))
 }
 const rear=f.at(0,0,-b.d/2,PI)
 if(b.kind==='yard'&&bay%3===0)sign(rear,10+bay%4,0,2.19,.14,w*.84,3.22)
 else for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*width
  box(rear,shadow,x,.36,0,width*.54,2.38,.08)
  for(let j=1;j<b.n;j++)box(rear,slate,x,4.83+(j-1)*step,0,1.21,1.76,.11)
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

export function* stationBlocks(m,s,row,sign){
 for(const b of s.street){
  if(b.plot.gone||b.kind==='paving'||b.stand&&row.front)continue
  if(b.work&&!!row.stock!==(b.kind==='square'||b.kind==='garden'))continue
  const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
  if(b.work)yardBlock(f,b,roof,sign)
  else if(b.stand)stand(f,b)
  else if(row.front){
   if(b.n)frontage(f,b)
  }else if(b.kind==='ramp')ramp(f,b)
  else{
   box(f,stone,0,-.66,(b.d-b.walk)/2,b.w,.66,b.walk)
   bays(f,b,sign)
  }
  yield
 }
}
