import {destination,poster} from './portsCitiesVote.js'
import {seeded} from '../shared/rules.js'
import {brass,iron,honey,oak,lime,sides} from './portsMason.js'
import {boat,oar} from './portsGreatWork.js'
import {crown} from './portsGreens.js'

const {sin,cos,PI}=Math
export function moored(m,x){
 const skiff=boat(m,x,-.3,4.46,6.7,2.08,.91,[0x413e35,0x234547,0x426462,0xe0be88,0x893922],{a:PI/2})
 oar(skiff,[-.66,.4,-2.1],[.38,.65,1.47])
 skiff.put('coil',0,.32,-1.59)
 for(const side of sides)m.cord([[x+side*2.92,.81,4.46],[x+side*3.8,.69,3.65],[x+side*4.7,1.68,2.84]],.032)
}

function crane(m){
 m.round('stone',0x93877b,0,0,0,.98,.47,.88,8)
 m.round('plain',iron,0,.47,0,.82,.28,.73,10)
 m.box('oak',oak,0,.75,0,.44,5.36,.44)
 m.beam('oak',honey,[0,3.48,-1.75],[0,5.37,5.46],.32)
 for(const i of sides){
  m.beam('oak',oak,[i*.64,.71,0],[i*.17,2.84,0],.19)
  m.cord([[i*.24,6,0],[i*.17,5.62,2.66],[i*.12,5.54,5.27]],.036)
 }
 for(const y of [.82,2.52,3.76,5.8])m.box('plain',iron,0,y,0,.49,.16,.49)
 m.beam('oak',oak,[0,1.96,0],[0,4.59,3.12],.24)
 m.tube('plain',iron,[[-.85,1.54,-.5],[.85,1.54,-.5]],.14,8)
 for(let j=0;j<8;j++){
  const a=PI*j/4
  m.beam('oak',honey,[.81,1.54,-.5],[.81,1.54+.71*sin(a),-.5+.71*cos(a)],.062)
 }
 m.cord([[0,1.54,-.58],[0,3.77,-1.51],[0,5.65,5.25],[0,2.66,5.25]],.034)
 m.put('block',0,2.3,5.25,PI/2,1.5)
 m.put('coil',1.28,0,0)
}

function drying(m){
 for(const x of [-2,2])m.round('oak',oak,x,0,0,.085,2.46,.06,6)
 for(let i=-12;i<=12;i++){
  const x=i*.16,h=2.05+.085*x*x
  m.cord([[x,h,0],[x,.52+.07*x*x,.19]],.009,0x907c62,4)
 }
 for(let j=0;j<11;j++){
  const line=[]
  for(let i=-6;i<=6;i++)line.push([i/3,2.05+.085*(i/3)**2-j*.15,j*.019])
  m.cord(line,j?.009:.022,0x907c62,4)
 }
 for(let i=-4;i<=4;i++)m.round('oak',honey,i*.44,2.01+.085*(i*.44)**2,0,.063,.12,.056,6)
 m.put('netheap',1.6,0,.45)
 m.put('fishbasket',-1.61,0,.44)
}

export function tree(m,i){
 m.box('stone',0x514031,0,-.06,0,1.49,.095,1.49)
 for(let j=-7;j<=7;j++)if(Math.abs(j)>1)m.box('plain',iron,j*.1,.036,0,.05,.039,1.45)
 for(const s of sides)m.box('plain',iron,0,.034,.7*s,1.5,.051,.095)
 crown(m,seeded(831+i),12,5.3+i%3*.45,.145)
}

function barrow(m,fish){
 for(const x of [-1.68,1.68])for(const z of [-.51,.51])m.box('oak',oak,x,0,z,.1,2.47,.1)
 m.box('oak',oak,0,.7,0,3.52,.16,1.32)
 for(let j=0;j<11;j++){
  const x=(j-5)*.356,t=j%2?lime:fish?0x365f77:0x527040
  m.beam('canvas',t,[x,2.12,-1.16],[x,2.66,1],.36,.066)
  m.box('canvas',t,x,1.94,-1.13,.36,.23,.038)
 }
 for(let i=0;i<5;i++){
  const x=(i-2)*.65
  m.box('oak',honey,x,.86,0,.61,.085,1.21)
  if(fish)for(let j=-2;j<=2;j++)m.put(i%2?'perch':'trout',x,1,.21*j,0,1,null,PI/2)
  else{
   for(const side of sides)m.box('oak',oak,x+side*.29,.94,0,.025,.113,1.2)
   for(let j=0;j<3;j++){
    const z=(j-1)*.363
    if(i===0||i===4){
     for(let k=0;k<14;k++){
      const top=k>9
      m.put(i?'pear':'apple',x+(k%5-2)*.098+(top?.04:0),top?1.052:.97,z+(top?0:k<5?-.073:.073),k*.92,1.18)
     }
    }else if(i===3){
     for(const side of sides)m.put('cabbage',x+.132*side,.95,z,j+side,.93)
     m.put('cabbage',x,1.11,z+.06,j,.82)
    }else if(i===1){
     for(let k=0;k<12;k++)m.put('potato',x+.129*(k%4-1.5),.955+.069*(k>=8),z+(k<4?-.08:k<8?.08:0),k*.97,1.15)
    }else for(const side of sides)m.put('carrots',x+.131*side,.965,z,j*.83+side,.96)
   }
  }
 }
 m.put('scale',1.22,.96,-.43)
 m.put('basket',-2,0,.1)
}

