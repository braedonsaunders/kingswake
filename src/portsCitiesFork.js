import {schoolStreet} from './portsCitiesSchool.js'
import {edgeBlocks,engineBay} from './portsCitiesEdge.js'
import {from} from '../shared/plan.js'
import {oak,iron,brass,lime,sides} from './portsMason.js'
import {stationBlocks,streetSigns} from './portsCitiesStreet.js'
import {handbills,clockFace} from './portsCitiesStation.js'
import {notice} from './portsCitiesDock.js'
import {loaf} from './portsCitiesWindows.js'

const {PI,sin,hypot,atan2}=Math
const ink=0x283234,red=0x963128,cream=0xefd8a3,buff=0xdfb878,pine=0x235047,copper=0x427769,coal=0x42342d
const words=['BELLOWS FORK','LOCOMOTIVE WORKS','DISPATCH','FORK MARKET','28','BRASS FITTINGS','ROUND PIES','THREAD & TAPE','LANTERN OIL','DINNER BELL','MACHINE OIL','BED & BOARD','ENGINE SOAP','MILLINERY',...streetSigns,'FORK PUBLIC SCHOOL','BELL CHAPEL','28','27','1']
words[27]='THE SHORT STOP'
words[39]='WRENCH & SON'
words[37]='THE FIREBOX'
export function forkSigns(){
 const signs=handbills(words,[['LOST','ONE MAN','CRATE  28'],['JOBS','AT THE WORKS','ASK CLERK'],['PIES','ALL ROUND','NO CORNERS']])
 // The parcel label is almost square, unlike the long shop boards.
 const g=signs.map.image.getContext('2d')
 g.save();g.translate(0,4*162);g.scale(5,1)
 g.fillStyle='#183530';g.fillRect(0,0,205,162)
 g.strokeStyle='#d5ab51';g.lineWidth=5;g.strokeRect(8,8,189,146)
 g.fillStyle='#ffe5ad';g.font='bold 128px Georgia';g.fillText('28',103,89)
 g.restore()
 return signs
}
const sign=(f,i,x,y,z,w,h)=>notice(f,i,x,y,z,w,h,words)
const box=(f,c,...args)=>f.box('plain',c,...args)

