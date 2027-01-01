import {sides,oak,honey,soot,iron} from '../portsMason.js'
import {entry,colours} from '../portsStreet.js'
import {windowBox,creeper} from '../portsGreens.js'
import {shopSign,emblem} from '../portsIronwork.js'
import {streetRandom} from '../../shared/streets.js'
import {roof,logs,heart,weathered,opening,candle} from './humanTimber.js'
export {gate,wall,tower,monument} from './humanKeep.js'

const {PI,sin,min,max,abs,floor,round}=Math
export function livery({port}){
 const [dye,trim]=colours[port.id]||colours.west
 const rich=['market','capital','abbey','fort'].includes(port.kind)
 return {port,dye,trim,rich,rock:rich?0xb1a08b:0x988b76,wash:rich?0xe0cba7:0xb99973,
  roof:0x625449,tile:0x756654,pitch:.57,carvedSigns:true,candle}
}

// Over the shop the whetted edge of the sign board is also the drip
// of the little roof. Its back and the door below belong to the room.
function porch(b,p,l,stage,form){
 const {w,shop,room,hall,use,inside}=p,barn=use==='warehouse',inn=use==='inn'
 const stall=shop||inn||use==='shop',door=inside?.door??(barn?2.97:1.64)
 const mark=shop?.kind||({scales:'trade',press:'book'}[hall?.kind]||hall?.kind)||(inn?'inn':'trade')
 if(!inside)entry(b,0,.18,door,barn?2.97:2.43,stage,barn?weathered:form%2?heart:oak,barn?null:p)
 if(stage===1){
  if(room){
   const x=(w-.34)*(.5/max(2,floor(w/2.43))-.5)
   b.box('oak',soot,x,0,.19,1.52,2.5,.22)
   for(let j=-3;j<=3;j++)b.box('oak',j%2?oak:weathered,x+j*.17,.04,.31,.162,2.21,.06)
   for(const y of [.37,1.97])b.box('plain',iron,x-.11,y,.34,1,.094,.033)
   b.box('oak',heart,x,2.26,.32,1.73,.22,.31)
  }
  const out=stall?1.13:.72,X=stall?min(2.35,w/2-.34):door*.5+.34,y=barn&&!hall?3.18:2.7
  for(const f of sides){
   b.box('oak',heart,f*(door/2+.17),0,.23,.235,y+.41,.31)
   b.beam('oak',weathered,[f*X,y-.71,.07],[f*X,y+.18,out],.156)
  }
  b.box('oak',heart,0,y+.18,out-.08,X*2+.52,.2,.19)
  b.box('oak',weathered,0,y+.56,out/2,X*2+.67,.135,out+.35,.71,null,null,.55)
  if(room)b.box('oak',heart,0,2.61,1.13,2.87,.67,.118)
  if(stall&&inside){
   emblem(b.at(0,2.946,1.196),mark)
   for(const f of sides){
    const u=room?1.21:1.84
    b.box('oak',l.dye,f*u*.59,2.914,1.198,u-.58,.067,.014)
    b.beam('oak',honey,[f*(u-.28),2.945,1.203],[f*u,3.09,1.203],.071,.025)
    b.beam('oak',honey,[f*(u-.28),2.945,1.203],[f*u,2.8,1.203],.071,.025)
   }
  }
  if(hall){
   b.box('oak',heart,0,2.61,out,1.37,.67,.22)
   emblem(b.at(0,2.94,out+.124),mark)
  }
 }else{
  if(!barn)for(const f of sides){
   const x=f*(stall?min(2.92,w/2-.41):1.21)
   b.box('oak',heart,x,3.05,.36,.114,.13,.84)
   candle(b,x,3.05,.67)
  }
  if(stall||hall)shopSign(b,w*(shop?.39:.37),shop?4.08:3.95,.023,l.dye,mark)
 }
}

