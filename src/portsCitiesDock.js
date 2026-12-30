import * as T from 'three'
import {from} from '../shared/plan.js'
import {seeded} from '../shared/rules.js'
import {callsAt} from '../shared/steamers.js'
import {brass,iron,lime,oak,honey,sides} from './portsMason.js'
import {high} from './props.js'

const {PI}=Math
const red=0x913a30,paint=0x803129,blue=0x234c54,roof=0x34404a,wood=0x5a3d2d,cream=0xffebc0
const notices=['CORVENNE','GOVERNMENT DOCK','THE TALL HOUSE','BAGGAGE CAR','WEIGH OFFICE','OATS    4','RYE    4','BARLEY    3']
export function dockSigns(words=notices,scale=1){
 const c=document.createElement('canvas')
 c.width=1024*scale;c.height=words.length*162*scale
 const g=c.getContext('2d')
 g.scale(scale,scale)
 g.textAlign='center';g.textBaseline='middle'
 for(const [i,t] of words.entries()){
  const y=i*162
  g.fillStyle=i>=14?['#792d25','#18423b','#263a4a','#f6ddae','#593039'][i%5]:i===0?'#913a30':i>4?'#f5dfad':'#163c43'
  g.fillRect(0,y,1024,162)
  g.fillStyle=i>=14&&i%5!==3?'#ffedc1':i>4?'#643b2b':'#ffecbe'
  for(const v of [8,149])g.fillRect(16,y+v,992,5)
  g.font='bold 123px Georgia'
  g.fillText(t,512,y+84,964)
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,name:'Freight signs',roughness:.9})
}
export function notice(f,i,x,y,z,w,h,words=notices){
 const a=1-(i+.99)/words.length,b=1-(i+.01)/words.length
 f.box('plain',wood,x,y-.04,z-.06,w+.11,h+.08,.1)
 f.face('letters',0xffffff,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],1,[0,a,1,a,1,b,0,b])
}
function gable(f,w,d,y,rise){
 for(const side of sides){
  const g=f.at(0,y,0,side===1?0:PI)
  g.face('plain',paint,[-w,0,d],[w,0,d],[0,rise,d])
  g.beam('slate',roof,[0,rise,0],[w+.41,-.12,0],.24,d*2+1.02)
  for(const s of sides)g.beam('plain',cream,[0,rise,d+.45],[s*(w+.45),-.14,d+.45],.18,.19)
 }
}
// Pitch down the ribs where the bolts have rusted and fade the edges
// of the vertical boards under the cornice.
function siding(f,width,z){
 const r=seeded(771+width),n=Math.ceil(width/.36)
 for(let i=0;i<n;i++){
  const x=width*(i/n-.5),u=x+width/n-.009
  f.face('oak',[0x943e31,0x873127,0x984334,0x8c392e][i%4],[x,7.52,z],[u,7.52,z],[u,28.55,z],[x,28.55,z],.67+r()*.33)
  if(r()<.4)for(let j=0;j<3;j++){
   const a=x+.12+r()*.13,h=28.54-r()*.07
   f.face('plain',0x632b1f,[a,h,z+.02],[a+.018,h-.44-r()*3,z+.02],[a+.046,h,z+.02])
  }
 }
}
function skyline(m){
 m.box('brick',0xb88560,0,-3,0,24,3,30)
 m.box('oak',wood,0,-.16,0,24,.17,30)
 for(const side of sides){
  m.box('brick',0xc3845d,side*12,-2,0,.35,9.45,30)
  const f=m.at(0,0,0,side===1?0:PI)
  for(const s of sides){
   f.box('brick',0xbf815c,s*7.35,-2,15,9.3,9.4,.38)
   f.box('plain',cream,s*2.74,0,15.22,.18,5.45,.24)
   for(const x of [4.4,7.28,10.14]){
    f.box('plain',cream,s*x,1.57,15.22,1.91,3.04,.14)
    f.panel('lit',cream,s*x,1.7,15.31,1.62,2.76)
    f.box('plain',blue,s*x,1.7,15.32,.07,2.76,.045)
    for(const h of [2.62,3.55])f.box('plain',blue,s*x,h,15.32,1.7,.07,.045)
   }
  }
  f.box('brick',0xbf815c,0,5.41,15,5.4,2,.38)
  notice(f,2,0,5.55,15.36,8.62,1.41)
 }
 m.box('plain',cream,0,7.15,0,24.85,.36,31)
 m.box('oak',red,0,7.51,0,22,21.16,27)
 m.box('plain',cream,0,28.57,0,22.63,.4,27.68)
 m.box('oak',paint,0,28.96,0,12,8.01,26)
 gable(m,6,13,36.96,3.82)
 for(const side of sides){
  const f=m.at(0,0,0,side===1?0:PI)
  siding(f,22,13.51)
  for(let j=-8;j<=8;j++)f.box('plain',paint,j*1.33,7.49,13.56,.134,21.11,.21)
  for(const x of [-10.8,10.8])f.box('plain',cream,x,7.5,13.65,.21,21.1,.2)
  notice(f,0,0,21.24,13.89,20.07,4.3)
  for(const x of [-7.11,0,7.11]){
   for(const s of sides)f.beam('oak',wood,[x+s*3.42,8.03,13.78],[x-s*3.42,19.84,13.78],.22)
   f.box('plain',iron,x,11.72,13.92,3.82,3.74,.21)
   for(let j=-1;j<=1;j++){
    f.panel('lit',cream,x+j*1.18,11.86,14.04,1.09,3.46)
    f.box('plain',cream,x,12.73+j*.85,14.11,3.81,.096,.085)
   }
   for(const y of [11.61,15.46])f.box('plain',cream,x,y,14.04,4.14,.18,.57)
  }
  f.box('plain',cream,0,19.85,13.86,22,.19,.31)
  // A white downspout takes grain from the headhouse to the wagon.
  f.beam('plain',lime,[9.39,17.61,13.69],[9.39,5.62,18.78],.81,.77)
  f.box('plain',iron,9.39,5.16,18.78,.94,.67,.89)
  f.cord([[9.39,19.86,14.01],[9.39,8.14,17.98]],.06)
  f.put('wagon',9.39,0,18.65,.05,1.32)
  for(let i=-3;i<=3;i++){
   f.box('plain',cream,i*1.45,32.52,13.07,1.23,2.49,.14)
   f.panel('lit',cream,i*1.45,32.66,13.16,1,2.22)
   f.box('plain',blue,i*1.45,34.13,13.21,1.03,.096,.07)
  }
  const g=m.at(0,0,0,side*PI/2)
  g.box('plain',paint,0,7.51,11.08,27,21.04,.19)
  siding(g,27,11.18)
  for(let i=-9;i<=9;i++)g.box('plain',red,i*1.46,7.51,11.23,.17,21,.23)
  for(let i=-4;i<=4;i++){
   g.panel('lit',cream,i*2.72,32.1,6.04,1.91,2.8)
   g.box('plain',cream,i*2.72,32.1,6.08,.091,2.8,.13)
  }
  g.box('slate',roof,0,28.95,8.64,27.5,.26,5.2)
  g.box('plain',cream,0,12.16,11.46,27,.2,.14)
  notice(g,0,0,21.24,11.49,22,4.32)
 }
 m.round('plain',iron,0,40.64,0,.16,1.47,.12,10)
 m.round('lit',0xff5735,0,42,0,.24,.48,.24,10)
 m.effect('halo',0,42.31,0,3.2)
}

