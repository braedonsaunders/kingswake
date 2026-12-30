import {loaf} from './portsCitiesWindows.js'
import {light,ceiling} from './portsCitiesGlass.js'
import {brass,iron,oak,lime,sides} from './portsMason.js'
import {poster} from './portsCitiesVote.js'
import {clockFace} from './portsTrades.js'
import {rug,picture} from './prints.js'

const {PI,sin,cos}=Math
const stone=0xcab394,blue=0x29455b,red=0x8d3032,gold=0xe2b963
function column(m,h){
 m.box('stone',stone,0,0,0,.88,.52,.88)
 m.round('marble',lime,0,.52,0,.36,h-.98,.3,12)
 for(const y of [.51,.67,h-.52,h-.41])m.round('marble',stone,0,y,0,.415,.09,.41,12)
 m.box('marble',lime,0,h-.32,0,.92,.32,.92)
}
function rose(m,y,r){
 const pt=(a,s)=>[sin(a)*s,y+cos(a)*s,.04]
 for(let i=0;i<24;i++){
  const a=i*PI/12,b=a+PI/12
  m.face('stained',i%2?0xffc159:0x447daf,pt(0,0),pt(b,r),pt(a,r))
  m.beam('plain',iron,pt(0,0),pt(a,r),.05)
  m.beam('stone',stone,pt(a,r),pt(b,r),.19)
 }
 m.round('brass',brass,0,y-.1,.06,.15,.2,.15,12)
}

