import {sides} from '../portsMason.js'
import {lathe,band} from '../timbers.js'
import {entry} from '../portsStreet.js'
import {emblem} from '../portsIronwork.js'
import {wallSections} from '../portsInnLooks.js'
import {streetRandom} from '../../shared/streets.js'
import {peoples} from '../../shared/peoples.js'
import {hump,eye,root,willow,straw,peat,run,shell} from './veskReed.js'
export {gate,wall,tower,monument} from './veskHold.js'

const {PI,min,max,sin,cos,floor,abs}=Math

export function livery({port}){
 return {port,dye:peoples.vesk.dye,trim:peoples.vesk.trim,roof:0x99804e,tile:0x656753,rock:0x827963,
  wash:0xc9ae83,accent:willow,rustic:true,carvedSigns:true}
}

// The green fork grows through the lashings. The buttress roots go
// down either side of the sleeper, well clear of the sill.
function post(b,h,base,f,stage){
 if(stage===1){
  b.tube('oak',root,[[0,base,.14],[f*.18,.61,.19],[0,h*.54,.14],[-f*.08,h-.66,.29],[f*.06,h-.16,.26]],t=>.156+.11*(1-t)**3,6)
  b.tube('oak',root,[[0,h*.47,.16],[-f*.26,h-.85,.24],[-f*1.05,h-.18,.39]],t=>.153-.075*t,5)
 }else{
  for(const k of sides){
   b.tube('oak',k===f?willow:root,[[k*.62,base,.29],[k*.34,.31,.24],[k*.15,.89,.29],[k*.1,h*.61,.23],[-k*.38,h-.38,.29]],t=>.046+.088*(1-t),5)
  }
  for(const y of [.65,.76])b.facets('hemp',straw,f*.145,y,.19,.247,.084,.242,7,false)
 }
}

function tradeSign(b,kind,dye){
 b.tube('oak',root,[[0,-.31,-.09],[0,.02,.38],[0,.04,1.16],[0,.19,1.43]],t=>.095-.059*t,6)
 const m=b.at(0,-.77,.8,PI/2)
 const pt=i=>[.51*cos(PI*i/6),.46*sin(PI*i/6),0]
 for(const f of sides){
  m.cord([[.29*f,.81,0],[.29*f,.25,0]],.018)
  const side=m.at(0,0,.057*f,f<0?PI:0)
  for(let i=0;i<12;i++)side.face('oak',dye,pt(i),pt(i+1),[0,0,0])
  emblem(side,kind)
 }
 m.tube('oak',willow,run(12,t=>[.49*cos(2*PI*t),.45*sin(2*PI*t),0]),.074,5)
}