function scales(m){
 // Two banks of wooden bins discharge into a clear weighing aisle.
 for(const side of sides)for(const z of [-9,0,9]){
  const f=m.at(side*9,0,z,-side*PI/2)
  f.box('oak',honey,0,4.9,0,6.6,2.53,5.2)
  for(let i=0;i<4;i++){
   const g=f.at(0,0,0,i*PI/2),w=i%2?2.6:3.3,d=i%2?3.3:2.6
   g.face('oak',oak,[-.54,2.96,.54],[.54,2.96,.54],[w,4.91,d],[-w,4.91,d])
   g.box('plain',iron,0,4.94,d,2*w,.19,.11)
  }
  for(const x of [-3,3])for(const u of [-2.37,2.37]){
   f.box('oak',wood,x,0,u,.29,5.2,.29)
   f.box('plain',iron,x,.12,u,.34,.52,.34)
  }
  f.box('plain',iron,0,2.42,0,1.08,.56,1.08)
  f.beam('oak',honey,[0,2.46,0],[0,1.61,1.81],.79,.54)
  f.box('plain',iron,0,1.36,1.82,.84,.52,.16)
  f.box('oak',wood,0,1.39,1.92,.71,.41,.06)
  for(const side of sides)f.round('brass',brass,side*.32,1.36,1.96,.035,.43,.035,8)
  f.put('barrel',0,0,1.97)
  for(let i=-2;i<=2;i++)if(i)f.put('grain',i*.91,0,1.62,i,.88)
  f.lamp(.33,4.46,2.86,1.86)
  for(const x of [-3,3])f.beam('oak',wood,[x,3,2.37],[x-Math.sign(x)*1.67,4.95,2.37],.17)
  f.box('plain',iron,0,4.74,2.67,6.62,.11,.13)
 }
 for(let j=-3;j<=3;j++){
  const z=j*4.56
  m.box('oak',wood,0,6.87,z,24,.52,.32)
  for(const side of sides)m.beam('oak',oak,[side*5.88,4.7,z],[side*3.77,7.08,z],.27)
  if(j%2)m.put('chandelier',0,5.52,z,0,1.86)
 }
 m.box('oak',wood,0,0,0,5.4,1,1.46)
 m.box('oak',honey,0,1,0,5.56,.12,1.58)
 for(const side of sides){
  const f=m.at(0,0,0,side>0?0:PI)
  notice(f,4,0,.31,.81,2.47,.43)
  f.box('brass',brass,0,.84,.74,5.41,.037,.055)
 }
 m.put('scale',1.43,1.12,.2,.07,1.8)
 m.put('ledger',-.54,1.16,.23,.18,1.31,null,0,PI/2)
 m.put('scrolls',-1.27,1.12,-.24)
 m.put('candlestick',-2.16,1.12,.08)
 for(let j=0;j<5;j++)m.round('brass',brass,.31+j*.17,1.12,-.27,.071,.09+j*.04,.048,9)
 for(const side of sides){
  const f=m.at(0,0,0,side>0?0:PI)
  f.lamp(0,4.71,15.56,1.78)
  for(const s of sides){
   f.box('oak',blue,s*4.33,.02,14.63,3.21,5.29,.2)
   for(const t of sides)f.beam('oak',cream,[s*2.82,t>0?.17:5.2,14.48],[s*5.85,t>0?5.2:.17,14.48],.14)
   f.put('grain',s*7.4,0,13.27)
  }
 }
}