// Close the back and sides of the room up to the roof. The square
// fronts share a cornice, but only the church has a rose and porch.
export function publicFront(m,b){
 const {landmark:k,w,d,h,civic}=b,W=w/2,D=d/2
 const church=k==='church',hall=k==='hall',show=k==='theatre',market=k==='market'
 const c=church?stone:hall?lime:show?red:market?0x3a6559:0xc49c77
 const mat=church||hall?'stone':'brick'
 if(b.suite){
  const {x,y,z,w:width,d:depth,h:H}=b.suite,L=x-width/2,R=x+width/2
  // Leave the market side open between the sill and the lintel.
  m.box(mat,c,0,civic.top,0,w,y-civic.top,d)
  m.box(mat,c,0,y+H,0,w,h-y-H,d)
  m.box(mat,c,(L-W)/2,y,0,W+L,H,d)
  m.box(mat,c,(W+R)/2,y,0,W-R,H,d)
  m.box(mat,c,x,y,z-D,width,H,d-depth)
  m.box(mat,c,x,y,D-.14,width,.83,.28)
  m.box(mat,c,x,y+3.1,D-.14,width,H-3.1,.28)
  for(const side of sides){
   m.box(mat,c,x+side*1.6,y+.83,D-.14,1.14,2.27,.28)
   m.box(mat,c,x+side*4.51,y+.83,D-.14,.58,2.27,.28)
  }
  for(const u of [-3.2,0,3.2]){
   const f=m.at(x+u,y,D)
   f.box('stone',lime,0,.81,0,2.36,.13,.84)
   for(const v of [-1.02,0,1.02])f.box('oak',oak,v,.94,0,.074,2.21,.19)
   for(const v of [2.6,3.07])f.box('oak',oak,0,v,0,2.18,.091,.19)
  }
 }else m.box(mat,c,0,civic.top,0,w,h-civic.top,d)
 // Carry the plinth around the buttresses just below the window sills.
 function wall(x,z,width,depth,bottom=-5,top=civic.top){
  if(church){
   m.box('granite',0xb9aca1,x,bottom,z,width,.93-bottom,depth)
   bottom=.93
  }
  m.box(mat,c,x,bottom,z,width,top-bottom,depth)
 }
 wall(0,-D,w,.38)
 for(const s of sides){
  wall(W*s,0,.38,d)
  wall(s*(W+1.6)/2,D,W-1.6,.38)
 }
 m.box(mat,c,0,3.6,D,3.2,civic.top-3.6,.38)
 m.box(church?'granite':'stone',stone,0,-.26,D+.49,5.5,.28,1.46)
 m.box('stone',lime,0,h-.34,0,w+.83,.42,d+.85)
 const front=m.at(0,0,D+.22)
 for(const side of sides){
  front.box('oak',oak,side*1.62,0,0,.13,3.74,.55)
  for(const y of [.25,3.26])front.box('stone',lime,side*1.96,y,.06,.61,.37,.47)
  front.box('stone',stone,side*1.96,0,.03,.41,3.73,.37)
 }
 front.box('marble',stone,0,3.59,.06,4.68,.28,.58)
 front.arch(0,3.83,.04,1.75,.36,.43,lime)
 const n=Math.floor((W-2.15)/3.31)
 for(const s of sides)for(let i=0;i<n;i++){
  const x=s*(3.92+i*(W-3)/n)
  const levels=church?1:Math.floor(h/3.23)
  for(let l=0;l<levels;l++){
   const y=1.06+3.22*l,H=church?6.3:2.01
   if(b.suite&&l===2&&Math.abs(x-b.suite.x)<b.suite.w/2)continue
   front.panel('plain',iron,x,y-.11,.012,1.93,H+.19)
   front.panel((i+l)%3?'lit':'pane',gold,x,y,.04,1.68,H)
   for(const u of [-.87,0,.87])front.box('plain',stone,x+u,y,.09,.079,H,.09)
   for(const v of [0,.54,1])front.box('stone',lime,x,y+v*H,.11,1.98,v?.093:.24,.25)
   if(church)front.arch(x,y+H,.09,.89,.24,.32,lime)
  }
 }
 if(church){
  rose(front,9.73,2.69)
  for(const side of sides)for(const x of [3.1,W-.5]){
   wall(x*side,D+.43,.79,.93,-.4,11.6)
   front.round('slate',blue,x*side,11.6,.21,.71,2.18,.03,4)
  }
 }else if(hall){
  for(const x of [-8,-5.5,-3,3,5.5,8])column(front.at(x,0,2.63),7.35)
  front.box('marble',lime,0,7.34,1.47,17.6,.76,3.52)
  front.face('stone',stone,[-8.8,8.1,3.22],[8.8,8.1,3.22],[0,12.43,3.22])
  for(const side of sides)front.beam('marble',lime,[side*8.9,8.13,3.22],[0,12.5,3.22],.33)
  clockFace(front.at(0,9.78,3.31),1.21)
 }else{
  const width=market?w:show?15:9
  front.box('oak',k==='hotel'?blue:c,0,3.75,1.33,width,.55,3)
  for(let i=0;i<width*2;i++)front.round('lit',gold,i*.5-width/2+.25,3.85,2.93,.095,.23,.095,7)
  for(const s of sides)front.round('plain',iron,s*(width/2-.48),0,2.43,.11,3.75,.11,8)
 }
}