// The clock rises out of the central engine bay. Both side bays have
// arched lights, a dark roof and a blackened stack at the back.
function* works(f){
 f.box('brick',buff,-5.8,-2,0,23.4,13,30)
 f.box('brick',buff,11.6,-2,-11,11.8,13,8)
 f.box('brick',buff,17.29,-2,0,.42,13,30)
 f.box('brick',buff,11.6,6.56,14.84,11.8,4.44,.32)
 f.box('oak',coal,11.6,10.72,0,11.8,.28,30)
 f.box('pave',0x84634b,11.6,-2,0,11.8,2,30)
 for(const side of sides)f.box('brick',buff,11.6+4.73*side,-2,14.8,2.09,8.7,.42)

 for(let i=-1;i<=1;i++){
  const g=f.at(i*11.6,0,0)
  for(const t of sides){
   const h=g.at(0,0,0,t<0?PI:0)
   h.face('brick',buff,[-5.8,11,15],[5.8,11,15],[0,14.4,15])
   h.face('slate',ink,[6.08,10.94,15.44],[6.08,10.94,-15.44],[0,14.44,-15.44],[0,14.44,15.44])
   for(const side of sides){
    h.beam('plain',cream,[6.08*side,10.94,15.42],[0,14.44,15.42],.31)
    h.box('brick',red,4.99*side,0,15,.89,11,.68)
   }
   const open=i===1&&t>0
   if(!open)h.panel('plain',coal,0,0,15.03,7.4,6.68)
   h.arch(0,6.6,15.12,3.7,.49,.52,cream)
   for(let j=-4;j<=4;j++){
    const x=j*.8,l=6.53+Math.sqrt(13.69-(Math.abs(x)+.39)**2)
    const y=open?5.95:3.86
    box(h,ink,x,y,15.08,.81,l-y,.16)
    h.panel('lit',lime,x,y+.24,15.18,.68,l-y-.33)
   }
   for(let j=open?2:0;j<6;j++)box(h,ink,0,4.8+j*.84,15.19,Math.min(7.35,2*Math.sqrt(13.69-Math.max(0,j*.84-1.8)**2)),.09,.09)
   for(const j of sides){
    if(open){
     const door=h.at(j*3.65,0,15.35,-j*PI*.09)
     door.box('oak',pine,j*.92,.01,0,1.79,5.93,.21)
     for(const y of [.46,2.84,5.28])box(door,iron,j*.93,y,.13,1.79,.13,.08)
     continue
    }
    h.box('oak',i?pine:red,j*1.79,.04,15.12,3.49,3.82,.16)
    h.beam('plain',coal,[j*.2,3.7,15.24],[j*3.43,.16,15.24],.17)
   }
  }
  if(i){
   const h=g.at(0,0,-10)
   h.round('brick',0x9f5338,0,7,0,1.72,26+i*3,.98,16)
   for(let j=0;j<6;j++)h.round('plain',iron,0,14+j*2.9,0,1.62-j*.09,.19,1.62-j*.09,16)
   h.effect('smoke',0,34.5+i*3,0,.9,.14)
   h.round('brick',coal,0,32+i*3,0,1.25,2.34,1.25,16)
   h.round('plain',ink,0,34.25+i*3,0,1.34,.28,1.34,16)
  }
  yield
 }
 // Tall lights beside the assembly benches face the market.
 for(const side of sides){
  const g=f.at(side*17.5,0,0,side*PI/2)
  for(let j=-3;j<=3;j++){
   const x=j*4.23
   g.box('brick',red,x-1.94,0,0,.57,11.03,.53)
   box(g,ink,x,1.72,.08,2.79,6.54,.12)
   g.panel(j%3?'pane':'lit',lime,x,1.92,.17,2.54,6.12)
   for(const k of sides)box(g,ink,x+k*.42,1.92,.23,.093,6.14,.09)
   for(let k=1;k<6;k++)box(g,ink,x,1.92+k*1.02,.23,2.7,.093,.09)
   for(const h of [1.52,8.26])g.box('stone',cream,x,h,.06,3.12,.23,.56)
  }
  g.box('brick',red,0,-.81,0,30,1.97,.41)
  box(g,cream,0,10.27,0,30,.27,.64)
  yield
 }
 const t=f.at(0,7,10)
 t.box('brick',red,0,4,0,8,16,8)
 for(const y of [6,8,12.74,19.6,20])box(t,cream,0,y,0,8.72,.33,8.72)
 for(let i=0;i<4;i++){
  const g=t.at(0,0,0,i*PI/2)
  for(const x of sides)box(g,cream,x*3.74,8,4,.35,11.8,.31)
  for(let x=-2;x<=2;x++){
   box(g,ink,x*1.23,8.76,4,.88,3.47,.16)
   for(let j=0;j<6;j++)box(g,red,x*1.23,9+j*.52,4.15,.94,.22,.21)
  }
  clockFace(g)
  g.face('plain',copper,[-4.56,20.31,4.56],[4.56,20.31,4.56],[1.8,23,1.8],[-1.8,23,1.8])
  yield
 }
 t.round('plain',ink,0,22.83,0,1.9,2.94,1.9,12)
 for(let i=0;i<12;i++)t.at(0,0,0,i*PI/6).panel('lit',lime,0,23.24,1.91,.71,2.11)
 t.round('plain',copper,0,25.7,0,2.4,2.4,.18,12)
 t.round('brass',brass,0,28,0,.12,2.4,.06,8)
}

// Each roof facet spans one pair of columns and runs to the ridge light.
// Close the underside too. It is the part seen by people at the stalls.
function* canopy(f,b){
 const {columns}=b
 const at=(p,u,h=0)=>[p[0]*(1-u)-9*u,6.9+7.2*u+h,p[1]*(1-u)+5*u]
 for(let i=0;i<columns.length;i++){
  const p=columns[i],q=columns[(i+1)%columns.length]
  const [x,z]=p,dx=q[0]-x,dz=q[1]-z,w=hypot(dx,dz)
  const g=f.at(x,0,z,-atan2(dz,dx))
  f.round('plain',pine,x,.03,z,.32,6.88,.2,10)
  for(const h of [0,.82,4.62,6.38])f.round('plain',h?brass:ink,x,h,z,.38,h?.18:.84,.36,10)
  box(g,pine,w/2,6.28,0,w,.65,.45)
  box(g,cream,w/2,6.38,0,w,.11,.49)
  for(const t of sides){
   const x=t<0?w:0
   g.beam('oak',oak,[x,4.75,0],[x+t*2.09,6.47,0],.24)
  }
  for(const [a,b] of [[-.036,.7],[.7,.91],[.91,1]]){
   const c=at(p,a),d=at(q,a),e=at(q,b),h=at(p,b)
   if(a===.7)f.face('glass',0xb6e7e4,c,d,e,h)
   else{
    f.face('plain',i%2?copper:0x36655a,c,d,e,b===1?null:h)
    f.face('oak',0xb38460,d,c,h,b===1?null:e)
   }
   f.beam('plain',pine,c,d,.23)
  }
  f.beam('plain',ink,at(p,-.038),at(p,1),.3)
  f.beam('plain',brass,at(p,0,.16),at(p,1,.16),.058)
  f.beam('oak',coal,at(p,0,-.42),at(p,1,-3),.22)
  for(let j=1;j<=5;j++){
   const u=j/5
   f.beam('oak',oak,at(p,u),at(p,u,-.42-2.58*u),.13)
   f.beam('oak',oak,at(p,u-.2),at(p,u,-.42-2.58*u),.13)
  }
  if(i%2===0){
   box(g,iron,w/2,5.38,0,.06,.97,.06)
   g.lamp(w/2,5.43,0,2.3,{glow:3.8})
  }
  yield
 }
 f.round('plain',brass,-9,13.93,5,.56,2.04,.12,10)
 f.box('flag',red,-7.4,15.4,5,3.24,.77,.06)
}

