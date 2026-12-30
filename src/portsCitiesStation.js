import {rush} from './portsCitiesRush.js'
import {streetGround} from './portsCitiesYard.js'
import {stationBlocks,streetSigns} from './portsCitiesStreet.js'
import * as T from 'three'
import {from} from '../shared/plan.js'
import {railPosition} from '../shared/cities/station.js'
import {Mason,iron,brass,oak,lime,sides} from './portsMason.js'
import {dockSigns,notice} from './portsCitiesDock.js'

const {PI,cos,sin,hypot}=Math
const green=0x184d48,black=0x1e2931,buff=0xeabb83,trim=0xf8e2b5,red=0x8b3428,verdigris=0x49786b
const names=['GLASSHOUSE STATION','PARCELS','EAST YARD','KITE HILL','CORVENNE','NORTH  •  STREETCAR','SOUTH  •  RAILWAY','EXPRESS','FREIGHT','TICKETS','COPPER KETTLE  •  ALE','KITE HILL SOAP','RAILWAY ROOMS','CORVENNE  •  COAL',...streetSigns,'UPHILL  1¢   •   DOWNHILL  GRAVITY','FREE SEATS FOR STANDING PASSENGERS','Pies','Hat','Music']
// Three two-colour handbills share the station sheet. Allow for the
// long, narrow strip they occupy on the painted sign canvas.
export function railwaySigns(){
 return handbills(names,[['TWO PIES','FOR TWO','NO SHARING'],['LOST','A GOOD HAT','STILL MOVING'],['FIDDLE','TONIGHT','AT THE PINT']])
}
export function handbills(words,bills){
 const sheet=dockSigns(words,.5),ctx=sheet.map.image.getContext('2d')
 for(const [i,lines] of bills.entries()){
  ctx.save()
  ctx.translate(0,162*(51+i))
  ctx.scale(9,1)
  ctx.fillStyle='#f6dfae';ctx.fillRect(0,0,114,162)
  ctx.strokeStyle='#35231e';ctx.lineWidth=2;ctx.strokeRect(5,5,104,152)
  for(const [j,text] of lines.entries()){
   ctx.font='bold '+[36,23,14][j]+'px Georgia'
   ctx.fillStyle=j?'#332d22':'#963623'
   ctx.fillText(text,57,[35,74,135][j],95)
  }
  ctx.fillRect(21,94,72,2)
  ctx.fillRect(38,103,38,4)
  ctx.restore()
 }
 return sheet
}
const sign=(f,i,x,y,z,w,h)=>notice(f,i,x,y,z,w,h,names)
function globe(f,x,h,z){
 f.round('plain',green,x,0,z,.16,.48,.14,9)
 f.round('plain',black,x,.48,z,.073,h-.48,.06,9)
 f.round('brass',brass,x,h-.12,z,.11,.17,.21,9)
 f.round('lit',lime,x,h,z,.18,.33,.25,12)
 f.round('lit',lime,x,h+.33,z,.25,.22,.082,12)
 f.effect('halo',x,h+.28,z,2.4)
}

