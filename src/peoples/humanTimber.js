import {sides,oak,soot,iron} from '../portsMason.js'
import {cover} from './roofCells.js'
import {streetRandom} from '../../shared/streets.js'

const {PI,sin,cos,min,floor,ceil,round}=Math
export const heart=0x503628,weathered=0x715342
const timber=[0x916a4d,0x856048,0x936e50,0x785642,0x815a3b]

// Logs run past the cross wall on alternate courses. Cut the end grain
// separately so it can bleach in the sun while the chinking stays dark.
export function logs(b,w,h,seed,gap,roundwood,side,lintel=2.63){
 const n=round(h/.32),dy=h/n,rng=streetRandom(seed)
 for(let j=0;j<n;j++){
  const y=j*dy,L=w/2+((j+side)%2?.32+.13*rng():.08)
  const c=timber[floor(5*rng())],r=.13+.04*rng(),k=roundwood?.36:.13
  const run=(a,z)=>{
   const strip=(v,d,t,e,s)=>b.face('oak',c,[a,y+v*dy,d],[z,y+v*dy,d],[z,y+t*dy,e],[a,y+t*dy,e],s)
   strip(0,.014,k,r,.29)
   strip(k,r,1-k,r,.67)
   strip(1-k,r,1,.014,.89)
  }
  if(gap&&y<lintel){
   run(-L,-gap/2)
   run(gap/2,L)
  }else run(-L,L)
  if((j+side)%2)for(const f of sides){
   const m=b.at(f*L,y,0,f*PI/2)
   const end=j%3?0xa77b54:0xbf9365
   if(roundwood){
    for(let i=0;i<8;i++){
     const a=i*PI/4,c=(i+1)*PI/4
     m.face('oak',end,[0,dy*.5,0],[r*cos(a),dy*(.5+.49*sin(a)),0],[r*cos(c),dy*(.5+.49*sin(c)),0],null,.71)
    }
   }else m.panel('oak',end,0,.02,0,r*1.96,dy-.035,.54)
   const a=f*L,c=f*w/2
   const A=f>0?a:c,B=f>0?c:a
   b.face('oak',heart,[A,y,-r],[B,y,-r],[B,y+dy,-r],[A,y+dy,-r])
   b.face('oak',weathered,[a,y+dy,f*r],[a,y+dy,-f*r],[c,y+dy,-f*r],[c,y+dy,f*r])
  }
 }
}

