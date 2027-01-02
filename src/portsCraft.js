// Work hung from the buildings facing the landing and the market. Everything
// is in the house frame, so the same sills and rafters carry it in winter.
import {sides,oak,honey,iron,brass,lime,soot} from './portsMason.js'
const {PI,sign}=Math
const red=0xb63221,ink=0x202732

// A projecting bracket, with the underside of the arm at the given height.
function bracket(m,x,y,reach){
 const b=m.at(x,y,0)
 b.box('oak',soot,0,-.86,.14,.17,1.12,.54)
 b.box('oak',oak,0,0,reach/2,.15,.16,reach+.28)
 b.beam('oak',honey,[0,-.74,.28],[0,.04,reach-.14],.103)
 b.box('brass',brass,0,-.02,reach+.04,.167,.2,.066)
 b.lamp(0,0,reach-.03,1.32,{glow:3.7})
}

// The inner pair of quay houses face the same way. Hitch to their rear
// corners, clear of the cranes and the swinging signs above the doors.
function line(b,p,hang){
 const r=-p.x-p.w/2+.22,m=b.at(-p.x,0,-3.2-p.z)
 const pts=Array.from({length:17},(_,i)=>[r*(i/8-1),4.32+1.27*((i-8)/8)**2,0])
 m.cord(pts,.036,0xad915f,5)
 for(let i=0;i<16;i++)hang(m,i,pts[i],pts[i+1])
}
// Pine-Reach plays on the climb. A white rook faces a black one, with the
// ranks picked out on the road. The crenels are sewn into the cloth.
function standard(b,w,h,f){
 const field=f>0?red:0x294752,piece=f>0?ink:lime
 b.box('oak',honey,0,0,0,w+.3,.11,.13)
 b.box('canvas',field,0,-h,0,w,h,.06)
 for(const t of sides){
  const m=b.at(0,0,0,t>0?0:PI)
  const patch=(x,y,u,v,c)=>m.panel('canvas',c,x*w,y*h,.034,u*w,v*h)
  for(const s of sides)patch(.45*s,-1,.03,1,brass)
  patch(0,-.71,.27,.39,piece)
  patch(0,-.72,.53,.073,piece)
  patch(0,-.36,.55,.105,piece)
  for(const x of [-.22,0,.22])patch(x,-.26,.109,.086,piece)
  for(let i=0;i<6;i++)patch((i-2.5)*.14,-.98,.14,.094,i%2?ink:lime)
 }
}
function garrison(b,p,f){
 if((p.room||p.use==='warehouse')&&p.z>-3){
  if(f<0)line(b,p,(m,i,a,c)=>{
   // Leave the castle and the two pans of the dock scales in view.
   if(i>3&&i<12)return
   const cloth=i%2?lime:i<8?red:ink
   const [x,y]=a,[u,v]=c
   m.face('flag',cloth,a,[x,y-.65,0],[u,v-.65,0],c,1,[0,-1,0,-2,1,-2,1,-1])
  })
  const m=b.at(0,0,p.d/2)
  const x=-f*(p.w/2-.45)
  bracket(m,x,5.41,1.96)
  standard(m.at(x,5.41,1.06,PI/2-.49*f),1.24,2.4,f)
 }else if(p.use==='barracks'&&p.z===-14){
  // Bare foundation above the low end of the climb.
  const m=b.at(0,0,p.d/2)
  standard(m.at(f*3.7,.22,.36),2.84,3.06,f)
  for(const x of [2.15,5.25])bracket(m,f*x,.19,1.17)
 }else if(p.row&&p.z<-24){
  // Hang the colours out over the back lane as well as the parade.
  const m=b.at(0,0,0,PI).at(0,0,p.d/2)
  const x=-1.4*f
  bracket(m,x,3.81,2.03)
  standard(m.at(x+.08,3.81,1.11,PI/2),1.12,1.35,p.row.endsWith('2')?-f:f)
  if(p.row.endsWith('2'))bracket(b.at(0,0,p.d/2),-3.84,3.52,1.95)
 }
}

// Hung from the joists of the covered walk above the square.
export function bridgeLights(m,y,r){
 for(const f of sides){
  const b=m.at(f*r*.31,y,0)
  b.box('oak',soot,0,-1.87,0,.088,1.97,.088)
  standard(b.at(0,-1.83,0),1.66,1.8,f)
  for(const g of sides)b.lamp(g*.87,-1.83,0,1.35,{glow:3.3})
 }
}

export function streetCraft(b,p,l){
 const f=sign(p.x)
 switch(l.port.id){
  case 'rook':garrison(b,p,f);break
 }
}