export function clockFace(g){
 for(let j=0;j<48;j++){
  const a=j*PI/24,b=(j+1)*PI/24
  const pt=(v,r,z)=>[sin(v)*r,16.22+cos(v)*r,z]
  g.face('fire',0x988564,[0,16.22,4.05],pt(b,2.9,4.05),pt(a,2.9,4.05))
  g.beam('brass',brass,pt(a,2.88,4.08),pt(b,2.88,4.08),.135,.13)
  if(j%4===0)g.beam('plain',black,pt(a,2.23,4.11),pt(a,2.71,4.11),.145,.08)
 }
}
function depot(f){
 f.box('pave',0xb3a99b,0,-.77,0,40,.77,12)
 for(const s of sides){
  const g=f.at(0,0,0,s>0?0:PI)
  g.box('brick',buff,19.92,-1,0,.42,7,12)
  for(const t of sides){
   g.box('brick',buff,t*11.25,-1,6,17.5,7,.44)
   g.box('stone',0xd3c8aa,t*11.25,-.15,6.26,17.6,.91,.21)
   for(let i=0;i<4;i++){
    const x=t*(4.83+4.16*i)
    g.box('plain',green,x,1.17,6.27,2.94,3.86,.16)
    g.panel('lit',lime,x,1.34,6.36,2.62,3.53)
    for(let j=0;j<3;j++)g.box('plain',green,x,2.14+j*.91,6.39,2.76,.064,.07)
    g.box('plain',green,x,1.21,6.39,.076,3.65,.08)
    g.box('stone',trim,x,1.02,6.39,3.24,.21,.64)
    g.box('stone',trim,x,5.06,6.39,3.25,.25,.55)
    g.box('brick',buff,x+t*1.98,0,6.25,.68,6.31,.64)
    g.box('plain',green,x+t*1.98,5.61,6.25,.87,.38,.82)
   }
   g.box('stone',lime,t*2.58,0,6.26,.42,5.52,.55)
   g.box('plain',green,t*3.11,0,6.5,.56,6.27,.53)
   g.lamp(t*3.08,3.91,6.96,1.68)
  }
  g.box('brick',buff,0,4.55,6,5,1.44,.44)
  g.box('plain',green,0,5.97,6.42,41,.31,.44)
  sign(g,0,0,4.67,6.83,10.8,1.61)
  g.box('brass',brass,0,6.25,6.87,41.64,.09,.56)
 }
 f.box('slate',verdigris,0,6.25,0,41.8,.46,14.15)
 // The clock is a landmark from both platforms and from the lake.
 f.box('brick',buff,0,6.68,0,7.94,13.4,7.94)
 for(const [y,w] of [[7,8.65],[12.57,8.37],[19.54,8.5],[20,8.9]])f.box('plain',green,0,y,0,w,.38,w)
 for(const side of sides){
  const g=f.at(0,0,0,side*PI/2)
  for(const x of [-4.88,0,4.88]){
   g.box('plain',green,x,0,20.22,.77,6.27,.71)
   for(const y of [.66,5.29,5.79])g.box('stone',trim,x,y,20.22,.98,.19,.89)
  }
  for(const x of [-2.41,2.41]){
   g.box('plain',green,x,1.36,20.23,3,3.57,.18)
   g.panel('lit',lime,x,1.5,20.34,2.71,3.26)
   for(const y of [2.42,3.22,4.04])g.box('plain',green,x,y,20.39,2.84,.065,.07)
   g.box('plain',green,x,1.4,20.4,.087,3.42,.07)
   g.box('stone',trim,x,1.19,20.29,3.27,.2,.58)
  }
 }
 for(let i=0;i<4;i++){
  const g=f.at(0,0,0,i*PI/2)
  for(const x of [-3.68,3.68])g.box('stone',trim,x,6.63,4,.41,13.1,.41)
  for(const x of [-1.84,0,1.84]){
   g.box('plain',green,x,7.82,4,1.5,4.18,.17)
   g.panel('lit',lime,x,8,4.1,1.2,3.71)
   for(let j=0;j<4;j++)g.box('plain',green,x,8.43+j*.88,4.15,1.38,.085,.11)
  }
  clockFace(g)
  g.face('plain',verdigris,[-4.48,20.4,4.48],[4.48,20.4,4.48],[0,27.25,0])
  g.beam('brass',brass,[-4.48,20.38,4.48],[0,27.33,0],.16)
 }
 f.round('brass',brass,0,26.84,0,.18,2.66,.081,10)
 f.round('lit',trim,0,29.4,0,.18,.55,.18,10)
}
function parcels(f){
 for(const s of sides){
  const g=f.at(10*s,0,0)
  g.box('oak',green,0,0,0,9,1.12,1.41)
  g.box('oak',oak,0,1.12,0,9.22,.14,1.62)
  for(const side of sides){
   const h=g.at(0,0,0,side>0?0:PI)
   sign(h,s<0?1:9,0,.26,.74,3.63,.61)
   if(s<0)sign(h,47,0,2.85,.41,5.92,.82)
   h.put('ledger',1.28,1.31,.43,.36,1.24,null,0,PI/2)
   for(let j=-4;j<=4;j++){
    h.box('plain',trim,j*.96,.06,.71,.045,1,.043)
    h.put('books',j*.95,2.84,.12,j*.024)
   }
  }
  for(let i=-3;i<=3;i++)g.box('plain',green,i*1.42,1.23,0,.084,2.63,.086)
  for(const y of [2.7,3.87])g.box('oak',oak,0,y,0,9,.14,.59)
  for(const x of [-3.4,3.4])g.put('candlestick',x,1.26,.31)
  for(let i=0;i<6;i++)g.put(i%2?'crate':'sack',s*(6+i%2),0,-3.5+(i>>1)*1.51,i*.33)
 }
 for(const side of sides){
  const g=f.at(0,0,0,side>0?0:PI)
  for(let i=-4;i<=4;i++)if(i){
   const x=i*4.12+Math.sign(i)*.96
   g.box('plain',green,x,1.16,5.75,2.94,3.84,.12)
   g.at(x,0,5.67,PI).panel('lit',lime,0,1.36,0,2.65,3.44)
   for(const y of [1.15,2.13,3.05,4,4.94])g.box('plain',green,x,y,5.62,2.83,.082,.07)
   g.box('plain',green,x,1.23,5.61,.08,3.68,.08)
  }
 }
 for(let i=-4;i<=4;i++){
  f.box('oak',green,i*4.5,5.73,0,.24,.43,12)
  if(i%2===0)f.put('chandelier',i*4.5,4.66,0,0,1.6)
 }
}