function mouth(b,p,l,stage){
 const {inside,shop,hall,room,use,w}=p,store=use==='warehouse'&&!inside,inn=use==='inn'
 const door=inside?.door||(store?2.97:1.64),r=door/2+.27,H=store?3.32:2.86
 const trade=shop?.kind||(hall?{scales:'trade',press:'book'}[hall.kind]||hall.kind:inn?'inn':use==='shop'?['cloth','book','trade'][p.seed%3]:null)
 if(!inside)entry(b,0,.074,door,store?2.97:2.43,stage,l.dye,store?null:p)
 if(stage===1){
  if(hall)b.box('oak',peat,0,2.51,.18,2.59,.32,.15)
  if(room){
   const x=(w-.34)*(.5/max(2,floor(w/2.43))-.5)
   b.box('oak',root,x,0,.19,1.36,2.35,.28)
   for(let i=-3;i<=3;i++)b.panel('oak',i%2?willow:root,x+i*.161,.08,.339,.151,2.11)
   for(const y of [.39,2])b.box('oak',peat,x,y,.35,1.23,.11,.082)
   b.box('oak',peat,0,2.66,1.1,2.86,.43,.15)
  }
  if(shop||room){
   for(const f of sides){
    const x=f*min(1.48,r*.97)
    b.tube('oak',root,[[x,2.33,.14],[x,3.02,.72],[x,3.31,1.12]],.091,5)
    b.box('oak',willow,0,(shop?2.94:2.87)+f*(shop?.34:.23),1.138,shop?min(w-.41,4.51):3,.072,.13)
   }
   if(shop){
    emblem(b.at(0,2.945,1.197),shop.kind)
    const r=min(w-.5,4.4)/2
    for(const f of sides){
     b.box('oak',willow,f*(r-.073),2.59,1.18,.14,.701,.077)
     for(let j=0;j<3;j++){
      const x=f*(r-.32-j*.16)
      b.beam('oak',j===1?l.trim:willow,[x,2.74,1.199],[x-f*.17,2.95,1.199],.061,.016)
      b.beam('oak',j===1?l.trim:willow,[x,3.15,1.199],[x-f*.17,2.95,1.199],.061,.016)
     }
    }
   }
  }
 }else{
  if(trade)tradeSign(b.at(w*(shop?.39:.37),shop?4.08:3.95,.023),trade,l.dye)
  if(use!=='warehouse'&&(use!=='outskirts'||(p.seed>>>3)%5<3))for(const f of sides){
   const x=f*(shop||inn||use==='shop'?min(2.92,w/2-.41):1.21)
   b.tube('oak',willow,[[x,2.62,0],[x,3.12,.41],[x,3.14,.91]],.063,5)
   b.lamp(x,3.05,.8,1.2,{glow:1.82})
  }
 }
 for(const f of sides){
  const z=hall?.08:.37
  const path=[[f*(door/2+.24),-.012,z],[f*r,.74,z+.043],[f*r*1.03,1.66,z],[f*r*.94,H-.56,z+.046],[f*r*.66,H-.118,z],[f*r*.31,H+.086,z],[0,H+.11,z]]
  if(stage===1)b.tube('oak',root,path,t=>.24-.071*t,8)
  else{
   b.tube('oak',willow,path.map(([x,y,z])=>[x,y,z+.154]),.071,6)
   for(const y of [.66,.76,1.74])b.facets('hemp',straw,f*r,y,z+.033,.251,.077,.253,8,false)
  }
 }
}

// A funnel of withies turns back into the mouth of the trap.
function trap(b){
 const shape=[[.27,.02],[.43,.19],[.46,.46],[.29,.91],[.19,1.01],[.13,.69]]
 for(let i=0;i<13;i++){
  const a=i*2*PI/13
  b.tube('oak',willow,shape.map(([r,y])=>[sin(a)*r,y,cos(a)*r]),.021,3)
 }
 for(const [r,y] of shape)b.facets('oak',straw,0,y,0,r+.024,.043,r+.026,13,false)
 for(let j=0;j<4;j++)b.facets('oak',j%2?root:willow,0,.51+j*.089,0,.455-j*.031,.037,.44-j*.031,13,false)
}

function clutch(b){
 lathe(b,'oak',0x97723f,0,0,0,[[.59,0],[.58,.24],[.44,.39],[.29,.41],[.01,.29]],12)
 for(let i=0;i<9;i++){
  const a=2.4*i,r=i<3?.118:.41,x=r*sin(a),z=r*cos(a)
  if(i<3)b.facets('lime',0xead6a5,x,.31,z,.105,.18,.067,7)
  else b.facets('rock',0x85624a,x,.36,z,.128,.086,.095,6)
 }
}

