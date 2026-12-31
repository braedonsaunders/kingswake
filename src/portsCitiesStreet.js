import {dresser,showcase,loaf} from './portsCitiesWindows.js'
import {yardBlock,forecourt} from './portsCitiesYard.js'
import {iron,brass,oak,lime,sides} from './portsMason.js'

const {PI,abs,min,max,round}=Math
const slate=0x465164,stone=0xd7bb94,trim=0xffe5af,shadow=0x292125,copper=0x467568,green=0x174d45
const paint=[0x733128,green,0x384760,0x74412b,0x493143]
const finish=[
 ['brick',0xad7e60],['lime',0xd2aa68],['stone',0xb5ac9a],['brick',0x845e48],['brick',0xc28665],
 ['lime',0x95ac9d],['brick',0xe2be80],['stone',0x998773],['lime',0xb1c0c3],['brick',0x86584c],['lime',0xe4cdac]
]
const box=(f,c,...p)=>f.box('plain',c,...p)
export const streetSigns=[
 'RIBBONS','STEAM LAUNDRY','NORTH STAR','PENDULUM HOTEL','HATTERS','UP HILL OUTFITTERS','CUT & CURL',
 'IRONMONGER','THE BRASS KEY','BOOTS','RAILWAY DINING','TACK & SADDLES','TELEGRAPH','EARLY BIRD CAFÉ',
 'BOOKBINDERS','NIGHT MAIL','CARRIAGE HIRE','DRUGGIST','THE DAILY BELL','ICE & SALT','LUGGAGE',
 'BAKEHOUSE','THE TILTED PINT','TEA ROOMS','PRINT WORKS','KITE HILL','CANVAS & TWINE','CLOCK REPAIRS',
 'COAL  •  COKE','LAKE FOG   •   1','NEWS','FLOWERS','GOODS IN','LOST PROPERTY','MIND THE HILL'
]
const name=b=>{
 const n=b.bay<=28?b.bay:1+(b.bay*5%14)*2
 return 13+(n===23&&b.bay!==47?24:n)
}

// The long view needs a ridge, a cornice and dark chimney pots against the sky.
function roof(f,w,d,h,type,colour=slate,[material,wall]=finish[0]){
 const x=w/2+.06,z=d/2+.14
 if(type===0){
  f.box('slate',colour,0,h,0,w,.16,d)
  f.box('brick',0xad593b,0,h,z-.18,w,.78,.32)
  box(f,stone,0,h+.73,z-.18,w+.08,.14,.47)
 }else if(type===2){
  for(const side of sides){
   const g=f.at(0,0,0,side<0?PI:0)
   g.face(material,wall,[-x,h,z],[x,h,z],[0,h+2.95,z])
   g.face('slate',colour,[x,h,z],[x,h,-z],[0,h+2.95,-z],[0,h+2.95,z])
   g.beam('plain',stone,[x,h,z],[0,h+2.95,z],.21,.24)
  }
 }else{
  const rise=type===3?3.5:2.37
  for(const side of sides){
   const g=f.at(0,0,0,side<0?PI:0)
   g.face('slate',colour,[-x,h,z],[x,h,z],[x-1.6,h+rise,0],[-x+1.6,h+rise,0])
   g.face('slate',colour,[x,h,z],[x,h,-z],[x-1.6,h+rise,0])
  }
 }
 f.box('brick',0x9d4933,x-1.55,h-.37,-1.58,.86,3.7,1.33)
 box(f,stone,x-1.55,h+3.31,-1.58,1,.22,1.47)
 for(const t of sides)box(f,shadow,x-1.55,h+3.53,-1.58+.35*t,.39,.52,.41)
}