function* shed(f){
 // The two glass vaults have open ends. Wind braces join every second
 // pair of piers, leaving the platform sight lines open along the track.
 for(const side of sides){
  const g=f.at(0,0,side*9.5)
  const rib=(x,a,r=1)=>[x,8.76+6.7*sin(a)*r,9.5*cos(a)*r]
  for(let i=0;i<20;i++){
   const a=i*PI/20,b=(i+1)*PI/20
   g.face('glass',0xb9dae2,rib(-57,a),rib(57,a),rib(57,b),rib(-57,b))
   g.beam('plain',green,rib(-57,a),rib(57,a),.091,.09)
  }
  for(let i=-6;i<=6;i++){
   const x=i*9.5
   for(const z of [side*9.5,...(side===1?[-9.5]:[])]){
    if(!i&&side>0&&z>0){
     for(const t of sides)g.beam('plain',green,[t*3.11,6.22,z-.03],[0,8.75,z],.24)
     continue
    }
    g.round('plain',green,x,0,z,.31,.86,.24,10)
    g.round('plain',green,x,.81,z,.19,7.81,.152,10)
    for(const y of [.85,7.87,8.49])g.round('brass',brass,x,y,z,.27,.13,.29,10)
    if(i%2===0)g.beam('plain',green,[x,5.82,z],[x,8.78,z-side*2.66],.18)
   }
   for(let j=0;j<20;j++){
    const a=j*PI/20,b=(j+1)*PI/20
    for(const r of [1,.92])g.beam('plain',green,rib(x,a,r),rib(x,b,r),.098,.135)
    g.beam('plain',green,rib(x,a),rib(x,b,.92),.065)
    if(i<6)g.beam('plain',black,rib(x+4.75,a),rib(x+4.75,b),.064)
   }
   if(i%2===0){
    g.beam('plain',green,[x,8.68,-9.5],[x,8.68,9.5],.12)
    for(const z of [-5,5])g.lamp(x,8.45,z,1.88)
   }
   yield
  }
 }
 for(const side of sides){
  const g=f.at(side*56.94,0,0,side*PI/2)
  for(const x of [-9.5,9.5])sign(g,0,x,8.55,.24,14.25,1.97)
 }
}

