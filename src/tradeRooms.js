// Fit the room only when its door is near. Everything goes into its usual
// masonry and goods batches, including the samples the customer can point at.
import {fittings,trestle,rushes} from './peoples/fittings.js'
import {wovenRug,stockFrame,bottleRow,framedPrint} from './settle/rooms.js'
import {furnish} from './furnishings.js'
import {sides,oak,honey,iron,brass,tau} from './portsMason.js'
import {on} from './prints.js'
import {size} from './props.js'
import {lathe} from './timbers.js'
import {emblem} from './portsIronwork.js'

const {PI,cos,sin,min,max}=Math
const bone=0xe4d3ad,copper=0xa55b32,ink=0x20373e
export const floors={
 baker:['flags',0xae7855,0xc18e67,0xdba967],market:['flags',0x778583,0x94a3a2,0x6b9e9a],
 charts:['boards',0x8b5634,0xb97a43,0x446679],stable:['boards',0x6b4b32,0x8d6841,0x917550],
 jeweller:['chequer',0x263638,0xc4b399,0x63324a],chandler:['boards',0x574332,0x8c6544,0x3b5e6e],
 healer:['flags',0xb5af8d,0xd6c9ab,0x6a855c],tanner:['flags',0x7f6652,0x927158,0xb89465],
 fletcher:['boards',0xbd9256,0x9d7347,0x768254]
}
function plank(b,w,d,h,cap,rail=false){
 const {wood,rim,id}=b.style
 for(const j of sides)trestle(b,j*w*.385,d,h-.06,b.style)
 b.box('oak',wood,0,.23,0,w-.14,.096,.09)
 for(const j of sides){
  b.box('oak',wood,0,h-.18,j*(d/2-.098),w-.12,.122,.079)
  if(rail)b.box('oak',rim,0,h,j*d*.49,w,.067,.036)
  for(const f of sides)b.box('brass',brass,w*.387*f,h-.136,j*(d/2-.054),.034,.034,.035)
 }
 const n=id==='orc'?3:id==='elf'?7:5
 for(let j=0;j<n;j++)b.box('oak',cap??(j%2?rim:honey),0,h-.069,d*((j+.5)/n-.5),w,.069,d/n-.003,.93-j%2*.08)
}
// Keep a distinct spot in the back wall for the objects left by the town.
function mementos(b,l,items){
 const width=min(4.7,l.w-1.5),z=-l.d/2+.64,h=2.36
 const {wood,rim}=b.style
 b.box('oak',wood,0,h-.08,z,width,.08,.46)
 b.box('oak',rim,0,h-.066,z+.235,width,.034,.025)
 for(const j of sides)b.beam('oak',wood,[j*width*.42,h-.38,z-.19],[j*width*.42,h-.05,z+.17],.074)
 const slot=width/max(items.length,6)
 for(const [i,{keep}] of items.entries()){
  const [w,y,d]=size(keep)
  b.put(keep,(i-(items.length-1)/2)*slot,h,z,0,min((slot-.03)/w,.44/y,.38/d,1.48))
 }
}
function pendant(b,x,z,y,scale=1){
 b.box('brass',iron,x,y,z,.017,3.16-y,.017)
 b.lamp(x,y,z,scale,{glow:1.8})
}
function sign(b,x,y,z,s){
 b.box('oak',b.style.wood,x,y-.265,z,.54,.53,.045)
 emblem(b.at(x,y,z+.03),s.kind)
}
function supply(b,name,x,y,z,w,h,d,a=0,tint){
 const [W,H,D]=size(name)
 b.put(name,x,y,z,a,min(w/W,h/H,d/D),tint)
}
function bin(b,w,d,h){
 const {rim,wood}=b.style
 for(const f of sides){
  b.box('oak',wood,f*w*.46,.06,0,.068,h,d)
  for(let j=0;j<4;j++)b.box('oak',j%2?rim:wood,0,.055+j*h/4,f*d*.46,w,h/4-.006,.052)
 }
 b.box('oak',wood,0,h-.105,0,w-.07,.07,d-.074)
}
function oven(b,style){
 const elf=style.id==='elf',stone=elf?0xbda474:0x955236
 b.box('stone',stone,0,.015,0,1.68,.62,1.18)
 b.box('oak',0x302217,0,.07,.596,1.25,.49,.02)
 for(let i=0;i<11;i++)b.tube('oak',i%2?oak:honey,[[(i%5-2)*.201,.18+.18*Math.floor(i/5),.41],[(i%5-2)*.201,.16+.176*Math.floor(i/5),.68+sin(i)*.06]],.094,8)
 b.box('stone',bone,0,.615,.105,1.87,.114,1.55)
 lathe(b,'stone',stone,0,.715,0,[[.81,0],[.82,.38],[.77,.64],[.69,.83],[.5,1.02],[.29,1.12],[.27,2.45]],elf?20:12)
 const m=b.at(0,.73,.72)
 m.box('plain',0x231207,0,0,.071,.91,.38,.06)
 for(const j of sides)m.box('stone',bone,j*.515,0,.063,.137,.37,.26)
 for(let i=0;i<13;i++){
  const a=PI*(i+.5)/13
  m.beam('stone',i%2?bone:0xd1b98f,[.437*cos(a),.35+.437*sin(a),.154],[.593*cos(a),.35+.593*sin(a),.154],.117,.14)
  m.face('plain',0x291306,[0,.349,.113],[.46*cos(i*PI/13),.35+.46*sin(i*PI/13),.113],[.46*cos((i+1)*PI/13),.35+.46*sin((i+1)*PI/13),.113],[0,.35,.113])
 }
 m.put('embers',0,0,.14,0,[.8,.6,.49])
 m.fire(0,.04,.16,.67,.48,{n:6,halo:1.85,sparks:false})
 for(const j of sides)m.put('loaf',.35*j,.004,.23,.2,.75)
 if(elf)stockFrame(b.at(0,0,.19),1.89,2.18)
}
function baker({b,t,c,X,Z,f,s}){
 plank(t,c.w,c.d,c.h)
 // A dusting of flour and three risen balls.
 t.round('canvas',bone,0,c.h,.008,.44,.008,.27,16)
 for(let i=-1;i<=1;i++)lathe(t,'canvas',0xf1d497,i*.203,c.h+.009,0,[[.103,0],[.089,.055],[.047,.081],[.001,.082]],10)
 const u=f*(X-1.51)
 oven(b.at(u,0,-Z+1.23,-f*.31),b.style)
 const rack=b.at(-u,0,-Z+.81,f*.16)
 for(const j of sides)rack.box('oak',b.style.wood,.78*j,0,0,.096,2.13,.49)
 for(let i=0;i<4;i++){
  const h=.32+i*.481
  rack.box('oak',honey,0,h-.06,0,1.56,.06,.46)
  for(let j=0;j<4;j++)rack.put(i===2?'pie':'loaf',.35*(j-1.5),h,0,.19*sin(i+j),i===2?.92:1.16)
 }
 // A kneading trough with a little flour still heaped against the end.
 const trough=b.at(f*(X-.98),0,.1,-f*PI/2)
 plank(trough,1.88,.71,.68)
 bin(trough.at(0,.64,0),1.87,.67,.32)
 trough.box('canvas',0xf5e6ba,0,.94,0,1.63,.041,.51)
 trough.tube('oak',oak,[[-.56,1,.12],[-.36,1.13,-.22]],.055,9)
 for(let i=0;i<3;i++)supply(b,'sack',-f*(X-.78-.26*(i%2)),.012,i*.63-.57,.68,.89,.51,i*.72)
 sign(t,0,c.h-.38,c.d*.5,s)
}
function mapSheet(b,x,y,z,w,d,a,type){
 const m=b.at(x,y,z,a)
 m.box('canvas',bone,0,0,0,w+.08,.014,d+.08)
 m.face('print',0xffffff,[-w/2,.015,d/2],[w/2,.015,d/2],[w/2,.015,-d/2],[-w/2,.015,-d/2],1,[...on(type,0,1),...on(type,1,1),...on(type,1,0),...on(type,0,0)])
 for(const j of sides)m.tube('canvas',bone,[[w/2*j,.044,-d/2],[w/2*j,.044,d/2]],.033,9)
}
function charts({b,t,c,X,Z,f,s}){
 plank(t,c.w,c.d,c.h,oak,true)
 mapSheet(t,0,c.h,.012,1.43,.76,-.07,'chart')
 for(const j of sides)t.tube('brass',brass,[[.36,c.h+.063,-.21],[.38+j*.13,c.h+.067,.17]],.009,6)
 t.put('compass',-.48,c.h+.022,-.08,.41,1.32)
 const w=min(2,X-.86)
 for(const j of sides){
  const u=j*(X*.45)
  const m=b.at(u,0,-Z+.559)
  if(s.people==='elf')stockFrame(m,w+.19,2.48)
  framedPrint(m,j===1?'pilot':'chart',0,1.43,0,w,1.52)
  for(const f of sides)m.tube('oak',honey,[[-w*.57,1.44+f*.79,.05],[w*.57,1.44+f*.79,.05]],.047,8)
  for(const f of sides)m.beam('oak',oak,[0,2.72,0],[f*w*.46,2.26,.04],.019)
 }
 const m=b.at(-f*(X-.99),0,.33)
 m.round('oak',b.style.wood,0,0,0,.55,.36,.49,10)
 furnish(m.at(0,.36,0),'globe')
 const file=b.at(f*(X-.94),0,.14,-f*PI/2)
 plank(file,1.86,.77,.88)
 for(let i=0;i<3;i++)file.put('scrolls',i*.55-.55,.88,0,.37*i,1.1)
 if(s.people==='krell'){
  // A star finder above the desk, three brass orbits at different inclinations.
  const a=b.at(0,2.31,c.z-.26)
  a.box('brass',brass,0,.19,0,.015,.69,.015)
  for(let j=0;j<3;j++){
   const r=.46+j*.135
   a.at(0,0,0,j*.87).tube('brass',brass,Array.from({length:41},(_,i)=>[r*cos(i*tau/40),r*.5*sin(i*tau/40),r*.85*sin(i*tau/40)]),.014,7)
  }
  a.round('brass',brass,0,-.095,0,.117,.19,.11,12)
 }
}
function jeweller({b,t,c,X,Z,f}){
 const {wood,rim,cloth}=b.style
 plank(t,c.w,c.d,c.h,wood)
 // Shallow drawers for the files. A leather apron catches the filings.
 for(let j=-1;j<=1;j++)for(let i=0;i<3;i++){
  t.box('oak',rim,j*.61,.38+i*.15,.31,.594,.136,.29)
  t.round('brass',brass,j*.61,.421+i*.15,.48,.034,.046,.034,8)
 }
 t.box('canvas',0x562038,0,c.h,0,c.w-.1,.013,c.d-.08)
 for(let i=-2;i<=2;i++){
  const m=t.at(i*.13,c.h+.015,-.11+.025*i*i)
  m.round('brass',brass,0,0,0,.047,.028,.046,8)
  lathe(m,'plain',[0xcc8256,0x388085,0x8accda,0xb22950,0x28785a][i+2],0,.026,0,[[.043,0],[.055,.025],[.029,.052],[0,.052]],7)
 }
 t.tube('brass',brass,[[.77,c.h,-.34],[.77,1.66,-.34],[.51,1.81,-.24],[.38,1.76,-.18]],.024,8)
 t.lamp(.38,1.77,-.18,.79,{glow:1.72})
 t.effect('halo',.38,1.47,-.12,.87)
 const m=b.at(-f*(X-.93),0,0,.94*f)
 m.box('stone',b.style.stone,0,0,0,1.4,.37,.83)
 m.put('grindstone',0,.37,0,0,1.22)
 const k=b.at(f*(X-.87),0,.1,-f*PI/2)
 plank(k,1.82,.76,.76)
 k.put('anvil',-.28,.76,0,0,1.1)
 k.put('vice',.55,.76,.19)
 for(const j of sides){
  const m=b.at(j*(X-1.41),0,-Z+.79)
  stockFrame(m,1.48,2.21)
  m.box('canvas',cloth,0,.31,0,1.35,1.86,.05)
  for(let i=0;i<3;i++){
   const y=.62+i*.56
   m.box('oak',rim,0,y-.061,.13,1.4,.061,.41)
   supply(m,i===1?'hat_circlet':j===1?'chalice':'gold',0,y,.12,.8,.41,.36)
  }
 }

}
function chandler({b,t,c,X,Z,f,s}){
 plank(t,c.w,c.d,c.h)
 t.put('coil',0,c.h,-.098,0,.72)
 const u=X-1.57,m=b.at(-f*u,0,-Z+.86)
 furnish(m,'wheel')
 const port=b.at(f*(X-.99),0,.1,-f*PI/2)
 for(let i=0;i<3;i++){
  bin(port.at(.93*(i-1),0,0),.86,.81,.39)
  for(let j=0;j<=i;j++)port.put('coil',.93*(i-1),.355+j*.198,0,.59*i+j,1.11)
 }
 if(s.people!=='human')stockFrame(m.at(0,0,-.16),1.85,2.31)
 const sheet=b.at(f*min(1.67,u),0,-Z+1.01)
 const w=min(2.46,X-.92),dark=s.people==='gral'
 sheet.tube('oak',oak,[[-w*.56,2.65,0],[w*.56,2.65,0]],.067,8)
 // Each cloth is a separate tapered panel stitched to its neighbour.
 const clew=i=>[(i/8-.5)*w,2.6-1.93*(1-i/8),.18*sin(i*PI/8)]
 for(let i=0;i<8;i++){
  const a=clew(i),d=clew(i+1)
  sheet.face('canvas',dark?i%2?0x46727a:bone:i%2?bone:0xb7835a,a,d,[d[0],2.6,0],[a[0],2.6,0])
  sheet.beam('hemp',oak,a,[a[0],2.61,0],.018)
 }
 sheet.tube('hemp',honey,Array.from({length:9},(_,i)=>clew(i)),.026,7)
 const rail=b.at(0,0,c.z+.28)
 rail.tube('oak',b.style.wood,[[-X+.29,2.76,0],[X-.29,2.76,0]],.069,10)
 for(const j of sides){
  pendant(rail,j*1.28,0,2.75,.92)
  const x=j*(X-.86)
  for(let i=-1;i<=1;i++){
   const h=1.66+.23*i
   rail.box('hemp',bone,x+i*.251,h,0,.026,2.76-h,.026)
   rail.put('block',x+i*.251,h-.32,0,.44*i,1.04)
  }
 }
 b.put('anchor',-f*(X-.95),.015,.21,.67*f,.92)
 sign(t,0,.56,c.d/2,s)
}
function healer({b,t,c,X,Z,f,s}){
 const {rim,cloth}=b.style
 plank(t,c.w,c.d,c.h,rim)
 t.put('bowl',0,c.h,-.16,.2,1.1)
 t.tube('stone',bone,[[0,c.h+.04,-.19],[.125,c.h+.27,-.26]],.027,10)
 const bed=b.at(f*(X-.96),.015,0,f<0?.05:-.05)
 // Low examination couch. A linen roll supports the patient's knees.
 for(const g of sides)trestle(bed.at(0,0,0,PI/2),g*.78,.94,.42,b.style)
 bed.box('oak',rim,0,.35,0,.96,.072,2)
 bed.box('canvas',bone,0,.42,0,.93,.12,1.98)
 bed.box('canvas',cloth,0,.54,.17,.96,.026,1.17)
 for(const j of sides){
  bed.box('canvas',cloth,j*.473,.26,.17,.033,.294,1.17)
  bed.box('canvas',bone,0,.566,.62+j*.04,.962,.006,.034)
 }
 bed.tube('canvas',bone,[[-.41,.62,-.74],[.41,.62,-.74]],.101,10)
 bed.put('bedroll',0,.55,.81,0,[1.28,.38,.44])
 const m=b.at(-f*(X-1.03),0,.23,.98*f)
 m.style={...m.style,hearth:'stone'}
 furnish(m,'still')
 const n=s.people==='vesk'?3:4
 for(const j of sides){
  const k=b.at(j*(X-1.48),0,-Z+.88,-j*.22)
  stockFrame(k,1.64,2.12)
  for(let i=0;i<3;i++){
   const h=.59+.445*i
   k.box('oak',rim,0,h-.07,0,1.61,.07,.36)
   if(i===1)bottleRow(k,0,h,0,1.36,7+j)
   else for(let v=-2;v<=2;v++){
    const a=k.at(v*.284,h,0,.07*sin(v*11+i*3+j))
    a.box('canvas',v%2?cloth:bone,0,0,0,.251,.197,.262)
    a.box('oak',rim,0,.164,0,.263,.048,.27)
    a.box('canvas',v%2?bone:cloth,0,.041,.133,.14,.07,.008)
   }
  }
  const line=b.at(j*(X-1.58),2.64,c.z+.69,-j*.56)
  line.beam('oak',honey,[-1.03,0,0],[1.03,0,0],.028)
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*1.84/n
   line.put('herbs',x,0,0,i*.72,1.25+.35*cos(i+j),null,0,PI+.16*sin(i))
   line.box('oak',bone,x,-.07,0,.05,.12,.05)
  }
 }
}
function market({b,c,t,s,X,Z,f}){
 const {wood,rim}=b.style
 plank(t,c.w,c.d,c.h,0x75847b,true)
 t.box('stone',0xcdcfbd,0,c.h-.075,0,c.w,.087,c.d)
 supply(t,'scale',-.79,c.h+.02,-.26,.71,.82,.55)
 t.put('perch',0,c.h+.02,-.14,.07,1.31,null,PI/2)
 // Fish lie in broken ice on the near slab. The rail holds the next catch.
 const slab=b.at(f*(X-.88),0,.085,-f*1.38)
 plank(slab,2.23,.83,.67,0x66868a,true)
 for(let i=0;i<41;i++){
  const m=slab.at(.191*(i%11-5),.67,.18*(Math.floor(i/11)-1.4),i*.75)
  m.box('plain',[0xc1d9dc,0xa6bfc5,0xe2ece1][i%3],0,0,0,.165,.083+.067*sin(i)**2,.178)
 }
 for(let i=0;i<4;i++)slab.put(i%2?'trout':'perch',i*.462-.66,.84,0,1.3+.36*cos(i),1.34,null,PI/2)
 const rack=b.at(-f*(X-1.31),0,-Z+.96,.26*f)
 if(s.people!=='human')stockFrame(rack,1.82,2.3)
 for(const j of sides)rack.box('oak',wood,j*.84,0,0,.113,2.41,.14)
 rack.beam('oak',rim,[-.97,2.24,0],[.97,2.24,0],.089)
 for(let i=-2;i<=2;i++){
  const x=i*.31,y=1.68+.115*sin(i*6.8)
  rack.box('oak',bone,x,y,0,.023,2.26-y,.023)
  rack.put(i%2?'perch':'herring',x,y,0,.22*i,2.14,null,0,PI/2)
 }
 bin(rack,1.76,.79,.59)
 rack.put('fishbasket',0,.55,0,.27,.98)
 const block=b.at(f*(X-1.42),0,-Z+.86)
 plank(block,1.63,.81,.74)
 block.put('ham',.38,.74,.04,.55,1.25)
 block.put('board',-.32,.74,0,.2,.81)
 sign(t,0,.52,c.d/2,s)
}
function saddle(m,colour){
 const {wood}=m.style
 plank(m,.47,.79,.89,wood)
 for(const j of sides){
  for(let i=0;i<4;i++){
   const p=(k,z)=>[j*.33*sin(k*.44),1.04-.35*(1-cos(k*.44))+.089*z*z,z*.38]
   m.face('canvas',colour,p(i,j),p(i+1,j),p(i+1,-j),p(i,-j))
  }
  m.box('oak',0x52301d,.35*j,.46,.04,.042,.48,.12)
  m.tube('brass',brass,[[j*.35,.52,.04],[j*.35,.37,-.086],[j*.35,.36,.148],[j*.35,.52,.04]],.019,7)
 }
 m.tube('oak',oak,[[0,1.07,-.29],[0,1.23,-.33]],.052,10)
}
function stable({b,t,c,s,X,Z,f}){
 const {wood,rim,cloth}=b.style
 plank(t,c.w,c.d,c.h,wood)
 t.put('grain',0,c.h,-.11,0,.58)
 const {x,z,w,d}=s.side
 const row=b.at(x,0,z,-f*PI/2)
 for(let i=-1;i<=1;i++){
  const u=i*d*.49
  row.box('oak',wood,u,0,w*.48,.14,2.72,.14)
  for(let j=0;j<6;j++)row.box('oak',j%2?rim:wood,u,.12+.183*j,0,.078,.176,w)
  row.beam('oak',rim,[u,1.91,w*.47],[u,2.55,-w*.32],.114)
 }
 row.box('oak',wood,0,2.51,w*.48,d,.16,.14)
 for(const j of sides){
  const k=row.at(j*d*.245,0,w*.45)
  for(let i=0;i<5;i++)k.box('oak',i%2?rim:wood,0,.18+.165*i,0,d*.446,.155,.082)
  k.beam('oak',wood,[-.85,.23,.07],[.85,.93,.07],.091)
  k.box('brass',brass,j*.71,.81,.082,.31,.076,.061)
  k.put('hay',.22,.021,-.51,.32,1.3)
  if(s.people!=='human')stockFrame(k,1.84,2.43)
 }
 const tack=b.at(-f*(X-1.39),0,-Z+.91)
 for(const j of sides){
  saddle(tack.at(j*.48,0,0,.3*j),j===1?cloth:copper)
  tack.box('oak',rim,j*.48,2.09,0,.078,.09,.6)
  for(let i=0;i<2;i++)tack.tube('oak',i?oak:honey,Array.from({length:21},(_,k)=>[j*.48+.188*cos(k*PI/10),1.71-.09*i+(.45+.09*i)*sin(k*PI/10),.11+i*.08]),.023,6)
 }
 const trough=b.at(-f*(X-.89),.015,.21,-.19*f)
 supply(trough,'trough',0,0,0,.85,.89,1.94,PI/2)
 for(let i=0;i<2;i++)b.put('hay',i*.45-.33,.02+i*.499,-Z+.94,.51*i,.96)
}
function bow(m){
 m.tube('oak',honey,[[-.86,0,0],[-.73,.124,0],[-.46,.219,0],[0,.23,0],[.46,.219,0],[.73,.124,0],[.86,0,0]],.022,8)
 m.beam('oak',bone,[-.86,0,0],[.86,0,0],.008)
 m.box('oak',oak,0,.202,0,.254,.063,.07)
}
function fletcher({b,c,t,X,Z,f}){
 plank(t,c.w,c.d,c.h)
 for(let i=0;i<4;i++)t.tube('oak',bone,[[-.42,c.h+.018,-.26+i*.061],[.43,c.h+.018,-.26+i*.061]],.01,6)
 const m=b.at(f*(X-.93),0,.26,-f*1.19)
 plank(m,2.18,.77,.78)
 for(let i=0;i<3;i++){
  m.box('oak',b.style.wood,.71*(i-1),.78,0,.144,.34,.14)
  m.put('quiver',.69*(i-1),.78,.16,.28*i,1.02)
 }
 const rack=b.at(-f*(X-1.69),0,-Z+.86,.27*f)
 if(b.style.id==='human'){
  for(const j of sides)rack.box('oak',oak,j*.66,0,0,.11,2.02,.19)
 }else stockFrame(rack,2.15,2.18)
 for(let i=0;i<4;i++){
  for(const j of sides)rack.box('oak',oak,j*.66,.41+i*.445,0,.066,.08,.53)
  bow(rack.at(0,.446+i*.445,.16))
 }
 const target=b.at(f*(X-1.46),1.32,-Z+.86,-.29*f)
 for(const j of sides)target.beam('oak',b.style.wood,[j*.45,-1.31,.22],[0,.54,-.09],.091)
 for(const [i,col] of [honey,bone,ink,0x317385,0xa33227,0xe7ac37].entries()){
  const r=.736-.121*i
  const z=.07+i*.006,edge=j=>[r*cos(j*tau/28),r*sin(j*tau/28),z]
  for(let j=0;j<28;j++)target.face('oak',col,[0,0,z],edge(j),edge(j+1),null,.94)
 }
}
function tanner({b,t,c,X,Z,f,s}){
 plank(t,c.w,c.d,c.h,b.style.wood)
 t.put('pelt',0,c.h,-.06,.08,.51)
 const m=b.at(-f*(X-1.44),0,-Z+1.15,.28*f)
 stockFrame(m,1.91,2.12)
 furnish(m,'tanner')
 const rack=b.at(f*(X-.88),0,.23,-1.19*f)
 furnish(rack,'tanner')
 const vat=b.at(f*(X-1.46),0,-Z+.99)
 for(let i=-1;i<=1;i++){
  const x=.56*i,z=.23*(i%2)
  vat.round('oak',oak,x,0,z,.274,.58,.29,12)
  vat.round('plain',i===0?0x77271d:ink,x,.58,z,.264,.01,.263,12)
  for(const y of [.08,.47])vat.round('brass',iron,x,y,z,.301,.065,.301,12)
  vat.beam('oak',honey,[x,.48,z],[x+.18,1.17,z+.08],.053)
 }
 sign(t,0,.46,c.d/2,s)
}
const workshops={stable,tanner,fletcher,market,baker,charts,jeweller,chandler,healer}
export function fitWorkshop(b,l,witness=[]){
 const s=l.shop,c=s.counters[0],X=l.w/2,Z=l.d/2,f=s.f
 b.style={...fittings(s.people),stone:b.style.stone}
 const t=b.at(c.x,0,c.z)
 if(s.kind!=='healer')supply(t,'crate',-.28,.018,0,.55,.44,.47)
 workshops[s.kind]({b,t,c,X,Z,f,s})
 if(s.keeps&&witness.length)mementos(b,l,witness)
 if(s.kind!=='chandler')pendant(b,f*1.04,c.z-.41,2.79,1)
 if(['charts','healer','jeweller'].includes(s.kind)||['fletcher','chandler'].includes(s.kind)&&s.people!=='human'){
  const wide=s.kind==='charts'||s.kind==='jeweller'
  wovenRug(b,'kilim',c.x*.54,.015,(Z+c.z)/2,wide?2.7:1.44,(Z-c.z)*(wide?.73:.86))
 }else if(s.kind!=='market')rushes(b,c.x,.015,c.z+.96,1.77,.71,l.seed)
 for(const {prop,x,z,span} of s.displays)supply(b,prop,x,c.h+.016,z,span*.94,.29,c.d*.29,.21*sin(9*x))
}
