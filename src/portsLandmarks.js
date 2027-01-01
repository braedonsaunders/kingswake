import {frontage} from './portsCourts.js'
import {boardAt} from '../shared/notices.js'
import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,navy,tau} from './portsMason.js'
import {roof,flag,banner,entry,light} from './portsStreet.js'
import {entrance} from './portsEntries.js'
import {behind,open} from './portsGates.js'
import {lathe} from './timbers.js'
import {greatHall} from '../shared/greatHalls.js'
const {PI,sin,cos,min,max,floor}=Math

function cap(b,r,h,c,curve=false){
 const rings=curve?[[0,1.17],[.13,1.13],[.34,.83],[.54,.58],[.67,.58],[.76,.69],[.86,.52],[1,0]]:
  [[0,1.2],[.16,.89],[.59,.48],[1,0]]
 for(let i=1;i<rings.length;i++){
  const [a,u]=rings[i-1],[v,w]=rings[i]
  b.round('slate',c,0,a*h,0,u*r,(v-a)*h,w*r,12,i===1,.85)
 }
 b.round('brass',brass,0,-.16,0,r*1.18,.19,r*1.21)
 b.round('brass',gilt,0,h-.52,0,.19,.85,.04,8)
}
function dome(b,r,h,c){
 for(let i=0;i<6;i++){
  const a=PI*i/12,v=PI*(i+1)/12
  b.round('slate',c,0,h*sin(a),0,r*cos(a),h*(sin(v)-sin(a)),r*cos(v),20,false,.93)
  for(let j=0;j<10;j++){
   const t=j*PI/5
   const pt=u=>[sin(t)*r*cos(u),h*sin(u),cos(t)*r*cos(u)]
   b.beam('brass',brass,pt(a),pt(v),.135)
  }
 }
}
export function tower(b,r,h,style,l,stage,foot=Math.min(-.5,-b.y-1.6)){
 const teeth=style==='teeth',watch=style==='watch',lamp=style==='lantern',bull=style==='onion'
 const n=r<2.6?8:12
 const drum=min(h*.34,r*1.42),neck=h-drum
 const stone=lamp?lime:l.rock
 if(stage===0){
  b.round('stone',granite,0,foot,0,r*1.15,1.7-foot,r*1.06,n)
  b.round(watch?'oak':'stone',stone,0,1.6,0,r*1.06,neck-1.6,r*.88,n,true,.57)
  b.round('stone',granite,0,neck-.8,0,r*.91,.86,r*1.12,n)
  b.round(watch?'oak':'stone',watch?oak:stone,0,neck,0,r*1.11,drum-.06,r*1.11,n)
  b.round('stone',stone,0,h-.38,0,r*1.17,.38,r*1.17,n)
  if(teeth){
   for(let i=0;i<n;i++)b.at(0,0,0,i*tau/n).box('stone',stone,0,h,r*1.02,r*3.45/n,1.17,.63)
  }else{
   if(lamp){
    b.round('lit',0xffe2b0,0,h,0,r*.72,drum*.71,r*.72,n)
    for(let i=0;i<8;i++)b.at(0,0,0,i*PI/4).box('brass',iron,0,h,.77*r,.19,drum*.78,.23)
    b.effect('glow',0,h+drum*.36,0,6*r)
   }
   const y=h+(lamp?drum*.71:0)
   const rise=r*(bull?2.54:watch||lamp?1.32:3.42)
   cap(b.at(0,y,0),r*1.07,rise,l.roof,bull)
   if(r>2.4)flag(b,0,y+rise-.35,0,r*.93,r*1.04,l.dye)
  }
 }else if(stage===1){
  b.round('stone',lime,0,2,0,1.09*r,.41,r*1.05,n)
  b.round('stone',lime,0,neck-.94,0,.96*r,.32,r*.96,n)
  for(let i=0;i<n;i++){
   const m=b.at(0,0,0,i*tau/n)
   const w=r*3.4/n
   const z=r*(n===8?1.04:1.079),y=neck+drum*.2
   m.panel(i%4===1?'lit':'pane',i%4===1?0xffa03c:0x293242,0,y,z,w,drum*.58)
   m.box('stone',lime,0,y-.18,z,w+.33,.23,.32)
   m.box('stone',lime,0,y+drum*.58,z,w+.22,.19,.28)
   m.box('stone',granite,0,y,z+.03,.105,drum*.58,.15)
   m.box('stone',granite,0,neck-.7,r, .36,.8,.61)
   if(i%2===0){
    for(let y=4;y<neck-2;y+=4.8)m.box('plain',iron,0,y,r*(1.04-.17*(y-1.6)/(neck-1.6)),.28,1.55,.25)
    m.box('stone',stone,0,1.4,r,.69,min(neck-1.6,h*.35),.52)
   }
   if(i%3===0&&r>3&&!(i===0&&l.port.id==='cairn')){
    m.box('oak',soot,0,neck-1.18,r,.13,.21,r*.47)
    banner(m,0,neck-1.1,r*1.16,1.48,min(neck-2.8,5),l.dye)
   }
  }
  if(r>=4&&l.port.kind!=='marsh'&&l.port.kind!=='wood'){
   // Continuous band below the arcade with projecting paired corbels.
   b.round('stone',l.rock,0,neck-.17,0,r*1.17,.39,r*1.17,n,false)
   const accent=l.port.kind==='fort'?iron:brass
   b.round('brass',accent,0,h-.61,0,r*1.14,.22,r*1.14,n,false)
   for(let i=0;i<n;i++){
    const m=b.at(0,0,0,(i+.5)*tau/n)
    m.beam('stone',stone,[0,neck-1.51,r*.87],[0,neck-.11,r*1.12],.37,.49)
    m.box('stone',lime,0,h-.9,r*1.12,.29,.68,.36)
   }
  }
  if(lamp){
   for(const y of [h,h+drum*.68])b.round('brass',brass,0,y,0,r*.96,.25,r*.96,n)
  }
 }
}
export function noticeBoard(b,p){
 const at=boardAt(p),m=b.at(at.x-p.x,0,at.z-p.z)
 const coping=b.at(p.x-at.x,0,2.04)
 for(let j=0;j<3;j++)for(const f of sides)coping.box('stone',granite,f*.39,j*.22-.04,0,.77,.214,.58)
 coping.box('stone',lime,0,.62,0,1.67,.16,.68)
 for(const f of sides)m.box('oak',soot,f*.77,-.4,0,.115,2.57,.14)
 for(let j=0;j<6;j++)m.box('oak',j%2?oak:honey,0,.83+.19*j,0,1.62,.184,.083)
 for(const y of [.77,1.96])m.box('oak',soot,0,y,.035,1.79,.09,.16)
 m.box('oak',honey,0,2.067,0,1.94,.07,.43)
 for(const [x,y,w,h,col] of [[-.52,1.19,.37,.65,0xf1dfad],[-.08,.94,.4,.57,0xcbaa76],[.42,1.14,.44,.71,0xeee4c7],[-.09,1.57,.36,.25,0xe2cd96]]){
  m.box('plain',col,x,y,.066,w,h,.016)
  for(let i=0;i<5;i++)m.panel('plain',soot,x,y+h*(.77-i*.116),.078,w*(i===4?.43:.7),i?.01:.035)
  m.box('plain',0x952917,x+w*.23,y+.037,.08,.059,.053,.017)
  m.box('brass',brass,x,y+h-.04,.08,.024,.024,.02)
 }
}
export function gate(b,p,l,stage){
 const {w,h,style,opening}=p,k=opening/2
 const timber=style==='timber',castle=style==='castle'
 const a=w/2-k,bare=open.has(l.port.id)&&p.z>-5
 const spire=l.port.id==='crown'?'onion':l.port.id==='rook'?'teeth':'spire'
 if(stage===1)noticeBoard(b,p)
 entrance(b,p,l,stage)
 if(stage&&p.z>-5)behind(b,p,l,stage)
 if(stage===0){
  for(const f of sides){
   b.box(timber?'oak':'stone',timber?oak:l.rock,f*(k+a/2),0,0,a,h,3.4,.45)
   if(timber)b.beam('oak',oak,[f*k,2.65,0],[f*(k-1.6),4.98,0],.54)
  }
  if(timber){
   b.box('oak',honey,0,4.59,0,w+.34,h-4.59,3.52)
   b.box('oak',soot,0,h-.23,0,w+.83,.29,4.52)
   if(!bare)roof(b,h,w,3.65,3,l.roof,1.2)
  }else{
   const t=2.73+k+.56
   b.arch(0,2.73,0,k,.54,3.64,l.rock,t,17)
   b.box('stone',l.rock,0,t,0,w,h-t,3.45)
   if(castle){
    b.box('stone',granite,0,h-.53,0,w+.46,.62,4.1)
    for(let i=-4;i<=4;i++)b.box('stone',l.rock,i*w/9,h,1.53,1.02,1.1,.84)
    for(const f of sides)tower(b.at(f*(k+a*.54),0,.8),a*.58,h*1.24,spire,l,stage)
   }else if(!bare)roof(b,h,w,3.6,3.55,l.tile,1.1)
  }
 }else if(stage===1){
  for(const f of sides){
   if(castle)tower(b.at(f*(k+a*.54),0,.8),a*.58,h*1.24,spire,l,stage)
   for(const y of [0,2.33])b.box('stone',granite,f*(k+a/2),y,0,a+.32,.48,3.79)
   const z=castle?3.98:2
   banner(b,f*(k+a*.51),timber?4.83:6.58,z,min(1.6,a*.75),timber?2:3.3,l.dye,l.port.id)
   if(!castle&&!bare)flag(b,f*(w*.5-1.02),h,0,4.5,2.54,l.trim)
  }
  if(castle)for(let i=-2;i<=2;i++)light(b,i*1.15,h-3.05,1.74,.55,1.58,i%2,stage)
  const y=timber?5.26:castle?h-2.19:7.23
  b.box('oak',soot,0,y-.59,1.84,4.74,1.15,.32)
  for(const f of sides)b.box('brass',brass,0,y+f*.43,2.03,4.75,.073,.083)
  if(p.z<-5)banner(b,0,y+.68,2.15,1.27,1.19,l.trim)
 }
}
export function wall(b,p,l,stage){
 if(stage===0){
  b.box('stone',l.rock,0,0,0,p.w,p.h,p.d,.45)
  b.box('stone',granite,0,p.h-.68,0,p.w,.6,p.d+.7)
  const n=floor(p.w/1.88)
  for(let i=0;i<n;i++)b.box('stone',l.rock,p.w*((i+.5)/n-.5),p.h,0,1.06,1.22,p.d+.21)
 }
}
// Carved stone and timber fill the gable above the hall. Leave room
// below for clocks, tracery, banners and the mill's turning sail tips.
function pediment(b,l,w,h,rise){
 const {kind,id}=l.port
 const sacred=kind==='abbey'||kind==='capital'
 const carved=sacred||kind==='market'||kind==='glass'||kind==='fort'
 const mat=carved?'stone':'oak',edge=carved?lime:honey
 for(const f of sides){
  b.beam(mat,edge,[f*(w*.5+.42),h,0],[0,h+rise,0],.46,.57)
  b.beam('brass',brass,[f*(w*.5-.16),h-.1,.29],[0,h+rise-.48,.29],.119)
 }
 if(sacred||kind==='market'||kind==='glass'){
  const count=kind==='capital'?4:2
  const start=id==='white'||id==='saint'?2.29:1.03
  for(let j=-count;j<=count;j++){
   const x=j*1.68,ht=rise*(1-Math.abs(x)/(w*.5))-start-1.47
   if(ht<.61)continue
   b.arch(x,h+start+ht-.49,0,.46,.157,.35,l.rock,0,7)
   b.panel('plain',soot,x,h+start,-.29,1.09,ht-.33)
   b.panel(j%2?'pane':'lit',j%2?navy:0xd58d3a,x,h+start+.09,-.257,.81,ht-.5)
   b.box(mat,edge,x,h+start,0,.095,ht,.26)
   b.box(mat,edge,x,h+start-.19,0,1.3,.21,.45)
  }
 }else if(kind==='forge'){
  for(let i=-1;i<=1;i++){
   const k=i?1.75:2.96
   b.box('plain',soot,i*1.79,h+.17,0,1.39,k,.31)
   for(let j=0;j<5;j++)b.box('plain',iron,i*1.79,h+.19+j*k*.2,.22,1.53,.2,.37)
   b.panel('lit',0xba461e,i*1.79,h+.39,.18,1.3,.058)
  }
 }else if(kind==='marsh'||id==='drift'){
  for(let i=-4;i<=4;i++){
   const t=1-Math.abs(i)/5
   b.box('oak',i%2?oak:honey,i*1.27,h,0,.224,rise*t-.32,.25)
   b.round('brass',gilt,i*1.27,h+rise*t-.52,0,.21,.42,.12,6)
  }
 }
 if(sacred){
  b.box('stone',lime,0,h+rise-.73,0,1.13,2.19,1.09)
  b.round('brass',gilt,0,h+rise+1.43,0,.62,2.59,0,8)
 }
}
// q: the plan of the room behind the doors, for a hall that can be walked into.
function hall(b,l,w,d,h,rise,stage,col=l.roof,q=null){
 if(stage===0){
  if(q){
   // Walls as thick as the room leaves them, and a dark lid.
   const {X,Z,t,door}=q,side=w/2-X,H=3.95
   b.box('stone',l.rock,0,0,-d/2+t/2,w,h,t,.52)
   for(const f of sides){b.box('stone',l.rock,f*(X+side/2),0,0,side,h,2*Z,.52);b.box('stone',l.rock,f*(door+w)/4,0,d/2-t/2,(w-door)/2,h,t,.52)}
   b.box('stone',l.rock,0,H,d/2-t/2,door,h-H,t,.52)
   b.face('plain',0x120d0b,[-X,.008,Z],[X,.008,Z],[X,.008,-Z],[-X,.008,-Z])
   if(!q.open)b.face('plain',0x120d0b,[-X,q.H+.3,-Z],[X,q.H+.3,-Z],[X,q.H+.3,Z],[-X,q.H+.3,Z])
   else for(const f of sides){
    // The roof has an inside, and so have both gables.
    b.face('oak',0x2a1b14,[f*(w/2),h,-f*d/2],[f*(w/2),h,f*d/2],[0,h+rise-.12,f*d/2],[0,h+rise-.12,-f*d/2],.5)
    b.face('stone',l.rock,[f*w/2,h,f*(d/2-.02)],[-f*w/2,h,f*(d/2-.02)],[0,h+rise,f*(d/2-.02)],null,.36)
   }
  }else b.box('stone',l.rock,0,0,0,w,h,d,.52)
  for(const f of sides){
   if(!q)b.box('stone',granite,f*(w/4+1.14),0,0,w/2-2.05,1.1,d+.41)
   // Round a room it goes only as deep as the wall.
   else{b.box('stone',granite,f*(w/2+.05),0,0,.4,1.1,d+.41);for(const k of sides)b.box('stone',granite,f*(w/4+1.14),0,k*(d/2+.05),w/2-2.05,1.1,.31)}
  }
  for(const f of sides)b.face('stone',l.rock,[-f*(w*.5+.37),h,f*d/2],[f*(w*.5+.37),h,f*d/2],[0,h+rise,f*d/2])
  roof(b,h,w,d,rise,col)
 }else if(stage===1){
  pediment(b.at(0,0,d/2+.45),l,w,h,rise)
  for(let i=0;i<4;i++){
   const m=b.at(0,0,0,i*PI/2),len=i%2?d:w,z=(i%2?w:d)*.5
   const n=max(2,2*floor(len/6))
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*len
    if(!i&&Math.abs(x)<2.2)continue
    m.box('stone',lime,x,0,z,.63,h-.3,.88)
    m.box('stone',granite,x,h*.59,z,.9,.33,1.2)
   }
   for(let j=0;j<n;j++){
    const x=((j+.5)/n-.5)*len
    if(!i&&Math.abs(x)<2.3)continue
    const tall=min(4,h*.46)
    m.panel('plain',0x231d1e,x,h-tall-1.69,z+.06,1.4,tall+.3)
    m.panel(j%3?'pane':'lit',j%3?l.trim:0xffbe5d,x,h-tall-1.51,z+.09,1.08,tall)
    m.box('stone',lime,x,h-tall-1.54,z+.12,.11,tall,.17)
    if(h>14)light(m,x,3.1,z+.08,1.37,3.74,j%2,stage)
   }
   m.box('stone',lime,0,h-.63,z,len+.35,.58,.53)
  }
  for(const f of sides)banner(b,f*3.2,h-.84,d/2+.6,1.34,min(6,h-2.78),l.dye,l.port.id)
  b.arch(0,3.95,d/2+.22,2,.47,.85,lime)
  for(let j=0;j<10;j++){
   const a=j*PI/10,v=a+PI/10,z=d/2+.065
   b.face('pane',l.dye,[0,3.95,z],[2*cos(a),3.95+2*sin(a),z],[2*cos(v),3.95+2*sin(v),z])
  }
 }
 if(q)return void(stage&&portal(b,l,d,stage))
 if(stage)entry(b,0,d/2+.08,3.9,3.95,stage,l.dye)
 if(stage===2){
  for(const f of sides){
   b.box('oak',soot,f*.061,0,d/2+.18,.078,3.95,.11)
   for(const i of [0,1,2])for(const j of [0,1,2,3])
    b.box('brass',brass,f*(.37+i*.6),.42+j*.97,d/2+.19,.091,.091,.065)
   b.box('brass',gilt,f*.37,1.17,d/2+.22,.115,.38,.17)
   b.box('stone',lime,f*2.23,0,d/2+.125,.22,3.95,.38)
  }
 }
}
// The great doors, standing open, folded back into the thickness of the wall.
export function portal(b,l,d,stage){
 const z=d/2,w=1.95,h=3.95
 if(stage===1){
  for(const f of sides){
   b.box('stone',lime,f*(w+.11),0,z+.11,.24,h+.17,.36)
   const m=b.at(f*(w-.05),0,z-.7,-f*1.72)
   m.box('oak',l.dye,f*w/2,.02,0,w-.02,h-.06,.09,.64)
   m.box('oak',oak,f*w/2,.32,0,w-.1,.26,.13);m.box('oak',oak,f*w/2,1.9,0,w-.1,.2,.13);m.box('oak',oak,f*w/2,h-.6,0,w-.1,.26,.13)
  }
  b.box('stone',lime,0,h,z+.12,w*2+.67,.28,.45)
  b.box('stone',lime,0,-.01,z-.3,w*2,.035,.95)
 }else for(const f of sides){
  const m=b.at(f*(w-.05),0,z-.7,-f*1.72)
  for(const s of sides)for(const y of [.45,2,h-.47])for(let i=0;i<4;i++)m.round('brass',brass,f*(.25+i*.48),y-.035,s*.075,.05,.07,.02,8)
  for(const s of sides)for(const y of [.62,h-.8])m.box('plain',iron,f*w*.42,y,s*.055,w*.8,.09,.02)
  for(const s of sides)m.box('brass',gilt,f*(w-.24),1.22,s*.085,.1,.36,.06)
 }
}
function rose(b,r,l){
 const pt=(a,h,z=.13)=>[cos(a)*r*h,sin(a)*r*h,z]
 for(let i=0;i<32;i++){
  const a=i*PI/16,v=(i+1)*PI/16
  b.face('pane',navy,[0,0,0],pt(a,1,0),pt(v,1,0))
  b.beam('stone',lime,pt(a,1),pt(v,1),r*.137)
  b.beam('brass',brass,pt(a,.88),pt(v,.88),r*.043)
 }
 const [n,cold,warm]=({
  white:[8,0x4587ce,0xd8eaff],saint:[6,0x4e75ca,0xf89c2c],crown:[14,0x952c36,0xffb131],
  lamp:[9,0x168a73,0x70e6a2],bell:[7,0x36799e,0xa3d4de],
  salt:[10,0x236477,0xffc679],cairn:[12,0xbc6231,0xffb131]
 })[l.port.id]
 for(let i=0;i<n;i++){
  const t=i*tau/n,k=PI*.79/n
  const a=pt(t,.18),u=pt(t-k,.61),v=pt(t,.88),w=pt(t+k,.61)
  b.face('lit',i%2?cold:l.dye,a,u,v,w,.41)
  b.face('lit',warm,pt(t,.23,.155),pt(t-k*.51,.58,.155),pt(t,.74,.155),pt(t+k*.51,.58,.155))
  for(const [p,q] of [[a,u],[u,v],[v,w],[w,a]])b.beam('stone',granite,p,q,.123)
  b.face('brass',gilt,[0,0,.23],pt(t,.19,.23),pt(t+tau/n,.19,.23))
 }
}
function palace(b,l,stage,q){
 // High-Anchor's spread wings, crossing dome, the seven pins of the diadem.
 hall(b,l,32,32,32,10,stage,l.roof,q)
 for(const f of sides){
  hall(b.at(f*23,0,-1),l,18,25,19,9,stage,l.tile)
  tower(b.at(f*31,0,8),5.3,28,'onion',l,stage)
  tower(b.at(f*30,0,-12),5.7,39+f*5,'spire',l,stage)
  tower(b.at(f*14,0,14),5.5,42,'spire',l,stage)
  tower(b.at(f*11,0,-11),4.3,55,'onion',l,stage)
 }
 if(stage===0){
  b.round('stone',lime,0,35,0,12,15,12,20)
  b.round('stone',granite,0,48,0,12.8,1.3,12.8,20)
  dome(b.at(0,50,0),13,14,l.tile)
  b.round('stone',lime,0,62,0,4.5,8,4.5)
  cap(b.at(0,70,0),5,18,l.roof)
  flag(b,0,87,0,9,9.4,l.dye)
  for(let i=-3;i<=3;i++){
   const q=b.at(i*2.8,0,16.11)
   q.round('brass',brass,0,29,0,.62,5-Math.abs(i)*.8,0,6)
  }
 }else if(stage===1){
  for(let i=0;i<20;i++){
   const m=b.at(0,0,0,i*PI/10)
   light(m,0,41,11.93,1.68,6.5,i%3,stage)
   m.box('stone',lime,1.8,38,11.86,.78,10,.95)
  }
  rose(b.at(0,21,16.16),5,l)
 }
}
function abbey(b,l,stage,white,q){
 hall(b,l,17,19,16,white?12:7,stage,l.roof,q)
 if(!white&&stage===1){
  // Covered entry to the hospice, held on high corbels over the sick door.
  const m=b.at(0,0,10.2)
  for(const f of sides){
   m.beam('stone',granite,[3.62*f,4.63,-.34],[3.62*f,6.36,2.37],.44)
   m.round('brass',brass,3.62*f,6.47,2.17,.194,1.47,.147,8)
   m.beam('slate',l.roof,[f*4.37,7.72,1.39],[0,9.89,1.39],.35,4.22)
   m.beam('brass',brass,[f*4.37,7.72,3.57],[0,9.89,3.57],.22)
  }
  m.box('stone',lime,0,6.22,1.16,8.29,.36,3.03)
  for(let i=-3;i<=3;i++){
   const h=9.67-.49*Math.abs(i)
   m.box('plain',iron,i,h-1.06,3.21,.047,1.11,.047)
   m.round('lit',0xffb84e,i,h-1.51,3.21,.22,.53,.21,7)
  }
 }
 for(const f of sides){
  tower(b.at(f*12,0,5),4.32,white?32:21+f*5,white?'spire':'onion',l,stage)
  if(f===1&&!white&&stage===0){
   b.round('stone',lime,0,19,-2,7,7,7,16)
   dome(b.at(0,26,-2),7.45,7.4,l.tile)
   cap(b.at(0,33,-2),1.7,7,l.roof)
  }
 }
 if(stage===1)rose(b.at(0,13.6,9.64),3.56,l)
}
function fortress(b,l,stage,style,q){
 const tall=style==='citadel',em=style==='ward'
 hall(b,l,25,21,em?16:tall?24:19,8,stage,l.roof,q)
 for(const f of sides){
  tower(b.at(f*13,0,7),5,tall?32:em?19:22,em?'spire':'teeth',l,stage)
  tower(b.at(f*14,0,-7),5.2,tall?27:22+f*6,tall?'spire':'teeth',l,stage)
 }
 // It stands on the vault of the hall, and leaves the room below clear.
 tower(b.at(em?-3:3,q.H+.6,-3),6.4,(tall?45:em?31:37)-q.H-.6,tall?'teeth':'spire',l,stage,0)
 if(tall&&stage===0)flag(b,3,45,-3,8.8,8,l.dye)
}
function kiln(b,h,r,l,stage){
 const wide=v=>v<.1?1:v<.5?1-.36*((v-.1)/.4)**1.25:v<.82?.64-.29*sin((v-.5)/.32*PI/2):.35+.03*((v-.82)/.18)
 if(!stage){
  // Swelling below and drawn in to a neck, the way a bottle oven is laid.
  lathe(b,'brick',0xa86048,0,0,0,[0,.1,.2,.3,.4,.5].map(v=>[r*wide(v),h*v]),24)
  lathe(b,'brick',0x8a5040,0,0,0,[.5,.58,.66,.74,.82].map(v=>[r*wide(v),h*v]),24)
  lathe(b,'brick',0x6a4334,0,0,0,[[.35,.82],[.38,.97],[.45,.975],[.45,1],[.33,1],[.31,.9]].map(([a,v])=>[r*a,h*v]),20)
  b.effect('smoke',0,h,0,1.78)
 }else if(stage===1){
  for(const v of [.13,.28,.42,.55,.68,.8]){
   const q=r*wide(v)
   lathe(b,'plain',iron,0,h*v,0,[[q-.02,-.12],[q+.09,-.11],[q+.09,.11],[q-.1,.12]],24)
   for(let i=0;i<4;i++){const a=i*PI/2+v*9;b.box('plain',iron,(q+.12)*sin(a),h*v-.16,(q+.12)*cos(a),.2,.32,.2)}
  }
  for(let i=0;i<8;i++){
   const m=b.at(0,0,0,i*PI/4),z=r*1.03,w=.62,y=1.35,n=10
   m.box('stone',granite,0,0,r*.82,r*.41,h*.27,r*.36)
   m.box('stone',lime,0,h*.27,r*.84,r*.47,.22,r*.42)
   // The fire mouth: white at the grate, dull red under the crown.
   const rim=[[-w,.5],...Array.from({length:n+1},(_,k)=>{const a=PI-k/n*PI;return [w*cos(a),y+w*sin(a)]}),[w,.5]]
   const heat=v=>v<.72?[0xffb04a,1.1]:v<1.1?[0xff7a22,.8]:v<1.6?[0xd8430c,.42]:[0x8a2106,.2]
   const mid=m.vertex('fire',0xffb04a,[0,.62,z],[0,0,1],0,0,1.15)
   let last
   for(const [u,v]of rim){const [c,k]=heat(v),j=m.vertex('fire',c,[u,v,z],[0,0,1],0,0,k);if(last!=null)m.link('fire',mid,j,last);last=j}
   m.arch(0,y,z+.02,w,.24,.4,granite,.1,9)
   m.box('stone',granite,0,.2,z+.1,1.9,.3,.56)
   for(let k=-3;k<=3;k++)m.box('plain',iron,k*.17,.5,z+.06,.035,.36+.2*(k%2===0),.035)
   m.box('plain',iron,0,.82,z+.065,1.2,.045,.03)
   if(i<2||i>6)m.fire(0,.52,z-.06,.95,.75,{n:4,depth:.2,sparks:i===0,halo:i===0?5:0})
  }
 }
}
export function monument(b,p,l,stage){
 landmark(b,p,l,stage)
 frontage(b,p,l,stage)
}
function landmark(b,p,l,stage){
 const style=p.landmark,q=greatHall(l.port.id,l.port.kind,style)
 if(style==='palace')return palace(b,l,stage,q)
 if(l.port.kind==='fort')return fortress(b,l,stage,style,q)
 if(l.port.kind==='abbey')return abbey(b,l,stage,style==='cloister',q)
 if(l.port.kind==='forge'||l.port.kind==='glass'){
  const glass=l.port.kind==='glass',bell=style==='chimes'
  const f=style==='foundry'||bell?-1:1
  hall(b.at(-f*4,0,0),l,13,14,glass?13:8.5,5.5,stage,l.roof,q)
  kiln(b.at(f*7,0,-2),glass?19:27,5.4,l,stage)
  kiln(b.at(f*12.6,0,3),glass?15:17,3.3,l,stage)
  if(glass){
   tower(b.at(-f*14.1,0,-.5),4.5,bell?28:22,bell?'onion':'lantern',l,stage)
   if(stage===1)rose(b.at(-f*4,11,7.16),2.87,l)
  }else if(style==='ovens')kiln(b.at(-13.4,0,-1),21,4.31,l,stage)
  else tower(b.at(-f*13,0,-1),3.34,15,'watch',l,stage)
  return
 }
 const market=l.port.kind==='market',haven=l.port.kind==='haven'
 const f=['mill','steps','shipwright','weir'].includes(style)?1:-1
 hall(b.at(f*3,0,0),l,market?17:14,14,market?14:8,market?7:5,stage,l.tile,q)
 tower(b.at(-f*(market?9.7:9),0,1),4.36,market?26:haven?23:style==='lodge'?19:14,
   market?'onion':haven?'lantern':'watch',l,stage)
 if(stage===1&&market)rose(b.at(f*3,12,7.14),2.4,l)
 if(style==='steps'||style==='lodge')tower(b.at(market?14.5:-12.8,0,-2),market?3.31:3,market?16:12,'spire',l,stage)
}
