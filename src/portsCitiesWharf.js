import {destination,poster} from './portsCitiesVote.js'
import {high} from './props.js'
import {seeded} from '../shared/rules.js'
import {brass,iron,honey,oak,lime,sides} from './portsMason.js'
import {boat,oar} from './portsGreatWork.js'
import {crown,plant} from './portsGreens.js'

const {sin,cos,PI}=Math
export function sausages(m,x,y,z,n=4){
 m.cord([[x,y,z],[x,y-.217*n,z]],.009)
 for(let i=1;i<=n;i++){
  const h=y-.217*i,c=i%2?0x8b4026:0x73351f
  m.round('plain',c,x,h+.008,z,.01,.022,.031,8,false)
  m.round('plain',c,x,h+.03,z,.031,.158,.031,8,false)
  m.round('plain',c,x,h+.188,z,.031,.022,.01,8,false)
 }
}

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
 if(i===0||i===5||i===8)for(let j=0;j<6;j++)m.put('crate',j%3-1,high('crate')*.8*(j/3|0),-14.61,j*.02,.8)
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
  m.box(kind==='stairs'?'granite':'oak',kind==='stairs'?0xbeb1a4:oak,0,t.y-h,t.z,t.w,h,t.d)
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

function orchard(m,i){
 const rnd=seeded(4758+i)
 crown(m,rnd,13,4.14,.127)
 for(let k=0;k<27;k++){
  const a=k*2.4,y=rnd()*.92
  m.put(i%2?'pear':'apple',1.07*cos(a),2.1+y,1.07*sin(a),a,1.62)
 }
 m.put('basket',.53,0,.37,.66)
}

function henhouse(m){
 for(const side of sides){
  const f=m.at(0,0,0,side<0?PI:0)
  for(let j=-8;j<=8;j++)f.box('oak',honey,j*.25,0,1.64,.074,.87,.072)
  for(let j=-6;j<=6;j++)f.box('oak',honey,2.05,0,j*.25,.072,.87,.074)
  for(const h of [.22,.69]){
   f.box('oak',oak,0,h,1.64,4.22,.11,.06)
   f.box('oak',oak,2.05,h,0,.06,.11,3.38)
  }
 }
 m.box('oak',0x984233,-1.17,.31,.61,1.38,1.16,1.46)
 m.box('slate',0x473f36,-1.17,1.47,.61,1.57,.16,1.7)
 m.panel('plain',0x26180f,-1.17,.39,1.35,.56,.62)
 m.beam('oak',honey,[-.9,.05,-1.41],[-.9,.57,-.13],.52,.085)
 for(let j=0;j<6;j++)m.put('hen',.63+.92*cos(j*2.4),0,.94*sin(j*2.4),j*2.4,1.14)
}

export function* garden(m,t,i){
 const {w,d,shed}=t
 m.box('granite',0x908574,0,-8,0,w,7.94,d)
 m.box('moss',0x918848,0,-.06,0,w,.06,d)
 for(const side of sides){
  const x=side*w/2
  m.box('granite',0x897f73,x,-7,0,1.08,7,d+.65)
  m.box('moss',0x978d78,x,-.15,0,1.13,.23,d+.85)
  const base=x+side*.79
  m.box('granite',0x7d7164,base,-7,0,.84,6.39,d+.77)
  m.box('moss',0x887c61,base,-.61,0,.91,.16,d+.83)
 }
 // The survey triangles outside the plot slope away under this apron.
 // Project the ashlar beyond them, all the way down to the lower quay.
 const z=-d/2
 m.box('granite',0xb5a79b,0,-8,z-.38,w+.28,8,1.12)
 m.box('moss',0xbeaf93,0,-.12,z-.51,w+1.14,.21,1.19)
 for(let j=0;j<w;j+=.63){
  const u=j-w/2+.15
  plant(m,6,u,-.4-.24*sin(j*7.71),z-.99,.45+.24*sin(j*7.71),.81,j)
 }
 for(let x=.65-w/2;x<w/2;x+=4.2){
  m.box('granite',0xbaa58d,x,-7,z-1,.57,6.88,.45)
  m.box('stone',lime,x,-.51,z-1,.74,.24,.61)
  m.put('planterbox',x,-.1,z-.65,0,.94)
  m.put('flowers',x,.11,z-.65,0,1.07)
 }
 for(const s of sides){
  m.box('stone',lime,0,-.14,s*(d/2-.18),w+.15,.24,.44)
  for(let x=-w/2+.4;x<w/2;x+=2.13)m.box('oak',oak,x,0,s*(d/2-.16),.12,.83,.12)
  for(const y of [.26,.66])m.box('oak',honey,0,y,s*(d/2-.16),w,.1,.08)
 }
 const n=Math.floor(w*.26),length=d-2.13,rows=Math.floor(length/.62)
 for(let j=0;j<n;j++){
  const x=(j-(n-1)/2)*1.03
  m.box('plain',0x503622,x,.01,0,.92,.17,length)
  for(const side of sides)m.box('oak',oak,x+side*.44,.02,0,.052,.21,length)
  for(let k=0;k<rows;k++){
   const z=(k+.5-rows/2)*.62
   if((i+j)%3===0)m.put('cabbage',x,.18,z,k,1.61)
   else for(const side of sides)plant(m,(i+j)%3===1?10:2,x+side*.172,.18,z,.53,.63,k*1.68)
  }
  if(j%3===0)yield
 }
 if(w>15){
  orchard(m.at(-w*.31,0,d*.34),i)
  m.put('bench',w*.31,0,d*.32,PI)
 }
 if(d>=13){
  henhouse(m.at(w*.31,0,-d*.2))
  orchard(m.at(-w*.31,0,-d*.33),i+78)
 }
 yield
 const line=Math.min(w*.27,w/2-3.65)
 for(const s of sides)m.round('oak',oak,line+s*3.5,0,0,.065,2.91,.065,6)
 washing(m.at(line,2.9,0))
 orchard(m.at(w*.33,0,-d*.33-(d>=13?.68:0)),i+36)
 if(!shed){
  orchard(m.at(-w*.28,0,0),i+12)
  m.put('bench',-w*.28,0,-1.55,PI)
  return
 }
 const g=m.at(-w*.29,0,0,PI)
 g.box('oak',i===2?0x833b2b:0x4d6964,0,0,0,5,2.71,4)
 for(const s of sides){
  const f=g.at(0,0,0,s>0?0:PI)
  for(const v of sides)f.box('oak',honey,v*2.42,0,2.03,.15,2.76,.16)
  f.box('oak',honey,0,2.58,2,5.11,.14,.22)
  f.face('oak',oak,[-2.5,2.7,2],[2.5,2.7,2],[0,3.9,2])
  f.face('slate',0x635852,[0,3.93,2.2],[2.77,2.61,2.2],[2.77,2.61,-2.2],[0,3.93,-2.2])
  g.box('oak',honey,s*.63,0,2.04,1.21,2.43,.08)
  g.beam('oak',oak,[s*.12,.12,2.13],[s*1.14,2.27,2.13],.12)
  g.box('oak',lime,s*2.4,0,2,.12,2.79,.15)
 }
 const back=g.at(0,0,0,PI)
 back.box('oak',honey,0,.96,2.05,2.1,1.32,.11)
 back.panel('pane',lime,0,1.03,2.12,1.93,1.16)
 for(const x of [-.45,0,.45])back.box('oak',lime,x,1,2.14,.057,1.21,.064)
 back.box('oak',lime,0,1.57,2.14,1.93,.071,.064)
 g.put('barrel',1.91,0,2.55)
}

