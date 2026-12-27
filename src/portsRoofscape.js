// The warehouse is the first public building on the water. Its roof carries
// the town's working mark. All loads land inside the surveyed warehouse.
import {sides,soot,oak,honey,iron,brass,lime,granite,gilt,tau} from './portsMason.js'

const {PI,sin,cos,abs}=Math

function spar(b,x,y,z,h,r=.23){
 b.round('oak',honey,x,y,z,r,h,r*.55,8)
 for(const t of [.68,.94])b.round('plain',iron,x,y+h*t,z,r*(1.09-.4*t),r,r*(1.09-.4*t),8,false)
 b.round('brass',brass,x,y+h,z,r*.84,r*2,0,7)
}
function hood(b,y,r,h,col){
 b.round('slate',col,0,y,0,r,.24*h,r*.65,12)
 b.round('slate',col,0,y+.24*h,0,r*.65,h*.76,0,12,false)
 b.round('brass',brass,0,y-.12,0,r,.14,r,12,false)
 b.round('brass',gilt,0,y+h-.19,0,.17,.89,0,7)
}
function brazier(b,y,r){
 b.put('cresset',0,y+r*.26,0,r,r*2.75)
 b.put('embers',0,y+r*.72,0,1,[r*1.35,r*1.7,r*2.8])
 b.fire(0,y+r*.9,0,r*1.7,r*2.5,{n:7,smoke:r*.8,halo:r*5})
}
function bell(b,x,y,r,c){
 const m=b.at(x,y,0)
 m.box('plain',iron,0,-.79*r,0,.12,r,.12)
 for(const [a,s,t,h] of [[0,.27,.67,.31],[.31,.67,.74,.8],[1.11,.74,1,.41]])
  m.round('brass',c,0,-(a+h)*r,0,t*r,h*r,s*r,10,false)
 m.round('brass',gilt,0,-1.62*r,0,r*1.08,.16*r,r,10)
 m.round('plain',iron,0,-1.93*r,0,.22*r,.34*r,.21*r,7)
}
function pilots(b,l){
 // Stripe the daymark in the colours of the sweeps on the memorial.
 for(const [y,a,r,h,c] of [[-5,3.1,2.52,6,l.rock],[1,2.55,2.39,2,l.dye],[3,2.39,2.08,4,lime],[7,2.08,2,1,l.dye]])
  b.round('stone',c,0,y,0,a,h,r,12,false)
 b.round('stone',granite,0,8,0,2,1,3)
 b.round('oak',soot,0,9,0,3.18,.38,3.18)
 b.round('fire',0xffbb58,0,9.38,0,1.79,3.07,1.79)
 for(let j=0;j<12;j++){
  const m=b.at(0,0,0,j*PI/6)
  m.box('oak',soot,0,9.34,1.85,.14,3.19,.17)
  m.box('plain',iron,0,9.37,3,.073,1,.079)
  m.beam('oak',honey,[-.82,10.37,3],[.82,10.37,3],.118)
  if(j%3===0)m.box('plain',iron,0,4,2.24,.41,1.39,.26)
 }
 b.effect('glow',0,10.7,0,11)
 hood(b,12.42,2.73,3.52,l.roof)
}
function coppice(b,l){
 // Crooked knees are displayed in pairs beneath the mill's sawtooth vents.
 for(const f of sides){
  const m=b.at(0,0,1.74*f)
  for(let i=0;i<3;i++){
   const y=1.3+i*2.04,w=5.4-i*1.23
   m.beam('oak',honey,[-w,y-2,0],[0,y,0],.35)
   m.beam('oak',honey,[w,y-2,0],[0,y,0],.35)
   m.beam('oak',oak,[-w*.7,y-1.53,0],[w*.7,y-1.53,0],.32)
  }
 }
 b.box('oak',oak,0,-2,0,4.7,6.22,3.43)
 for(let i=-2;i<=2;i++){
  b.box('oak',soot,i*.94,.54,1.79,.18,3.6,.24)
  if(i<2)b.panel('lit',0xea9234,i*.94+.47,1.53,1.754,.84,1.89)
 }
 for(let i=0;i<3;i++){
  const w=5.54-i*1.23,y=1.5+i*2.04
  for(const f of sides)b.beam('slate',i%2?l.tile:l.roof,[0,y,0],[w*f,y-2,0],.31,4.97)
 }
 for(const f of sides)b.beam('oak',honey,[-2*f,4.01,2.55],[1.83*f,6.91,2.55],.23)
}
function reeds(b,l){
 // Three overlapping, flared reed roofs on one high pile lantern.
 spar(b,0,-3,0,16,.46)
 for(let j=0;j<3;j++){
  const m=b.at(0,j*3.56,0),r=6-j*1.33
  m.round('oak',0x986633,0,-2,0,r*.42,2.64,r*.42,10)
  m.round('lit',0x68ab9e,0,-.95,0,r*.43,1.4,r*.43,10,false)
  for(let i=0;i<10;i++){
   const pt=(k,v,h)=>[v*r*sin(tau*k/10),h,v*r*cos(tau*k/10)]
   const a=pt(i,1,.72*(i%2)),c=pt(i+1,1,.72*((i+1)%2)),u=pt(i,.47,1.54),v=pt(i+1,.47,1.54)
   m.face('oak',i%2?0xc39759:0xb18753,a,c,v,u)
   m.face('oak',oak,u,v,c,a)
   m.beam('oak',soot,a,c,.18)
   m.beam('oak',honey,pt(i,.41,-1.62),a,.15)
  }
  m.round('slate',l.roof,0,1.52,0,r*.49,2.13,j===2?0:r*.26,10)
 }
}
function thorns(b,l){
 for(const f of sides){
  const m=b.at(f*4,0,0)
  m.round('stone',l.rock,0,-5,0,2.46,9,1.82,8)
  m.round('oak',soot,0,3.3,0,1.87,1.69,2.64,8)
  m.round('stone',l.rock,0,4.91,0,2.61,1.11,2.61,8)
  for(let j=0;j<8;j++){
   const t=m.at(0,0,0,j*PI/4)
   t.beam('oak',oak,[0,4.64,2],[0,8.66,3.16],.23)
   t.round('plain',iron,0,8.35,3.16,.31,1.39,0,5)
   t.box('oak',l.dye,0,5.39,2.41,1.15,1.73,.31)
   t.box('brass',brass,0,5.7,2.58,.17,1.27,.06)
  }
  brazier(m,6,1.62)
 }
}
function balance(b,l){
 const m=b.at(0,0,0,-.18)
 m.box('stone',l.rock,0,-3,0,2.42,9.55,2.46)
 for(const f of sides){
  m.beam('oak',soot,[f*3,-1,0],[0,7,0],.35)
  m.beam('brass',brass,[0,8.01,0],[f*6,8.35,0],.38)
  for(let j=0;j<3;j++){
   const a=j*tau/3
   m.beam('plain',iron,[6*f,8.24,0],[6*f+sin(a)*1.87,3.52,cos(a)*1.87],.077)
  }
  m.round('brass',brass,f*6,2.76,0,.5,.84,1.96)
  m.round('brass',gilt,f*6,3.57,0,2.01,.18,2)
  m.round('stone',granite,f*6,3.72,0,1.21,1.12,.73,6)
 }
 spar(m,0,6,0,4,.45)
 m.beam('brass',gilt,[0,8,1],[0,8,-1],1.25)
}
function elm(b,l){
 // Four outward-facing road watches around a steep copper lantern.
 b.box('stone',l.rock,0,-4,0,4.32,10,4.32)
 for(let i=0;i<4;i++){
  const m=b.at(0,0,0,i*PI/2)
  for(const f of sides){
   m.beam('oak',oak,[f*1.91,2.01,2.06],[f*2.78,5,3.09],.32)
   m.box('oak',honey,f*2.75,5,2.75,.31,3.42,.31)
  }
  m.box('oak',soot,0,4.92,2.79,6,.46,.75)
  m.box('oak',l.dye,0,5.34,2.73,5.58,1,.24)
  m.box('brass',brass,0,6.34,2.73,5.58,.13,.29)
  m.beam('oak',honey,[0,8.28,2.77],[3,7.18,2.77],.24)
 }
 hood(b,8.31,4.59,7.94,l.tile)
}
function wick(b,l){
 // Green blown glass chimney under a gilded, open cage.
 b.round('stone',l.rock,0,-3,0,3.16,7,2.35,10)
 b.round('brass',brass,0,3.56,0,2.47,1.13,3.46)
 const profile=[[4.67,1.23],[6,2.43],[8.6,2.51],[10,1.52],[11.14,1.33],[12.71,1.83]]
 for(let i=1;i<profile.length;i++){
  const [y,r]=profile[i-1],[h,t]=profile[i]
  b.round('lit',i===2?0x66edaf:0x48c39c,0,y,0,r,h-y,t,12,false)
 }
 for(let i=0;i<8;i++){
  const m=b.at(0,0,0,i*PI/4)
  m.beam('brass',brass,[0,4.63,3.16],[0,10,2.87],.18)
  m.beam('brass',gilt,[0,10,2.87],[0,12.9,2.22],.15)
 }
 b.effect('glow',0,8,0,10)
 hood(b,12.77,3.21,5.32,l.roof)
}
function hospice(b,l){
 const r=4.75
 b.round('lime',lime,0,-4,0,r,7,r,12)
 for(let j=0;j<12;j++){
  const m=b.at(0,0,0,j*PI/6)
  m.arch(0,1.69,4.71,.73,.22,.51,l.rock,0,6)
  m.panel('lit',0xecad58,0,.29,4.63,1.34,1.61)
  m.box('stone',lime,1.19,-2,4.54,.32,5.24,.43)
 }
 for(let i=0;i<6;i++){
  const t=i*PI/12,u=t+PI/12
  b.round('slate',l.roof,0,3+5*sin(t),0,5*cos(t),5*(sin(u)-sin(t)),5*cos(u),16,false,.96)
 }
 b.round('brass',brass,0,2.93,0,5.11,.26,5.11,16)
 b.round('stone',lime,0,7.6,0,1.54,1.7,1.54,8)
 hood(b,9.25,2,2.69,l.trim)
}
function brine(b,l){
 for(let i=-1;i<=1;i++){
  const m=b.at(i*3.95,0,0),h=i?2.66:5
  m.box('lime',lime,0,-4,0,3.21,h+4,3.81)
  m.box('oak',soot,0,h-.85,0,3.46,.89,4.12)
  for(let j=-2;j<=2;j++)m.box('oak',l.dye,j*.71,h-.88,2.06,.16,.94,.17)
  hood(m,h,2.94,3.84,l.roof)
  m.effect('smoke',0,h,2.19,.78)
 }
}
function brick(b,l){
 for(let i=-2;i<=2;i++){
  const r=i%2?.84:1.56,h=10-abs(i)*2.36
  const m=b.at(i*2.48,0,i%2?-1.23:.84)
  m.round('stone',l.rock,0,-4,0,r*1.14,h+4,r*.71,8)
  for(let j=0;j<3;j++)m.round('stone',j===1?soot:0xd47742,0,h-.52+j*.5,0,r*(.83+j*.07),.51,r*(.87+j*.07),8)
  m.effect('smoke',0,h+1,0,r)
 }
}
function perch(b,l){
 // Black perch with a double fan of swept, overlapping pinions.
 b.round('stone',l.rock,0,-4,0,3.4,9,2.61,8)
 b.round('stone',iron,0,4.74,0,2.84,2.2,3.69,8)
 for(const f of sides){
  for(let j=0;j<6;j++){
   const x=7.32-.29*j,h=9.26+j*1.19
   b.beam('slate',j%2?l.roof:l.tile,[f*1.33,5.31+j*.53,.78-j*.23],[f*x,h,.78-j*.23],.97,.59)
   b.beam('brass',brass,[f*(x-.67),h-1,.78-j*.23],[f*x,h,.78-j*.23],.2,.64)
  }
 }
 hood(b,6.83,3.8,4.53,iron)
}
function reliquary(b,l){
 for(let i=-2;i<=2;i++){
  const m=b.at(i*2.21,0,0),h=12-abs(i)*3.92
  m.round('stone',lime,0,-4,0,1.42,h+4,1.01,8)
  m.round('stone',granite,0,h-2.93,0,1.15,2.93,1.15,8)
  for(let k=0;k<4;k++){
   const n=m.at(0,0,0,k*PI/2)
   n.panel('lit',0xe4c481,0,h-2.61,1.09,.79,2.35)
   n.box('stone',lime,0,h-2.67,1.1,.11,2.47,.12)
  }
  hood(m,h,1.65,i?4.63:7.49,l.roof)
 }
}
function diadem(b,l){
 b.round('stone',l.rock,0,-4,0,4.32,9,3.97)
 b.round('slate',l.tile,0,4.95,0,4.83,2.25,2.59)
 for(let i=0;i<8;i++){
  const m=b.at(0,0,0,i*PI/4)
  m.box('brass',brass,0,6.05,3.4,2.84,1,.32)
  m.beam('brass',gilt,[-1.48,6.71,3.39],[0,10,3.78],.32)
  m.beam('brass',gilt,[1.48,6.71,3.39],[0,10,3.78],.32)
  m.round('brass',gilt,0,9.68,3.77,.42,.74,.23,7)
 }
 b.round('stone',lime,0,6.93,0,2.51,4.36,2.18)
 hood(b,11.28,2.97,8.86,l.roof)
}
function carillon(b,l){
 for(let i=-1;i<=1;i++){
  const m=b.at(i*4.78,0,0),h=i?4:8.66
  m.box('stone',l.rock,0,-5,0,4.87,5+h-2.68,3.3)
  for(const f of sides)m.box('stone',lime,2.14*f,h-2.72,0,.56,3.33,3.3)
  m.arch(0,h+.51,0,1.86,.48,3.3,l.rock,h+2.95,12)
  bell(m,0,h+1.77,i?1.29:1.72,i?0x87bbba:gilt)
  m.box('stone',lime,0,h+2.9,0,5.07,.46,3.66)
  hood(m,h+3.32,3.22,i?3.55:5.56,l.roof)
 }
}
function spars(b,l){
 for(let i=-3;i<=3;i++){
  const x=i*1.45,h=19+5*cos(2.7*i+.79)
  spar(b,x,-4,0,h,.29)
  b.box('oak',i%2?l.trim:l.dye,x,h-6,0,.32,1,.34)
  b.beam('plain',soot,[x,h-4.62,0],[0,5.33,-2.6],.068)
 }
 for(const f of sides)b.beam('oak',oak,[-5,2.17,f*.25],[5,2.17,f*.25],.31)
 b.beam('oak',oak,[0,-3,-2.6],[0,5.68,-2.6],.44)
}
function liftNet(b,l){
 for(const f of sides){
  b.beam('oak',honey,[2*f,-3,0],[7*f,9,0],.35)
  b.beam('oak',oak,[2*f,-3,1],[7*f,9,0],.29)
  b.beam('oak',l.dye,[3*f,6,0],[7.18*f,9.21,0],.51)
 }
 for(let j=0;j<=16;j++){
  const t=j/8-1
  const pt=(x,y)=>[6.71*x,3.42+4.93*x*x+y*(3.53-2.74*x*x),sin(x*PI)+y*.65]
  b.beam('plain',honey,pt(t,0),pt(t,1),.076)
  if(j%2===0)b.round('oak',j%4?l.dye:lime,...pt(t,0),.26,.48,.21,7)
  if(j<16)for(let k=0;k<=5;k++)b.beam('plain',k?oak:honey,pt(t,k/5),pt(t+.125,k/5),k===0||k===5?.13:.054)
 }
}
function shipyard(b,l){
 // A red salvage hull on stocks, with the gunwales swept up at the stems.
 for(const f of sides){
  const pt=(x,h)=>[x*8,.34+3*x**4+h*3.71*(1-.49*x*x),f*(.21+2.62*(1-x*x))*(.27+.73*sin(h*1.85))]
  for(let i=-8;i<8;i++){
   const a=f*i/8,c=f*(i+1)/8
   b.beam('oak',oak,pt(a,0),[a*6.2,-3,f*1.46],.24)
   for(let j=0;j<5;j++){
    const u=j/5,v=u+.2
    b.face('oak',[soot,l.dye,0x9f321d,l.dye,lime][j],pt(a,u),pt(c,u),pt(c,v),pt(a,v))
   }
   b.beam('oak',honey,pt(a,1),pt(c,1),.24)
  }
  b.beam('oak',soot,pt(f,0),pt(f,1),.42)
  b.beam('plain',oak,pt(f,1),[0,14,0],.063)
 }
 spar(b,0,-2,0,17)
 b.beam('oak',oak,[-5,12.61,0],[5,11.36,0],.22)
 for(let i=0;i<10;i++){
  const pt=(j,h)=>[j-5,12.61-j*.125-h*(6+.56*sin(j*PI/10)),.22+sin(j*PI/10)*h]
  const a=pt(i,0),c=pt(i,1),d=pt(i+1,1),v=pt(i+1,0)
  b.face('canvas',i===2||i===7?l.dye:lime,c,d,v,a)
  b.face('canvas',oak,a,v,d,c)
 }
}
function foundry(b,l){
 for(const f of sides){
  const m=b.at(f*5,0,0)
  m.round('stone',l.rock,0,-5,0,1.87,15,1.18,8)
  for(let i=0;i<5;i++)m.round('plain',iron,0,i*2.21,0,1.71-i*.11,.31,1.71-i*.11,8,false)
  m.round('plain',iron,0,9.54,0,1.61,.62,1.61,8)
  m.effect('smoke',0,10,0,2)
  b.beam('plain',iron,[f*5,5,0],[f*2,9,0],.33)
  b.beam('plain',iron,[f*1.38,9,0],[f*2.03,4.5,0],.15)
 }
 b.box('plain',iron,0,8.77,0,11.01,.69,1)
 b.round('plain',iron,0,2.11,0,1.16,2.75,2.34)
 b.round('brass',brass,0,4.51,0,2.43,.38,2.44)
 brazier(b,4.89,1.79)
}

const ridges={west:pilots,oak:coppice,veil:reeds,thorn:thorns,cairn:balance,elm,
 lamp:wick,saint:hospice,salt:brine,kiln:brick,rook:perch,white:reliquary,
 crown:diadem,bell:carillon,pine:spars,tarn:liftNet,drift:shipyard,ash:foundry}

export function harborMark(b,l,y){
 ridges[l.port.id]?.(b.at(0,y,0),l)
}