function platforms(f,s){
 const court=f.at(0,0,41)
 court.box('pave',0xbfb092,0,-.68,0,44,.68,18)
 for(const side of sides){
  for(const x of [6,19])globe(court,x*side,3.92,4)
  for(const z of [-2,3])court.put('bench',16*side,0,z,-side*PI/2,1.68)
  for(const x of [8.2,21.85])court.box('stone',trim,x*side,-.12,0,.26,.132,18)
  for(let i=0;i<5;i++)court.box('plain',brass,side*(6.1+2.7*i),.012,-7.19,2.39,.019,.044)
  court.box('stone',0x827562,side*15,-.32,8.9,14,.38,.31)
 }
 if(!s.lane.plot.gone){
  const h=s.lane.plot.floors[0].y-s.y
  f.beam('pave',0xb9aea2,[-18,h-.23,-32],[-18,-.23,-20],5,.46)
  for(const x of [-20.4,-15.6])f.beam('stone',trim,[x,h-.14,-32],[x,-.14,-20],.21,.32)
 }
 // Sweep the cinder bed right across the space beneath the vaults.
 f.box('stone',0x665d51,0,-.36,0,114,.28,19)
 for(const side of sides){
  const z=side*14.75
  f.box('pave',0xc5bba4,0,-.76,z,114,.76,10.5)
  f.box('plain',trim,0,.007,side*10.23,114,.018,.27)
  const h=f.at(0,0,side*15)
  for(let i=1;i<=32;i++)h.box('stone',0xb2aa9a,31+(i-.5)*.34,i*s.bridge/32-.5,0,.34,.5,3)
  for(const t of sides){
   for(const y of [0,1.03])h.beam('plain',green,[31,.12+y,1.49*t],[41.89,s.bridge+y,1.49*t],.11)
   for(let i=0;i<32;i+=2)h.box('plain',green,31+i*.34,i*s.bridge/32,1.49*t,.064,1.13,.074)
   h.box('plain',green,41.96,0,t*1.39,.19,s.bridge+1.11,.19)
  }
  sign(h,side>0?5:6,9,3.56,2,8.22,1.04)
  for(const x of [5.14,12.86])h.box('plain',green,x,0,1.92,.14,4.76,.14)
  for(const x of [-52,-40,-28,-16,23,53]){
   h.put('bench',x,0,side*2.25,side>0?PI:0,1.47)
   h.put('crate',x+2.64,0,side*2.25,.23)
   if(x<0)h.put('sack',x+3.67,0,side*2.41)
  }
 }
 f.box('oak',oak,43.49,s.bridge-.42,0,3.24,.42,33)
 for(const side of sides){
  const x=43.49+side*1.56
  for(const y of [.08,1.09])f.box('plain',green,x,s.bridge+y,0,.14,.09,27)
  for(let i=-13;i<=13;i++)f.box('plain',green,x,s.bridge,i,.068,1.11,.068)
  f.box('plain',green,43.49,s.bridge,side*16.425,3.26,1.08,.11)
 }
 const g=f.at(152,0,14)
 g.box('pave',0x988771,0,-.8,0,38,.8,9)
 sign(g,2,0,2.9,3,6.4,1.16)
 for(const side of sides){
  g.box('plain',green,side*2.92,0,2.92,.14,4.27,.14)
  globe(g,side*11,3,2.9)
  g.put('bench',side*6,0,2,PI)
  for(let j=0;j<8;j++)g.put(j%3?'crate':'barrel',side*(13+j%3),0,Math.floor(j/3),.03*j)
 }
}
export function bed(m,d,y=0,to=0,tram=false){
 const w=tram?8:4.31
 const beam=(c,x,h,b,k)=>m.beam('plain',c,[x,y+h,-d/2],[x,to+h,d/2],b,k)
 m.beam(tram?'pave':'stone',tram?0xb3a88e:0x61594f,[0,y-.29,-d/2],[0,to-.29,d/2],w,.53)
 const n=Math.ceil(d/.74)
 for(let i=0;i<n;i++){
  const t=(i+.5)/n
  m.box('oak',0x5c493a,0,y+t*(to-y)-.041,(t-.5)*d,2.37,.059,.19)
 }
 for(const side of sides)beam(iron,side*.76,.056,.094,.099)
}
function* approach(m,s){
 const f=m.at(0,s.y,0,s.a)
 for(let i=-3;i<=5;i++){
  for(const side of sides){
   const t=f.at(i*38,0,side*7.15,PI/2)
   bed(t,38)
  }
  yield
 }
 for(const x of [-132,208])for(const side of sides){
  const g=f.at(x,0,side*7.15)
  for(const t of sides)g.box('plain',iron,0,0,t*.79,.34,1.23,.26)
  g.box('oak',red,0,.92,0,.32,.39,3.13)
 }
 if(s.track[0].plot.gone)return
 for(const [i,b] of s.track.entries()){
  const {y,to}=b.plot.floors[0],g=m.at(b.x-s.x,0,b.z-s.z,b.a)
  bed(g,b.d,y,to,true)
  if(i%2===0){
   const p=s.path[i],k=Math.min(s.track.length,i+2),q=s.path[k],v=s.track[k-1].plot.floors[0].to
   const t=m.at(p.x-s.x,y,p.z-s.z,b.a)
   t.round('plain',green,-3.54,0,0,.114,6.17,.052,9)
   t.box('plain',black,-1.56,5.8,0,4.11,.096,.104)
   t.beam('plain',green,[-3.54,4,0],[-1.11,5.8,0],.083)
   m.at(0,0,0).beam('plain',black,[p.x-s.x,y+5.74,p.z-s.z],[q.x-s.x,v+5.74,q.z-s.z],.036)
   if(i%6===0)globe(t,3.67,3.21,0)
  }
  yield
 }
 for(const end of [0,1]){
  const t=railPosition(s.rails.tram,end*(s.rails.tram.run+s.rails.tram.pause))
  const g=m.at(t.x-s.x,t.y,t.z-s.z,-t.yaw-PI/2)
  for(const side of sides)g.box('plain',green,side*2.02,0,3.64,.11,3.66,.11)
  sign(g,3+end,0,2.66,3.73,4.36,.89)
 }
}