function wattle(b,w){
 const n=round(w/.43),dx=w/n
 for(let i=0;i<=n;i++){
  const x=dx*(i-n/2)
  b.beam('oak',oak,[x,-.08,0],[x+.04,.82+.047*(i%3),0],.078)
  if(i===n)break
  for(let j=0;j<8;j++){
   const y=.046+.092*j,z=(i+j)%2?.073:-.073
   b.tube('oak',j%3?0x99704c:0x73533c,[[x+.02,y,z],[x+dx+.02,y,-z]],.044,4)
  }
 }
}

// The innkeeper dries linen above the door. On the warehouses the
// same joists carry the projecting sill of the loading hatch.
function gallery(b,w,y,store,stage){
 const reach=store?.85:1.32,n=store?2:4
 if(stage===1){
  const hatch=store?1.93:1.31
  b.box('oak',heart,0,y+.17,.167,hatch+.32,2.26,.28)
  for(let i=0;i<8;i++)b.panel('oak',i%2?weathered:oak,(i-3.5)*hatch/8,y+.19,.319,hatch/8-.012,2.04,.61)
  for(const f of sides)for(const v of [.49,1.88])b.box('plain',iron,f*hatch*.31,y+v,.33,hatch*.35,.084,.039)
  b.box('oak',weathered,0,y+2.23,.22,hatch+.47,.19,.36)
  b.box('oak',heart,0,y,reach/2,w+.24,.19,reach+.1)
  for(let i=0;i<=n;i++){
   const x=w*(i/n-.5)
   b.beam('oak',weathered,[x,y-.78,0],[x,y,reach-.04],.165)
   b.box('oak',oak,x,y-.18,reach/2,.16,.19,reach+.52)
   if(!store)b.box('oak',heart,x,y,reach,.142,1.19,.14)
  }
  if(store){
   b.box('oak',heart,0,y+2.39,1.07,.22,.23,2.41)
   b.beam('oak',weathered,[0,y+1.47,.11],[0,y+2.46,1.71],.134)
   b.cord([[0,y+2.39,2.04],[0,y+.94,2.04]],.032)
   b.put('coil',.47,y+.21,.47,0,.65)
  }else{
   b.box('oak',weathered,0,y+1.13,reach,w+.27,.134,.17)
   for(const f of sides)b.box('oak',weathered,f*w/2,y+1.13,reach/2,.16,.134,reach)
  }
 }else if(!store){
  for(let i=0;i<4;i++){
   const x=w*((i+.5)/4-.5)
   for(const f of sides)b.beam('oak',weathered,[x-f*w*.107,y+.19,reach+f*.031],[x+f*w*.107,y+1.17,reach+f*.031],.084)
  }
  for(const f of sides){
   const x=f*w*.31,wide=f<0?1.24:.71,col=f<0?0xb7a38b:0x886148
   const fold=(i,t)=>[x+wide*(i/12-.5)+.04*t*sin(i),y+1.27-t*(.83+.13*f+.049*sin(i*.63)),reach+.13+.024*sin(i*1.86)*(1+t)]
   const hem=(j,t)=>{const a=fold(j,t);a[2]+=.013;return a}
   for(let j=0;j<12;j++){
    const a=fold(j,0),c=fold(j+1,0)
    b.face('canvas',col,fold(j,1),fold(j+1,1),c,a,.73)
    b.face('canvas',col,a,c,[c[0],c[1],reach-.14],[a[0],a[1],reach-.14])
    b.face('canvas',0x7e493a,hem(j,.87),hem(j+1,.87),hem(j+1,.82),hem(j,.82))
   }
  }
 }
}