function drying(b,skin,rng){
 for(const f of sides)b.beam('oak',root,[f*.71,0,.37],[f*.76,2.27,.06],.09)
 for(const y of [.23,2.08])b.beam('oak',willow,[-.88,y,.45-.14*y],[.91,y,.45-.14*y],.086)
 if(skin){
  const rim=[[-.51,.41],[0,.54],[.6,.44],[.42,1.16],[.61,1.8],[.24,1.69],[.1,1.97],[-.23,1.9],[-.31,1.68],[-.6,1.81],[-.43,1]]
  const pt=([x,y])=>[x,y,.45-.14*y]
  for(let i=0;i<rim.length;i++){
   const [x,y]=rim[i]
   b.face('canvas',0xb68958,pt(rim[i]),pt(rim[(i+1)%rim.length]),[0,1.14,.42],null,.71)
   b.cord([pt(rim[i]),pt(y<.6?[x,.23]:y>1.45?[x,2.08]:[Math.sign(x)*.73,y])],.013,straw,3)
  }
 }else for(let j=-3;j<=3;j++){
  const x=j*.194,h=.89+rng()*.55,a=rng()*6
  b.cord([[x,2.13,.176],[x,1.89,.24]],.016,straw,4)
  b.tube('oak',j%2?0x584333:0x43382d,run(6,t=>[x+.061*sin(a+t*7)*t,1.96-t*h,.24+t*.17]),t=>.004+.074*(1-t*t),5)
 }
}

// The boards over the inn door project on the tips of the joists.
// A single rope passes round each stake on its way along the gallery.
function walk(b,w,stage){
 const n=2*floor(w/3.72)+1,step=(w-.94)/n
 if(stage===1)b.box('boardwood',willow,0,-.16,.63,w-.35,.18,1.32)
 for(let i=0;i<=n;i++){
  const x=step*(i-n/2)
  if(stage===1){
   b.beam('oak',root,[x,-.26,0],[x,-.26,1.53],.18)
   b.beam('oak',willow,[x,-.42,1.2],[x+.048,1.28,1.25],.124)
   if(abs(x)>1.7)b.beam('oak',root,[x,-1.24,.06],[x,-.26,1.1],.17)
   if(i<n)for(const y of [.54,1.09])b.cord(run(5,t=>[x+step*t,y-.158*sin(t*PI),1.24]),.029,straw,4)
  }else for(const y of [.46,.57,1.01,1.12])b.facets('hemp',straw,x+.041,y,1.24,.099,.087,.099,6,false)
 }
}

function roof(b,p,l,h,style,stage){
 const {seed,w,d,room}=p,outer=p.use==='outskirts',rng=streetRandom(seed+673),stone=style===0||style===3
 const col=stone?l.tile:rng()<.45?l.roof:0x9b854e
 const rise=min(w,d)*[.38,.83,.51,.47,.62,.41][style]
 const skew=style===1?w*.17:style===4?-w*.16:0
 const top=style===5&&!outer||room
 hump(b.at(0,h,0),w,d,rise,col,seed,stage,{stone,skew,outer,drop:style===2?1.65:1.12})
 const x=top?-w*.13:skew,z=top?-.24:0
 let y=h+rise
 if(top){
  const W=w*.54,D=d*.56,R=min(W,D)*.72
  if(!stage)daub(b.at(x,0,z),W,D,y-1.42,y+1.23,l.wash)
  else eye(b.at(x,y+.32,z+D/2+.019),.43,true,stage,true)
  hump(b.at(x,y+1.23,z),W,D,R,l.roof,seed+62,stage,{small:true,drop:.42})
  y+=1.23+R
 }
 if(!stage&&p.use!=='mill'&&(style!==0||top)){
  b.facets('rock',l.rock,x,y-.47,z,.57,1.26,.36,8,false)
  b.facets('oak',peat,x,y+.74,z,.44,.23,.49,8)
  if(p.use==='inn'||rng()<.62)b.effect('smoke',x,y+.99,z,.71)
 }
}

