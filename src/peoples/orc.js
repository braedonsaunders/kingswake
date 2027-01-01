export {wall,gate,tower,monument} from './orcStockade.js'
import {sides,soot,oak,honey,iron} from '../portsMason.js'
import {entry} from '../portsStreet.js'
import {emblem} from '../portsIronwork.js'
import {streetRandom} from '../../shared/streets.js'
import {peoples} from '../../shared/peoples.js'
import {roof,courses,colours,char,ochre,hide,bone} from './orcTimber.js'

const {PI,min,max,abs,floor}=Math
export function livery({port}){
 const kiln=port.id==='kiln'
 return {port,...peoples.orc,roof:kiln?0x766242:0x55543a,tile:kiln?0x78372a:0x614237,
  rock:kiln?0x90705c:0x776458,rustic:true,carvedSigns:true}
}

function slit(b,w,open,stage){
 if(stage===1){
  b.panel('plain',0x181313,0,-.11,0,w+.24,.77)
  b.panel(open?'fire':'plain',open?0x9d521e:0x261f19,0,.04,.014,w,open?.32:.5,.4)
  b.box('oak',oak,0,-.12,.05,w+.38,.13,.27)
  b.box('oak',soot,0,.55,.04,w+.28,.17,.19)
 }else{
  for(const f of sides)b.box('oak',char,f*(w+.13)/2,-.1,.06,.15,.74,.19)
  const z=open?.36:.08,y=open?.32:.028
  b.beam('canvas',hide,[0,.6,.06],[0,y,z],w+.05,.06)
  b.box('oak',honey,0,y-.04,z,w+.13,.076,.07)
  if(open)for(const f of sides)b.beam('oak',char,[w*.39*f,-.02,.09],[w*.39*f,y,z],.049)
 }
}

function sign(b,trade,dye){
 b.box('oak',char,0,-.08,.67,.16,.18,1.52)
 b.beam('oak',oak,[0,.57,.04],[0,.04,1.06],.13)
 for(const f of sides)b.cord([[0,-.06,.8+f*.36],[0,-.41,.8+f*.36]],.024)
 const m=b.at(0,-.68,.8,PI/2)
 m.box('oak',dye,0,-.4,0,1.04,.8,.09)
 for(const f of sides){
  m.box('plain',iron,f*.39,-.44,0,.094,.89,.12)
  emblem(m.at(0,0,.051*f,f>0?0:PI),trade)
 }
}

function porch(b,p,l,stage){
 const {use,shop,w,room,hall}=p,inn=use==='inn',store=use==='warehouse'
 const door=p.inside?.door||(store?2.97:1.64),stall=shop||inn||use==='shop'
 if(!p.inside)entry(b,0,.19,door,store?2.97:2.43,stage,l.dye,store?null:p)
 if(stage===1){
  for(const f of sides){
   b.box('oak',char,f*(door/2+.19),-.07,.28,.35,2.98,.45)
   b.beam('oak',oak,[f*(door/2+.19),2.1,.3],[f*(door/2+.85),2.85,.34],.21)
  }
  b.box('oak',oak,0,store&&!hall?3:2.76,.32,door+1.98,.35,.51)
  if(room){
   const x=(w-.34)*(.5/max(2,floor(w/2.43))-.5)
   b.box('oak',soot,x,0,.23,1.5,2.54,.16)
   for(let i=-3;i<=3;i++)b.box('oak',i%2?oak:char,x+i*.17,.05,.32,.164,2.32,.042)
   for(const y of [.31,2.08])b.box('plain',iron,x,y,.332,1.23,.13,.033)
   b.box('oak',soot,0,2.68,1.126,2.82,.4,.089)
  }
  if(stall){
   const x=min(w/2-.57,2.38)
   b.box('oak',char,0,3.27,.56,2*x+.29,.18,1.43,.78,undefined,undefined,.48)
   for(const f of sides)b.beam('oak',oak,[f*x,2.26,.13],[f*x,3.16,1.17],.19)
  }
  if(shop)emblem(b.at(0,2.95,1.192),shop.kind)
  return
 }
 if(!store)for(const f of sides){
  const x=f*(stall?min(2.92,w/2-.41):1.21)
  b.beam('oak',char,[x,3.14,.05],[x,3.14,.88],.12)
  b.lamp(x,3.05,.8,1.2,{glow:1.82})
 }
 if(stall||hall)sign(b.at(w*(shop?.39:.37),shop?4.08:3.95,.023),
  shop?.kind||({scales:'trade',press:'book'}[hall?.kind]||hall?.kind)||(inn?'inn':'trade'),l.dye)
}

export function house(b,p,l,stage){
 const {w,d,use,floors,seed}=p,rng=streetRandom(seed)
 const floorH=2.83+.44*rng(),h=.82+floorH*floors,base=min(-.12,(p.base??p.y)-p.y-.08)
 const outer=use==='outskirts',store=use==='warehouse',inn=use==='inn'
 const form=(seed>>>8)%5,cross=store||form===1&&!inn,twin=w>11&&!store||form===4&&w>8.5&&!cross
 const n=twin?2:1,W=(cross?d:w)/n,D=cross?w:d
 const rise=W*[.53,.45,.68,.41,.57][form],skew=form===2?W*.12:0
 const smoke=!store&&(inn||rng()<.52),col=form===3?hide:rng()<.52?l.tile:l.roof
 for(let j=0;j<n;j++){
  const m=b.at(twin?(j-.5)*W:0,h,0,cross?PI/2:0)
  roof(m,W,D,rise*(j?.8:1),col,seed+j,stage,{skew,smoke:smoke&&!j?1:0,peak:form===3?.74:inn?1.31:1})
 }
 if(!stage){
  const sill=p.inside?.ceiling??.47
  if(!p.inside)b.box('stone',l.rock,0,base,0,w,sill-base,d,.41)
  b.box('oak',char,0,sill,0,w,h-sill,d)
  return
 }
 porch(b.at(0,0,d/2),p,l,stage)
 for(let i=0;i<4;i++){
  const len=i%2?d:w,z=(i%2?w:d)/2,m=b.at(0,0,0,i*PI/2).at(0,0,z)
  const bays=max(2,floor(len/2.86)),step=(len-.6)/bays
  const gap=i?0:p.inside?.door??(store?2.97:1.64)
  const through=p.room&&i%2&&p.room.endWall!==(i===1?1:-1)
  if(stage===1){
   const start=through?p.room.ceiling:.39
   courses(m.at(0,start,0),len,h-start,seed+i,gap,2.44)
   m.box('oak',char,0,h-.39,.28,len+.99,.45,.51)
   for(const f of sides)m.beam('oak',soot,[f*(len/2-.25),base,.15],[f*(len/2-.06),h,.41],.41,.44)
   for(let j=1;j<floors;j++)m.box('oak',char,0,j*floorH+.15,.21,len+.53,.31,.42)
  }
  for(let j=0;j<floors;j++)for(let k=0;k<bays;k++){
   const x=(k+.5-bays/2)*step,y=j*floorH,main=!i&&!j
   if(!j&&through||main&&(abs(x)<gap/2+1.08||!k&&p.room))continue
   const open=rng()<.39||main&&p.inside
   if(stage===2&&outer&&i)continue
   slit(m.at(x,y+1.19,.18+.23*(y+1.92)/h),min(1.37,step*.47),open,stage)
  }
  if(stage===1&&!i&&(inn||store||form===3)&&floors>1)
   for(const f of sides)colours(m.at(f*len*.36,h-.24,.57),1.04,min(3,h-4.12),l.dye)
 }
}