function nave(m,W,D,H){
 for(let j=0;j<5;j++){
  const z=-11+j*5.65
  for(const side of sides){
   const bay=m.at(side*(W-.31),0,z,-side*PI/2)
   light(bay,(j+(side>0?2:0))%4)
   bay.arch(0,6.6,0,1.15,.25,.48,stone)
   for(const x of [-1.25,1.25])bay.box('stone',stone,x,1.58,0,.23,5.1,.4)
   column(m.at(side*8.24,0,z),H)
   m.beam('oak',oak,[side*8.23,7,z],[0,H,z],.23)
  }
  m.box('oak',oak,0,H-.22,z,2*W,.29,.31)
  m.cord([[0,H,z],[0,6.58,z]],.024)
  m.put('chandelier',0,5.22,z,0,1.8)
  m.effect('halo',0,5.17,z,4.4)
 }
 const altar=m.at(0,0,-D+.4)
 rose(altar,6.28,2.51)
 for(const x of [-5,5]){
  altar.round('marble',lime,x,0,.83,.83,.92,.7,10)
  altar.put('statue',x,.92,.83,0,1.46)
 }
 altar.box('oak',oak,0,0,1.39,7,1.18,1.37)
 altar.box('canvas',lime,0,1.17,1.38,7.27,.066,1.55)
 for(let i=-4;i<=4;i++)altar.put('candlestick',i*.76,1.25,1.52)
 for(const side of sides)for(let j=0;j<12;j++){
  const x=(6.4+j*.34)*side
  altar.round('brass',brass,x,.4,.58,.143,4.8+2.3*cos(j*.4),.143,10)
 }
 for(let j=0;j<3;j++)rug(m,'kilim',0,.021,-3+j*6.53,2.78,6.48)
}
function council(m,W,D,H,[u,v]){
 const z=-D+.38
 m.box('oak',oak,0,1.07,z-.082,9.64,5.47,.11)
 m.face('letters',0xffffff,[-4.67,1.18,z],[4.67,1.18,z],[4.67,6.43,z],[-4.67,6.43,z],1,[0,u,1,u,1,v,0,v])
 for(const x of [-4.3,4.3])m.lamp(x,5.24,z+.51,1.34)
 for(const s of sides){
  for(let i=0;i<4;i++){
   const x=s*(6.5+i*4.1)
   m.put('bookshelf',x,0,-D+1,0,1.74)
   for(let j=0;j<4;j++)for(let u=-2;u<=2;u++)m.put('books',x+.35*u,.22+j*.68,-D+1.22,0,.82)
   column(m.at(x,0,-D+2.32),H)
   if(i%2)m.lamp(x,2.97,-D+2.81,1.52)
   for(const z of [.2,3.9]){
    m.put('chair',x,0,z+.91,PI+s*.19,.84)
    m.put('ledger',x,.914,z,.12*i,1.14,null,0,PI/2)
    m.put(i%2?'candlestick':'goblet',x-s*.68,.88,z-.06)
    m.box('oak',oak,x,0,z,.34,.78,.76)
   }
  }
  for(const z of [.2,3.9]){
   m.box('oak',oak,s*12.65,.76,z,15.1,.1,.89)
   m.box('canvas',0x245042,s*12.65,.86,z,14.96,.02,.74)
   m.box('brass',brass,s*12.65,.8,z+.444,15.1,.027,.012)
  }
  for(const z of [-4.6,0,4.6]){
   const f=m.at(s*(W-.29),0,z,-s*PI/2)
   f.lamp(-1.91,2.43,.29,1.47)
   f.panel('oak',blue,0,.7,0,4.16,5.54)
   f.arch(0,4.56,.08,1.43,.31,.46,lime)
   f.put('statue',0,0,1,0,1.51)
  }
 }
 for(const x of [-8,0,8])m.put('chandelier',x,H-2.48,.1,0,1.92)
 rug(m,'rug',0,.021,3.5,6.6,8.9)
}
function stage(m,W,D,H){
 const arch=m.at(0,0,-D+4.48)
 // An unbroken plaster soffit with two projecting beads of gold leaf.
 const at=(a,r,z)=>[r*cos(a),4.31+r*sin(a),z]
 for(let j=0;j<48;j++){
  const a=j*PI/48,b=(j+1)*PI/48
  arch.face('plain',lime,at(a,6.32,.38),at(a,7.12,.38),at(b,7.12,.38),at(b,6.32,.38))
  arch.face('plain',lime,at(a,6.32,-.4),at(a,6.32,.38),at(b,6.32,.38),at(b,6.32,-.4))
  for(const r of [6.35,7.06])arch.beam('brass',gold,at(a,r,.43),at(b,r,.43),.14)
  if(j%2===0)arch.beam('brass',gold,at(a,6.71,.41),at(b,6.71,.41),.18)
 }
 for(const side of sides){
  column(arch.at(6.64*side,0,0),4.38)
  for(let i=0;i<3;i++){
   const box=m.at(side*(W-1.78),4.15,i*4-2,-side*PI/2)
   box.box('oak',oak,0,0,0,3.83,.44,3.91)
   box.box('canvas',red,0,.41,1.92,3.84,1.08,.22)
   box.box('brass',gold,0,1.46,1.94,3.94,.11,.25)
   for(const u of sides)box.round('brass',brass,u*1.81,1.44,1.92,.13,4.13,.12,10)
   box.put('chair',0,.46,.31,PI,1.26)
  }
 }
 m.box('oak',oak,0,4.16,D-2,W*2,.42,4.19)
 m.box('canvas',red,0,4.53,D-4,W*2,1.13,.2)
 for(const y of [4.28,5.52])m.box('brass',gold,0,y,D-4.1,W*2,.146,.14)
 for(let i=-9;i<=9;i++){
  m.put('chair',i*1.32,4.6,D-2.68,PI,1.15)
  m.round('brass',gold,i*1.32,4.78,D-4.16,.231,.43,.231,12)
 }
 m.box('oak',oak,0,0,-D+2.03,W*2,1.21,4.08)
 const back=m.at(0,0,-D+.33)
 back.panel('lime',0x468898,0,1.21,0,18,H-1.24)
 back.panel('plain',0x214854,0,1.23,.04,18,1.06)
 for(let i=-6;i<=6;i++){
  const h=1.07+Math.sin(6.76*i)*.65
  back.box('oak',i%2?lime:stone,1.33*i,2.25,.08,1.25,h,.063)
  back.face('plain',red,[1.33*i-.69,h+2.25,.14],[1.33*i+.69,h+2.25,.14],[1.33*i,h+2.89,.14])
 }
 for(const s of sides){
  for(let j=0;j<18;j++)m.round('canvas',j%2?red:0x6a202b,s*(6.3+j*.53),1.2,-D+3.58,.35,H-1.2,.43,10)
  for(let i=-2;i<=2;i++){
   const f=m.at(s*(W-.42),0,i*3.72,-s*PI/2)
   f.panel('canvas',red,0,0,0,3.48,H)
   for(const x of [-1.51,1.51])f.round('brass',gold,x,0,.11,.081,H,.082,7)
   f.lamp(0,3.43,.41,1.45)
  }
 }
 m.box('canvas',red,0,H-1,-D+3.67,W*2,1,1.15)
 for(let i=-12;i<=12;i++){
  m.round('lit',gold,i*.68,1.19,-D+3.93,.12,.18,.12,10)
  m.round('brass',gold,i*.68,H-1.11,-D+4.2,.061,.27,.061,8)
 }
 // The mayor and the duck are the same wooden marionette.
 const f=m.at(0,1.3,-D+2.65)
 f.round('plain',lime,0,.24,0,.81,.71,.56,20)
 f.round('plain',0x265345,0,.91,.09,.48,.78,.48,20)
 f.box('plain',0xdf9634,0,1.04,.61,.59,.18,.63)
 f.round('plain',iron,0,1.68,.1,.7,.11,.7,22)
 f.round('plain',iron,0,1.76,.1,.43,.61,.48,22)
 for(const s of sides){
  f.round('plain',iron,s*.19,1.4,.53,.051,.1,.051,8)
  f.box('plain',0xdf9634,s*.46,0,.17,.4,.14,.65)
  f.cord([[s*.61,.84,0],[s*.63,H,0]],.013)
 }
}
function stalls(m,W){
 const goods=['apples','loaf','grain','cheese','basket','carrots']
 for(const s of sides)for(let j=0;j<3;j++){
  const x=s*(W-2.71-j*3.58),f=m.at(x,0,-3.52)
  f.box('oak',oak,0,0,0,3.35,.96,1.57)
  for(const side of sides)f.box('oak',oak,1.55*side,0,0,.12,3.25,.11)
  for(let i=0;i<9;i++){
   const X=(i-4)*.38
   f.beam('canvas',i%2?lime:s===1?blue:red,[X,2.48,1.3],[X,3.32,-.85],.38,.082)
   const item=goods[j+(s>0?3:0)]
   if(item==='loaf')loaf(f,X,.96,.23*sin(i*3),i,i+6)
   else f.put(item,X,.96,.23*sin(i*3),i,.93)
  }
 }
}
function lift(f,h){
 f.box('oak',oak,0,3.18,-.73,2.4,h-3.18,1.46)
 f.box('oak',oak,0,3.13,-.73,2.56,.14,1.62)
 for(const side of sides)f.box('brass',brass,side*1.11,3.27,.025,.042,h-3.27,.043)
 f.box('oak',oak,0,0,-.73,2.4,3.18,1.46)
 f.box('plain',iron,0,0,.023,1.86,2.74,.06)
 for(const side of sides){
  for(let j=0;j<6;j++)f.box('brass',brass,side*(.064+j*.16),0,.089,.038,2.74,.045)
  for(let j=0;j<3;j++){
   f.beam('brass',brass,[side*.06,j*.9,.124],[side*.91,(j+1)*.9,.124],.039)
   f.beam('brass',brass,[side*.91,j*.9,.124],[side*.06,(j+1)*.9,.124],.039)
  }
  f.box('brass',brass,side*1.02,0,.072,.12,3,.14)
 }
 f.box('brass',brass,0,2.75,.07,2.37,.11,.15)
 f.box('lit',gold,0,2.91,.07,.48,.166,.08)
 f.box('brass',brass,1.14,1.25,.081,.1,.22,.09)
}