// The corners of the mould are bent withies. They stop at the
// doorposts of an occupied room, whose walls come from the survey.
function daub(b,w,d,base,h,clay){
 const r=min(1.34,w*.19,d*.19)
 for(let i=0;i<4;i++){
  const m=b.at(0,0,0,i*PI/2),X=(i%2?d:w)/2,Z=(i%2?w:d)/2
  m.panel('lime',clay,0,base,Z,2*(X-r),h-base,.47)
  band(m,'lime',4,(j,e)=>{
   const a=PI*j/8,s=sin(a),c=cos(a)
   return [[X-r+r*s,e?h:base,Z-r+r*c],[s,0,c],j*r*.1,e*(h-base)*.25,clay,e?1:.47]
  })
 }
}

// Rows of split cane pass in and out around the same uprights.
function wattle(b,w){
 const n=2*max(2,floor(w/.65))
 for(let i=0;i<n;i++){
  const x=w*(i/n-.5),u=x+w/n
  b.panel('oak',root,x,.39,.153,.076,.62)
  for(let j=0;j<5;j++){
   const y=.44+j*.104,z=(i+j)%2?.182:.089
   b.face('oak',j%2?willow:0x846443,[x,y,z],[u,y,.271-z],[u,y+.091,.263-z],[x,y+.091,z-.011],.55)
  }
 }
}