function wheel(f,x,y,z,r){
 const rim=(i,k)=>[x,y+cos(i*PI/8)*k,z+sin(i*PI/8)*k]
 for(let i=0;i<16;i++){
  f.beam('plain',iron,rim(i,r),rim(i+1,r),.083,.13)
  if(i%2===0)f.beam('plain',black,[x,y,z],rim(i,r),.061)
 }
 f.box('brass',brass,x,y-.084,z,.23,.17,.17)
}
function coach(f,tram){
 const d=tram?4.35:5.83,w=tram?1.19:1.45,c=tram?green:red
 f.box('plain',black,0,.47,0,w*2,.16,d*2)
 f.box('plain',oak,0,.62,0,w*2,.083,d*2)
 f.box('plain',c,0,3.13,0,w*2+.33,.26,d*2+.57)
 f.box('plain',trim,0,3.38,0,w*1.65,.34,d*2-.8)
 for(const side of sides){
  const g=f.at(0,0,0,side===1?0:PI)
  g.box('plain',c,0,.67,d,w*2,.91,.11)
  g.box('plain',trim,0,1.52,d,w*2,.08,.14)
  for(const x of [-w,-.4,.4,w])g.box('plain',c,x,1.56,d,.079,1.68,.094)
  sign(g,tram?3:7,0,2.74,d+.12,w*1.8,.43)
  g.box('lit',lime,0,1,d+.073,.32,.28,.11)
  g.box('plain',c,w,.68,0,.098,.96,2*d-2.44)
  for(const h of [.78,1.49,2.98])g.box('plain',trim,w,h,0,.14,.069,2*d-2.36)
  const count=tram?7:10
  for(let i=0;i<=count;i++){
   const z=(d-1.22)*(2*i/count-1)
   g.box('plain',c,w,1.57,z,.13,1.64,.081)
   if(i%2===0)g.box('plain',brass,w,1.27,z,.091,1.76,.036)
  }
  if(tram){
   for(let i=0;i<5;i++){
    g.box('plain',i%2?oak:0xb97947,.624+.111*i,1.027,0,.094,.092,5.67)
    g.box('plain',oak,1.086,1.13+i*.102,0,.066,.083,5.67)
   }
   const sidewall=g.at(1.08,0,0,-PI/2)
   sign(sidewall,side<0?49:50,0,2.59,.09,4.75,.41)
   g.box('brass',brass,.53,3,0,.042,.052,5.81)
   for(let i=-3;i<=3;i++){
    const z=i*.81
    g.box('plain',oak,.53,2.74,z,.029,.29,.059)
    g.tube('brass',brass,Array.from({length:11},(_,j)=>[.53,2.63+.111*cos(j*PI/5),z+.103*sin(j*PI/5)]),.017,5)
   }
  }else g.box('plain',oak,w*.72,.96,0,.52,.114,2*d-2.77)
  for(const t of sides){
   const z=t*(d-1.57)
   wheel(g,.76,.401,z,.26)
   for(let j=0;j<2;j++)g.box('plain',black,w+.12+j*.11,.42-.21*j,t*(d-.57),.24,.12,.92)
   g.box('brass',brass,w,.57,t*(d-1.22),.052,2.58,.052)
  }
 }
 if(tram){
  for(const side of sides)f.beam('plain',black,[0,3.62,side*1.77],[0,5.69,0],.083)
  f.box('plain',black,0,5.63,0,1.33,.11,.13)
  // A pedestal punch in the aisle. The handle shares the moving clock batch.
  f.box('plain',green,.22,.7,-1.57,.12,.98,.12)
  f.box('brass',brass,.22,1.67,-1.57,.23,.11,.29)
  f.box('plain',trim,.22,1.78,-1.54,.14,.014,.31)
  f.box('plain',red,.22,1.794,-1.46,.13,.005,.043)
  f.box('plain',green,.22,1.78,-1.71,.19,.14,.053)
 }
}
export function locomotive(f,unfinished=false){
 f.box('plain',black,0,.81,0,3,.34,11.59)
 if(!unfinished){
  f.box('plain',green,0,1.14,3.62,2.97,1.3,4.04)
  f.box('plain',black,0,3.91,3.62,3.36,.24,4.38)
 }
 for(const side of sides){
  if(!unfinished)for(const z of [1.66,3.52,5.59])f.box('plain',green,side*1.38,2.41,z,.16,1.51,.16)
  for(const z of [-4.42,-2.65,-.88,.89,3,4.47])wheel(f,side*.76,.88,z,.74)
  f.box('plain',red,side*.91,.49,-1.7,.14,.15,5.79)
 }
 f.tube('plain',black,[[0,2.19,-5.64],[0,2.19,1.74]],1.09,20)
 for(let i=0;i<20;i++){
  const pt=a=>[sin(a)*1.09,2.19+cos(a)*1.09,-5.65]
  f.face('plain',black,[0,2.19,-5.65],pt(i*PI/10),pt((i+1)*PI/10))
 }
 for(const z of [-5.61,-4.32,-2.1,.3,1.53])f.tube('brass',brass,[[0,2.19,z],[0,2.19,z+.085]],1.114,20)
 if(unfinished){
  for(const t of sides)for(const z of [-3.8,.89,4.42]){
   f.box('oak',oak,1.24*t,.08,z,.37,.72,.54)
   f.box('plain',red,1.24*t,.71,z,.51,.1,.58)
  }
  return
 }
 f.round('plain',black,0,3.14,-4.46,.39,1.47,.61)
 f.round('brass',brass,0,3.11,-.84,.58,.77,.38)
 for(let i=0;i<20;i++){
  const pt=(a,r)=>[sin(a)*r,2.19+cos(a)*r,-5.72]
  f.beam('brass',brass,pt(i*PI/10,.82),pt((i+1)*PI/10,.82),.054)
  if(i%2===0){
   const [x,y]=pt(i*PI/10,.69)
   f.tube('plain',iron,[[x,y,-5.65],[x,y,-5.76],[x,y,-5.78]],t=>t===1?.001:.064,9)
  }
 }
 f.box('brass',brass,0,1.98,-5.77,.32,.42,.13)
 f.box('plain',black,0,3.12,-5.5,.72,.82,.91)
 f.box('brass',brass,0,3.18,-5.99,.6,.64,.11)
 f.box('stained',lime,0,3.24,-6.05,.47,.47,.11)
 for(const side of sides){
  f.beam('brass',brass,[side*1.16,1.23,-5.09],[side*1.16,1.23,1.45],.09)
  f.box('plain',black,side*1.22,.48,-6.23,.34,.39,.57)
  for(let j=0;j<4;j++)f.beam('plain',iron,[side*(.15+j*.34),.8,-6.05],[side*(.18+j*.36),.21,-6.48],.12)
 }
 f.box('plain',iron,0,.23,-6.51,2.91,.11,.096)
 f.box('plain',red,0,.77,-5.98,3.12,.42,.27)
}