// A roof is carried just above the wall plate. The ridge dips in the
// middle, but the two ends stand proud to shed rain clear of the gable.
export function roof(b,w,d,rise,col,seed,stage,{thatch=false,lean=0,wall=heart,plaster=false,smoke=false,stack=false,open=false,cells=null}={}){
 const rng=streetRandom(seed),x=w/2+.59,z=d/2+.67,drop=thatch?.39:.19
 const sag=open?0:min(.32,d*.031),off=(rng()-.5)*.21
 const top=(u,t)=>rise*t-sag*(1-u*u)*(.35+.65*t)+off*u
 const point=(f,u,t,v=0)=>[f*x*(1-t)+lean*t,top(u,t)+v,u*z]
 if(cells){
  cover(b,cells,point)
  if(cells.ruin>=.36)return
 }
 const vent=stack&&thatch&&seed%3!==0,cx=lean+(seed%2?1:-1)*x*.29,cz=d*(rng()-.5)*.63
 if(!stage&&stack)b.flue=[cx,cz]
 for(const f of sides){
  const m=b.at(0,0,f*d/2,f<0?PI:0),r=rise+off*f
  if(!stage){
   const u=f*d/(2*z),mat=plaster?'lime':'oak'
   m.face(mat,wall,[-x,top(u,0),0],[x,top(u,0),0],[lean*f,top(u,1),0],null,.7)
   m.panel(mat,wall,0,-.21,.003,w,.21+top(u,0))
   if(cells){
    const g=[lean*f,r-.14,.08]
    m.beam('oak',heart,[0,-.25,.08],g,.19)
    for(const s of sides)m.beam('oak',heart,[s*w*.5,-.07,.08],g,.18)
    continue
   }
   for(let i=0;i<4;i++){
    const u=f*(1-i*.5),v=u-.5*f
    const a=point(f,u,0),c=point(f,v,0),e=point(f,v,1),g=point(f,u,1)
    const U=i*z/7,V=Math.hypot(x-f*lean,rise)/3.2,S=U+z/7
    b.face(thatch?'oak':'slate',col,a,c,e,g,.72,thatch?[0,U,0,S,V,S,V,U]:[U,0,S,0,S,V,U,V])
    const low=point(f,u,0,-drop),end=point(f,v,0,-drop)
    b.face('oak',thatch?col:heart,low,end,c,a,.49)
    b.face('oak',soot,point(f,u,1,-drop),point(f,v,1,-drop),end,low)
    b.beam('oak',thatch?weathered:heart,g,e,.24,.29)
   }
   for(const s of sides){
    const a=point(s,f,0),c=point(s,f,1)
    b.beam('oak',thatch?weathered:heart,[a[0],a[1]-.09,a[2]],[c[0],c[1]-.08,c[2]],drop+.13,.23)
   }
  }else if(stage===1){
   m.box('oak',heart,0,-.29,.07,w+.39,.32,.31)
   m.box('oak',heart,f*lean,r*.51,.07,.21,r*.45,.19)
   m.box('oak',heart,0,r*.5,.1,w*.56,.19,.22)
   for(const s of sides){
    const X=s*w*.49
    m.beam('oak',heart,[X,-.07,.1],[lean*f,r-.15,.1],.21)
    m.beam('oak',weathered,[X*.9,.01,.12],[s*.59,r*.5,.13],.16)
    m.box('oak',heart,s*.61,0,.08,.16,r*.52,.21)
    m.beam('oak',heart,[X,-.85,.06],[X,-.14,.62],.18)
   }
   if(r>2){
    m.panel('plain',0x1d1510,0,.1,.021,1.05,r*.47-.1)
    for(const s of sides)m.panel('oak',oak,s*.18,.1,.062,.083,r*.48)
    m.box('oak',oak,0,.01,.18,1.49,.12,.43)
   }
   if(thatch){
    const n=ceil(z*5)
    for(let i=0;i<n;i++){
     const u=f*(1-2*i/n),v=f*(1-2*(i+1)/n),a=-drop-rng()*.13
     const tip=(u,h)=>[f*(x+.017),top(u,0)+h,u*z]
     b.face('oak',i%4?col:0x887251,tip(u,a),tip(v,a+.03),tip(v,.01),tip(u,.01),.35)
    }
   }
  }else if(stage===2){
   const n=ceil(d/.87)
   for(let i=0;i<=n;i++){
    const u=(2*i/n-1)*.92
    b.beam('oak',weathered,point(f,u,0,-drop-.08),point(f,u,.17,-drop-.22-rise*.17),.124,.16)
   }
   // The bottom few courses weather unevenly. The dark edge belongs
   // to the row above, whose split ends stand off the one below.
   if(!thatch){
    const rows=ceil(rise/.38)
    for(let j=0;j<rows;j++)for(let i=0;i<4;i++){
     const t=j/rows,u=f*(1-i*.5),v=u-.5*f
     const p=(a,y)=>point(f,a,t+y,.031+.014*sin(a*13+j*8))
     b.face('oak',j%4?weathered:0x81715a,p(u,0),p(v,0),p(v,.16/rows),p(u,.16/rows),.4)
    }
   }else{
    for(let j=0;j<32;j++){
     const u=f*(1-2*j/32),v=u-f*.061,t=.09+rng()*.14
     const c=j%4?0x746a47:0x887855
     b.face('oak',c,point(f,u,0,.014),point(f,v,0,.014),point(f,v,t*.63,.018),point(f,u,t,.017),.56)
    }
   }
   // Poles pinned through the ridge hold the bundles against a crosswind.
   if(thatch)for(let i=0;i<5;i++){
    const u=(i-2)*.42
    b.beam('oak',heart,point(f,u,.71,.065),point(f,u,1.043,.05),.076)
   }
  }
 }
 delete b.flue
 if(!stack)return
 if(vent){
  // A gap in the ridge, with an upturned trough to keep out the rain.
  const vent=b.at(lean,top(cz/z,1),cz)
  if(!stage){
   vent.box('plain',0x211814,0,-.42,0,.67,.76,1.12)
   for(const f of sides)vent.beam('oak',weathered,[0,.61,0],[f*.53,.28,0],.14,1.46)
   if(smoke)vent.effect('smoke',0,.57,0,.63)
  }else if(stage===1){
   for(const f of sides)for(const s of sides)vent.box('oak',heart,f*.33,-.51,s*.55,.093,1,.1)
  }
  return
 }
 const y=top(cz/z,.72)+1.14
 if(!stage){
  b.box('granite',0x978c78,cx,y-2.32,cz,.83,2.37,.87)
  b.box('stone',0x756956,cx,y,cz,1.04,.18,1.06)
  b.box('plain',soot,cx,y+.16,cz,.62,.04,.65)
  if(smoke)b.effect('smoke',cx,y+.25,cz,.74)
 }else if(stage===1){
  for(let j=0;j<3;j++)for(const s of sides)
   b.box('stone',j%2?0x968772:0x786e60,cx+s*.21,y-.24*(j+1),cz,.39,.21,.913+(j%2)*.05)
 }
}

