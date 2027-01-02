import * as T from 'three'
import {Mason,sides} from './portsMason.js'
import {hash} from './timbers.js'
import {yard} from './shipwright.js'
import {hull,seats} from '../shared/skiffs.js'

const {cos,sin,PI,abs,max,min,exp}=Math
const pitch=0x271e19,root=0xd6ae74,cedar=0x825332
const row=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// A skin of overlapping whole sheets over thin cedar sheathing. Everything
// including the water in the bottom is measured on these same ribs.
export function birch(b,rib=()=>b){
 const half=hull.L/2,floor=.1
 const base=t=>-hull.draft+.31*t**6,top=t=>.49+.52*t**6
 const width=t=>hull.B*.47*max(0,1-abs(t)**2.45)**.74
 const at=(f,t,v,k=0)=>{
  const w=width(t)*Math.sqrt(v)*(1-.075*v**4)
  return [f*max(0,w+k),base(t)+(top(t)-base(t))*v**1.62,t*(half+.16*t**12*sin(PI*v)-.077*t**10*v**6)]
 }
 const within=(t,y,k=0)=>at(1,t,min(1,max(0,(y-base(t))/(top(t)-base(t)))**(1/1.62)),k)[0]
 for(const f of sides){
  for(let i=0;i<40;i++){
   const t=i/20-1,u=(i+1)/20-1
   const bark=[0xe4c996,0xc49e71,0xedd3a0,0xd6b982,0xe2be86][Math.floor(i/8)]
   for(let j=0;j<9;j++){
    const v=j/9,w=(j+1)/9
    for(const inside of [true,false]){
     const k=inside?-.016:0,Q=[at(f,t,v,k),at(f,u,v,k),at(f,u,w,k),at(f,t,w,k)]
     if(inside===(f<0))Q.reverse()
     b.face(inside?'oak':'lime',inside?0xac7848:bark,...Q,.65+.31*v)
    }
   }
   // Fine dark horizontal lenticels in the pale bark.
   for(let j=0;j<5;j++){
    const s=t+.039*hash(i,j),v=.59+.38*hash(j+6,i)
    b.beam('plain',0x896646,at(f,s,v,.005),at(f,min(1,s+.008+.024*hash(j,i)),v,.005),.006)
   }
  }
  for(const t of [-.6,-.2,.2,.6]){
   b.tube('plain',pitch,row(18,v=>at(f,t,v,.008)),.021,6)
   for(let j=0;j<16;j++){
    const v=.36+j*.039
    b.tube('oak',root,[at(f,t-.019,v,.007),at(f,t,v+.012,.034),at(f,t+.019,v+.022,.007)],.006,4)
   }
  }
  for(let i=-13;i<=13;i++)rib(i).tube('oak',i%3?0xb48659:cedar,row(12,v=>at(f,i/15,v,-.029)),.022,5)
  for(const k of [-.034,.006])b.tube('oak',cedar,row(40,u=>at(f,2*u-1,1,k)),.026,7)
  for(let i=-17;i<=17;i++)for(let j=0;j<3;j++){
   const t=i/18+j*.005
   b.tube('oak',root,[at(f,t,.96,.009),at(f,t,1,.036),at(f,t,1.022,-.017),at(f,t,1,-.065),at(f,t,.96,-.065)],.006,4)
  }
  b.tube('plain',pitch,row(19,v=>at(f,f,v)),.034,7)
  for(let j=0;j<13;j++){
   const v=.38+j*.048
   b.tube('oak',root,[at(-1,f*.978,v),[0,at(f,f,v)[1],at(f,f,v)[2]+f*.041],at(1,f*.978,v)],.009,4)
  }
 }
 for(const z of [-1.39,-.56,...seats.map(s=>-s.u)]){
  const y=z<0?.455:.4,w=within(z/half,y,-.018)
  b.box('oak',cedar,0,y-.038,z,w*2,.049,z<0?.082:.24)
  for(const f of sides)for(const k of [-1,0,1])b.beam('oak',root,[f*w,y,z+k*.016],[f*(w+.02),top(z/half)+.02,z+k*.016],.014)
 }
 for(let i=-6;i<6;i++){
  const p=(j,k)=>{const z=j/10,w=within(z,floor,-.014);return [min(w,max(-w,(i+k)*.12)),floor,z*half]}
  for(let j=-9;j<9;j++)b.face('oak',0x996746,p(j,0),p(j+1,0),p(j+1,.97),p(j,.97))
 }
 b.put('coil',0,.11,-.89,.5,.52)
 return {half,floor,within}
}

// One grip at the palm swell, one down the shaft. Each paddler has a
// separate blade, laid across the thwarts when the seat is empty.
let blade
export function paddles(boat){
 if(!blade){
  const b=new Mason()
  b.tube('oak',0xa67946,[[0,.51,0],[0,-.53,0]],.021,8)
  b.tube('oak',cedar,[[-.071,.5,0],[.071,.5,0]],.029,7)
  const widths=[.022,.069,.098,.102,.085,.008]
  for(const f of sides)for(let i=0;i<5;i++){
   const at=(j,s)=>[s*widths[j],-.44-j*.126,f*.012]
   b.face('oak',0xb98049,at(i,-f),at(i+1,-f),at(i+1,f),at(i,f))
   b.beam('oak',cedar,at(i,1),at(i+1,1),.013,.022)
  }
  blade=b.finish(yard())
 }
 const pair=sides.map((f,i)=>{
  const g=new T.Group(),tip=new T.Object3D(),high=new T.Object3D(),low=new T.Object3D()
  g.add(blade.clone(),tip,high,low);boat.add(g)
  low.position.y=-.045;high.position.y=.48;tip.position.y=-.95
  return {g,tip,grips:f<0?[low,high]:[high,low],z:-seats[i].u,busy:0}
 })
 boat.grips=pair[0].grips
 boat.second={grips:pair[1].grips}
 boat.blades=pair.map(p=>p.tip)
 boat.oars=(l,r,beat,manned,dt,night,tandem=false)=>{
  for(const [i,p] of pair.entries()){
   const f=sides[i],pull=tandem?(i?r:l):abs(l)>abs(r)?l:r
   const thrust=min(1,abs(pull)*1.6),stroke=sin(beat)*Math.sign(pull)*thrust
   p.busy+=((i?+tandem:manned)-p.busy)*(1-exp(-dt*8))
   const t=p.busy,g=p.g
   g.position.set(f*(.26+.28*t),.461+t*(.369-.13*cos(beat)*thrust),(.12+i*.04)*(1-t)+(p.z-.32+.16*stroke)*t)
   g.rotation.set((1-t)*(PI/2-.044)-.5*stroke*t,0,f*(.53+.19*max(0,-cos(beat))*thrust)*t,'ZXY')
  }
 }
 boat.oars(0,0,0,0,1)
}