function washing(m){
 m.cord([[-3.5,0,0],[0,-.45,0],[3.5,0,0]],.016)
 for(let i=-3;i<=3;i++){
  const x=i*.88,y=-.45+.11*Math.abs(i),h=.71+(i*i%3)*.22
  m.box('washing',[lime,0xc68f72,0x738da1,0xefe7d3][(i+3)&3],x,y-h,0,.68,h,.035)
  for(const s of sides)m.box('oak',honey,x+s*.26,y-.065,0,.032,.12,.06)
 }
}

export function dressing(m,t){
 const i=t.index
 if(i===1||i===6)crane(m.at(0,0,t.end-2))
 if(i===3||i===11)drying(m.at(0,0,-12.44))
 if(i===4||i===9)barrow(m.at(0,1,-19.18),i===4)
 if(i===2||i===7||i===12)tree(m.at(0,1,-19.22),i)
 if(i===3||i===10)m.put('wagon',0,1,-20.1,PI/2,.74)
 if(i===0||i===5||i===8)for(let j=0;j<6;j++)m.put('crate',j%3-1,.81*(j/3|0),-14.61,j*.02,.8)
 if(i===4||i===9)washing(m.at(i===4?-3:-5,6.6,-33.1,PI*.04))
}

export function berth(m,l){
 const {kind,steps}=l
 if(kind==='skiff')return moored(m,0)
 if(kind==='barge'){
  const b=boat(m,0,-.5,5.6,15,4.1,1.64,[iron,0x613730,0x4e3936,0x383b38,0x315657],{a:PI/2})
  b.box('oak',oak,0,1.04,0,3.49,.27,7.3)
  b.box('canvas',0x827465,0,1.31,-1.41,3.17,1.19,4.12)
  for(let j=-3;j<=3;j++){
   const z=j*.63-1.41
   b.cord([[-1.77,1.23,z],[-1.59,2.53,z],[1.59,2.53,z],[1.77,1.23,z]],.034)
  }
  for(let i=0;i<6;i++)b.put('crate',i%3-1,1.32,1.37+(i>2?1.15:0),i*.021,.95)
  for(const s of sides)m.cord([[s*6,1.06,5.6],[s*6.7,.84,4],[s*7.9,1.63,2.59]],.049)
  return
 }
 for(const t of steps){
  const h=kind==='stairs'?t.y+2:.28
  m.box(kind==='stairs'?'stone':'oak',kind==='stairs'?0xb2a79c:oak,0,t.y-h,t.z,t.w,h,t.d)
 }
 for(const s of sides){
  if(kind==='slip'){
   m.beam('oak',honey,[s*.61,1.53,3],[s*.61,-.41,11],.13,.18)
   m.round('oak',oak,s*1.88,-1,3.47,.14,3.21,.14,7)
  }else{
   const end=kind==='stage'?9.03:7.63
   for(const z of [3.39,end]){
    const x=s*(z===end?l.w/2-.19:steps[0].w/2-.17)
    m.round('oak',oak,x,-3,z,.14,z===end?4.21:5.23,.14,8)
    m.round('plain',iron,x,z===end?1:2.03,z,.15,.11,.15,8)
   }
  }
 }
 if(kind==='slip'){
  // Lean the hull on its runners, keel parallel to the two rails.
  const pt=(s,z,j)=>[s*(1-(z/3.23)**2)*[.12,.88,1][j],.58-.243*z+.019*z*z+j*.41,7+z]
  for(const side of sides)for(let i=-8;i<8;i++)for(let j=0;j<2;j++){
   const a=i*.4,b=a+.4
   const A=pt(side,a,j),B=pt(side,a,j+1),C=pt(side,b,j+1),D=pt(side,b,j)
   m.face('oak',j?0x883428:iron,A,B,C,D)
   m.face('oak',oak,D,C,B,A)
   if(j)m.beam('oak',lime,B,C,.061)
  }
  for(const z of [-1.32,0,1.32])m.beam('oak',honey,pt(-1,z,1),pt(1,z,1),.06,.32)
  m.cord([[-1.88,2.14,3.47],[0,2.39,3.91],[1.88,2.14,3.47]],.035)
 }else if(kind==='stage'){
  for(const s of sides){
   m.box('plain',iron,s*3,-.22,7.3,2.4,.52,3.33)
   m.put('coil',s*4.45,.55,7.86)
  }
  m.put('fishbasket',-3.6,.55,6.2)
 }
}