// A shutter hangs from a pair of straps. Horn lets a patch of firelight
// through at dusk. Only the merchants can glaze the whole opening.
export function opening(b,w,h,lit,rich,shut,shade,stage,close){
 if(stage===1){
  b.panel('plain',0x211813,0,-.07,0,w+.19,h+.17)
  if(!shut){
   if(rich)b.panel(lit?'lit':'pane',lit?0xbb995b:0x514639,0,0,.009,w,h,.45)
   else if(lit)b.panel('fire',0x402618,0,.08,.009,w*.89,h-.16,.17)
   b.panel('oak',heart,0,0,.027,.084,h)
   if(!rich){
    for(const f of sides)for(const v of [0,.5])b.face('oak',weathered,[f*w*.23-.021,v*h,.029],[f*w*.23+.021,v*h,.029],[f*w*.43+.021,(v+.5)*h,.029],[f*w*.43-.021,(v+.5)*h,.029])
    b.panel('oak',weathered,0,h*.5-.026,.029,w,.052)
   }
  }
  for(const f of sides)b.panel('oak',weathered,f*(w+.103)/2,-.04,.056,.113,h+.1)
  b.box('oak',weathered,0,-.14,.026,w+.46,.14,.33)
  b.panel('oak',heart,0,h,.068,w+.37,.153)
  if(shut)b.panel('oak',shade,0,0,.045,w,h,.59)
 }else if(close){
  b.box('oak',heart,0,h,.057,w+.37,.15,.25)
  for(const f of sides){
   b.box('oak',weathered,f*(w+.109)/2,-.04,.049,.112,h+.1,.21)
   const m=b.at(f*(w*.5+(shut?0:.149)),0,.116,shut?0:f*(PI-.65))
   const W=w*.5
   for(let i=0;i<3;i++)m.box('oak',shade,-f*(i+.5)*W/3,0,0,W/3-.009,h,.058)
   for(const y of [.17,h-.19])m.box('plain',iron,-f*W*.39,y,0,W*.87,.062,.086)
   m.beam('oak',heart,[-f*.06,.23,0],[-f*(W-.06),h-.19,0],.082,.08)
  }
 }else if(shut){
  b.panel('oak',heart,0,0,.053,.024,h)
  for(const y of [.17,h-.19])b.panel('plain',iron,0,y,.057,w,.069)
 }
}

// Greased horn and a tallow candle under a peaked iron hood.
export function candle(b,x,y,z,glow=1.82){
 const m=b.at(x,y,z)
 m.box('plain',iron,0,-.56,0,.31,.06,.31)
 m.box('fire',0xdf913d,0,-.5,0,.245,.31,.245,.39)
 m.facets('plain',iron,0,-.19,0,.267,.18,.053,4)
 for(const f of sides)for(const s of sides)m.box('plain',iron,f*.12,-.51,s*.12,.039,.36,.039)
 m.effect('wick',0,-.43,0,.05,.1)
 if(glow)m.effect('halo',0,-.31,0,glow)
}