function frame(m,w,h,n,form,stage,front){
 const span=(w-.22)/n
 if(stage===1){
  m.box('oak',heart,0,h-.245,.044,w+.25,.27,.27)
  m.box('oak',heart,0,-.095,.053,w+.27,.21,.31)
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*span
   m.box('oak',heart,x,0,.05,.19,h,.215)
   if(i===n)break
   // Keep the bay centre free for the shutters. The knees meet a
   // different rail upstairs, where the jetty carries less weight.
   const f=i<n/2?1:-1,u=x+(f<0?span:0)
   const brace=(x,y,a,v,w=.154)=>m.beam('oak',heart,[x,y,.069],[a,v,.069],w,.16)
   if(form===0||form===4){
    for(const s of sides){
     const a=x+span*(1+s)/2
     if(!form)brace(a,h-.92,a-s*.69,h-.16)
     else brace(a,.14,a-s*.78,.87)
    }
    if(form)m.box('oak',heart,x+span/2,.84,.066,span,.125,.164)
   }else if(form===1){
    if(i===0||i===n-1)brace(u,.12,u+f*span*.29,h-.18,.21)
   }else if(form===2){
    for(const s of sides)m.box('oak',heart,x+span*(.5+s*.34),0,.066,.13,h,.153)
   }else if(form===3){
    if(i===0||i===n-1)for(const s of sides)brace(u,h*.5,u+f*span*.29,h*.5+s*(h*.5-.14))
   }else{
    m.box('oak',heart,x+span/2,.81,.06,span,.138,.17)
    for(const s of sides)brace(x+span*.5,.1,x+span*(.5+s*.31),.81,.124)
   }
  }
 }else if(front){
  for(let i=0;i<=2*n;i++){
   const x=(i-n)*span/2
   m.box('oak',weathered,x,-.19,.045,.146,.22,.5)
   if(i%2===0)m.beam('oak',heart,[x,-.83,-.42],[x,-.12,.153],.146)
  }
 }
}

