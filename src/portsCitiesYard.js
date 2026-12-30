import {from} from '../shared/plan.js'
import {sides,brass,iron,oak,lime} from './portsMason.js'
import {plant} from './portsGreens.js'

const {PI,ceil,abs,cos,sin}=Math
const curb=0xcbb793,slate=0x394550,coal=0x252329,board=0x93603e,green=0x224c42,red=0x952f22
const box=(f,c,...p)=>f.box('plain',c,...p)

// The ribbon bends with the cart road. The two wheel tracks turn with
// the road and wander a little as the drivers dodge the drains.
function road(f,chart,b){
 const edge=(p,y)=>{
  const t=sin(p.x*.13)*.11
  return [-5.6,-3.34,-3.16,t-1,t-.77,t+.77,t+1,3.16,3.34,5.6].map(l=>{
   const q=from(p,l,0)
   const top=abs(l)<3.2?y:abs(l)>5?Math.max(y+.086,chart.height(q.x,q.z)+.105):y+.1
   return [q.x-b.x,top,q.z-b.z]
  })
 }
 const skirt=(p,q)=>f.face('stone',slate,p,q,[q[0],q[1]-.68,q[2]],[p[0],p[1]-.68,p[2]])
 for(const {start,end,slab} of b.strips||[]){
  const a=edge(start,slab.y),c=edge(end,slab.to)
  for(let k=0;k<9;k++){
   const kerb=k===1||k===7
   const color=k===3||k===5?0x746052:kerb?curb:k===0||k===8?0xb6987a:0x927b64
   f.face(kerb?'stone':'pave',color,a[k],c[k],c[k+1],a[k+1])
   skirt(a[k],a[k+1]);skirt(c[k+1],c[k])
  }
  skirt(c[0],a[0]);skirt(a[9],c[9])
  if(Math.floor(end.x/4)%4===0)for(const side of sides){
   const g=f.at(slab.x,(slab.y+slab.to)/2,slab.z,slab.a)
   box(g,coal,side*2.91,-.03,0,.39,.044,.85)
   for(let i=-3;i<=3;i++)box(g,iron,side*2.91,.014,i*.11,.37,.019,.046)
   if(side===1||Math.floor(end.x/4)%8===0){
    const x=side*3.67
    box(g,green,x,.02,0,.28,.67,.28)
    box(g,iron,x,.67,0,.11,3.24,.11)
    box(g,green,x,3.82,0,.46,.12,.46)
    box(g,brass,x,3.84,0,.51,.057,.51)
    g.box('lit',lime,x,3.97,0,.32,.47,.32)
    g.round('plain',green,x,4.42,0,.39,.28,.053,6)
    g.effect('halo',x,4.16,0,2.71)
   }
  }
 }
}