function suite(m,r){
 const {x,y,z,w,d,h}=r,f=m.at(x,y,z),W=w/2,D=d/2
 lift(m.at(x,0,z+r.lift),y)
 lift(f.at(0,0,r.lift),h)
 f.box('oak',oak,0,-.12,0,w,.13,d)
 f.box('plain',lime,0,h-.05,0,w,.05,d)
 for(const side of sides){
  const g=f.at(side*(W-.03),0,0,-side*PI/2)
  g.box('canvas',0x355664,0,0,0,d,h,.07)
  for(let j=-12;j<=12;j++)g.panel('plain',0x476978,j*.4,.96,.039,.12,2.48)
  g.box('oak',oak,0,0,.048,d,.94,.1)
  for(const v of [.91,h-.18])g.box('brass',gold,0,v,.11,d,.055,.12)
  picture(g,side===1?'chart':'hanging',1,2.21,.08,2.28,1.76)
 }
 f.box('canvas',0x375967,0,0,-D+.04,w,h,.08)
 for(const j of [-3.2,0,3.2]){
  f.box('brass',gold,j,3.22,D-.37,3.14,.074,.1)
  for(const side of sides)for(let i=0;i<5;i++){
   const x=j+side*(1+i*.119)
   f.box('canvas',i%2?0x953a38:red,x,.12,D-.41+.051*(i%2),.15,3.1,.133)
   f.box('brass',gold,x,1.35,D-.46,.15,.085,.16)
  }
 }
 rug(f,'kilim',0,.023,1.08,3.4,6.38)
 f.put('bed',-2.87,.01,-2.66,0,1.29)
 for(const i of sides)for(const j of sides){
  const x=-2.87+i*.99,z=-2.66+j*1.29
  f.round('oak',oak,x,.01,z,.069,2.57,.056,10)
  f.round('brass',brass,x,2.57,z,.105,.15,.051,10)
  f.box('canvas',red,x,1.07,z,.21,1.51,.21)
 }
 f.box('canvas',red,-2.87,2.43,-2.66,2.26,.19,2.87)
 f.box('brass',gold,-2.87,2.45,-2.66,2.29,.04,2.9)
 f.put('chest',-2.87,.01,-.67)
 f.put('cabinet',3.34,.01,-D+.68)
 f.put('clock',1.96,.01,-D+.63)
 f.put('roundtable',2.98,.01,1.95)
 f.put('candlestick',3.23,1.02,1.72)
 f.put('ledger',2.82,1.05,1.96,.38,1.25,null,0,PI/2)
 f.put('chair',2.45,.01,2.94,2.71,.84)
 f.put('chair',3.29,.01,.92,-.39,.84)
 f.put('commode',-4.29,.01,2.08,PI/2)
 f.put('flowers',-4.29,1.23,2.08)
 f.put('chandelier',0,h-1.26,1.36,0,1.41)
 f.effect('halo',0,h-1.01,1.36,4.1)
}