// The clock hands and vehicles move. Keep their buffers together but
// outside the static stage so their transforms follow the lake clock.
export function rollingStock(root,s,materials){
 const cars=[]
 for(const line of Object.values(s.rails)){
  if(line===s.rails.tram&&s.track[0].plot.gone)continue
  const f=new Mason()
  if(line===s.rails.tram)coach(f,true)
  else{
   locomotive(f.at(0,0,-12.32))
   if(line===s.rails.train){
    coach(f,false)
    coach(f.at(0,0,12.37),false)
   }else for(const z of [-1,9.84]){
    const h=f.at(0,0,z)
    h.box('plain',black,0,.54,0,2.9,.47,10.34)
    h.box('oak',red,0,1,0,2.74,2.8,10.05)
    h.box('plain',black,0,3.8,0,3.06,.16,10.42)
    for(const side of sides){
     const g=h.at(0,0,0,side*PI/2)
     sign(g,8,0,2.23,1.52,4.13,.77)
     for(const x of [-4.92,-2,2,4.92])g.box('plain',iron,x,.83,1.42,.12,2.97,.12)
     for(const k of [-3.55,3.55])wheel(h,side*.76,.49,k,.35)
    }
   }
  }
  const model=f.finish(materials)
  root.add(model)
  cars.push({line,model})
 }
 const tram=cars.find(c=>c.line===s.rails.tram)
 const clock=towerHands(root,s.office.x-s.x,s.y,s.office.z-s.z,s.a,tram)
 return {update(time,state,show,sound,eye){
  for(const {line,model} of cars){
   model.visible=show
   if(!show)continue
   const p=railPosition(line,time,state)
   model.position.set(p.x-s.x,p.y,p.z-s.z)
   model.rotation.set(p.pitch,-p.yaw,0,'YXZ')
   const stop=state?.[line.id]?.held
   if(stop!=null&&hypot(p.x-eye.x,p.z-eye.z)<85&&time>=(model.rang??-1)){
    sound?.emit('bell',{at:p,r:85,v:.58})
    model.rang=time+4
   }
  }
  clock.update(time,show)
 },dispose(){
  clock.dispose()
  for(const {model:o} of cars){
   o.removeFromParent()
   o.traverse(m=>m.geometry?.dispose())
  }
 }}
}

