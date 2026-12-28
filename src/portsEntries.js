import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,navy,tau} from './portsMason.js'
import {flag,roof,light} from './portsStreet.js'
import {bell} from './portsTrades.js'
import {gatework,own} from './portsGates.js'
const {sin,cos,PI}=Math

// Maritime emblems are large enough to identify the berth before the
// lettering resolves. Everything here sits above the gate's clear opening.
function disc(b,r,col,metal=brass,n=16){
 const pt=t=>[r*cos(t),r*sin(t),0]
 for(let j=0;j<n;j++){
  const a=pt(j*tau/n),v=pt((j+1)*tau/n)
  b.face('plain',col,[0,0,0],a,v)
  b.beam('brass',metal,a,v,r*.112)
 }
}
function rose(b,r,l,lit){
 disc(b,r,soot,l.rock,20)
 const p=(a,v)=>[v*r*sin(a),v*r*cos(a),.086]
 for(let i=0;i<10;i++){
  const a=tau*i/10
  b.face(lit?'fire':'brass',i%2?0xffbf65:l.dye,p(a,.16),p(a+.24,.55),p(a,.92),p(a-.24,.55))
 }
 disc(b.at(0,0,.13),r*.17,gilt)
}
function crown(b,l){
 disc(b,1.86,navy,gilt,24)
 for(let i=-2;i<=2;i++){
  const x=i*.59,h=i%2?.68:1.14
  b.face('brass',gilt,[x*.64-.27,-.54,.13],[x*.64+.27,-.54,.13],[x,h,.13])
  b.round('brass',gilt,x,h-.094,.124,.109,.214,.081,7)
 }
 b.box('brass',brass,0,-.81,.16,2.13,.26,.12)
 for(const f of sides){
  for(let i=0;i<4;i++){
   const a=1.38-i*.41
   b.beam('brass',gilt,[1.48*f,a-.71,.06],[f*(4-i*.26),a+.16,.021],.34,.171)
  }
  b.beam('brass',brass,[1.44*f,.46,.21],[4.01*f,1.51,.02],.202)
  b.box('plain',l.dye,f*.63,-.76,.232,.184,.148,.038)
 }
}
function chapel(b,l){
 const white=l.port.id==='white',r=white?1.47:1.88
 const base=white?9.56:10.48
 b.box('stone',l.rock,0,7.91,0,2*r+.71,base-7.9,3.68)
 b.box('stone',granite,0,base,0,2*r+.92,.41,3.93)
 const h=base+3.3
 for(const f of sides){
  b.box('stone',l.rock,f*(r+.123),base+.36,0,.48,2.97,3.37)
  b.round('stone',lime,f*4.46,7.54,0,.82,white?5:3,.56,8)
  b.round('slate',l.roof,f*4.46,white?12.54:10.54,0,.83,4.16,0,8)
 }
 b.arch(0,h,0,r-.122,.43,3.52,l.rock,h+r+.36,11)
 bell(b,0,h-1.42,.26,r*.8)
 const t=h+r+.32
 b.box('stone',l.rock,0,t,0,r*2+1.38,.36,4.31)
 b.round('slate',l.roof,0,t+.34,0,r*1.52,white?7.84:4.77,.033,8)
 b.round('brass',gilt,0,t+(white?7.82:4.76),0,.26,1.23,.012,8)
}
function glass(b,l){
 const bellTown=l.port.id==='bell',r=bellTown?2.31:1.68
 b.round('stone',l.rock,0,8.06,0,r+.19,3.17,r,8)
 b.round('brass',brass,0,11,0,r+.28,.34,r+.28,8)
 for(let i=0;i<8;i++){
  const m=b.at(0,11.23,0,i*PI/4)
  m.box('brass',brass,0,0,r-.16,.129,3.26,.144)
  m.beam('brass',gilt,[0,2.15,r-.16],[.71*r,3.11,r-.51],.111)
 }
 if(bellTown)bell(b,0,11.65,0,1.3)
 else{
  b.round('fire',0x74c784,0,11.29,0,1.23,3,1.23,8)
  b.effect('glow',0,12.8,0,7.3)
 }
 b.round('brass',brass,0,14.26,0,r+.37,.25,r+.37,8)
 b.round('slate',l.roof,0,14.5,0,r*1.32,1.58,r*.79)
 b.round('slate',l.roof,0,16.06,0,r*.79,2.34,0)
 flag(b,0,18.21,0,2.38,2.07,l.trim)
}
function hoarding(b,l){
 const rook=l.port.id==='rook',elm=l.port.id==='elm'
 const w=6.75,h=rook?5.27:elm?2.6:3.91
 b.box('oak',oak,0,10.83,0,w,h,4.18)
 for(const f of sides)b.box('oak',soot,0,10.83,f*2.08,w+.15,.43,.18)
 for(let i=-2;i<=2;i++){
  const x=i*1.25
  b.box('oak',soot,x,10.83,2.18,.19,h,.15)
  b.panel('plain',iron,x+.42,11.63,2.104,.218,h-1.38)
 }
 roof(b,10.82+h,w,4.19,rook?5.5:elm?2.8:4.1,l.tile,1.1)
 flag(b,0,10.74+h+(rook?5.5:elm?2.8:4.1),0,4.56,5.65,l.dye)
}
function watch(b,l){
 const {id}=l.port
 if(id==='pine'||id==='oak'){
  const k=id==='oak'?1:-1
  for(const f of sides){
   const h=f===k?11.39:9.58
   b.round('oak',honey,f*3.98,0,1.76,.36,h,.187,8)
   b.round('plain',iron,f*3.98,h-1,1.76,.211,.27,.21,8)
   b.round('oak',oak,f*3.98,h,1.76,.224,.79,0,7)
   b.beam('oak',soot,[f*4.01,h-1.2,1.71],[f*1.79,6.5,1.62],.227)
  }
  b.box('oak',oak,0,7.57,0,4.4,3.34,3.51)
  roof(b,10.79,4.4,3.5,3,l.tile,1.09)
  for(let i=-1;i<=1;i++)light(b,i*1.22,9.22,1.77,.82,1.26,i===0,1)
 }else if(id==='veil'||id==='tarn'){
  for(const f of sides){
   const t=id==='veil'?2.6:1.56
   b.beam('oak',honey,[0,6.14,2.1],[5.63*f,6.78+t,2.18],.217)
   for(let j=1;j<6;j++){
    const x=f*(j-.24),h=6.16+(j-.24)*(t+.59)/5.63
    b.box('plain',iron,x,h-1.28,2.19,.033,1.33,.031)
    if(j<3)continue
    b.lamp(x,h-.72,2.19,1.7,{glow:2})
   }
  }
 }else if(id==='west'){
  // The pilots display two crossed sweeps over the name of the port.
  for(const f of sides){
   b.beam('oak',honey,[f*3.38,6.02,2.31],[-f*3.89,9.78,2.31],.131)
   b.beam('oak',l.dye,[-f*2.07,8.84,2.31],[-f*3.89,9.78,2.31],.46,.169)
   b.beam('plain',lime,[-f*3.23,9.44,2.31],[-f*3.51,9.58,2.31],.47,.181)
  }
  const m=b.at(0,7.78,2.48)
  disc(m,1.13,l.trim)
  for(let i=0;i<8;i++){
   const pt=r=>[r*cos(i*PI/4),r*sin(i*PI/4),.092]
   m.beam('brass',gilt,pt(.16),pt(i%2?.62:.91),.098)
  }
  disc(m.at(0,0,.13),.23,gilt)
 }else if(id==='drift'){
  for(let i=-5;i<5;i++){
   const pt=(u,v)=>[u,7.02+u*u*.097+v*(1-u*u*.029),2.23]
   b.face('oak',l.dye,pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1))
   b.beam('oak',honey,pt(i,1),pt(i+1,1),.12)
   b.beam('plain',lime,pt(i,0),pt(i+1,0),.087)
  }
  b.box('oak',oak,0,7.78,2.05,.124,5.27,.176)
  b.face('canvas',lime,[.12,8.62,2.22],[3.28,8.84,2.22],[.12,12.56,2.22])
  b.face('canvas',l.dye,[-2.66,8.83,2.22],[-.11,8.64,2.22],[-.11,12.1,2.22])
 }
}
function trade(b,l){
 const salt=l.port.id==='salt'
 if(salt){
  const m=b.at(0,8.04,0)
  m.box('lime',lime,0,0,0,6.4,4.14,3.6)
  roof(m,4.08,6.5,3.75,4,l.roof,.2)
  for(let i=-1;i<=1;i++){
   m.arch(i*1.84,2.42,1.91,.67,.18,.25,granite,0,10)
   m.panel('pane',0x355466,i*1.84,.29,1.82,1.3,2.51)
   m.panel('brass',brass,i*1.84,.36,1.86,.087,2.43)
  }
  m.box('stone',l.rock,0,.27,2.13,6.8,.29,1.1)
  m.box('brass',brass,0,1.23,2.61,6.42,.112,.11)
  for(let j=-6;j<=6;j++)m.box('brass',brass,j*.51,.38,2.61,.06,.86,.06)
  rose(m.at(0,5.32,1.96),1.36,l,false)
 }else{
  const m=b.at(0,10.19,2.36)
  m.box('oak',soot,0,-1.83,0,.24,5.38,.21)
  m.beam('brass',brass,[-3.79,1.51,0],[3.79,1.51,0],.14)
  for(const f of sides){
   const x=f*3.26
   for(const k of sides)m.beam('plain',iron,[x,1.51,0],[x+k*.69,-1.08,0],.052)
   m.round('brass',brass,x,-1.46,0,.37,.41,.88,10)
  }
  disc(m.at(0,1.51,.17),.55,brass)
 }
}
function hearth(b,l){
 const f=l.port.id==='ash'?1:-1
 for(const k of sides){
  const x=3.74*k,h=k===f?9.76:6.52
  const m=b.at(x,6.98,0)
  m.round('stone',0xa24e35,0,0,0,1.25,h,.67,8)
  m.round('stone',granite,0,h-.31,0,.92,.43,.93,8)
  m.round('plain',iron,0,h+.08,0,.73,.13,.73,8)
  m.effect('smoke',0,h+.27,0,1.24)
  for(let i=0;i<4;i++)m.round('plain',iron,0,h*(i+1)/5,0,1.2-(i+1)*.105,.131,1.2-(i+1)*.105,8,false)
 }
 const m=b.at(0,9.81,2.16)
 disc(m,1.6,iron)
 for(const f of sides){
  m.beam('oak',honey,[f*.86,-.97,.18],[-f*.89,.91,.18],.14)
  m.beam('brass',brass,[-f*.47,1.26,.21],[-f*1.24,.51,.21],.31)
 }
}