export function* streetGround(m,s,chart){
 for(const b of s.street){
  if(b.kind!=='paving'||b.plot.gone)continue
  const f=m.at(b.x-s.x,0,b.z-s.z,b.a),w=ceil(b.w/2),d=ceil(b.d/2)
  if(b.cart){
   const c=b.cart,g=m.at(c.x-s.x,c.y,c.z-s.z,c.a)
   g.put('wagon',0,0,0,0,.92)
   for(const x of [-.34,.34])g.put(x<0?'crate':'sack',x,.71,.31,.02)
  }
  for(const {p,shed} of b.sheds||[]){
   const g=m.at(p.x-s.x,shed.y+.7,p.z-s.z,p.a)
   g.box('oak',p.a>0?green:board,0,-.71,0,7,3.56,4.6)
   g.box('slate',slate,0,2.85,0,7.47,.24,5)
   for(const x of [-1.68,1.68]){
    g.box('oak',oak,x,0,2.32,2.84,2.67,.14)
    g.beam('plain',coal,[x-1.32,.13,2.45],[x+1.32,2.54,2.45],.11)
   }
   for(let j=-4;j<=4;j++)plant(g,10,j*.76,-.1,-2.61,.51,.91,j)
  }
  for(const {step,p} of b.steps||[]){
   const g=m.at(p.x-s.x,step.y,p.z-s.z,p.a)
   g.box('stone',curb,0,-1.66,0,step.w,1.66,.38)
  }
  const row=i=>Array.from({length:w+1},(_,j)=>{
   let x=b.w*(j/w-.5),z=b.d*(i/d-.5)
   const X=b.u+j*b.w/w,Z=b.v+i*b.d/d
   if(b.u===165&&Z>44)x-=Math.min(10,(Z-44)*.32)*j/w
   if(b.v===-46)z+=(1-i/d)*(.052*(X-58)+.87*sin(X*.24)+.47*sin(X*.91))
   if(b.v===-40)z+=(1-i/d)*(-.041*(X+121)+.6*sin(X*.31))
   const p=from(b,x,z)
   const u=b.u+j*b.w/w,v=b.v+i*b.d/d
   const h=chart.height(p.x,p.z)
   const road=u>=-181&&v>42&&abs(v-(u< -145?52+(u+147)*.088:70.51+u*.13146))<5
   // Follow the siding past the coal bins and feather the outer cinders.
   const verge=v>111+.13*u&&u> -80||v>126&&u< -80
   return [x,h+(road?.036:verge?-.08:.099),z]
  })
  if(b.strips)road(m.at(b.x-s.x,0,b.z-s.z),chart,b)
  let prev=row(0)
  for(let i=1;i<=d;i++){
   const next=row(i)
   for(let j=0;j<w;j++){
    const x=b.u+j*b.w/w,z=b.v+i*b.d/d
    const square=x< -177&&z>=46&&z<76
    const lane=x>=-54&&x< -40||x>=38&&x<52||x>=-94&&x< -86||z>=16&&z<=24
    const bank=z<24||z>95+.127*x&&x> -80||z>87&&x< -80
    const clinker=z< -21+sin(.23*x)*2.3||z<20+sin(x)*1.7
    const c=square?0xc6956a:clinker?0x52473d:lane?0x846550:bank?0x947453:0xad9174
    f.face(bank?'stone':'pave',c,next[j],next[j+1],prev[j+1],prev[j])
    if(i===1&&b.v<=-40){
     const [u,y,v]=prev[j]
     for(let k=0;k<4;k++)plant(f,k%3?10:4,u+.44*k,y-.06,v+.44*sin(j*k),.38+.14*sin(x+k),1.04,x+k)
    }
    if(bank&&(j+i)%4===0&&(z< -35||z>108||z>17&&z<22&&abs(x)>53)){
     const [u,y,v]=next[j]
     plant(f,10,u,y-.05,v,.18+.13*sin(x),.76,x)
    }
   }
   prev=next
   if(i%2===0)yield
  }
 }
 const yard=m.at(0,s.y,0,s.a)
 for(const [x,w] of [[-95,76],[133,152]])yard.box('stone',0x524338,x,-.42,0,w,.33,36)
 for(const side of sides)yard.box('stone',0x574538,0,-.42,side*5,114,.33,9.6)
}

function garden(f,b){
 const x=b.shed,g=f.at(x,0,3.23,.085*x)
 g.box('oak',x<0?board:green,0,-.29,0,3.31,2.67,2.6)
 g.box('slate',slate,0,2.38,0,3.62,.25,2.9)
 g.box('oak',0x59382a,0,.02,-1.31,1.07,2.07,.09)
 for(const side of sides){
  f.box('oak',oak,4.74*side,-.33,0,.09,1.34,10.7)
  f.box('oak',board,side*3.26,-.33,-5.3,2.86,1.16,.1)
  for(let i=-5;i<=5;i+=2)box(f,board,4.74*side,-.21,i,.16,1.34,.16)
 }
 f.box('oak',board,0,-.34,5.31,9.6,1.46,.11)
 for(let j=-3;j<=3;j++){
  f.box('stone',0x583d2a,j*1.14,-.36,-1.86,.91,.56,4.41)
  for(let i=0;i<5;i++)plant(f,j%2?10:11,j*1.14,.19,.86*i-3.52,.46,.93,i+j)
 }
 f.put('wheelbarrow',-x,.08,2.37,.6*x,1.23)
}