const stonework=b=>b.fork?['brick',[0xeac693,0xa47559,0xceaf8a,0xf5dca3][b.bay%4]]:finish[b.bay%finish.length]
function frontage(g,b){
 const {h,walk,roof:type,bay}=b,d=b.d-walk,w=b.w-.14,z=d/2
 const f=g.at(0,0,-walk/2),surface=stonework(b),[material,wall]=surface
 if(b.trade||b.store){
  f.box(material,wall,0,3.84,0,w,h-3.84,d)
  f.box(material,wall,0,-1,-z+.15,w,4.85,.3)
  for(const side of sides){
   f.box(material,wall,side*(w/2-.15),-1,0,.3,4.85,d)
   const l=w/2-1.2
   f.box(material,wall,side*(1.2+l/2),-1,z-.15,l,4.85,.3)
  }
  f.box('oak',0xc3955f,0,-.73,0,w,.73,d)
  box(f,trim,0,3.01,z-.15,2.4,.85,.3)
 }else f.box(material,wall,0,-1.45,0,w,h+1.45,d)
 box(f,stone,0,h-.36,0,w+.13,.36,d+.56)
 box(f,paint[bay%5],0,h-.53,z,w,.18,.36)
 f.box('stone',stone,0,3.85,z,w+.07,.32,.62)
 roof(f,w,d,h,type,[slate,0x67473b,0x323941,copper][bay%4],surface)
 // Smoke collects under the cornice, especially above the flues.
 for(const side of sides){
  const g=f.at(0,h-.52,0,side>0?0:PI),v=z+.009
  for(let i=0;i<5;i++){
   const x=w*(i/5-.5),l=x+w/5
   const drop=k=>.29+.17*Math.cos((bay+k)*2.24)
   g.face(material,wall,[l,0,v],[x,0,v],[x,-drop(i),v],[l,-drop(i+1),v],.22+i*.056)
  }
 }
 if(type!==3)return
 for(const side of sides){
  const p=f.at(side*(w/2-3.45),0,z-1.4)
  p.box(material,wall,0,0,0,6.9,h+1.4,5.6)
  for(const y of [0,3.83,h+1.07])p.box('stone',stone,0,y,0,7,.37,5.83)
  roof(p,6.78,5.6,h+1.4,1,copper)
 }
 const t=f.at(w/2-2.82,0,z-.85)
 t.round(material,wall,0,0,0,2.82,h+2.8,2.82,24)
 for(const y of [0,3.8,h+2.79])t.round('stone',stone,0,y,0,3.06,.46,3.06,24)
 t.round('plain',copper,0,h+3.25,0,3.19,4.51,.17,24)
 t.round('plain',brass,0,h+7.75,0,.21,1.66,.02,8)
 box(f,green,0,3.5,z+1.43,14.42,.46,3.21)
 box(f,brass,0,3.67,z+3.05,14.43,.07,.05)
 for(const x of [-6.5,-3.45,3.45,6.5]){
  f.round('stone',stone,x,0,z+2.53,.22,3.6,.16,10)
  for(const y of [0,3.22])box(f,green,x,y,z+2.53,.54,.3,.54)
 }
}

// The reveals, sashes and balcony rails ride the close cells. The glass
// itself stays in the skyline so no room blinks out on the way down the hill.
function window(f,x,y,z,w,h,i,row){
 if(row.front){
  f.panel('plain',shadow,x,y-.09,z+.028,w+.2,h+.19)
  f.panel(i%4?'pane':'lit',i%4?0x8c9fa0:lime,x,y,z+.044,w,h)
 }else if(row.stock){
  box(f,stone,x,y-.16,z+.13,w+.42,.16,.37)
  f.panel('plain',trim,x,y+h+.01,z+.061,w+.26,.16)
  f.panel('plain',trim,x,y+h*.68,z+.067,w,.07)
  f.panel('plain',trim,x,y,z+.067,.069,h)
 }else{
  for(const t of sides)box(f,stone,x+t*(w+.12)/2,y,z+.067,.1,h,.19)
  box(f,trim,x,y+h+.14,z+.1,w+.36,.094,.24)
 }
}

function balcony(f,x,y,z,w,row){
 if(row.stock){
  box(f,stone,x,y-.25,z+.47,w,.19,1.19)
  box(f,iron,x,y+.72,z+1,w,.082,.099)
  for(const side of sides)box(f,iron,x+side*(w-.1)/2,y-.06,z+1,.09,.79,.09)
 }else if(row.near){
  for(let k=-w/2+.25;k<w/2-.14;k+=.22)box(f,iron,x+k,y-.06,z+1,.041,.79,.045)
  for(const side of sides)box(f,iron,x+side*(w-.1)/2,y+.72,z+.5,.085,.08,1.01)
 }
}