// A short omnibus at the end of its run. The two open platforms are
// identical so the driver can change ends at the market.
export function omnibus(m,vote,market){
 const green=0x224a42
 // The near end of the pole is pinned below the driver's platform.
 m.beam('plain',oak,[0,.73,-3.46],[0,1.12,-6.77],.114)
 m.box('plain',iron,0,.82,-4.08,2.26,.11,.13)
 for(const s of sides){
  m.box('brass',brass,s*.66,.85,-4.11,.92,.081,.14)
  for(const v of sides){
   const x=s*.66+v*.392
   m.cord([[x,.86,-4.13],[x,.87,-5.32],[x,1.14,-6.54]],.034,0x422418)
  }
  m.cord([[s*.22,1.73,-3.72],[s*.99,1.45,-5.54],[s*.94,1.67,-6.56]],.019,0x422418)
 }
 m.box('plain',green,0,.62,0,2.21,.32,7.46)
 m.box('plain',green,0,.94,0,2.13,.83,5.48)
 m.box('plain',lime,0,2.89,0,2.31,.26,7.72)
 m.box('plain',iron,0,3.15,0,2.34,.1,7.8)
 m.box('plain',green,0,3.25,0,1.69,.19,5.63)
 for(const s of sides){
  const f=m.at(0,0,0,s<0?PI:0)
  f.box('plain',green,0,.91,3.68,2.12,.79,.13)
  destination(f.at(0,2.72,3.92),vote,market)
  poster(f.at(0,.93,3.82),vote)
  f.box('plain',brass,0,1.71,3.68,2.14,.06,.15)
  for(const u of sides){
   f.round('brass',brass,u,1.75,3.68,.043,1.14,.043,8)
   f.box('plain',iron,u*.81,1.19,3.76,.29,.33,.18)
   f.panel('lit',lime,u*.81,1.26,3.86,.21,.22)
   f.box('plain',oak,u*.96,.36,3.13,.58,.16,.89)
   f.box('plain',lime,u*.96,.9,2.72,.12,2.03,.12)
   f.box('plain',oak,u*.72,1.14,0,.41,.21,4.95)
  }
  const side=m.at(0,0,0,s*PI/2)
  for(let i=-2;i<=2;i++){
   side.box('plain',0x34645b,i*1.05,1.13,1.081,.94,.39,.027)
   for(const y of [1.13,1.5])side.box('brass',brass,i*1.05,y,1.099,.94,.021,.016)
  }
  for(const y of [1.03,1.62])side.box('brass',brass,0,y,1.08,5.42,.042,.05)
  for(let i=-3;i<=3;i++)side.box('plain',lime,i*.89,1.76,1.02,.1,1.16,.14)
  for(const x of [-2.21,2.21]){
   const point=i=>[x+.56*sin(i*PI/10),.58+.56*cos(i*PI/10),.97]
   for(let j=0;j<20;j++){
    side.beam('plain',iron,point(j),point(j+1),.106,.178)
    if(j%2===0)side.beam('plain',green,[x,.58,.97],point(j),.075)
   }
   side.tube('brass',brass,[[x,.58,.83],[x,.58,1.13]],.138,10)
  }
 }
}