function kiosk(f,b,sign){
 // The light was sent by rail with the last half mile of freight unpaid.
 const g=f.at(3,0,-2)
 g.round('stone',0x806955,0,-.45,0,1.67,.98,1.36,10)
 g.round('brick',lime,0,.53,0,.86,4.32,.48,12)
 for(const [y,r] of [[1.2,.815],[2.6,.69],[4,.57]])g.round('plain',red,0,y,0,r,.46,r-.032,12)
 g.round('plain',green,0,4.85,0,.62,.27,.94,10)
 g.round('lit',lime,0,5.12,0,.51,.9,.51,10)
 g.round('plain',green,0,6.02,0,.77,.78,.04,10)
 for(let i=0;i<8;i++)box(g.at(0,0,0,i*PI/4),iron,0,5.09,.53,.063,.96,.07)
 g.effect('halo',0,5.48,0,4)
 const k=f.at(0,0,-5.04,b.kiosk.a-b.a)
 k.box('oak',green,0,-.55,.51,4,1.52,.76)
 k.box('oak',oak,0,.97,.51,4.12,.11,.89)
 for(const side of sides){
  box(k,red,1.8*side,.44,.41,.15,2.41,.15)
  k.put('crate',side*2.32,0,.31)
 }
 k.box('slate',green,0,2.81,0,4.53,.17,2.38)
 sign(k,43,0,2.13,.62,3.43,.61)
 for(let i=-5;i<=5;i++)k.put(i%3?'jar':'bottle',.29*i,1.08,.53,i,.97,i%2?0xb6ccaa:0x87b2c4)
 k.lamp(-1.58,2.13,.8)
}

export function yardBlock(f,b,roof,sign){
 const {kind,w,d,h}=b
 if(kind==='garden')return garden(f,b)
 if(kind==='square')return kiosk(f,b,sign)
 if(kind==='coal'){
  sign(f.at(0,0,0,PI),42,0,1,5.28,8.54,1.23)
  for(const x of [-11,0,11]){
   for(const side of sides)f.box('oak',board,x+side*5.3,-.8,1,.32,3.7,12)
   f.box('oak',board,x,-.8,-5,10.7,3.7,.34)
   f.round('stone',coal,x,-.48,1,5.1,4+abs(x)*.12,1.2,8)
  }
  return
 }
 if(kind==='workshop'){
  const g=f.at(0,0,-7)
  f.put('wagon',0,.04,5,.21,1.24)
  g.box('brick',0xa5543a,0,-.8,0,11,5.4,10)
  roof(g,11,10,h,2)
  for(const x of [-2.4,2.4])box(g,coal,x,0,5,4.2,3.5,.11)
  for(const side of sides)box(f,slate,side*5.9,-.4,5,.14,2.19,16)
  return
 }
 f.box('brick',kind==='brewery'?0xb55235:0xb67c50,0,-1.2,0,w,h+1.2,d)
 roof(f,w,d,h,kind==='brewery'?0:1)
 for(const side of sides){
  const g=f.at(0,0,0,side>0?0:PI)
  if(kind==='signal'){
   g.panel('lit',lime,0,4.14,d/2+.08,w-.32,2.22)
   for(let i=-3;i<=3;i++)box(g,green,i,4.13,d/2+.11,.12,2.26,.15)
   box(g,curb,0,4,d/2,w+.2,.22,.54)
   g.box('oak',green,1.9,0,d/2,1.38,2.88,.21)
   g.panel('lit',lime,1.9,1.31,d/2+.13,1.08,1.26)
   sign(g,4,-.98,1.94,d/2+.16,3.17,.64)
   const flank=g.at(-w/2,0,0,-PI/2)
   flank.panel('lit',lime,0,4.14,.066,d-.31,2.22)
   for(let j=-2;j<=2;j++)box(flank,green,j,4.11,.11,.1,2.27,.13)
   box(flank,curb,0,4,0,d+.2,.22,.56)
   sign(flank,46,0,2.21,.14,d*.83,.83)
   g.round('plain',coal,2,6.8,0,.12,5.5,.12,8)
   box(g,red,2.85,11.51,0,2,.41,.19)
  }else{
   if(kind==='goods')sign(g,46,0,4.13,d/2+.31,7.23,.96)
   for(let i=-w/2+3.3;i<w/2-1;i+=6.7){
    g.box('oak',green,i,.2,d/2,4.2,3.43,.13)
    for(const k of sides)g.beam('oak',board,[i,.31,d/2+.12],[i+2*k,3.47,d/2+.12],.14)
    box(g,iron,i,.2,d/2+.12,.14,3.43,.14)
    g.panel('pane',lime,i,h-2.34,d/2+.09,3.74,1.55)
    for(let j=-2;j<=2;j++)box(g,green,i+j*.89,h-2.34,d/2+.11,.092,1.55,.096)
   }
   box(g,slate,0,3.8,d/2,w+.22,.27,2.7)
  }
 }
 if(kind==='brewery'){
  f.round('brick',0xab4d34,7,h,0,2.23,31,1.46,16)
  for(const y of [h+25,h+29,h+31])f.round('plain',curb,7,y,0,1.87,.66,1.87,16)
  for(const x of [-13,-5]){
   f.round('plain',curb,x,h,0,3.6,6,3.6,12)
   f.round('plain',0x396857,x,h+6,0,3.8,5,.8,12)
  }
  sign(f,10,0,h-4.48,d/2+.17,17,2.35)
 }
}