const goods=[
 ['hammer','candlestick','goblet','shiplamp'],
 ['pie','loaf','loaf','pie'],
 ['bolts','basket','hat_straw','bolts'],
 ['bottle','jug','shiplamp','bottle'],
 ['tankard','cheese','plates','jug']
]
function stall(f,i){
 const c=[pine,red,0x374462,0x744726,0x64344c][i]
 f.box('oak',oak,0,0,0,4.6,1,1.25)
 box(f,c,0,.08,.63,4.44,.87,.08)
 for(let k=-3;k<=3;k++)box(f,brass,.6*k,.18,.67,.046,.7,.031)
 f.box('oak',buff,0,.99,0,4.77,.11,1.38)
 for(const side of sides){
  f.box('oak',coal,side*2.26,0,0,.15,3.4,.15)
  f.beam('oak',oak,[2.26*side,2.24,0],[1.51*side,3.09,0],.105)
  f.put('crate',side*1.68,0,.99,.12*side,.78)
 }
 for(let k=-6;k<=6;k++){
  const x=k*.39,col=k%2?cream:c
  for(const side of sides)f.beam('canvas',col,[x,3.69,0],[x,3.17,side*1.44],.39,.059)
  box(f,col,x,2.97,1.44,.39,.22,.064)
 }
 sign(f,5+i,0,2.59,1.49,3.66,.58)
 f.lamp(2.26,2.76,.19,1.26,{glow:1.7})
 for(const side of sides)for(let j=0;j<3;j++){
  const x=side*(.92+j*.45),y=1.97+.12*sin(i+j)
  if(i===2){
   const dye=[0x6b3645,0x8e7733,0x426c65][j]
   f.box('canvas',dye,x,y,.31,.4,1.19,.052)
   for(const h of [.06,.15])box(f,cream,x,y+h,.31,.39,.014,.055)
  }else{
   f.cord([[x,3.24,.31],[x,y+.24,.31]],.013)
   if(i===1){
    f.put('handbasket',x,y,.31,0,.72)
    f.put('apple',x,y+.07,.31,0,1.3)
   }else if(i===4)f.put('garlic',x,y+.23,.31,PI/2,.62)
   else f.put(i?'shiplamp':'jug',x,y,.31,0,.72)
  }
 }
 for(let j=0;j<2;j++)for(let k=-4;k<=4;k++){
  const name=goods[i][(k+4+j)%4],x=k*.449,z=j*.54-.25,a=.15*sin(k*3+i+j)
  if(name==='loaf')loaf(f,x,1.1,z,a,k+4)
  else f.put(name,x,1.1,z,a,name==='bolts'||name==='basket'?.63:name==='hammer'?.83:1)
 }
}
function parcel(f){
 f.box('oak',0xba864d,0,0,0,2.1,2.4,2.1)
 for(let i=0;i<4;i++){
  const g=f.at(0,0,0,i*PI/2)
  for(const t of sides){
   g.box('oak',oak,t*.96,0,1.07,.18,2.38,.13)
   g.box('oak',oak,0,t<0?0:2.21,1.07,2.1,.18,.13)
   box(g,iron,.72*t,0,1.09,.069,2.4,.12)
   for(let k=0;k<4;k++)box(g,coal,t*.72,.21+.64*k,1.16,.04,.04,.03)
  }
  g.beam('oak',oak,[-.89,.17,1.08],[.89,2.21,1.08],.18,.11)
  for(let j=-1;j<=1;j++)box(g,ink,.29*j,1.85,1.15,.22,.073,.05)
  sign(g,4,0,.62,1.24,1.08,.83)
 }
 box(f,iron,.84,1.31,1.18,.66,.13,.14)
 box(f,brass,.62,1.16,1.29,.09,.27,.11)
 f.put('hat_topper',.3,2.4,.21,.33,1.21)
}
function* market(f,b){
 sign(f,3,2.5,5.14,18.26,10.83,1.49)
 for(const x of [-26]){
  f.put('wagon',x,0,-12,.34,1.15)
  for(const side of sides)f.put('sack',x+side*.38,.86,-12,.25)
 }
 for(const [i,t] of b.stalls.entries()){
  stall(f.at(t.x,0,t.z),i)
  yield
 }
 parcel(f.at(0,0,-1))
 for(const [i,[x,z]] of b.columns.entries()){
  const [u,v]=b.columns[(i+1)%b.columns.length]
  const g=f.at(x,0,z,-atan2(v-z,u-x)),w=hypot(u-x,v-z)
  const pt=(j,h)=>[w*j/12,6.17-sin(PI*j/12)*.7-h,0]
  for(let j=0;j<12;j++){
   g.beam('plain',iron,pt(j,0),pt(j+1,0),.024)
   g.face('flag',[red,cream,pine,buff][(i+j)%4],pt(j,0),pt(j+.51,.66),pt(j+1,0))
  }
  if(i%3===2)g.put('barrel',.82,0,-.74,.35)
  yield
 }
}