export function garden(m,t,i){
 const {w,d,shed}=t
 m.box('stone',0x908574,0,-8,0,w,7.94,d)
 m.box('plain',0x686737,0,-.06,0,w,.06,d)
 // The survey triangles outside the plot slope away under this apron.
 // Project the ashlar beyond them, all the way down to the lower quay.
 const z=-d/2
 m.box('stone',0x9d8d78,0,-8,z-.38,w+.28,8,1.12)
 m.box('stone',lime,0,-.12,z-.51,w+.47,.21,1.19)
 for(let x=.65-w/2;x<w/2;x+=4.2){
  m.box('stone',0xbaa58d,x,-7,z-1,.57,6.88,.45)
  m.box('stone',lime,x,-.51,z-1,.74,.24,.61)
  m.put('planterbox',x,-.1,z-.65,0,.94)
  m.put('flowers',x,.11,z-.65,0,1.07)
 }
 for(const s of sides){
  m.box('stone',lime,0,-.14,s*(d/2-.18),w+.15,.24,.44)
  for(let x=-w/2+.4;x<w/2;x+=2.13)m.box('oak',oak,x,0,s*(d/2-.16),.12,.83,.12)
  for(const y of [.26,.66])m.box('oak',honey,0,y,s*(d/2-.16),w,.1,.08)
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*1.04
  m.box('plain',0x513827,x,0,0,.87,.17,4.48)
  for(let k=0;k<7;k++)m.put('cabbage',x,.17,(k-3)*.59,j+k,1.46)
 }
 const line=Math.min(w*.27,w/2-3.65)
 for(const s of sides)m.round('oak',oak,line+s*3.5,0,0,.065,2.91,.065,6)
 washing(m.at(line,2.9,0))
 crown(m.at(w*.33,0,-d*.32),seeded(i+684),12,4.6,.13)
 if(!shed){
  crown(m.at(-w*.28,0,0),seeded(i+224),12,6.1,.17)
  m.put('bench',-w*.28,0,-1.55,PI)
  return
 }
 const g=m.at(-w*.29,0,0,PI)
 g.box('oak',i===2?0x833b2b:0x4d6964,0,0,0,5,2.71,4)
 for(const s of sides){
  const f=g.at(0,0,0,s>0?0:PI)
  f.face('oak',oak,[-2.5,2.7,2],[2.5,2.7,2],[0,3.9,2])
  f.face('slate',0x635852,[0,3.93,2.2],[2.77,2.61,2.2],[2.77,2.61,-2.2],[0,3.93,-2.2])
  g.box('oak',honey,s*.63,0,2.04,1.21,2.43,.08)
  g.beam('oak',oak,[s*.12,.12,2.13],[s*1.14,2.27,2.13],.12)
  g.box('oak',lime,s*2.4,0,2,.12,2.79,.15)
 }
 g.put('barrel',1.91,0,2.55)
}

// A short omnibus at the end of its run. The two open platforms are
// identical so the driver can change ends at the market.
export function omnibus(m,vote,market){
 const green=0x224a42
 m.box('oak',green,0,.62,0,2.21,.32,7.46)
 m.box('oak',green,0,.94,0,2.13,.83,5.48)
 m.box('oak',lime,0,2.89,0,2.31,.26,7.72)
 m.box('plain',iron,0,3.15,0,2.34,.1,7.8)
 m.box('oak',green,0,3.25,0,1.69,.19,5.63)
 for(const s of sides){
  const f=m.at(0,0,0,s<0?PI:0)
  f.box('oak',green,0,.91,3.68,2.12,.79,.13)
  destination(f.at(0,2.72,3.92),vote,market)
  poster(f.at(0,.93,3.82),vote)
  f.box('plain',brass,0,1.71,3.68,2.14,.06,.15)
  for(const u of sides){
   f.round('brass',brass,u,1.75,3.68,.043,1.14,.043,8)
   f.box('plain',iron,u*.81,1.19,3.76,.29,.33,.18)
   f.panel('lit',lime,u*.81,1.26,3.86,.21,.22)
   f.box('oak',oak,u*.96,.36,3.13,.58,.16,.89)
   f.box('oak',lime,u*.96,.9,2.72,.12,2.03,.12)
   f.box('oak',oak,u*.72,1.14,0,.41,.21,4.95)
  }
  const side=m.at(0,0,0,s*PI/2)
  for(const y of [1.03,1.62])side.box('brass',brass,0,y,1.08,5.42,.042,.05)
  for(let i=-3;i<=3;i++)side.box('oak',lime,i*.89,1.76,1.02,.1,1.16,.14)
  for(const x of [-2.21,2.21]){
   const point=i=>[x+.56*sin(i*PI/10),.58+.56*cos(i*PI/10),.97]
   for(let j=0;j<20;j++){
    side.beam('plain',iron,point(j),point(j+1),.106,.178)
    if(j%2===0)side.beam('oak',green,[x,.58,.97],point(j),.075)
   }
   side.tube('brass',brass,[[x,.58,.83],[x,.58,1.13]],.138,10)
  }
 }
}