function signal(f){
 f.round('plain',blue,0,0,0,.135,3.62,.073,9)
 f.round('brass',brass,0,3.61,0,.12,.18,.25,8)
 f.round('lit',cream,0,3.79,0,.22,.52,.26,8)
 f.round('plain',blue,0,4.31,0,.33,.29,.064,8)
 f.effect('halo',0,4,0,4.22)
}

// Stagger the butt joints. Repaired boards retain more pitch, while
// hand trucks scour a pale pair of tracks through the older boards.
function planks(f,w,d,y,to,seed){
 const r=seeded(seed),n=Math.ceil(d/.29)
 const pt=(x,z,h=0)=>[x,y+(to-y)*(z/d+.5)+h,z]
 for(let i=0;i<n;i++){
  const z=d*(i/n-.5),b=z+d/n-.009
  let a=-w/2
  while(a<w/2){
   const end=a+3.3+3.8*r(),u=end>w/2-1?w/2:end
   const c=[0x64574a,0x726152,0x66594d,0x645243,0x8a7056,0x77614c][Math.floor(6*r())]
   const v=r(),l=(u-a)/2.6
   f.face('oak',c,pt(a,b),pt(u-.008,b),pt(u-.008,z),pt(a,z),.86+r()*.14,[0,v,l,v,l,v+.103,0,v+.103])
   a=u
  }
  if(i%2===0)for(const x of [-2.62,-2.14,2.14,2.62]){
   const a=x+r()*.05
   f.face('oak',0x98816a,pt(a,z+.105,.006),pt(a+.03,z+.18,.006),pt(a+.036,z+.02,.006))
  }
  if(r()>.17)continue
  const x=(r()-.5)*(w-1),tar=r()<.65
  for(let j=0;j<7;j++){
   const a=x+r()*.2,b=z+.03+r()*.15,p=tar?.07+r()*.15:.014+r()*.046
   f.face('plain',tar?0x352f2b:0xd3cfc1,pt(a,b,.007),pt(a+p,b+.047,.007),pt(a+p*.67,b-.021,.007))
  }
 }
}