// Both public clocks keep lake time. On the tram the ticket punch
// rides the same instance buffer as the eight clock hands.
export function towerHands(root,x,y,z,yaw,tram){
 const dial=new T.Group(),hand=new T.Object3D()
 const hands=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:black}),tram?9:8)
 hands.frustumCulled=false
 dial.position.set(x,y+16.22,z)
 root.add(hands)
 return {update(time,show){
  hands.visible=show
  if(show){
   for(let i=0;i<8;i++){
    const a=-(time+620)*2*PI/(i%2?100:1200),len=i%2?2.49:1.68
    dial.rotation.y=yaw+(i>>1)*PI/2
    dial.updateMatrix()
    hand.rotation.z=a
    hand.scale.set(.146,len,.076)
    hand.position.set(-sin(a)*len*.44,cos(a)*len*.44,4.18+(i%2)*.1)
    hand.updateMatrix()
    hands.setMatrixAt(i,hand.matrix.premultiply(dial.matrix))
   }
   if(tram){
    const beat=(time+601*.63)*1.35%1
    const press=sin(PI*Math.min(beat*1.6,1))
    tram.model.updateMatrix()
    hand.rotation.set(-.36+.32*press,0,0)
    hand.scale.set(.061,.05,.34)
    hand.position.set(.22,1.904-.068*press,-1.57)
    hand.updateMatrix()
    hands.setMatrixAt(8,hand.matrix.premultiply(tram.model.matrix))
   }
   hands.instanceMatrix.needsUpdate=true
  }
 },dispose(){
  hands.geometry.dispose();hands.material.dispose();hands.dispose();hands.removeFromParent()
 }}
}

