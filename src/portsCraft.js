// Work hung from the buildings facing the landing and the market. Everything
// is in the house frame, so the same sills and rafters carry it in winter.
import {oar} from './boatwright.js'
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
function pennant(m,a,b,c,h){
 const tip=[(a[0]+b[0])/2,(a[1]+b[1])/2-h,.14]
 m.face('flag',c,a,tip,b,null,1,[0,-1,.5,-2,1,-1])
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

// Ashen Spit. A tempering scale over the arch, from straw through
// plum to blue. The two long sample blades hang by their cross guards.
function blade(m,length){
 const steel=0xb2c9cb
 m.box('brass',brass,0,-.08,0,.88,.14,.13)
 m.box('oak',soot,0,.06,0,.13,.43,.12)
 m.box('brass',brass,0,.45,0,.21,.14,.16)
 for(const f of sides){
  const a=[0,-.08,f*.09],tip=[0,-length,0]
  for(const g of sides){
   const c=[g*.19,-.08,0],d=[g*.12,.45-length,0]
   const edge=f*g>0?[a,tip,d,c]:[c,d,tip,a]
   m.face('brass',g>0?steel:0x768598,...edge)
  }
 }
}
function smiths(b,p,f){
 const m=b.at(0,0,p.d/2)
 if(p.use==='warehouse'){
  const heat=[0xf2c75c,0xd48834,0xad4c2e,0x78375c,0x465485,0x387c9e]
  line(b,p,(u,i,a,c)=>{
   const n=Math.min(i,15-i)
   if(n===1||n===6)u.lamp(...(i<8?a:c),1.43,{glow:3.2})
   if(n>0&&n<7)pennant(u,a,c,heat[n-1],.52+.114*n)
  })
  for(const s of sides){
   const x=s*(p.w/2-.85)
   bracket(m,x,5.32,1.8)
   blade(m.at(x,5.34,1.05,.48*s),2.54)
  }
 }else if(p.use==='hall'){
  // A bank of smiths' tools, hung on the high side of the brick road.
  m.box('oak',soot,-2.74,-.36,.18,4.74,.34,.61)
  for(let i=0;i<5;i++)blade(m.at(-4.52+i*.89,-.22,.57),2.35-.32*i)
  bracket(m,-4.94,.24,1.47)
 }else if(p.row){
  const x=(p.w/2-.56)*f
  bracket(m,x,4.06,2.03)
  if(p.row.endsWith('1'))blade(m.at(x,4.08,1.24,-.7*f),1.49)
 }
}

// The quenching troughs empty through the east retaining wall. The
// scuppers shorten uphill as the path comes up to meet the market.
export function outfalls(b,p){
 const wall=b.at(p.w/2,-.4,p.d/2,PI/2)
 for(const [x,h] of [[1.1,.74],[3.1,.43],[5.1,.13]]){
  const m=wall.at(x,0,0)
  m.box('stone',0x726b61,0,-.89,.07,1.34,1.2,.28)
  m.box('plain',iron,0,-.62,.23,.76,.61,.12)
  for(const f of sides){
   m.box('brass',0x577973,.4*f,-.64,.63,.08,.19,1.23)
   m.beam('brass',iron,[.33*f,-.87,.14],[.33*f,-.64,1.13],.066)
  }
  m.box('brass',0x6a8d83,0,-.69,.66,.82,.075,1.18)
  m.box('brass',iron,0,-.68-h,1.23,.046,h,.046)
  m.lamp(0,-.67-h,1.23,1.3,{glow:3})
 }
}

// The crews in Still Water mark their lofts by the colour of the sail.
function sail(m,c){
 m.box('oak',honey,0,-1.78,0,.08,1.84,.08)
 for(const f of sides){
  const a=[0,-.09,0],u=[f*.78,-1.23,0],v=[0,-1.4,0]
  m.face('canvas',f<0?lime:c,a,u,v)
  m.face('canvas',f<0?lime:c,a,v,u)
  m.beam('oak',oak,u,v,.054)
 }
 m.box('oak',soot,0,-1.58,0,1.68,.13,.11)
}
function boatshop(b,p,f){
 if(p.z>-3&&(p.room||p.use==='warehouse')){
  if(f<0)line(b,p,(m,i,a,c)=>{
   if(i%4===2)m.lamp(...a,1.38,{glow:3.1})
   else pennant(m,a,c,[0x286579,lime,red,red][i%4],i%2?.52:.87)
  })
  const m=b.at(0,0,p.d/2),x=-f*(p.w/2-.62)
  bracket(m,x,4.85,2.27)
  sail(m.at(x,4.87,1.05,-f*.98),f<0?red:0x29668c)
 }else if(p.use==='hall'||p.row){
  if(p.row==='L1'){
   // A net drying on the end gable. Let the lead line sag towards
   // the lane, with the two ends still fast to the peg rail.
   const end=b.at(-p.w/2,0,0,-PI/2)
   end.box('oak',soot,0,3.32,.36,5.8,.16,.22)
   for(const g of sides){
    end.box('oak',honey,g*2.28,3.26,.31,.15,.23,.87)
    end.beam('oak',oak,[g*2.28,2.67,.08],[g*2.28,3.36,.68],.11)
   }
   const point=(i,j)=>[(i-8)*.32,3.4-j*(.245-.014*Math.abs(i-8)),.52+j*.04]
   for(let i=0;i<=16;i++){
    const a=point(i,0)
    end.facets('oak',i%3?lime:red,a[0],a[1]-.12,a[2],.13,.26,.12,6)
    if(i)end.beam('hemp',soot,point(i-1,4),point(i,4),.045)
    for(let j=0;j<4;j++)for(const g of sides){
     if((i+j)%2||i+g<0||i+g>16)continue
     end.beam('hemp',honey,point(i,j),point(i+g,j+1),.025)
    }
   }
  }
  const rear=!!p.row
  const m=b.at(0,0,0,rear?PI:0).at(0,0,p.d/2)
  // High drying rack, with a cork line looped over the two pegs.
  const y=rear?3.17:2.16
  const r=rear?2.45:1.65
  const rack=m.at(p.use==='hall'?3.56:0,y,0)
  for(const g of sides){
   const x=g*r*.68
   rack.box('oak',oak,x,-.47,.22,.13,1,.67)
   for(const h of [-.36,.08])rack.box('oak',honey,x,h,.62,.14,.13,.59)
  }
  for(const g of sides)oar(rack,[-r*g,g*.22,.75],[r*g,g*.22,.75],{flat:[0,0,1],r:.047,wide:.156})
  const pts=Array.from({length:13},(_,i)=>[r*.68*(i/6-1),.46*((i-6)/6)**2-.73,.68])
  rack.cord(pts,.028,0xb49369,4)
  for(let j=1;j<12;j+=2){
   const [x,h,z]=pts[j]
   rack.facets('oak',j%4===1?red:lime,x,h-.1,z,.114,.24,.093,6)
  }
  bracket(m,(p.w/2-.57)*(rear?1:-1),3.41,1.64)
 }
}

// Finished pots cooling on the racks. The red unglazed foot appears
// beneath all three glazes, and the pots are open down to the shoulder.
export function vessel(m,x,y,z,c,h,n){
 const r=h*(n?.32:.45),neck=r*(n?.48:.73)
 const b=m.at(x,y,z)
 b.facets('stone',0xa3502f,0,0,0,r*.58,h*.12,r*.73,9)
 b.facets('brass',c,0,h*.12,0,r*.73,h*.49,r,9,false)
 b.facets('brass',lime,0,h*.61,0,r,h*.08,r*.95,9)
 b.facets('brass',c,0,h*.69,0,r*.95,h*.23,neck,9,false)
 b.facets('brass',c,0,h*.92,0,neck,.08*h,neck*1.17,9,false)
 b.facets('oak',soot,0,h*.9,0,neck*.98,.06*h,neck,9)
}
function potters(b,p,f){
 const glaze=[0x268985,0xce6d27,0xe2b45e]
 if(p.use==='warehouse'||p.room){
  if(f<0)line(b,p,(m,i,a)=>{
   if(i%2)m.lamp(...a,1.6,{glow:2.7})
   else{
    const [x,y,z]=a
    m.beam('oak',soot,a,[x,y-.83,z],.033)
    m.facets('brass',glaze[i%3],x,y-.79,z,.33,.48,.14,8,false)
    m.facets('brass',brass,x,y-.96,z,.093,.16,.11,6)
   }
  })
  // The shop shows its largest ewer over the water on iron outriggers.
  const x=-f*(p.w*.5-1.18),m=b.at(x,3.48,p.d/2)
  for(const s of sides){
   m.beam('oak',oak,[s*.54,-.66,.06],[s*.54,0,1.35],.17)
   m.box('brass',iron,s*.54,-.18,.7,.18,.19,1.81)
  }
  m.box('oak',soot,0,0,.86,1.87,.16,1.64)
  vessel(m,0,.16,.98,glaze[f<0?0:1],1.84,f>0)
  bracket(m,f*1.54,1.32,1.45)
 }else if(p.row||p.use==='hall'){
  const m=p.row==='L1'?b.at(-p.w/2,0,0,-PI/2):p.row?b.at(0,0,-p.d/2,PI):b.at(0,0,p.d/2)
  const y=p.use==='hall'?3.18:2.95
  for(const s of sides){
   m.box('oak',soot,2.06*s,y-.54,.1,.14,1.54,.58)
   m.beam('oak',oak,[2.06*s,y-.51,.34],[2.06*s,y,.99],.122)
  }
  m.box('oak',honey,0,y,.68,4.65,.13,.98)
  for(let j=-1;j<=1;j++)vessel(m,j*1.24,y+.13,.74,glaze[(j+3+f)%3],j%2?1.18:.93,j%2)
  bracket(m,2.61*f,y+1.06,1.44)
  if(p.row&&p.row.endsWith('1'))bracket(b.at(0,0,p.d/2),-f*3.1,3.37,1.85)
 }
}

// Silt-Fang flies fish from bent willow poles for the regatta. Narrow
// strips at the tail pull free of each other in the lake wind.
function fish(b,c){
 const stripe=(x,y,u,v,col)=>{
  const a=[x,y,0],d=[u,v,0]
  const start=Math.max(0,x-.48),end=Math.max(0,u-.48)
  b.face('flag',col,a,[x,-y,0],[u,-v,0],d,1,[start,0,start,1,end,1,end,0])
 }
 stripe(0,.19,.1,.24,lime)
 stripe(.1,.24,.48,.34,c)
 stripe(.48,.34,.6,.33,brass)
 stripe(.6,.33,1.25,.16,c)
 stripe(1.25,.16,1.41,.114,lime)
 for(const f of sides){
  const a=[1.41,-f*.114,0],d=[1.41,f*.114,0]
  b.face('flag',c,a,d,[1.97,f*.44,.16],[1.77,f*.08,-.05],1,[.93,0,.93,1,1,1,1,0])
  b.box('oak',ink,.28,.074,f*.018,.115,.105,.044)
  b.beam('oak',honey,[0,f*.2,0],[-.41,.25,0],.027)
 }
}
function regatta(b,p,f){
 const green=0x35766c,gold=0xe89830
 if(p.use==='warehouse')line(b,p,(m,i,a,c)=>{
  if(i%3===1)m.lamp(...a,1.49,{glow:2.6})
  else pennant(m,a,c,i<8?green:gold,i%2?.66:.89)
 })
 if(p.use==='warehouse'||p.room||p.row&&p.z<-24){
  const quay=p.z>-3
  const m=quay?b.at(-f*(p.w/2-.41),4.33,p.d/2):b.at(0,2.74,-p.d/2,PI)
  const cloth=f>0?green:gold
  const pole=[[0,-.19,-.21],[0,.24,.51],[0,.47,1.34],[0,.46,2.14],[0,.33,2.62]]
  m.tube('oak',honey,pole,t=>.087-.053*t,6)
  m.beam('oak',oak,[0,-.4,.02],[0,.48,1.41],.086)
  m.lamp(0,.44,1.87,1.28,{glow:2.8})
  const k=m.at(0,.08,2.62,quay?(f<0?.28:PI-.28):-PI/2)
  fish(k.at(.41,0,0),cloth)
 }else if(p.use==='hall'){
  const m=b.at(0,0,p.d/2)
  for(const g of sides){
   bracket(m,g*4.51,3.23,1.7)
   m.box('oak',oak,g*1.73,3.26,.34,.086,.094,.83)
   oar(m,[g*4.45,3.29,.54],[g*1.23,3.37,.54],{flat:[0,0,1],r:.061,wide:.18})
  }
 }
}

// Hung from the joists of the covered walk above the square.
export function bridgeLights(m,y,r,forge){
 for(const f of sides){
  const b=m.at(f*r*.31,y,0)
  b.box('oak',soot,0,forge?-1.49:-1.87,0,.088,forge?1.59:1.97,.088)
  if(forge){
   b.box('brass',iron,0,-1.87,0,1.94,.15,.16)
   blade(b.at(0,-1.82,0),1.22)
  }else standard(b.at(0,-1.83,0),1.66,1.8,f)
  for(const g of sides)b.lamp(g*.87,-1.83,0,1.35,{glow:3.3})
 }
}

// The knots are supplied by the same catenary that carries the flags.
export function marketLights(m,id,i){
 const drop=1.53+(i%3)*.22
 m.beam('oak',soot,[0,0,0],[0,-drop,0],.039)
 m.lamp(0,-drop,0,1.59,{glow:3.35})
 if(id==='kiln')m.facets('brass',0xc6713b,0,-drop-.05,0,.42,.27,.08,8,false)
 if(id==='tarn')m.facets('oak',0x3f836f,0,-drop-.1,0,.46,.19,.06,9,false)
}

export function streetCraft(b,p,l){
 const f=sign(p.x)
 switch(l.port.id){
  case 'ash':smiths(b,p,f);break
  case 'west':boatshop(b,p,f);break
  case 'kiln':potters(b,p,f);break
  case 'tarn':regatta(b,p,f);break
  case 'rook':garrison(b,p,f);break
 }
}