function track(f,q){
 const {w,d,floor}=q,y=floor.y,t=floor.to??y
 const run=(mat,c,x,h,b,k)=>f.beam(mat,c,[x,y+h,-d/2],[x,t+h,d/2],b,k)
 run('oak',wood,0,-.255,w,.46)
 planks(f,w,d,y,t,Math.floor(q.v*100))
 for(const s of sides){
  run('plain',iron,s*.62,.016,.089,.045)
  run('plain',cream,s*1.94,.003,.062,.01)
  run('oak',wood,s*4.91,.97,.15,.138)
  run('plain',iron,s*4.91,.43,.048,.047)
 }
 const n=Math.ceil(d/5.2)
 for(let i=0;i<n;i++){
  const z=d*(i/n-.5),h=y+(t-y)*i/n
  for(let j=0;j<4;j++){
   const z0=z+j*d/(4*n),v=h+(t-y)*j/(4*n)
   f.box('oak',wood,0,v-.036,z0,1.84,.05,.18)
  }
  for(const s of sides){
   f.box('oak',wood,s*4.91,h-.48,z,.16,1.56,.16)
   if(i%2)continue
   f.round('oak',wood,s*4.65,-3,z,.26,h+3.15,.22,8)
   f.round('plain',iron,s*4.65,h-.14,z,.27,.12,.27,8)
  }
 }
 if(!floor.to){
  signal(f.at(-4.5,y,0))
  const odd=Math.floor(q.v/d)%2
  if(odd)f.put('bench',4.1,y,3,-PI/2)
  else{
   f.put('barrel',4,y,2)
   f.put('coil',3.68,y,3.42)
  }
 }
}

function car(f){
 f.box('plain',blue,0,2.49,0,2.84,.17,4.8)
 f.box('plain',iron,0,.31,0,2.47,.25,4.35)
 f.box('oak',honey,0,.56,0,2.57,.12,4.51)
 for(const side of sides){
  const g=f.at(0,0,0,side>0?0:PI)
  for(const x of [-1.16,1.16])g.box('plain',blue,x,.64,2.07,.094,2.01,.094)
  g.box('oak',blue,0,.64,2.07,2.45,.8,.085)
  for(const y of [.74,1.31])g.box('plain',cream,0,y,2.13,2.45,.048,.046)
  notice(g,3,0,2.14,2.19,2.31,.42)
  g.tube('plain',iron,[[-1.29,.29,1.51],[1.29,.29,1.51]],.068)
  for(const s of sides){
   g.tube('plain',iron,[[s*.54,.29,1.51],[s*.69,.29,1.51]],.255,12)
   g.box('plain',blue,s*1.16,.17,1.51,.14,.29,.51)
   g.box('brass',brass,s*1.26,.22,1.51,.08,.14,.21)
  }
  g.box('oak',oak,0,.95,1.53,2.2,.12,.48)
  g.put('shiplamp',0,.81,2.29,0,.86)
 }
 for(const side of sides){
  for(let j=0;j<2;j++)f.box('oak',honey,side*(1.37+j*.17),.36-j*.18,0,.23,.118,1.41)
  for(const z of [-.53,.53])f.beam('plain',iron,[side*1.17,.36,z],[side*1.62,.096,z],.07)
 }
 f.put('crate',-.61,.68,-.09)
 f.put('sack',.66,.68,.38)
}