// Follow the highway grade into the alleys. Stop at each plot boundary
// so the old ground remains untouched on a player's side of the line.
function* approach(f,b,chart,width,depth){
 const n=Math.ceil(width),m=Math.ceil(depth)
 let prev
 for(let i=0;i<=n;i++){
  const x=width*(i/n-.5),strip=[]
  for(let j=0;j<=m;j++){
   const z=b.d/2+depth*j/m,p=from(b,x,z)
   strip.push([x,chart.height(p.x,p.z)-b.y+.097,z])
   if(i&&j){
    const kerb=j===1&&b.stalls,colour=b.bay?0xa7957e:0xb9a288
    f.face(kerb?'stone':'pave',colour,prev[j-1],prev[j],strip[j],strip[j-1],1,[0,0,0,.23,.23,.23,.23,0])
   }
  }
  prev=strip
  if(i%5===4)yield
 }
}
function streetLamp(f,x,z){
 f.round('plain',pine,x,0,z,.16,.71,.111,9)
 f.round('plain',ink,x,.7,z,.092,3.73,.063,9)
 for(const y of [.19,.7,3.53,4.22])f.round('plain',brass,x,y,z,.124,.083,.124,9)
 box(f,ink,x,4.22,z+.33,.087,.11,1.03)
 f.beam('plain',pine,[x,3.6,z],[x,4.22,z+.6],.067)
 f.lamp(x,4.21,z+.78,1.87,{glow:3.9})
}
function gallery(f,b){
 const z=b.d/2-b.walk
 const c=b.bay%2?coal:pine,n=b.gallery
 const w=(b.w-.48)/n
 box(f,c,0,3.95,z+1.34,b.w,.26,2.87)
 for(let i=0;i<=n;i++){
  const x=(i-n/2)*w
  box(f,c,x,0,z+2.52,.19,4.04,.19)
  for(const y of [0,2.98,3.71])box(f,cream,x,y,z+2.52,.29,y?.17:.53,.29)
  for(const t of sides)if(t>0?i<n:i>0)f.beam('oak',c,[x,2.97,z+2.52],[x+t*.97,3.91,z+2.52],.13)
 }
 for(let i=0;i<2*n;i++){
  const x=(i-n+.5)*w/2
  f.beam('oak',c,[x-w/4,4.22,z+2.62],[x+w/4,5.03,z+2.62],.072)
  f.beam('oak',c,[x-w/4,5.03,z+2.62],[x+w/4,4.22,z+2.62],.072)
 }
 box(f,c,0,5.01,z+2.62,b.w,.12,.12)
}
export function* forkStreet(m,s,row,chart){
 const {works:b,market:q}=s
 const here=b=>m.at(b.x-s.x,b.y,b.z-s.z,b.a)
 if(row.sky){
  if(!b.plot.gone)yield* works(here(b))
  if(!q.plot.gone)yield* canopy(here(q),q)
  return
 }
 if(row.front||row.ground||row.stock)yield* schoolStreet(m,s,row,chart,sign)
 if(row.ground||row.stock)yield* edgeBlocks(m,s,row,chart)
 if(row.ground){
  if(!q.plot.gone){
   const f=here(q)
   f.box('pave',0xc5b093,0,-3,0,q.w,3,q.d)
   for(const x of [-24,29])box(f,buff,x,0,0,.32,.026,50)
   for(const z of [-22,19])box(f,buff,0,0,z,62,.026,.32)
   for(const x of [-27,22,28])streetLamp(f,x,23)
   yield* approach(f,q,chart,62,11)
   for(const [x,w] of [[-33,4],[32.5,3]]){
    const origin={...from(q,x,0),a:q.a,y:q.y,d:q.d}
    yield* approach(f.at(x,0,0),origin,chart,w,11)
   }
  }
  if(!b.plot.gone)yield* approach(here(b),b,chart,35,6)
  for(const shop of s.street)if(!shop.plot.gone&&!shop.q){
   const f=here(shop)
   yield* approach(f,shop,chart,shop.w,shop.approach)
   f.box('stone',0xc6b798,0,-.66,shop.d/2,shop.w,.69,.24)
   if(shop.bay%2===1&&!shop.gallery)streetLamp(f,shop.w/2-.73,shop.d/2-.39)
  }
  return
 }
 if(row.stock){
  if(!b.plot.gone){
   const f=here(b)
   yield* engineBay(f.at(11.6,0,0))
   sign(f,0,0,11.98,15.59,10.63,1.88)
   sign(f,1,0,10.43,15.57,15,1.52)
   sign(f,2,0,2.78,15.43,4.3,.77)
   f.box('oak',pine,0,-.42,17.24,3.12,1.38,.82)
   f.box('oak',oak,0,.96,17.24,3.28,.11,.94)
   for(const t of sides)box(f,brass,0,t<0?.08:.85,17.67,3.07,.046,.046)
   f.put('ledger',-.13,1.07,17.29,.1,1.13,null,0,PI/2)
   f.put('bell',-.97,1.07,17.34)
   f.put('scrolls',1.07,1.07,17.18,-.25)
   for(const t of sides)f.lamp(t*2.33,2.97,15.68,1.65,{glow:2})
  }
  if(!q.plot.gone)yield* market(here(q),q)
  for(const b of s.street)if(!b.plot.gone&&b.gallery){
   gallery(here(b),b)
   yield
  }
 }
 yield* stationBlocks(m,s,row,sign)
}