function shade(f,x,z,w,c){
 const n=2*round(w/.64)+1
 for(let j=0;j<n;j++){
  const l=x-w/2+j*w/n,r=l+w/n,p=j%2?trim:c
  f.face('plain',p,[l,2.58,z+1.6],[r,2.58,z+1.6],[r,3.17,z+.1],[l,3.17,z+.1])
  f.face('plain',p,[l,3.16,z+.1],[r,3.16,z+.1],[r,2.57,z+1.6],[l,2.57,z+1.6])
  f.panel('plain',p,(l+r)/2,2.39,z+1.6,w/n,.19)
 }
 for(const t of sides)f.beam('plain',iron,[x+t*w/2,1.96,z],[x+t*w/2,2.56,z+1.6],.045)
}

function display(f,x,z,w,c,i,row,kind){
 const clear=!!kind,y=.51
 if(row.front){
  box(f,c,x,0,z+.07,w,3.22,.24)
  if(clear){
   f.panel('plain',shadow,x,y,z+.2,w-.25,1.82)
   f.panel(i%3?'plain':'lit',i%3?0x758a89:lime,x,2.33,z+.2,w-.25,.66)
  }else f.panel(i%3?'pane':'lit',i%3?0x9fafb4:lime,x,y,z+.2,w-.25,2.99-y)
 }else if(row.stock){
  box(f,trim,x,y-.09,z+.21,w,.1,.24)
  box(f,c,x,2.31,z+.21,w,.084,.12)
  box(f,c,x,clear?2.32:y,z+.21,.11,clear?.68:3-y,.12)
 }else{
  for(const t of sides){
   box(f,c,x+t*(w/2-.08),0,z+.22,.14,3.21,.21)
   box(f,brass,x+t*(w/2-.08),2.91,z+.22,.23,.1,.28)
   box(f,c,x+t*(w-.35)*.25,2.38,z+.22,.052,.64,.08)
  }
  if(clear)showcase(f.at(x,y,z+.219),w-.25,c,kind,i)
  f.panel('plain',brass,x,.16,z+.205,w-.36,.052)
 }
}

// Below the flats, only a working counter gets a shop board and a case.
// A curtained front room and a letter slot mark the private houses.
function parlour(f,x,z,w,c,i,door,row){
 const g=f.at(x,0,z),width=min(1.84,w-.66)
 if(door){
  if(row.front){
   box(g,c,0,0,.08,1.32,2.81,.18)
   g.panel('pane',0x889080,0,2.19,.19,1.06,.43)
  }else if(row.stock){
   box(g,stone,0,-.17,.28,1.79,.23,.81)
   box(g,trim,0,2.79,.18,1.7,.16,.44)
   for(const t of sides)box(g,trim,t*.71,0,.13,.13,2.81,.25)
  }else{
   for(const t of sides)for(const y of [.24,1.34])box(g,c,t*.28,y,.18,.46,.61,.07)
   box(g,brass,0,1.06,.22,.37,.09,.05)
   box(g,iron,0,1.09,.25,.29,.024,.02)
   g.round('brass',brass,.51,.94,.25,.059,.11,.06,8)
   for(const t of sides)box(g,trim,t*.17,2.18,.22,.034,.51,.04)
  }
  return
 }
 window(g,0,.91,0,width,1.73,i,row)
 if(!row.near)return
 const cloth=[0xf6e5c2,0xc39570,0xa9bbc2][i%3]
 for(const t of sides){
  const u=t*width
  g.face('canvas',cloth,[u*.5,.92,.086],[u*.34,.92,.086],[u*.19,2.63,.083],[u*.5,2.63,.083])
  box(g,c,u*.57,.87,.08,.16,1.82,.11)
 }
 g.panel('glass',0xd3e2e2,0,.93,.098,width,1.66)
 box(g,trim,0,.83,.21,width+.24,.11,.51)
 if(i%3){
  g.put('planterbox',0,.94,.24,0,.68)
  g.put('flowers',0,1.04,.24,0,.63)
 }else g.put('urnflowers',0,.94,.24,0,.61)
}