export function publicInside(m,b,vote){
 const {w,d,landmark:k,civic}=b,{top:H,width,z,benches}=civic,W=w/2,D=d/2
 const church=k==='church',hall=k==='hall',show=k==='theatre',market=k==='market'
 const wall=church?'stone':show?'canvas':market?'brick':'lime'
 const c=church?stone:hall?0x90a697:show?red:market?0xe6c2a5:0xe3b97d
 m.box(hall?'marble':'oak',hall?lime:oak,0,-.22,0,w,.22,d)
 ceiling(m,k,W,D,H)
 for(let i=1;i<=3;i++){
  const f=m.at(0,0,0,i*PI/2),L=i%2?d:w,Z=(i%2?W:D)-.213
  f.box(wall,c,0,0,Z,L,H,.036)
  f.box('oak',oak,0,0,Z-.04,L,1.23,.07)
  for(const y of [1.19,H-.26])f.box('oak',gold,0,y,Z-.12,L,.081,.13)
 }
 for(const p of benches){
  if(p.y)m.box('oak',0x763f32,p.x,0,p.z,p.w,p.y,1.57)
  m.box('oak',oak,p.x,p.y+.43,p.z,p.w,.123,.66)
  m.box('oak',oak,p.x,p.y+.51,p.z+.31,p.w,.55,.09)
  for(const s of sides)m.box('oak',oak,p.x+s*(p.w*.5-.09),p.y,p.z,.17,.91,.65)
 }
 const desk=m.at(0,0,z)
 desk.box('oak',show?red:oak,0,0,0,width,1,.85)
 desk.box(hall?'marble':'oak',hall?lime:stone,0,1,0,width+.12,.1,.97)
 if(!market)desk.put('ledger',0,1.14,0,0,1.14,null,0,PI/2)
 if(church){
  desk.box('canvas',red,0,.29,.44,1.71,.83,.04)
  desk.box('brass',gold,0,.41,.47,.11,.56,.04)
  desk.box('brass',gold,0,.74,.47,.42,.093,.04)
  desk.put('tomes',-.88,1.11,.1,.18)
  desk.put('candelabra',.97,1.1,-.11)
 }else if(hall){
  for(let j=-4;j<=4;j++){
   desk.box('oak',blue,j*.72,.12,.46,.63,.72,.075)
   desk.box('brass',gold,j*.72,.62,.52,.23,.088,.045)
   if(j)desk.put(j%2?'scrolls':'books',j*.67,1.1,.17*sin(j),j,.87)
  }
  desk.put('compass',-.39,1.11,-.16,0,1.42)
 }else if(market){
  for(const s of sides){
   const f=m.at(s*2.48,0,z)
   f.box('oak',oak,0,0,0,.17,3.21,.16)
   poster(f.at(0,1.94,.105),vote)
   f.lamp(0,3.44,.18,1.18)
  }
  const ballot=desk.at(.65,0,0)
  ballot.box('oak',blue,0,1.11,.08,.71,.51,.58)
  ballot.box('brass',gold,0,1.62,.08,.76,.053,.62)
  ballot.box('plain',iron,0,1.674,.08,.4,.01,.059)
  ballot.box('brass',gold,0,1.27,.389,.089,.16,.06)
  for(let i=0;i<4;i++)desk.box('plain',lime,-.56,1.112+.015*i,.27,.25,.014,.28)
  desk.put('apples',-1.05,1.11,.07)
  desk.put('scale',1.43,1.1,-.1)
  m.put('wagon',-4.41,0,1.6,.1,.83)
  for(let j=-2;j<=2;j++){
   m.put('barrel',9+j*1.03,0,2.64,.15*j)
   m.put('basket',9+j*1.03,1.12,2.64,.47)
  }
  for(let j=-2;j<=2;j++)m.put('chandelier',j*6,H-1.71,0,0,1.58)
  for(let j=-5;j<=5;j++)m.put('garlic',j*.52,3.23,-D+.61,j,1.74)
 }else if(show){
  desk.box('canvas',red,0,0,.45,width,1.02,.07)
  for(const s of sides){
   desk.put('hat_tricorne',s*.92,1.11,.11,0,.91)
   desk.box('brass',gold,s*.7,.05,.51,.064,.97,.05)
  }
 }else{
  desk.put('scrolls',-1.37,1.11,.09)
  for(let i=-4;i<=4;i++)desk.box('marble',lime,i*.62,.08,.445,.124,.89,.061)
 }
 for(const s of sides)desk.put('candlestick',s*(width/2-.24),1.1,0)
 if(church)nave(m,W,D,H)
 else if(hall)council(m,W,D,H,b.plan)
 else if(show)stage(m,W,D,H)
 else if(market)stalls(m,W)
 else{
  suite(m,b.suite)
  rug(m,'rug',0,.02,3.5,5.6,6.6)
  m.put('bell',1.5,1.1,z)
  for(let i=-5;i<=5;i++){
   const x=i*3.05
   if(Math.abs(i)>1){
    if(i%2)m.lamp(x,2.76,-D+.6,1.57)
    m.put(i%2?'chair':'cabinet',x,0,-D+1.2,0,1.22)
    m.put(i%2?'stool':'chest',x,0,-D+2.7,0,1.21)
   }
   if(i%2)m.put('chandelier',x,H-1.76,0,0,1.38)
   else if(i)m.put('urnflowers',x,0,2.06,0,1.9)
  }
  for(let i=-5;i<=5;i++)for(let j=0;j<4;j++){
   const x=i*.65,y=1.22+j*.54
   m.box('oak',oak,x,y,-D+.45,.65,.54,.4)
   m.panel('plain',iron,x,y+.08,-D+.661,.51,.38)
   if((i+j)%3)m.box('brass',gold,x,y+.16,-D+.714,.072,.23,.05)
  }
 }
}


