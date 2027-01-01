import {sides,iron} from '../portsMason.js'
import {entry} from '../portsStreet.js'
import {emblem} from '../portsIronwork.js'
import {wallSections} from '../portsInnLooks.js'
import {streetRandom} from '../../shared/streets.js'
import {peoples} from '../../shared/peoples.js'
import {deep,grey,salt,tar,drift,rope,verdigris,block,breach,stain,scutes,weed,net,float,anchor,hull,run} from './gralWreck.js'
export {tower,wall,gate,monument} from './gralKeep.js'
const {PI,sin,cos,abs,max,min,floor}=Math

export function livery({port}){
 return {port,dye:peoples.gral.dye,trim:peoples.gral.trim,rock:grey,roof:0x496268,tile:0x715543,
  wash:salt,pitch:.29,accent:verdigris,rustic:true,carvedSigns:true}
}

// A hole left by the loss of three or four facing stones. The light
// behind the patch only gets out between the overlapping planks.
function hole(b,k,stage,front=false){
 const tilt=.17*sin(k),hot=k%3===1,kind=(k>>>1)%4
 const w=kind===0?.65:kind===1?1.29:1.04
 if(stage===1){
  for(let i=0;i<3;i++){
   const x=.13*cos(i+k),span=w+.34*sin(k*4+i),y=i*.44
   b.panel('plain',0x0e1719,x,y,.028,span+.04,.45)
   if(hot)b.panel('lit',0x447fcb,x,y+.03,.04,span-.17,.39,.46)
   for(const f of sides){
    const u=x+f*span*.5
    b.panel('dressed',i%2?grey:deep,u+f*.141,y,.087,.32,.441,.47)
    if(front){
     const a=f<0?.087:.028,d=f<0?.028:.087
     b.face('dressed',grey,[u,y,a],[u,y,d],[u,y+.44,d],[u,y+.44,a])
    }
   }
  }
  if(!front)b.panel('oak',tar,0,1.28,.097,w+.63,.22)
  else if(kind===1)b.box('granite',grey,0,1.32,.096,1.91,.31,.34)
  else b.beam('oak',tar,[-.46-w*.49,1.37,.13],[w*.49+.25,1.37+tilt,.13],.21,.25)
 }else{
  if(!front)b.beam('oak',tar,[-.46-w*.49,1.37,.13],[w*.49+.25,1.37+tilt,.13],.21,.25)
  block(b,grey,0,-.23,.098,w+.5,.25,.4,k)
  if(kind===0){
   for(const f of sides)b.beam('brass',iron,[f*.14,-.014,.113],[f*.19,1.36,.113],.06)
   b.beam('oak',drift,[-.66,.43,.182],[.56,.36,.182],.19,.08)
  }else if(kind===1){
   // A hatch propped up on the old oarlocks.
   b.box('oak',drift,0,1.32,.44,1.72,.079,.93,.72,null,null,.23)
   for(const f of sides){
    b.beam('oak',tar,[f*.69,.48,.13],[f*.69,1.23,.84],.084)
    b.beam('oak',tar,[f*.34,-.14,.114],[f*.31,1.31,.114],.087)
   }
  }else{
   for(let i=0;i<4;i++){
    if(i===2&&hot||i===1&&k%3===0)continue
    const y=.14+i*.29,x=.11*sin(2*i+k)
    b.beam('oak',i===1?drift:tar,[x-.79,y-tilt,.142],[x+.69,y+tilt,.142],.23,.06)
   }
   if(kind===2)b.beam('oak',verdigris,[.46,-.074,.21],[-.61,1.52,.21],.22,.07)
  }
  if(k%2)weed(b,.37,-.035,.303,.67,.8,k)
 }
}

// A piece of the sail is still on its yard. The two corners nearest
// the street are made fast lower down, to the broken wall.
function sail(b,w,d,h,stage){
 const at=(u,v)=>[w*(u-.5),h*(1-v*.55)-1.16*u*(1-u)-1.8*v*(1-v)+.47*u,d*(v-.5)]
 if(!stage){
  for(const i of [0,1])for(const j of [0,1]){
   const p=at(i,j)
   b.beam('oak',tar,[p[0]*.96,-.24,p[2]*.96],[p[0],p[1]+.63,p[2]],.19)
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
   const a=i/6,c=(i+1)/6,u=j/4,v=(j+1)/4
   const q=[at(a,u),at(a,v),at(c,v),at(c,u)]
   const col=i===1||i===5?0x597168:0xb4a382
   b.face('canvas',col,...q,.71)
   b.face('canvas',col,...q.reverse())
  }
 }else if(stage===1){
  for(const f of [0,1]){
   b.cord(run(8,t=>at(f,t)),.054,rope,4)
   b.cord(run(8,t=>at(t,f)),.054,rope,4)
  }
 }
}