export function atMarket(s,night,time,place,dining,chart){
 const {works:b,market:q}=s
 if(!b.plot.gone)place(1,from(b,0,16.4,b.desk.y),b.a+PI,'clerk','tally','books')
 if(!b.plot.gone&&!night){
  place(2,from(b,14.4,10.06,b.y),b.a,'merchant','hammer','hammer')
  place(3,from(b,8.91,4.18,b.y),b.a+PI/2,'clerk','tally','books')
 }
 if(chart)for(let i=0;i<(night?3:13);i++){
  const x=-18+i*5.32,k=(time*(1.12+.04*(i%3))+i*5.1)%20
  const p=from(s,x,(k<10?k:20-k)-5)
  p.y=chart.height(p.x,p.z)+.099
  place(200+i,p,s.a+(k<10?PI:0),i%2?'goodwife':'merchant','walk',night?'lantern':i%2?'basket':'sack')
 }
 if(!q.plot.gone){
  for(const [i,t] of q.stalls.entries()){
   place(14+i,from(q,t.x,t.z-1.27,q.y),q.a+PI,i%2?'goodwife':'merchant',i%2?'chat':'tally',i%2?null:'books')
   if(!night)place(24+i,from(q,t.x+.36,t.z+1.56,q.y),q.a,'goodwife','browse','handbasket')
  }
  for(let i=0;i<(night?4:17);i++){
   const k=(time*(1.19+.08*(i%3))+i*4.38)%70,r=k<35
   const z=i%2?6.04:14.91
   place(40+i,from(q,(r?k:70-k)-19,z+(r?.48:-.48),q.y),q.a+(r?-1:1)*PI/2,i%3?'clerk':'goodwife','walk',night?'lantern':i%2?'handbasket':'books')
  }
 }
 for(const [i,b] of s.street.entries()){
  if(b.plot.gone)continue
  if(b.trade&&dining.get(b)?.made?.visible)place(62,from(b,0,-b.walk/2-1.22,b.y),b.a+PI,'goodwife','chat')
  if(night&&i%3)continue
  const k=(time+i*1.39)%(b.w*2),right=k<b.w
  place(74+i,from(b,(right?k:2*b.w-k)-b.w/2,b.d/2-1.72,b.y),b.a+(right?-1:1)*PI/2,i%2?'goodwife':'merchant','walk',night?'lantern':i%2?'handbasket':'sack')
 }
}