export function civicTrim(m,b){
 const W=b.w/2,D=b.d/2,{landmark:k}=b
 const [u,v]=b.sign,f=m.at(0,0,D),hall=k==='hall',church=k==='church'
 const z=church?1.06:hall?3.33:3.22,y=church?6.05:hall?7.1:3.94
 const r=church?4.2:hall?5.74:7.45,h=church?.64:hall?.96:1.22
 f.box('oak',iron,0,y-.06,z-.09,r*2+.3,h+.12,.15)
 f.face('letters',0xffffff,[-r,y,z],[r,y,z],[r,y+h,z],[-r,y+h,z],1,[0,u,1,u,1,v,0,v])
 for(const side of sides){
  f.lamp(side*2.56,3.1,.64,1.47)
  f.put('urnflowers',side*3.18,0,.98,0,1.4)
  if(k==='theatre'){
   for(let j=0;j<3;j++){
    const x=side*(4.7+j*3.64)
    f.box('marble',gold,x,-.24,.52,.53,b.h+.62,.62)
    for(let l=0;l<4;l++)f.box('brass',gold,x,2+l*3,.51,.74,.24,.83)
   }
  }
  if(k==='hotel'){
   f.box('stone',stone,side*11,4,.81,13,.29,1.95)
   f.box('plain',iron,side*11,5.25,1.69,13,.082,.12)
   for(let j=-22;j<=22;j++)f.box('plain',iron,side*11+j*.29,4.23,1.69,.053,1.04,.063)
   for(let j=0;j<3;j++)f.put('urnflowers',side*(6+j*4.9),4.29,1.25,0,1.36)
  }
 }
}