function cab(f){
 box(f,green,0,.61,-1.72,1.57,.57,1.76)
 box(f,red,0,1.17,-2.26,1.42,.17,.59)
 box(f,green,0,1.17,-2.49,1.51,.93,.17)
 box(f,coal,0,2.13,-1.63,1.74,.16,2.17)
 box(f,brass,0,2.1,-1.63,1.75,.054,2.18)
 for(const side of sides){
  const x=side*.89
  for(const z of [-2.51,-.81])box(f,green,x*.81,1.11,z,.11,1.04,.092)
  const pt=a=>[x,.78+.73*cos(a),-1.58+.73*sin(a)]
  for(let i=0;i<20;i++){
   f.beam('plain',iron,pt(i*PI/10),pt((i+1)*PI/10),.093)
   if(i%2===0)f.beam('plain',red,[x,.78,-1.58],pt(i*PI/10),.055)
  }
  f.beam('oak',board,[x*.74,.87,-1.4],[x*.61,.99,1.57],.075)
  f.cord([[x*.77,1.29,-.82],[x*.51,1.22,.19],[x*.25,1.39,2.12]],.017,0x65402a)
  box(f,brass,x,.69,-1.58,.26,.18,.18)
  box(f,brass,x*.82,1.22,-.72,.16,.09,.16)
  f.box('lit',lime,x*.82,1.31,-.72,.13,.19,.13)
 }
}

export function forecourt(f,b,sign){
 if(b.kind==='cab')return cab(f)
 if(b.kind==='bags'){
  f.box('oak',board,0,.26,0,1.26,.12,2.21)
  for(const side of sides){
   box(f,green,side*.52,0,0,.09,.32,.33)
   box(f,green,side*.52,.37,-1,.074,.78,.074)
  }
  box(f,green,0,1.11,-1,1.07,.075,.075)
  for(let i=0;i<4;i++){
   const g=f.at(0,.38+.31*(i>>1),i%2?.43:-.43,.08*i)
   g.box('oak',[0x5c3120,red,green,oak][i],0,0,0,1.04,.31,.71)
   for(const t of sides)box(g,brass,.33*t,0,0,.048,.316,.72)
  }
  return
 }
 const paper=b.kind==='news',c=paper?green:red
 f.box('oak',c,0,0,.72,b.w,.96,1.11)
 f.box('oak',board,0,.96,.72,b.w+.11,.11,1.19)
 for(const side of sides)box(f,c,side*(b.w/2-.12),.92,.43,.12,1.64,.12)
 f.box('slate',c,0,2.53,0,b.w+.37,.17,b.d+.38)
 sign(f,paper?44:45,0,2.01,.58,b.w-.47,.47)
 for(let i=-2;i<=2;i++){
  const x=i*b.w*.179
  if(!paper){
   f.put('planterbox',x,1.06,.71,0,.57)
   for(let j=-1;j<=1;j++)plant(f,(i+3)%5,x+.21*j,1.16,.74+.18*sin(j),.56,.49,i+j)
  }else{
   const h=.32+.14*(i%2)
   box(f,lime,x,1.07,.73,.53,h,.73)
   for(let j=0;j<7;j++)box(f,iron,x,1.07+h,.49+j*.066,.46,j?.006:.011,j?.018:.053)
  }
 }
}