export function house(b,p,l,stage){
 if(p.croft){
  for(const m of p.windows)for(const k of [1,2])opening(m,.65,.72,false,false,p.seed%3===1,weathered,k,true)
  const {span,run,rise,seed,col}=p
  roof(b,span,run,rise,col,seed,stage,{thatch:true,wall:p.soup?0xead6ac:p.wood,plaster:p.soup,cells:p})
  return
 }
 const {w,d,use,inside,floors,seed}=p,rng=streetRandom(seed)
 const fh=2.83+.44*rng(),Y=inside?.ceiling??fh+.27,h=Y+(floors-1)*fh
 const outer=use==='outskirts',barn=use==='warehouse',form=(seed>>>7)%8
 const rich=l.rich&&!outer,daub=rich||!!p.hall||!barn&&(form===3||form===5||form===7||!!p.shop)
 const jet=daub&&floors>1?.31+.17*rng():0
 const wash=[l.wash,0xccac7d,0xdda876,0xc3b8a0,0xe2cba9,0xb77e58][seed%6]
 const foot=min(-.12,(p.base??p.y)-p.y-.08),gap=inside?.door??(barn?2.97:1.64)
 const stone=rich||p.hall,base=stone?Y:.53
 const thatch=!rich&&!barn&&form%3!==0,cross=barn||form===2||form===5
 const pair=!cross&&w>8.5&&(form===4||form===7||w>11.5)
 const W=((cross?d:w)+2*jet)/(pair?2:1),D=(cross?w:d)+2*jet
 const rise=min(8.2,W*[.49,.62,.58,.56,.76,.51,.58,.69][form])
 const lean=form===1||form===6?W*.097:0
 const col=thatch?[0x92815e,0x827454,0x9e805a,0x72694f][seed%4]:[l.roof,l.tile,0x64564a,0x67493a,0x55534c][seed%5]
 const smoke=use==='inn'||rng()<.52
 for(const f of pair?sides:[0]){
  const m=b.at(f*W/2,h,0,cross?PI/2:0)
  roof(m,W,D,rise*(f>0?.82:1),col,seed,stage,{thatch,lean,plaster:daub,wall:daub?wash:weathered,smoke,stack:!barn&&f<=0})
 }
 if(!stage){
  if(!inside)b.box('granite',l.rock,0,foot,0,w,base-foot,d,.52)
  if(!stone&&!inside)b.box('oak',heart,0,base,0,w,Y-base,d)
  if(floors>1)b.box(daub?'lime':'oak',daub?wash:heart,0,Y,0,w+2*jet,h-Y,d+2*jet,.68)
  return
 }
 porch(b.at(0,0,d/2),p,l,stage,form)
 if(floors>1&&(p.room||barn))gallery(b.at(0,0,d/2+jet),barn?2.27:w*.52,Y,barn,stage)
 for(let k=0;k<4;k++){
  const len=k%2?d:w,z=(k%2?w:d)/2,m=b.at(0,0,0,k*PI/2).at(0,0,z)
  const through=p.room&&k%2&&p.room.endWall!==(k===1?1:-1)
  const close=!k||!outer&&k!==2
  if(stage===1){
   if(through&&!daub&&floors>1)logs(m.at(0,Y,0),len,h-Y,seed+k,0,form%2,k)
   if(!stone&&!through)logs(m.at(0,base,0),len,(daub?Y:h)-base,seed+k,k?0:gap,form%2,k)
   m.box('oak',heart,0,Y-.25,.08,len+.4,.28,.32)
   for(const f of sides){
    const x=f*(len/2-.14)
    if(stone)m.box('granite',l.rock,x,foot,.032,.48,Y-foot,.29)
    else m.box('oak',heart,x,.41,.12,.23,Y-.39,.24)
    if(through){
     m.box('oak',weathered,f*1.33,.92,.05,1.47,.12,.29)
     m.box('oak',heart,f*1.33,2.43,.06,1.46,.16,.26)
    }
   }
  }
  for(let j=0;j<floors;j++){
   const width=len+(j?2*jet:0),n=max(2,floor(width/2.62)),step=(width-.22)/n
   const y=j?Y+(j-1)*fh:0,v=j?jet:0
   if(j&&daub)frame(m.at(0,y,v),width,fh,n,((seed>>>12)+j*3)%6,stage,!k)
   if(!j&&through)continue
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step,main=!j&&!k
    if(main&&(abs(x)<gap/2+1.05||!i&&p.room))continue
    if(!k&&(barn||p.room)&&j===1&&abs(x)<1.06)continue
    if(!main&&((i+k+j+form)%4===0||outer&&k===2&&i)){
     if(daub&&j&&stage===1){
      const f=(j+i)%2?1:-1
      m.beam('oak',heart,[x-f*step*.46,y+.12,v+.047],[x+f*step*.46,y+fh-.17,v+.047],.142,.153)
      if(form%3===1)m.beam('oak',weathered,[x+f*step*.46,y+.12,v+.058],[x-f*step*.46,y+fh-.17,v+.058],.133,.152)
      else for(const s of sides)m.box('oak',weathered,x+s*step*.163,y+.08,v+.033,.092,fh-.27,.117)
     }
     continue
    }
    const shut=rng()<.26&&!main,lit=rng()<.44||main&&inside
    const tall=rich&&j,win=tall?1.31:daub?1.02:.82
    if(!k&&!outer&&j===1&&!barn&&!p.room&&stage===2&&(i+form)%3===0)
     windowBox(m.at(x,y+.39,v+.29),streetRandom(seed+i),l,1.45)
    opening(m.at(x,y+(j?.81:1.13),v+(j&&daub?.021:stone?.039:.187)),tall?1.05:.88,win,lit,rich,shut,form%2?weathered:l.dye,stage,close&&!j||!k&&!outer)
   }
  }
  if(stage===2&&!outer&&!k&&form%3&&len>gap+4.12)creeper(m,streetRandom(seed),-len/2,-len/2+1.24,Y+.4,.23)
  if(stage===2&&outer&&!k&&form%2===0)wattle(m.at(len*.29,0,.49),len*.32)
 }
}