export function* glassRoof(m,s,row,chart){
 if(s.ledge.plot.gone)return
 if(row.front||row.stock||row.near){
  yield* stationBlocks(m,s,row,sign)
 }else if(row.inside){
  parcels(m.at(s.office.x-s.x,s.y,s.office.z-s.z,s.a))
 }else if(row.sky){
  depot(m.at(s.office.x-s.x,s.y,s.office.z-s.z,s.a))
  yield
  yield* shed(m.at(0,s.y,0,s.a))
 }else{
  platforms(m.at(0,s.y,0,s.a),s)
  yield
  yield* approach(m,s)
  yield* streetGround(m,s,chart)
 }
}
export function platformShift(s,night,time,place,state,dining){
 if(s.ledge.plot.gone)return
 if(!s.track[0].plot.gone){
  const car=railPosition(s.rails.tram,time,state)
  const a=-car.yaw
  const ride=(x,z)=>from({...car,a},x,z*cos(car.pitch),car.y+.7-z*sin(car.pitch))
  place(601,ride(0,-2.28),a+PI,'clerk','tally',null)
  for(const side of sides)place(605+side,ride(.87*side,side>0?1.66:2.3),a+side*PI/2,side>0?'maid':'captain','sit',null)
 }
 const express=railPosition(s.rails.train,time,state)
 const near=hypot(express.x-s.x,express.z-s.z)
 const crowd=night?2:6+Math.max(0,15-Math.floor(near/4))
 for(let i=0;i<crowd;i++){
  const t=(time*(.96+.041*(i%5))+i*8.37)%36
  const spread=Math.max(0,Math.min(1,(Math.min(t,36-t)-9)*.14))
  const x=(i%2?1:-1)*(.52+i%4*.38+spread*(1.33+1.48*sin(i*7.5)))
  place(100+i,from(s,x,t<18?29+t:65-t,s.y),s.a+(t<18?PI:0),['maid','sailor','merchant','docker'][i%4],'walk',i%2?'handbasket':'books')
 }
 for(const [i,b] of s.counters){
  if(b.plot.gone)continue
  if(b.trade)place(150+i,from(b,-.32,-b.walk/2-1.19,b.y),b.a+PI,b.trade==='cafe'?'goodwife':'clerk','tally','books')
  // Do not seat people in thin air on a chart jump.
  if(b.trade&&(!dining||dining.get(b)?.made?.visible)){
   const at=(x,z)=>from(b,x,z-b.walk/2,b.y)
   if(b.trade==='cafe')for(const side of [-1,1])for(const chair of [-1,1]){
    if(night&&side>0)continue
    place(2000+side*3+chair,at(side*3.12,3.72+chair),b.a+(chair<0?PI:0),side*chair>0?'sailor':'goodwife',chair>0?'sit':'dine',null)
   }
   if(b.trade==='shop'&&!night){
    place(2020,at(-1.56,1.53),b.a,'merchant','tally','books')
    place(2021,at(2.34,1.23),b.a-PI/2,'lad','browse',null)
   }
   if(b.trade==='hotel'){
    place(2030,at(-2.04,1.51),b.a,'captain','chat',null)
    place(2031,at(3.36,2.86),b.a+PI/2,'maid','hear','handbasket')
    place(2032,at(2.56,2.63),b.a-PI/2,'sailor','chat','sack')
   }
  }
  if(b.kiosk)place(150+i,from(b.kiosk,0,-.18,b.y),b.kiosk.a+PI,'merchant','chat','tankard','vendor')
  if(b.kind==='flowers'||b.kind==='news')place(150+i,from(b,0,-.42,b.y),b.a+PI,b.kind==='news'?'clerk':'maid','browse',b.kind==='news'?'books':'basket',b.kind)
  if(b.kind==='cab')place(150+i,from(b,1.44,1,b.y),b.a+PI/2,'sailor','chat',null)
 }
 rush(s,night,time,place)
 for(const x of [-10,10])place(20+x,from(s,x,24.68,s.y),s.a+PI,'clerk','tally','books')
 for(let i=0;i<(night?5:19);i++){
  const t=(time*(.96+.047*(i%6))+i*7.5)%136
  const side=i%2?1:-1,x=(t<68?t:136-t)-42,z=side*(t<68?12.02:14.33)
  place(50+i,from(s,x,z,s.y),s.a+(t<68?-1:1)*PI/2,['goodwife','maid','captain','merchant','deckhand'][i%5],i%3?'walk':'pail',i%3?i%2?'books':'handbasket':'bucket')
 }
}
