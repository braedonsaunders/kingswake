import {from} from '../shared/plan.js'
import {sides} from './portsMason.js'

const {PI,ceil,abs}=Math
const curb=0xc5c3b9,slate=0x686e70,coal=0x343939,board=0x909492
const box=(f,c,...p)=>f.box('plain',c,...p)
const bar=(f,c,...p)=>f.beam('plain',c,...p)

// The ribbon bends with the cart road. Its graded surface is also the
// height used for every footstep and carriage wheel.
const line=[[-194,75],[-194,64],[-191,60],[-187,53],[-187,51],[-179,50],[-171,50],[-147,52],[-115,56],[-76,61],[16,73],[99,84],[130,88]]
function* road(m,s,chart,tiles){
 const f=m.at(0,0,0,s.a)
 const left=[-5.9,-3.8,-3.54,3.54,3.8,5.9]
 let prev
 for(let i=1;i<line.length;i++){
  const [u,v]=line[i-1],[x,z]=line[i],w=x-u,d=z-v,len=Math.hypot(w,d),n=ceil(len/1.45)
  for(let j=i===1?0:1;j<=n;j++){
   const a=u+w*j/n,b=v+d*j/n
   const tile=tiles.find(t=>a>=t.u&&a<=t.u+t.w&&b>=t.v&&b<=t.v+t.d)
   if(!tile||tile.plot.gone){prev=null;continue}
   const row=left.map((l,k)=>{
    const X=a-l*d/len,Z=b+l*w/len,p=from(s,X,Z)
    return [X,chart.height(p.x,p.z)+(k===2||k===3?.119:.186),Z]
   })
   if(prev)for(let k=0;k<5;k++){
    const color=k===2?slate:k===1||k===3?curb:0xabaeac
    f.face('plain',color,prev[k+1],row[k+1],row[k],prev[k])
   }
   prev=row
   if(j%8===7)yield
  }
 }
}

export function* streetGround(m,s,chart){
 const tiles=s.street.filter(b=>b.kind==='paving')
 for(const b of tiles){
  if(b.plot.gone)continue
  const f=m.at(b.x-s.x,0,b.z-s.z,b.a),w=ceil(b.w/2),d=ceil(b.d/2)
  const row=i=>Array.from({length:w+1},(_,j)=>{
   const x=b.w*(j/w-.5),z=b.d*(i/d-.5),p=from(b,x,z)
   return [x,chart.height(p.x,p.z)+.072,z]
  })
  let prev=row(0)
  for(let i=1;i<=d;i++){
   const next=row(i)
   for(let j=0;j<w;j++){
    const x=b.u+j*2,z=b.v+i*2
    const square=x< -177&&z>=46&&z<76
    const lane=x>=-54&&x< -40||x>=38&&x<52||x>=-94&&x< -86||z>=16&&z<=24
    const c=square?0xb5b5ab:lane?0x84898a:z<0?0x777d7b:0x999b97
    f.face('plain',c,next[j],next[j+1],prev[j+1],prev[j])
   }
   prev=next
   if(i%2===0)yield
  }
 }
 yield* road(m,s,chart,tiles)
}

function garden(f,b){
 const x=b.shed
 box(f,board,x,0,3.23,3.8,2.38,3.3)
 box(f,slate,x,2.38,3.23,4.12,.25,3.7)
 box(f,coal,x,.02,1.57,1.07,2.07,.09)
 for(const side of sides){
  box(f,slate,4.74*side,0,0,.09,1.01,10.7)
  box(f,board,side*3.26,0,-5.3,2.86,.83,.1)
 }
 box(f,slate,0,0,5.31,9.6,1.12,.11)
 for(let j=-3;j<=3;j++){
  box(f,slate,j*1.14,0,-1.9,.91,.2,4.41)
  for(let i=0;i<4;i++)box(f,j%2?0x848882:0x686f68,j*1.14,.2,i-3.46,.68,.31,.79)
 }
}

export function yardBlock(f,b,roof,sign){
 const {kind,w,d,h}=b
 if(kind==='garden')return garden(f,b)
 if(kind==='square'){
  const g=f.at(3,0,-2)
  g.round('plain',slate,0,-.35,0,1.72,.88,1.45,10)
  g.round('plain',curb,0,.53,0,.72,4.72,.41,10)
  g.round('plain',coal,0,5.25,0,.81,.92,.43,8)
  box(f,board,-.4,-.48,5.2,1.8,3.27,4)
  box(f,slate,-.4,2.79,5.2,2.25,.27,4.4)
  return
 }
 if(kind==='coal'){
  for(const x of [-11,0,11]){
   for(const side of sides)box(f,slate,x+side*5.3,-.8,1,.32,3.7,12)
   box(f,slate,x,-.8,-5,10.7,3.7,.34)
   f.round('plain',coal,x,-.48,1,5.1,4+abs(x)*.12,1.2,8)
  }
  return
 }
 if(kind==='workshop'){
  const g=f.at(0,0,-7)
  box(g,board,0,-.8,0,11,5.4,10)
  roof(g,11,10,h,2)
  for(const x of [-2.4,2.4])box(g,coal,x,0,5,4.2,3.5,.11)
  for(const side of sides)box(f,slate,side*5.9,-.4,5,.14,2.19,16)
  return
 }
 box(f,board,0,-1.2,0,w,h+1.2,d)
 roof(f,w,d,h,kind==='brewery'?0:1)
 for(const side of sides){
  const g=f.at(0,0,0,side>0?0:PI)
  if(kind==='signal'){
   box(g,coal,0,4.14,d/2,w-.32,2.22,.18)
   box(g,curb,0,4,d/2,w+.2,.22,.54)
   g.round('plain',coal,2,6.8,0,.12,5.5,.12,8)
   box(g,slate,2.85,11.51,0,2,.41,.19)
  }else{
   for(let i=-w/2+3.3;i<w/2-1;i+=6.7){
    box(g,coal,i,.2,d/2,4.2,3.43,.13)
    box(g,slate,i,h-2.34,d/2,3.74,1.55,.14)
   }
   box(g,slate,0,3.8,d/2,w+.22,.27,2.7)
  }
 }
 if(kind==='brewery'){
  f.round('plain',slate,7,h,0,2.23,31,1.46,16)
  for(const y of [h+25,h+29,h+31])f.round('plain',curb,7,y,0,1.87,.66,1.87,16)
  for(const x of [-13,-5]){
   f.round('plain',curb,x,h,0,3.6,6,3.6,12)
   f.round('plain',slate,x,h+6,0,3.8,5,.8,12)
  }
  sign(f,10,0,h-4.48,d/2+.17,17,2.35)
 }
}