function wharf(f){
 f.box('oak',wood,0,-.54,0,68,.51,16)
 planks(f,68,16,0,0,713)
 for(const side of sides)f.box('plain',iron,side*.62,0,-4.16,.089,.04,7.68)
 for(let i=0;i<6;i++)f.box('oak',wood,0,-.036,-7.7+i*1.32,1.84,.05,.18)
 f.box('oak',wood,0,0,-.34,1.93,.29,.24)
 for(let i=-8;i<=8;i++)for(const side of sides){
  const x=i*4,z=side*7.69
  if(side>0&&i===7)continue
  f.round('oak',wood,x,-4,z,.29,4.24,.23,8)
  f.round('plain',iron,x,.06,z,.27,.14,.27,8)
  if(i%3===0&&Math.abs(x)>4){
   f.round('plain',iron,x,.16,z,.15,.31,.15,9)
   f.box('plain',iron,x,.46,z,.52,.105,.19)
  }
 }
 for(const x of [-5.51,5.51])f.box('plain',blue,x,0,0,.26,6.87,.26)
 for(const x of [-32,-6,6,32])signal(f.at(x,0,-6.82))
 for(const side of sides){
  const g=f.at(0,0,0,side>0?0:PI)
  notice(g,1,0,4.58,.18,11.71,1.95)
 }
}
function freight(f,loads){
 const scale=f.at(-13,0,0)
 scale.box('oak',blue,0,0,0,6,1.06,2.2)
 for(const x of [-2.85,2.85])for(const z of [-.95,.95])scale.box('oak',wood,x,1,z,.14,2.15,.14)
 scale.box('slate',roof,0,3.14,0,6.66,.22,3.07)
 notice(scale,4,0,2.67,1.21,3.75,.71)
 scale.put('scale',1.84,1.06,0)
 scale.put('ledger',0,1.1,.72,.17,1.15,null,0,PI/2)
 scale.lamp(-2.61,2.69,1.31,1.34)
 for(let i=0;i<3;i++){
  const g=f.at(-28+i*4.3,0,-.65)
  g.box('oak',wood,0,0,0,3.62,.22,2.28)
  for(let j=0;j<(i===2?3:4);j++)g.put('grain',(j%2-.5)*1.14,.22,(j<2?-.49:.49),i+j,.88)
  for(const x of [-1,1])g.box('oak',wood,x,0,1.28,.086,.84,.13)
  notice(g,i+5,0,.39,1.43,2.63,.51)
 }
 const g=f.at(15,0,0)
 g.round('plain',blue,0,0,0,1.84,.7,1.68,16)
 g.box('oak',wood,0,.7,0,.68,8.14,.68)
 g.beam('oak',oak,[0,3.32,-2],[0,8.51,8.7],.48)
 g.beam('oak',honey,[0,1.06,0],[0,6.79,5.12],.31)
 for(const y of [1.21,3.91,8.07])g.box('plain',iron,0,y,0,.75,.21,.75)
 g.beam('oak',wood,[0,1.37,-1.56],[0,1.37,0],.24)
 g.tube('plain',iron,[[-1.14,1.37,-1.56],[1.14,1.37,-1.56]],.22,10)
 for(const side of sides){
  for(let i=0;i<6;i++){
   const a=i*PI/3
   g.beam('oak',honey,[side*1.11,1.37,-1.56],[side*1.11,1.37+.82*Math.sin(a),-1.56+.82*Math.cos(a)],.065)
  }
 }
 g.cord([[0,1.48,-1.56],[0,8.81,0]],.051)
 g.cord([[0,8.8,0],[0,8.91,8.67],[0,4.92,8.67]],.052)
 g.put('block',0,4.55,8.67,0,2.03)
 for(const [x,z] of loads){
  const h=f.at(x,0,z)
  for(let i=-2;i<=2;i++)for(const side of sides){
   const kind=i===2?'barrel':i===-1?'sack':'crate'
   for(let j=0;j<(kind==='crate'?(side===1?2:3):1);j++)h.put(kind,i*.94,j*high(kind),side*.49,i*.14+j*.08)
  }
  h.put('coil',-2.02,0,1.42)
  h.put('shiplamp',1.2,0,1.45)
 }
}