export function house(b,p,l,stage){
 if(p.croft){
  for(const m of p.windows)for(const k of [1,2])eye(m.at(0,.26,0),.32,false,k)
  hump(b,p.span,p.run,p.rise,l.roof,p.seed,stage,{small:true,drop:.39,skew:.38,cells:p})
  return
 }
 const {w,d,seed,use,inside,floors}=p,rng=streetRandom(seed),fh=2.83+.44*rng(),Y=inside?.ceiling??fh+.39
 const h=Y+(floors-1)*fh+.84,base=min(-.12,(p.base??p.y)-p.y-.08),outer=use==='outskirts'
 const style=p.room?5:p.shop?.kind==='cloth'?1:p.hall?0:use==='inn'&&!p.shop?3:seed%6
 const clay=[0xc5a879,0xb68b56,0xd1b888,0xaa875e,0xb39d6f,0xd7b378][style]
 roof(b,p,l,h,style,stage)
 if(!stage){
  if(inside)b.box('lime',clay,0,Y,0,w,h-Y,d,.46)
  else daub(b,w,d,base,h,clay)
  return
 }
 mouth(b.at(0,0,d/2),p,l,stage)
 for(let i=0;i<4;i++){
  const len=i%2?d:w,m=b.at(0,0,0,i*PI/2).at(0,0,(i%2?w:d)/2)
  const gap=i?0:inside?.door??(use==='warehouse'?2.97:1.64)
  const open=p.room&&i%2&&p.room.endWall!==(i===1?1:-1)
  if(stage===1){
   if(inside){
    if(i)wallSections(len,0,Y,open,(x,y,w,h)=>m.panel('lime',clay,x,y,.014,w,h,.58))
    else for(const f of sides)m.panel('lime',clay,f*(len+gap)/4,0,.014,(len-gap)/2,Y,.58)
   }
   for(const f of gap?sides:[0]){
    const edge=inside?0:min(1.34,w*.19,d*.19)*.53,x=f*(len+gap-2*edge)/4,W=f?(len-gap)/2-edge:len-edge*2
    if(outer&&i){
     m.panel('oak',peat,x,base,.05,W,.36-base,.61)
     m.panel('oak',willow,x,.32,.063,W,.12)
    }else{
     m.box('oak',peat,x,base,.024,W,.36-base,.25)
     m.box('oak',willow,x,.32,.08,W,.12,.24)
    }
   }
   if(floors>1)m.box('oak',root,0,Y-.21,.082,inside?len+.31:len-1.32,.28,.26)
  }
  if(stage===2&&!i&&len>6.3)for(const f of sides){
   if(f<0&&p.room)continue
   const u=gap/2+.28,v=len/2-(inside?.74:1.14)
   wattle(m.at(f*(u+v)/2,0,0),v-u)
  }
  if(!i||stage===1&&!outer)for(const f of sides)post(m.at(f*(len/2-(inside?.39:.79)),0,0),h-(style===2?.89:.42),base,f,stage)
  if(!outer&&len>6.1&&!open&&(stage===1||!i)){
   const n=2*max(1,floor(len/5.72))
   for(let j=1;j<n;j++){
    const x=len*(j/n-.5)
    if(!i&&abs(x)<gap*.5+.57)continue
    if(stage===1){
     const f=j%2?1:-1
     m.tube('oak',root,[[x-.41*f,base,.36],[x,.72,.24],[x+.22*f,h*.51,.22],[x-.11*f,h-.92,.35],[x,h-.46,.38]],t=>.21-.061*t,6)
     for(const k of sides)m.tube('oak',willow,[[x,h*.46,.19],[x+.32*k,h-1.42,.27],[x+k*.64,h-.94,.45],[x+k*1.31,h-.51,.49]],t=>.133-.058*t,5)
    }else for(const k of sides)m.tube('oak',willow,[[x+.72*k,base,.31],[x+.26*k,.49,.34],[x+.11*k,1.21,.33],[x,h*.5,.34]],.071,5)
   }
  }
  if(outer&&i===2&&stage===1)for(const f of sides)m.beam('oak',root,[f*(len/2-.84),base,.04],[f*(len/2-.98),h-.66,.18],.28)
  const work=i===1&&!open&&(!outer||style===2)
  if(work&&stage===2)drying(m.at(0,0,.13),seed%2,rng)
  for(let j=0;j<floors;j++){
   if(!j&&open)continue
   const n=!j&&!i?2:len>6.1&&!outer?2*max(1,floor(len/5.72)):max(1,floor(len/2.86))
   for(let k=0;k<n;k++){
    const x=!j&&!i?(k?1:-1)*(len>11?len*.362:(len+gap)*.25):len*((k+.5)/n-.5)
    const y=(j?Y+(j-1)*fh:0)+1.62+.12*sin(k*3+seed)
    if(j&&!i&&p.room&&k===floor(n/2)-1)continue
    if(!j&&(work&&abs(x)<1.47||!i&&(abs(x)<gap/2+.95||!k&&p.room)))continue
    if(!inside&&len/2-abs(x)<1.27)continue
    if(outer&&i&&(stage===2||k%2||j)||stage===2&&i===2)continue
    eye(m.at(x,y,.022),.34+.057*((k+style)%3),!i&&!j&&inside||(k+i+j+seed)%3===1,stage)
   }
  }
 }
 if(p.room){
  walk(b.at(0,Y,d/2),w,stage)
  const m=b.at(-w*.11,Y,d/2+.035)
  if(stage===1){
   m.box('oak',peat,0,0,.02,1.36,2.43,.13)
   m.tube('oak',willow,[[-.66,0,.11],[-.74,1.61,.11],[-.61,2.31,.11],[0,2.58,.13],[.61,2.31,.11],[.74,1.61,.11],[.66,0,.11]],.1,6)
   for(let i=-3;i<=3;i++)m.panel('oak',i%2?root:willow,.165*i,.01,.094,.16,2.26)
   for(const y of [.42,1.97])m.box('oak',root,0,y,.114,1.32,.11,.082)
  }
 }
 if(p.hall)for(const k of sides){
  const a=b.at(k*w*.292,Y+.81,d/2-.034)
  hump(a,w*.29,1.18,1.51,l.roof,seed+k,stage===1?0:2,{drop:.35,small:true,hood:true})
 }
 if(stage===2&&w>6&&!outer){
  const m=b.at(-w*.31,0,d/2+.54)
  if(p.hall||p.room)trap(m)
  else if(style%2)clutch(m)
 }
 if(stage===2&&!outer&&w>6.3)shell(b.at(w*.33,.87,d/2+.17),.42)
}