function ruin(b,p,l,h,stage){
 const {seed,w,d}=p,s=seed%7<3?-1:1,top=b.at(0,h,0)
 const form=(seed>>>10)%6,kind=p.use==='warehouse'?5:p.room&&form===5?2:form
 if(!stage){
  top.box('boardwood',tar,0,-.09,0,w+.13,.14,d+.13)
  top.box('oak',tar,w*.13,.042,-d*.11,w*.31,.088,d*.45)
 }
 if(kind===1)hull(top.at(0,0,0,s*PI/2),d,w,d*.48,l.tile,stage)
 else if(kind===5)for(const f of sides)hull(top.at(w*.25*f,0,0),w*.49,d,w*(.22+.04*f),f>0?l.roof:l.tile,stage,f<0)
 else if(kind===4)hull(top,w,d,w*.37,l.roof,stage,true)
 else if(kind===0){
  const r=min(w,d)*.32,m=top.at(s*(w*.5-r),0,-d*.5+r),H=3.6+seed%4
  if(!stage){
   m.facets('granite',grey,0,0,0,r,H,r*.96,10)
   m.facets('granite',grey,0,H-.53,0,r,.53,r*1.16,10)
   for(let i=2;i<10;i++)m.at(0,H,0,i*PI/5).box('granite',grey,0,0,r*.9,r*.45,1.1+.32*cos(i*5),.61)
  }
  if(stage===1)for(let i=0;i<5;i++)hole(m.at(0,H-2.45,0,i*PI*.4).at(0,0,r*.93),i+seed,stage)
 }else if(kind===2)sail(top.at(-.13*w,0,.1*d),w*.63,d*.74,3.8,stage)
 for(let i=0;i<4;i++){
  const side=i%2,len=side?d:w,z=(side?w:d)/2
  const a=top.at(0,0,0,i*PI/2).at(0,0,z-.34)
  if(kind===1&&side||kind===5&&!side||kind===4&&i!==2)continue
  const rise=kind===3?(i===2?5.6:3.1):kind===2&&i===1?4.3:kind===0?2.32:.87
  if(stage&&p.use==='outskirts')continue
  breach(a,len-(side?1.32:0),rise,.68,seed+i,stage)
 }
 if(kind===3||kind===0){
  const m=top.at(0,0,-d/2+.31)
  if(!stage)m.beam('oak',tar,[s*w*.31,0,0],[s*w*.44,6.81,.77],.24)
  if(stage===1){
   m.cord(run(10,t=>[s*w*(.43-.87*t),6.4*(1-t)-3*t*(1-t),.73+d*.56*t]),.057,rope,4)
   m.beam('oak',drift,[s*w*.45-1.53,6,.72],[s*w*.45+1.53,5.72,.72],.15)
   net(m.at(s*w*.45,5.81,.77),2.93,1.67,.34)
  }
 }
}

function threshold(b,p,l,stage){
 const {w,use,inside,room,hall,shop}=p,store=use==='warehouse',inn=use==='inn'
 const gap=inside?.door||(store?2.97:1.64),h=inside?2.61:store?2.97:2.43
 if(!inside)entry(b,0,.066,gap,h,stage,l.dye,store?null:p)
 const trade=shop?.kind||({scales:'trade',press:'book'}[hall?.kind]||hall?.kind)||(inn?'inn':use==='shop'?'trade':null)
 if(stage===1){
  for(const f of sides){
   const x=f*(gap/2+.29)
   b.beam('oak',tar,[x+.08*f,-.11,.203],[x,h+.56,.19],.34,.36)
   b.beam('oak',drift,[x,2.02,.22],[x,h+.5,1.06],.17)
  }
  b.box('oak',tar,0,h+.52,.54,gap+1.71,.21,1.51,.74,null,null,.37)
  if(room){
   const x=(w-.34)*(.5/max(2,floor(w/2.43))-.5)
   b.box('oak',tar,0,2.65,1.11,3.1,.55,.14)
   b.box('oak',tar,x,0,.14,1.42,2.47,.27)
   for(let i=-3;i<=3;i++)b.box('oak',i%2?drift:tar,x+i*.17,.05,.29,.164,2.32,.046)
   for(const y of [.31,2.08])b.box('brass',iron,x,y,.31,1.29,.12,.05)
   block(b,grey,x,2.4,.19,1.68,.39,.5,p.seed)
  }
  if(shop)emblem(b.at(0,2.94,1.201),trade)
  return
 }
 for(const f of sides){
  const x=f*(gap/2+.29)
  for(let j=0;j<4;j++)b.box('oak',rope,x+.014*f,2.16+.061*j,.19,.38,.054,.4)
  b.box('brass',iron,x+.066*f,.16,.19,.37,.21,.41)
  if(!store&&use!=='outskirts'){
   const u=f*(inn||use==='shop'?2.92:1.21)
   b.beam('oak',drift,[u,3.09,0],[u,3.18,.93],.11)
   float(b,u,3.14,.8,.24)
  }
 }
 if(use!=='outskirts')scutes(b,gap+1.69,h+.892)
 weed(b,-gap*.45,h+.46,1.306,.84,.66,p.seed)
 if(!trade)return
 const m=b.at(w*(shop?.39:.37),shop?4.08:3.95,.023)
 m.beam('oak',tar,[0,0,0],[0,.037,1.54],.14)
 for(const f of sides)m.cord([[0,0,.8+f*.37],[0,-.34,.8+f*.37]],.026,rope,4)
 const a=m.at(0,-.69,.8,PI/2)
 a.box('oak',l.dye,0,-.4,0,1.1,.8,.087)
 for(const f of sides){
  a.box('brass',verdigris,f*.469,-.46,0,.087,.92,.11)
  emblem(a.at(0,0,.045*f,f<0?PI:0),trade)
 }
}