export function* harbourWorks(m,s,row){
 const b=s.house,place=(p,y=0)=>m.at(p.x-s.x,y,p.z-s.z,p.a)
 if(row.sky){
  if(!b.plot.gone)skyline(place(b,b.y))
  return
 }
 if(row.inside){scales(place(b,b.y));return}
 if(row.freight){freight(place(s.end,s.end.floor.y),s.loads);return}
 for(const q of s.quays)if(!q.plot.gone){
  if(q===s.end)wharf(place(q,q.floor.y))
  else if(q===s.steps){
   const f=place(q)
   for(const [i,t] of q.plot.floors.entries())f.box('oak',honey,0,t.y-.3,(i-4.5)*.4,3.5,.3,.4)
  }else track(place(q),q)
  yield
 }
 if(!s.end.plot.gone)for(const v of [42,s.head-3]){
  const p=from(s.origin,0,v)
  car(m.at(p.x-s.x,s.end.floor.y,p.z-s.z,s.origin.a))
 }
}

export function dockShift(s,night,time,place,steam){
 const b=s.house,a=s.origin.a
 if(!b.plot.gone){
  place(1,from(b,-.3,-1.36,b.y),a+PI,'clerk','tally','books')
  if(!night)for(const side of sides)place(3+side,from(b,side*4.18,9,b.y),a-side*PI/2,'docker','bear','crate')
 }
 if(s.end.plot.gone)return
 const y=s.end.floor.y
 place(5,from(s.end,-13,-1.64,y),a+PI,'merchant','tally','books')
 if(!night){
  place(12,from(s.end,16.64,-1.56,y),a+PI/2,'docker','wheel',null)
  place(13,from(s.end,-25.61,1.76,y),a,'merchant','tally','books')
  for(const [i,[x,z]] of s.loads.entries()){
   const busy=(time+3.5*i)%12<7
   place(14+i,from(s.end,x,z+1.78,y),a,i%2?'docker':'deckhand',busy?'lift':'bear','crate')
  }
  place(18,from(s.end,27.9,-.44,y),a,'merchant','read','books')
 }
 // The liner still ties up at the old harbour. Passengers waiting for
 // their baggage gather here while she is in, even if she runs late.
 if(callsAt('crown',time,steam,1)[0]?.at<=time){
  for(let i=0;i<6;i++)place(20+i,from(s.end,2.63+(i%2)*1.05,-5.4+1.3*Math.floor(i/2),y),a+PI/2,
   ['goodwife','merchant','maid','captain','sailor','deckhand'][i],i%2?'chat':'hear',i%2?'books':null)
 }
 for(let i=0;i<(night?1:5);i++){
  const t=(time*1.25+i*14.8)%74
  const [as,clip,held]=night?['sailor','walk','lantern']:i%2?['docker','shoulder','sack']:i===2?['deckhand','crate','crate']:['sailor','pail','bucket']
  place(6+i,from(s.end,(t<37?t:74-t)-22,3.26+(t<37?0:1.25),y),a+(t<37?-1:1)*PI/2,as,clip,held)
 }
}