export function entrance(b,p,l,stage){
 if(p.z<-5||stage===2)return
 const {kind,id}=l.port
 if(own.has(id))gatework(b,l,stage)
 if(!stage&&(!own.has(id)||id==='thorn')){
  if(kind==='capital')crown(b.at(0,12.64,2.37),l)
  if(kind==='abbey')chapel(b,l)
  if(kind==='glass')glass(b,l)
  if(kind==='fort')hoarding(b,l)
  if(kind==='forge')hearth(b,l)
  if(kind==='market')trade(b,l)
  if(p.style==='timber')watch(b,l)
 }
 if(stage){
  if(kind==='fort'||kind==='capital'){
   // Raised iron grate with teeth above head height even at the edges.
   for(let i=-6;i<=6;i++){
    const x=i*.455,h=2.78+Math.sqrt(10.24-x*x)
    b.box('plain',iron,x,h-.77,1.12,.102,.96,.107)
    b.round('brass',brass,x,h-1.16,1.12,.011,.42,.122,5)
   }
   b.box('plain',iron,0,4.94,1.13,5.37,.112,.112)
  }
  if(kind==='abbey')rose(b.at(0,9.82,1.95),1.45,l,true)
  if(id==='elm'||id==='thorn'){
   const c=l.dye
   const m=b.at(0,12.4,2.38)
   disc(m,1.39,c)
   for(const f of sides)m.beam('brass',gilt,[f*.61,-.04,.111],[0,-.84,.111],.156)
   m.beam('brass',gilt,[0,-1,.13],[0,1,.13],.192)
  }
 }
}