export function house(b,p,l,stage){
 if(p.croft){
  for(const m of p.windows)for(const k of [1,2])hole(m.at(0,-.26,0),p.seed,k)
  hull(b,p.span,p.run,p.rise,l.roof,stage,false,p)
  return
 }
 const {w,d,floors,seed,inside,use}=p,rng=streetRandom(seed)
 const fh=2.83+.44*rng(),first=inside?.ceiling??fh+.39,base=min(-.12,(p.base??p.y)-p.y-.08)
 const h=first+(floors-1)*fh+.39,col=[0x657777,0x7d8179,0x58686a,grey][seed%4]
 const outer=use==='outskirts'
 ruin(b,p,l,h,stage)
 if(!stage){
  const y=inside?first:base
  b.box('granite',col,0,y,0,w,h-y,d,.47)
  return
 }
 threshold(b.at(0,0,d/2),p,l,stage)
 for(let i=0;i<4;i++){
  const len=i%2?d:w,z=(i%2?w:d)/2,m=b.at(0,0,0,i*PI/2).at(0,0,z)
  const gap=i?0:inside?.door||(use==='warehouse'?2.97:1.64)
  const open=p.room&&i%2&&p.room.endWall!==(i===1?1:-1)
  const n=max(2,floor(len/2.71)),step=(len-.82)/n
  if(stage===1){
   if(inside){
    if(!i)for(const f of sides)m.panel('granite',col,f*(len+gap)/4,base,.013,(len-gap)/2,first-base,.45)
    else wallSections(len,base,first,open,(x,y,w,h)=>m.panel('granite',col,x,y,.013,w,h,.48))
   }
   m.box('granite',grey,0,h-.48,.044,len+.37,.42,.35,.54)
   if(floors>1)m.box('oak',tar,0,first-.04,.102,len+.52,.22,.29)
   if(!outer||!i)for(const f of sides){
    const x=f*(len*.5-.27)
    m.beam('granite',grey,[x,base,.23],[x,h-.21,.025],.64,.47)
    m.box('granite',deep,x,base,.174,.74,.87-base,.61)
   }
  }
  if(stage===2&&(!outer||!i))weed(m,len*(.22*sin(seed+i)),h-.12,.215,len*.49,min(1.87,h-2.46),seed+i)
  if(outer&&i&&(stage===2||i!==2))continue
  for(let j=0;j<floors;j++)for(let a=0;a<n;a++){
   const k=seed+17*i+7*j+5*a,x=(a+.5-n/2)*step,y=j?first+(j-1)*fh:0
   if(!j&&(open||!i&&(abs(x)<gap*.5+1.16||p.room&&!a)))continue
   if((i||j)&&(k+a)%4===0)continue
   hole(m.at(x,y+.82+.16*cos(k),0),k,stage,!i&&!outer)
  }
  if(stage!==2)continue
  for(const f of sides){
   const x=f*(len*.5-.36)
   for(let j=0;j<3;j++)block(m,j?grey:deep,x,.79+j*.43,.24,.69+(j%2)*.27,.45,.45,j+i)
   weed(m,x,1.21,.484,.73,1.04,seed+i+f)
   if((seed+i+f)%3===0)block(m.at(x,.01,.49,f*.28),grey,0,0,0,.81,.38,.42,seed)
  }
  if(!outer&&!i){
   const span=(len-gap)/2-.66
   for(const f of sides)if(!p.room||f>0)stain(m.at(f*(len+gap)/4,0,0),span,seed+f)
  }
  if(!i&&w>7.1&&seed%3){
   const x=p.room?w*.31:-max(w*.31,gap*.5+1.28)
   anchor(m.at(x,0,.33),1.21)
  }
  if(i===1&&!open||!i&&!outer&&floors>1&&seed%4!==3){
   const W=len*(.29+.056*(seed%5)),y=h-.15
   m.box('oak',drift,0,y,.34,W+.42,.12,.14)
   for(const f of sides)m.box('oak',tar,f*W*.49,y-.15,.22,.16,.39,.61)
   net(m.at(0,y,.44),W,1.29+.23*(seed%4),.61)
  }
 }
}