function bays(f,b,row,sign){
 const {w,h,bay,step}=b,trade=b.trade||b.store,z=b.d/2-b.walk,hotel=trade==='hotel',c=paint[bay%5]
 const goods=b.store?.shop.window||dresser(name(b)-13)
 const n=hotel?7:max(2,round(w/(2.8+bay%3*.54))),width=(w-.7)/n
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*width
  if(hotel&&i===6)continue
  const face=z+(hotel&&abs(x)>8.8?1.4:0),deep=(i+bay)%3===0&&!hotel
  const span=min(width-.63,1.3+(i+bay)%3*.35)
  if(!trade)parlour(f,x,face,width,c,i+bay,i===bay%n,row)
  if(deep&&row.front){
   f.box(...stonework(b),x,4.08,face,width-.17,h-4.52,1.45)
   box(f,c,x,h-.51,face,width-.11,.27,1.65)
  }
  for(let j=1;j<b.n;j++){
   const y=4.83+(j-1)*step,F=face+(deep?.74:0)
   window(f,x,y,F,span,step*.62,i+bay+j,row)
   if(!deep&&j===1&&(bay%2||hotel))balcony(f,x,y,F,width-.04,row)
  }
 }
 if(hotel){
  for(let j=-1;j<=2;j++){
   const t=f.at((w-.14)/2-2.82,0,z-.85,j*PI/6)
   for(let i=0;i<b.n;i++)window(t,0,i?4.83+(i-1)*step:.86,2.83,1.04,2.11,4+i+j,row)
  }
  display(f,-12.04,z+1.4,4.4,green,3,row,'inn')
  if(row.stock){
   sign(f,12,-12.04,3.11,z+1.78,5.56,.69)
   const g=f.at(-12.04,h-1.9,z+1.45)
   g.panel('plain',green,0,0,0,5.63,2.26)
   sign(g,17,0,.43,.13,5.17,1.28)
   for(const t of sides)for(let i=0;i<3;i++)box(f,stone,t*7.57,4.27+i*4.24,z+.12,.32,4.25,.44)
  }
 }
 const W=hotel?8.33:w*.5-.23
 if(trade)for(const t of sides){
  display(f,t*(W+1.23)*.5,z,W-1.23,c,3,row,goods)
  if(row.stock)box(f,c,t*1.26,0,z+.17,.12,3.3,.3)
 }
 if(row.stock){
  if(hotel)sign(f,17,0,3.97,z+3.09,13.26,1.32)
  else if(trade){
   sign(f,b.store?.shop.sign??name(b),0,3.13,z+.32,min(w-.61,10.71),.69)
   for(const t of sides)shade(f,t*(W+1.25)*.5,z,W-1.23,c)
  }
 }else if(row.near){
  if(bay%2===0||trade){
   const x=trade?-1.46:W-.38
   box(f,iron,x,2.81,z+.44,.065,.08,.94)
   f.lamp(x,2.82,z+.81,1.13,{glow:trade?2.9:0})
  }
  if(trade&&bay%4!==2&&!hotel){
   const side=bay%2?1:-1
   sign(f,51+bay%3,side*(W-.58),.93,z+.364,.81,1.22)
  }
  if(trade)for(const t of sides)f.put('urnflowers',1.74*t,0,z+.66,0,1.17)
 }
 for(const side of b.ends||[]){
  const g=f.at(side*(w-.14)/2,0,-b.walk/2,side*PI/2),d=b.d-b.walk
  const count=max(2,Math.floor(d/3.3)),pitch=(d-.8)/count
  if(row.front)box(g,stone,0,3.85,0,d,.35,.62)
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*pitch
   if(trade)display(g,x,0,pitch-.05,c,i,row,i%2?goods:null)
   else parlour(g,x,0,pitch,c,i+bay,false,row)
   if(bay%2===0)for(let j=1;j<b.n;j++)window(g,x,4.83+(j-1)*step,0,1.52,step*.63,i+j,row)
  }
  if(trade&&bay%2&&row.stock)sign(g,b.store?.shop.sign??name(b),0,4.63,.13,d*.89,min(1.4,h-5))
 }
 if(!row.front&&!row.stock)return
 const rear=f.at(0,0,-b.d/2,PI)
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*width
  if(row.front)rear.panel('plain',c,x,.22,.06,width*.54,2.38)
  else{
   rear.panel('pane',lime,x,1.38,.079,width*.41,.97)
   box(rear,stone,x,2.64,.12,width*.64,.13,.44)
  }
  for(let j=1;j<b.n;j++)window(rear,x,4.83+(j-1)*step,0,1.21,1.76,i+j+bay,row)
 }
}

function interior(f,b,sign){
 const hotel=b.trade==='hotel',cafe=b.trade==='cafe',c=hotel?green:cafe?0x8c392a:0x374562
 const d=(b.d-b.walk)/2,w=b.w/2,L=hotel?8:4
 const g=f.at(0,0,-b.walk/2)
 box(g,hotel?0xf2ddba:cafe?0xffedd1:0xe9d4aa,0,3.77,0,b.w-.56,.09,2*d-.56)
 for(const t of sides){
  const side=g.at(t*(w-.42),0,0,-t*PI/2)
  side.panel(cafe?'lime':'oak',hotel?0x6a3726:cafe?0xffdaa1:0xaf753e,0,0,0,d*2-.62,3.76)
  box(side,c,0,1.23,.035,d*2-.62,.14,.17)
  for(let i=-d+1;i<d-.8;i+=.86)box(side,c,i,.12,.041,.074,1.11,.074)
  if(hotel)for(const z of [-6,.23,5.9])side.lamp(z,2.88,.36,1.34)
  else if(cafe){
   for(const h of [1.42,2.22]){
    side.box('oak',oak,-.81,h,.22,4,.095,.41)
    for(let j=-3;j<=3;j++){
     const x=-.8+j*.49
     if(!(j%2)&&h<2)loaf(side,x,h+.1,.23,.12*j,j+3)
     else side.put(j%2?'jar':'bottle',x,h+.1,.23,.21*j,1.07)
    }
   }
  }else for(let j=-4;j<=4;j++){
   side.put(j%3?'hatchet':'hammer',.77*j,2.11,.14,PI/2,1.22,null,0,PI)
   box(side,brass,j*.77,1.51,.12,.36,.18,.08)
  }
 }
 for(const side of sides){
  for(const h of [0,3.52])g.box('plain',c,side*(w-.47),h,0,.18,.23,d*2-.59)
  const a=g.at(0,0,0,side<0?PI:0)
  for(const x of [-w*.5,w*.5])if(side<0||!hotel){
   const width=w>6?3.46:2.31
   a.panel('plain',c,x,.82,d-.34,width,2.34)
   a.panel('lit',lime,x,.97,d-.36,width-.28,2.03)
   for(const y of [1.93,2.65])box(a,c,x,y,d-.39,width,.071,.08)
   box(a,c,x,.93,d-.39,.067,2.14,.08)
  }
  if(hotel){
   const x=side*6.26
   for(const z of [-4.8,.44,6.19]){
    g.round('stone',stone,x,0,z,.28,3.78,.22,10)
    for(const h of [0,3.47])box(g,c,x,h,z,.73,.29,.73)
    g.put('bench',side*8.53,0,z,-side*PI/2,1.34)
   }
   g.put('chandelier',side*3.1,3.51,3.3,0,1.15)
   g.put('clock',side*4.27,0,-2.38)
   g.put('cabinet',side*2.72,0,-2.48)
  }else if(cafe){
   const x=side*3.12
   g.put('roundtable',x,0,3.72,0,1.02)
   g.put('jug',x,.98,3.72)
   for(const t of sides){
    g.put('chair',x,0,3.72+t, t===1?PI:0,.96)
    g.put('goblet',x,.99,3.72+t*.37)
   }
   g.put('cabinet',side*2,0,-d+.82)
  }else{
   g.put('chest',side*2.1,0,-d+.85)
   for(let j=0;j<3;j++){
    g.put('crate',side*2.94,0,2.55+j*1.06,j*.12)
    g.put(j%2?'sack':'hat_tricorne',side*2.94,.88,2.55+j*1.06)
   }
  }
 }
 g.box(hotel?'plain':cafe?'lime':'oak',hotel?c:cafe?0xffdfa4:oak,0,0,0,L,1.05,1.08)
 g.box('oak',oak,0,1.05,0,L+.2,.08,1.24)
 if(cafe){
  for(let i=-9;i<=9;i++)box(g,c,i*.21,0,.54,.114,1.03,.064)
  for(const x of [-1.2,.99]){
   g.round('plain',green,x,1.13,.24,.38,.06,.38,12)
   g.put('pie',x,1.2,.24,0,1.26)
  }
  g.put('urnflowers',-1.72,1.13,-.28,.41,.61)
  for(let i=-3;i<=3;i++)loaf(g,i*.53,1.15,-3.13,.13*i,i+3)
  g.box('oak',oak,0,1.04,-3.19,4.6,.11,.72)
 }else if(!hotel){
  for(const y of [.12,.9])box(g,c,0,y,.54,L,.11,.084)
  for(const x of [-1.82,-1.1,.94,1.78])box(g,iron,x,0,.55,.096,1.05,.063)
  g.put('coil',-1.16,1.13,.066,.16,.87)
  g.put('hammer',.98,1.14,.12,.22,1.16,null,0,-PI/2)
  g.put('compass',.46,1.13,.21,.6,1.39)
  for(let j=-2;j<=2;j++){
   g.box('oak',oak,0,1.54+j*.45,-3.35,5.9,.085,.71)
   for(let i=-3;i<=3;i++)g.put(j%2?'books':i%2?'hat_felt':'hat_tricorne',.74*i,1.63+j*.45,-3.31,.23*i,.85)
  }
 }else for(let i=-L/2+.5;i<L/2;i++){
  box(g,brass,i,.17,.545,.86,.72,.03)
  box(g,c,i,.218,.57,.775,.62,.03)
 }
 g.put('ledger',-.17,1.13,0,.12,1.17,null,0,PI/2)
 if(hotel){
  g.put('bell',.85,1.13,.21,0,.84)
  g.put('scrolls',-1.27,1.13,0,-.22)
  for(const t of sides){
   g.put('candlestick',1.82*t,1.13,.1)
   g.put('urnflowers',3.54*t,1.13,0)
  }
  g.box('plain',green,0,0,-3.24,8.51,3.78,.27)
  sign(g,17,0,2.58,-3.04,6.54,.89)
  for(let i=-6;i<=6;i++)for(let j=0;j<3;j++){
   const x=i*.32,y=1.08+j*.47
   box(g,oak,x,y,-3.07,.3,.44,.094)
   if((i+j)%4)box(g,brass,x,y+.1,-3,.071,.21,.11)
  }
  g.box('canvas',0x8d302a,0,0,5.55,3.23,.022,9.51)
  for(const t of sides)box(g,brass,t*1.41,.022,5.55,.043,.009,9.51)
 }else if(cafe)sign(g,name(b),0,2.45,-d+.46,5.82,.83)
 else sign(g,name(b),0,2.91,-2.91,5.82,.66)
 g.lamp(0,3.64,1.16,1.6)
}

function ramp(f,b){
 const rise=b.plot.floors[0].y
 f.beam('pave',0xa68b71,[0,rise-.32,-5.5],[0,-.32,5.5],12,.64)
 for(const side of sides){
  for(let j=0;j<9;j++)f.box('stone',stone,side*13.5,b.plot.floors[1+j].y-.55,(j-4)*11/9,15,.55,11/9)
  for(const x of [6,20.8])f.beam('stone',0x887660,[side*x,rise-.15,-5.5],[side*x,-.15,5.5],.29,.68)
 }
}

export function* stationBlocks(m,s,row,sign){
 for(const b of row.lots||s.street){
  if(b.plot.gone||b.kind==='paving'||b.stand&&row.front)continue
  if(b.work&&!!row.stock!==(b.kind==='square'||b.kind==='garden'))continue
  const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
  if(b.work)yardBlock(f,b,roof,sign)
  else if(b.stand)forecourt(f,b,sign)
  else if(b.kind==='ramp'){
   if(row.front)ramp(f,b)
  }else{
   if(row.front){
    frontage(f,b)
    f.box('pave',0xcbb08d,0,-.66,(b.d-b.walk)/2,b.w,.66,b.walk)
   }
   yield
   bays(f,b,row,sign)
   if(row.near&&b.trade){yield;interior(f,b,sign)}
  }
  yield
 }
}
