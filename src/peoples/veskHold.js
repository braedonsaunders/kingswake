import {tau,sides} from '../portsMason.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {greatHall} from '../../shared/greatHalls.js'
import {streetRandom} from '../../shared/streets.js'
import {lathe} from '../timbers.js'
import {hump,eye,root,willow,straw,peat,run,shell} from './veskReed.js'

const {sin,cos,PI,min,ceil}=Math
const bone=0xd6be8a,ivory=0xf3daa6,glow=0x417b70

function hurdle(b,w,h,seed,stage){
 const rng=streetRandom(seed),n=ceil(w/.39),dx=w/n
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*dx,y=h+.57*rng(),z=.39+.21*rng(),r=dx*.55
  if(stage===1){
   b.tube('oak',i%2?root:willow,[[x,-.24,0],[x,y,z]],r,6)
   b.tube('oak',straw,[[x,y,z],[x,y+.62+rng()*.63,z+.19]],t=>r*(1-.99*t),6)
  }
 }
 if(stage===2)for(const y of [.6,h-.51])for(let j=0;j<3;j++){
  b.tube('oak',j%2?root:willow,run(n+1,t=>[w*(t-.5),y+.112*j,.52*y/h+.23*cos(t*(n+1)*PI+j*PI)]),.063,4)
 }
}

export function wall(b,p,l,stage){
 const {w,d,h}=p
 if(!stage)b.box('oak',peat,0,-.24,0,w,h-.03,d)
 else for(const f of sides)hurdle(b.at(0,0,f*(d/2-.17),f<0?PI:0),w,h,p.seed,stage)
}

export function gate(b,p,l,stage){
 const {h,w,opening}=p,k=opening/2,s=w/2-k,y=h-(p.style==='timber'?.74:p.style==='castle'?2.19:.77)
 if(!stage){
  b.box('oak',root,0,y-.61,0,w,1.27,3.53)
  b.box('oak',peat,0,y-.54,1.84,4.74,1.09,.43)
  // A broad nasal bone overhangs the teeth. The two hollows end at
  // a thin ridge of bone where the snout comes down over the name.
  const rings=[[1.68,1.32,1.8,-.73],[1.51,1.37,1.93,.82],[1.17,.99,1.68,1.93],[.91,.65,1.43,2.79],[.72,.46,1.31,3.09]]
  const pt=([w,r,v,z],i)=>[w*cos(i*PI/6),y+v+r*sin(i*PI/6),z]
  for(let i=0;i<12;i++){
   for(let j=1;j<rings.length;j++){
    const u=rings[j-1],v=rings[j]
    b.face('lime',bone,pt(u,i),pt(u,i+1),pt(v,i+1),pt(v,i),.83)
   }
   b.face('lime',bone,pt(rings[4],i),pt(rings[4],i+1),[0,y+1.37,3.22])
   b.face('lime',bone,pt(rings[0],i+1),pt(rings[0],i),[0,y+1.82,-1.13])
  }
  b.tube('lime',bone,[[-2.64,y+.79,1.93],[0,y+.94,2.06],[2.64,y+.79,1.93]],.31,8)
 }else if(stage===1){
  noticeBoard(b,p)
  for(const f of sides)b.box('oak',willow,0,y+f*.57,1.95,5.08,.12,.31)
 }
 for(const f of sides){
  const wing=b.at(f*(k+s/2),0,0)
  if(!stage){
   const x=f*2.48
   b.tube('lime',bone,[[x,y-.21,1.7],[x*1.41,y+1.06,1.08],[x*1.16,y+2.61,.87],[x*.43,y+2.94,.94],[0,y+2.56,1.22]],.52,8)
   b.tube('lime',bone,[[x*.87,y+2.4,.74],[x*1.24,y+2.83,.8],[x*1.63,y+3.39,.69],[x*1.86,y+4.08,.17]],t=>.56*(1-t)+.015,8)
   wing.box('oak',peat,0,-.17,0,s,y+.61,3.4,.46)
   b.tube('lime',bone,[[f*(k+.58),.47,1.33],[f*(k+.72),y*.59,1.49],[f*(k+.45),y-.47,1.72],[f*(k+.16),y+.54,1.64],[f*1.39,y+.91,1.77],[0,y+1.01,1.9]],t=>.34+.21*sin(t*PI),9)
   b.tube('lime',ivory,[[f*2.54,y-.48,2.04],[f*2.37,y-1.37,2.22],[f*2.14,y-2.05,2.18],[f*1.81,y-2.71,1.89]],t=>.287*(1-t)+.007,9)
  }else{
   hurdle(wing.at(0,0,-1.59,PI),s,y+.71,p.seed,stage)
   hurdle(wing.at(0,0,1.19),s,y+.71,p.seed,stage)
   if(stage===1){
    const socket=run(13,t=>[f*(2.06+1.16*cos(t*tau)),y+1.9+.82*sin(t*tau)+.36*cos(t*tau),2.19-.29*cos(t*tau)])
    const rim=socket.map(([x,v,z])=>[x*.72+.57*f,v*.7+(y+1.9)*.3,z-.14])
    b.tube('lime',bone,socket,t=>.22+.072*sin(t*tau),8)
    for(let j=0;j<13;j++){
     const a=f>0?j:j+1,c=f>0?j+1:j
     b.face('lime',0x907853,socket[a],socket[c],rim[c],rim[a])
     b.face('plain',0x211b15,rim[a],rim[c],[2.06*f,y+1.9,1.88])
    }
    const nostril=run(9,t=>[.35*f+.15*cos(t*tau)+.045*f*sin(t*tau),y+1.34+.28*sin(t*tau),3.196])
    for(let j=0;j<9;j++)b.face('plain',0x251913,nostril[j],nostril[j+1],[.35*f,y+1.34,3.23])
    b.tube('lime',bone,nostril,.067,5)
    for(let i=0;i<5;i++){
     const x=f*(.21+i*.429),L=.39+.09*i
     b.tube('lime',ivory,[[x,y-.52,1.85],[x*.97,y-.48-L*.62,1.94],[x*.91,y-.49-L,1.84]],t=>.166*(1-t)+.006,6)
    }
    for(let j=0;j<3;j++){
     const x=f*(k+.47),Y=2.26+.36*j
     b.tube('lime',bone,[[x,Y,1.69],[x-f*.41,Y+.32,2.01],[x-f*.61,Y+.87,2.05]],t=>.223*(1-t)+.006,6)
    }
    b.tube('lime',bone,[[0,y+.76,2.11],[f*1.42,y+1.01,2.19],[f*2.38,y+.94,1.98],[f*3.41,y+1.36,1.85],[f*(k+.59),y-.45,1.84]],.334,8)
    for(const z of [-1.38,1.36])b.tube('oak',willow,[[f*(k+.2),0,z],[f*(k+.24),y-2,z],[f*(k-.76),y-.39,z]],.24,7)
   }else shell(wing.at(0,3.46,2.23),.55)
  }
 }
}

export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const y=h-2.21
 if(!stage){
  b.round('oak',peat,0,foot,0,r*1.06,1.19-foot,r*.92,16)
  b.round('oak',root,0,y-1.37,0,r*.62,1.37,r*1.08)
  b.round('oak',willow,0,y,0,r*1.1,.37,r*1.1)
  b.round('canvas',root,0,y+.37,0,r*.69,2.57,r*.71)
  b.round('fire',0x713d1b,0,h-.82,0,r*.72,1.13,r*.66)
 }
 for(let i=0;i<10;i++){
  const m=b.at(0,0,0,i*tau/10)
  if(!stage){
   m.tube('oak',root,[[0,.63,r*.91],[.41,y*.45,r*.62],[.42,y*.72,r*.57],[0,y,r*.97]],t=>.37-.11*t,5)
   m.tube('oak',root,[[0,y,r*.97],[0,h+.32,r*.94]],.132,5)
  }else if(stage===1){
   m.tube('oak',willow,[[0,.76,r*.96],[-1.38,y*.42,r*.67],[-2.52,y*.77,r*.45],[-2.9,y,r*.51]],.148,5)
   m.beam('oak',root,[.38,y*.63,r*.57],[0,y,r*1.09],.231)
   m.cord([[0,y+1.41,r*.97],[r*.303,y+1.17,r*.88],[r*.57,y+1.41,r*.785]],.059,straw,5)
  }
 }
 hump(b.at(0,h+.63,0),2*r,2*r,r*1.1,l.roof,342,stage,{round:true})
}

function creel(b,r,h,stage,smoking=false){
 if(stage===2)return
 const ribs=smoking&&r<3?10:16,light=smoking?0xac5229:glow
 const profile=[[1,0],[.99,.22],[.91,.44],[.76,.61],[.52,.73],[.32,.79],[.24,.87],[.26,.91]]
 const p=(a,R,Y)=>[r*R*sin(a),h*Y,r*R*cos(a)]
 if(!stage){
  lathe(b,'oak',0x72633f,0,0,0,profile.map(([R,Y])=>[R*r,Y*h]),32)
  b.round('fire',light,0,h*.61,0,r*.77,h*.123,r*.53,32,false)
  b.round('fire',light,0,h*.73,0,r*.54,h*.061,r*.33,32,false)
  b.round('fire',light,0,h*.88,0,r*.255,h*.071,r*.28)
  b.round('oak',root,0,h*.944,0,r*.31,.63,r*.306)
  if(smoking)b.effect('smoke',0,h*.96,0,r<3?1.12:1.96,1.72)
  else for(const f of sides)b.effect('smoke',f*.64,h*.96,0,1.66)
 }
 for(let i=0;i<ribs;i++){
  const a=tau*i/ribs
  if(stage===1&&i%2===0){
   // The long stakes are bent across one another, bound in pairs at the throat.
   for(const f of sides)b.tube('oak',willow,profile.map(([R,Y])=>p(a+.39*Y+f*(.37-.42*Y),R+.028,Y)),.112,4)
  }
  if(!stage){
   const points=profile.map(([R,Y])=>p(a+.39*Y,R+.017,Y))
   points.push(p(a+.42,.34,.967),p(a+.47,.49,i%2?1.04:1.126))
   b.tube('oak',i%2?root:willow,points,t=>.39*(1-t**5)+.021,6)
  }
 }
 if(stage===1)for(let i=0;i<profile.length-1;i++){
  const [R,Y]=profile[i],[S,Z]=profile[i+1],n=ceil(h*(Z-Y)/.57)
  for(let j=0;j<n;j++){
   const t=j/n,v=Y+t*(Z-Y),r0=r*(R+t*(S-R))+.07
   const width=i===3?.26:.44
   b.round('oak',j%2?0x88623e:0x9b7849,0,h*v,0,r0+.065,width,r0+.065+(S-R)*r*width/(h*(Z-Y)),32,false)
  }
 }
}

// The turtle keepers bind the roof like the shells on the votive posts.
// Its rim shelters a ring of windows above the old roof of rushes.
function carapace(b,r,stage){
 // The vent sits on the ridge of the shell. Three bent reeds carry
 // split streamers high enough to see over the round roofs from a boat.
 if(!stage){
  b.facets('oak',root,0,r-.42,0,2.04,.98,1.38,12)
  b.facets('fire',glow,0,r+.56,0,1.31,1.36,1.18,12)
  b.facets('oak',peat,0,r+1.92,0,2.01,1.14,.63,12)
  for(let i=0;i<9;i++){
   const u=i*tau/9
   b.beam('oak',straw,[1.44*sin(u),r+.56,1.44*cos(u)],[1.38*sin(u),r+2,1.38*cos(u)],.19)
  }
  for(const f of [-1,0,1]){
   const y=r+(f?7.38:10.6),x=f*3.55
   b.tube('oak',willow,[[f*.3,r+1.87,0],[f*1.1,r+3.7,0],[x,y,.36]],t=>.23-.13*t,8)
   b.facets('oak',bone,x,y-.16,.36,.27,.81,.024,8)
   const end=(i,k)=>[x+i*.57,y-k-.08*i+.29*sin(.71*i),.36+.38*sin(.62*i)]
   for(let i=0;i<10;i++){
    const w=j=>j<6?1.5:1.5-.34*(j-6)
    const a=end(i,0),c=end(i+1,w(i+1)),p=end(i,w(i)),q=end(i+1,0)
    const dye=i===2?ivory:f?0xa84c22:0x14736b
    b.face('canvas',dye,a,p,c,q)
    b.face('canvas',dye,a,q,c,p)
   }
  }
 }
 if(stage===2)return
 const n=16,rows=[[1,0],[.91,.28],[.72,.57],[.44,.82],[.16,.98],[0,1]]
 const point=(i,j,lift=0)=>{
  const a=i*tau/n,[R,Y]=rows[j],w=r*R
  return [w*sin(a),r*Y+lift+.53*cos(a*4)*R**3,.81*w*cos(a)]
 }
 if(!stage){
  b.round('oak',peat,0,-3.16,0,r*.52,2.91,r*.68,24)
  b.round('fire',0x766039,0,-2.59,0,r*.65,1.47,r*.68,32,false)
  b.round('oak',root,0,-3.12,0,r*.71,.62,r*.69,32)
  b.round('oak',root,0,-1.18,0,r*.72,1.29,r*.84,24)
  b.round('oak',willow,0,-.4,0,r*.82,.88,r*.82,24)
 }
 for(let i=0;i<n;i++){
  const a=i*tau/n
  if(!stage){
   // Five courses of green and brown scutes, raised down the spine.
   for(let j=0;j<5;j++){
    const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1)
    const mid=A.map((v,k)=>(v+B[k]+C[k]+D[k])/4+(k===1?.44:0))
    const col=[0x74744c,0x534f32,0x857448,0x635a38][(i+3*j)%4]
    b.face('oak',col,A,B,mid,null,.68)
    b.face('oak',col,B,C,mid,null,.82)
    if(j<4)b.face('oak',col,C,D,mid)
    b.face('oak',col,D,A,mid,null,.86)
   }
   // Crossed willow screens in the clerestory between the turtle posts.
   const spar=(j,y)=>[r*.704*sin(j*tau/n),y,r*.704*cos(j*tau/n)]
   const post=spar(i,-3.12)
   for(const f of sides)b.beam('oak',willow,spar(i+.5+f*.47,-2.58),spar(i+.5-f*.47,-1.05),.16)
   b.beam('oak',root,post,spar(i,-1.08),.57)
   b.tube('oak',root,[post,[r*.67*sin(a),-1.65,r*.67*cos(a)],point(i,0),point(i,1)],.39,6)
   b.tube('oak',bone,[point(i,0),point(i+1,0)],.26,6)
   b.tube('oak',root,rows.map((_,j)=>point(i,j,.07)),t=>.19-.13*t,5)
  }else{
   const m=b.at(0,0,0,a).at(0,0,r*.67)
   shell(m.at(0,-1.89,.4),.59)
   for(let j=1;j<5;j++)b.tube('oak',straw,[point(i,j,.04),point(i+1,j,.04)],.079,4)
   for(let j=0;j<3;j++)m.round('hemp',straw,0,-2.68+j*.14,0,.45,.125,.45,10)
  }
 }
}

// Fish go up into the smoke on long lines between the basket chimneys.
function smokehouse(b,r,stage){
 creel(b,r,25,stage,true)
 for(const f of sides){
  const h=f<0?15:10,x=f*10.6,z=f*2
  const side=b.at(x,.18,z)
  creel(side,r*.39,h,stage,true)
  if(!stage){
   for(const s of sides){
    b.beam('oak',root,[f*5.6,.14,s*3],[x,5,z+s*1.63],.59)
    b.beam('oak',root,[f*4,.17,s*3],[x,.18,z+s*1.63],.48)
    // A knee below each cantilever, socketed in the outer wall.
    b.tube('oak',root,[[f*6.95,-6.18,z+s*1.55],[f*7.65,-4.64,z+s*1.55],[x,-.39,z+s*1.55],[x+f*1.52,.19,z+s*1.55]],t=>.48-.19*t,7)
   }
   b.round('oak',peat,x,-.11,z,r*.43,.69,r*.43,14)
   continue
  }
  if(stage===1){
   const line=run(12,t=>[x*t,18+(h-20)*t-2.1*sin(t*PI),2.3+(z-2.3)*t])
   b.cord(line,.061,straw,5)
   for(const i of [5,6,7,8,9]){
    const [u,y,v]=line[i]
    b.cord([line[i],[u,y-.49,v]],.035,straw,4)
    b.put('trout',u,y-.88,v,i*.81,1.39,null,PI/2)
   }
  }
 }
}

// The chapter sends a candle afloat. Small reed cups hang at the door,
// each suspended from the same braided line beneath the turtle shell.
function candleCups(m){
 for(const f of sides){
  for(let i=0;i<3;i++)m.tube('hemp',i===1?willow:straw,run(20,t=>[
   f*(.18+2.28*t),4.14+1.14*(1-t)**2+.055*sin(t*33+i*tau/3),1.38+.055*cos(t*33+i*tau/3)
  ]),.04,5)
  for(let i=0;i<3;i++){
   const t=.24+i*.277,x=f*(.18+2.28*t),y=4.14+1.14*(1-t)**2
   const cup=m.at(x,y,1.4)
   cup.tube('hemp',straw,[[0,0,0],[0,-.28,0]],.024,4)
   cup.facets('oak',willow,0,-.52,0,.115,.23,.184,8)
   cup.facets('hemp',bone,0,-.37,0,.174,.052,.184,8)
   cup.facets('fire',0xffbc57,0,-.29,0,.098,.22,.018,6)
  }
  for(const y of [.11,.54,.84])m.facets('hemp',straw,3.59*f,y,.64,y<.7?.498:.34,.05,y<.7?.483:.31,12,false)
  for(let j=0;j<7;j++){
   const angle=j*.42-1.26,x=3.59*f+.486*sin(angle)
   m.beam('oak',ivory,[x,.38,.64+.486*cos(angle)],[x,.58,.64+.45*cos(angle)],.045)
  }
 }
}
export function monument(b,p,l,stage){
 const q=greatHall(l.port.id,l.port.kind,p.landmark)
 const {w,d,X,Z,t,door,h}=q,m=b.at(q.x,0,0)
 if(!stage){
  m.box('lime',l.wash,0,0,-d/2+t/2,w,h-.48,t)
  for(const f of sides){
   m.box('lime',l.wash,f*(X+w/2)/2,0,0,w/2-X,h-.48,2*Z)
   m.box('lime',l.wash,f*(door+w)/4,0,d/2-t/2,(w-door)/2,h-.48,t)
  }
  m.box('lime',l.wash,0,3.95,d/2-t/2,door,h-4.43,t)
  for(const f of sides)m.box('oak',root,0,h-.51,f*(d/2-t/2),w-2.08,1.77,t-.04)
  m.face('plain',0x120d0b,[-X,.008,Z],[X,.008,Z],[X,.008,-Z],[-X,.008,-Z])
 }else portal(m,l,d,stage)
 hump(m.at(0,h+.46,0),w+.54,d+.54,4.79,l.roof,p.seed,stage,{drop:2.11,vault:true})
 if(l.port.id==='veil')carapace(m.at(0,h+6.21,0),w*.85,stage)
 else if(l.port.id==='tarn')smokehouse(m.at(0,h+3.36,0),w*.43,stage)
 else creel(m.at(0,h+1.21,0),w*.48,24,stage)
 if(stage)for(let i=0;i<4;i++){
  const side=m.at(0,0,0,i*PI/2).at(0,0,(i%2?w:d)/2)
  if(!i&&stage===1){
   if(l.port.id==='veil')candleCups(side)
   shell(side.at(0,5.21,1.46),.94)
   for(const f of sides){
    const pot=side.at(f*3.59,0,.64)
    lathe(pot,'rock',0x8d5841,0,0,0,[[.31,0],[.48,.53],[.41,.82],[.28,.93],[.34,1.04],[.19,1.09]],10)
    pot.round('fire',glow,0,1.035,0,.231,.014,.23,8)
    pot.effect('smoke',0,1.09,0,.24)
   }
  }
  for(const f of sides){
   const x=f*4.21
   eye(side.at(x,h*.51,.042),.61,true,stage,true)
   if(!i&&stage===2){
    const post=side.at(f*2.68,0,.64)
    for(const y of [.72,.91,2.42,2.57])post.facets('hemp',straw,0,y,0,.501,.133,.5,9,false)
    shell(side.at(f*4.24,1.62,.063),.81)
   }
   if(stage===1){
    side.tube('oak',willow,[[x,0,.41],[x+1.36*f,1.59,.43],[x+1.48*f,4.43,.57],[x+.78*f,5.54,.61],[x,6.24,.66],[(i?0:1.44)*f,7.47,.5]],t=>.24-.051*t,6)
    if(!i)side.tube('oak',root,[[f*2.4,.03,.58],[f*2.85,2.32,.66],[f*2.29,4.41,.79],[f*1.31,5.29,1.23],[0,5.64,1.28]],.293,8)
   }
   if(stage===1)for(const u of [2.54,6.37])side.tube('oak',root,[[u*f,0,.47],[(u+.22)*f,1.49,.39],[u*f,4,.36],[(u-.44)*f,h-(u>5?1.42:.45),.37]],t=>.43-.2*t,7)
  }
 }
 for(const [x,z,r] of q.towers)tower(b.at(x,0,z),r,h+5,'watch',l,stage,-.31)
}
// At Reed-Hold the collars are carved shale, with the votive turtle
// shells tied under the woven roof. At Silt-Fang the day's catch dries
// in creels hung above the steaming racks.
export function marsh(b,p,l,k){
 for(const {x,y,z,r,h,altar} of p.poles){
  const m=b.at(x,y-b.y,z)
  if(altar){
   if(!k){
    m.facets('rock',0x463c34,0,-.4,0,r,.97,r*.96,7)
    for(let j=0;j<4;j++)m.facets('rock',j%2?0x61584e:0x4e4b43,.044*cos(j),.53+j*h/4,0,r*(.86-j*.09),h/4,r*(.79-j*.09),7)
    m.facets('oak',root,0,h+.52,0,r*.78,.32,r*1.17,8)
    m.facets('lit',0x87cf91,0,h+.84,0,r*.47,1.09,r*.54,7)
   }
   hump(m.at(0,h+1.91,0),r*2.94,r*3.45,2.14,l.roof,p.seed,k,{small:true,drop:.52})
   if(k===1){
    shell(m.at(0,1.91,.78*r),.89*r)
    for(let j=0;j<6;j++)m.round('hemp',willow,0,2.76+.099*j,0,.78*r,.1,.79*r,10)
    for(const g of sides)m.beam('oak',willow,[g*r*.69,h+.67,0],[g*r*.78,h+2.01,0],.125)
    m.effect('glow',0,h+1.34,0,4.7)
    m.effect('smoke',0,h+3.76,0,.37,.82)
   }
  }else{
   if(!k){
    m.facets('oak',willow,0,-.27,0,.18,h+.45,.11,7)
    m.beam('oak',root,[-.85,h-.66,0],[.85,h-.37,0],.17)
    m.facets('rock',peat,0,-.19,0,r,1.02,r*.78,8)
    m.facets('fire',0x99371e,0,.81,0,r*.63,.048,r*.61,8)
   }
   if(k===1){
    if(z< -5&&z> -16)m.effect('smoke',0,.87,0,.22,.54)
    for(const g of sides){
     const a=m.at(.54*g,h-1.64+g*.16,0)
     a.cord([[0,0,0],[0,1.19,0]],.036,straw)
     a.facets('oak',willow,0,-.57,0,.22,.52,.44,8)
     for(let j=0;j<5;j++)a.round('hemp',straw,0,-.55+.113*j,0,.25+j*.05,.055,.26+j*.05,8)
    }
    m.put('trout',.46,h-1.74,.16,.37,1.15,null,PI/2)
    m.lamp(0,h+.12,0,1.86)
   }
  }
 }
}

export function pen(b,k){
 if(k===2)return
 for(let i=0;i<18;i++){
  const m=b.at(0,0,0,tau*i/18).at(0,0,3.06)
  if(!k){
   m.facets('oak',i%2?root:willow,0,-5,0,.12,6.14+.27*sin(i*8),.092,6)
   for(const h of [.21,.78])m.beam('oak',willow,[0,h,0],[1.05,h,-.19],.13)
  }else{
   for(let j=0;j<3;j++)m.beam('hemp',straw,[0,.51+.14*j,0],[1.05,.27+.14*j,-.19],.048)
   if(i%3)m.facets('oak',peat,.47,-1,.06,.049,1.89,.06,6)
  }
 }
 for(let j=0;j<3;j++){
  const m=b.at(0,0,0,tau*j/3+.3).at(0,0,1.84)
  if(!k)m.facets('rock',0x585349,0,-5.1,0,1.11,5.32,.77,8)
  if(k===1)m.put('turtle',0,.21,0,.52+j,.99+j*.56)
 }
}

// Laid in hurdles on the shale shelf. The long, peeled end stake at
// each break can be picked out over a bow in mist.
export function teeth(b,p,k){
 const n=ceil(p.w/.79),step=p.w/n,rng=streetRandom(p.seed+Math.round(p.z*100+p.x))
 for(let i=0;i<n;i++){
  const x=(i+.5)*step-p.w/2,r=.114+.058*rng(),z=.19*rng()-.1
  const mark=p.mark&&(p.mark<0?i===0:i===n-1)
  const h=mark?2.85:.35+rng()*.67,lean=mark?.03:(i%2?1:-1)*(.21+rng()*.18)
  if(!k){
   b.tube('oak',i%3?root:peat,[[x,-6,z],[x,-.16,z],[x,h,z+lean]],r,5)
   b.tube('oak',mark?ivory:willow,[[x,h,z+lean],[x,h+(mark?.91:.54),z+lean*1.65]],t=>r*(1-t*.98),5)
   if(mark){
    const m=b.at(x,0,z+lean)
    m.facets('lime',bone,0,1.22,0,.19,1.59,.145,8)
    m.facets('lit',glow,0,2.31,0,.22,.38,.21,8)
   }
  }else if(k===1){
   if(i%3===0)b.facets('rock',peat,x,-6,z,.61,6.06,.48,5)
   if(mark){
    b.effect('glow',x,2.5,z,2.7)
    for(let j=0;j<4;j++)b.round('hemp',root,x,1.85+j*.09,z+lean,.21,.07,.21,7)
    shell(b.at(x,1.25,z+.18),.46)
   }
  }else if(i%4===0){
   for(let j=0;j<8;j++){
    const a=j*2.4,u=x+.36*sin(a),v=z+.33*cos(a)
    b.face('oak',j%2?0x6c763f:straw,[u-.038,-.32,v],[u+.038,-.32,v],[u+.21*sin(a),.32+.95*rng(),v+.21*cos(a)])
   }
  }
 }
 if(!k)b.beam('oak',peat,[-p.w*.5,.13,0],[p.w*.5,.13,0],.21)
 if(k===1)for(const y of [.15,.26])b.tube('oak',y>.2?straw:willow,run(n*2,t=>[p.w*(t-.5),y,.23*sin(n*t*PI)]),.042,4)
}

// A shell suspended between the two old roots. Three generations of
// water marks, and the little cups left under the eaves for the dead.
export function shrine(b,p,l,k){
 const shale=0x525047
 hump(b.at(0,5.53,0),8.2,4.9,2.31,l.roof,p.seed,k,{drop:.73,round:true})
 if(!k){
  b.facets('rock',peat,0,-7,0,3.3,8,3.04,12)
  for(let i=0;i<4;i++)b.facets('rock',i%2?shale:peat,0,.86+i*.34,0,3.4-i*.33,.36,3.35-i*.33,10)
  b.beam('oak',root,[-3.98,5.49,0],[3.98,5.49,0],.42)
  b.round('oak',willow,0,7.2,0,.27,1.8,.14,8)
  b.facets('lit',glow,0,8.49,0,.39,.72,.06,8)
  b.cord([[0,5.53,0],[0,4.86,0]],.11,straw)
  shell(b.at(0,3.71,.05),1.24)
 }
 for(const f of sides){
  const m=b.at(f*3.3,0,0)
  if(!k){
   m.tube('oak',root,[[f*.71,-6,0],[f*.37,.67,0],[-f*.32,3,0],[0,5.65,0]],.46,8)
   m.tube('lime',bone,[[0,3.37,.06],[f*1.41,4.44,0],[f*1.93,6.09,.23],[f*1.71,7.12,.21]],t=>.31*(1-t)+.012,8)
   m.facets('rock',shale,0,-5,1.61,1.22,6.67,.73,7)
   m.round('brass',0x705230,0,1.57,1.61,.4,.48,.87,10)
   m.facets('fire',0xf6b858,0,2.03,1.61,.65,.22,.12,9)
  }else if(k===1){
   m.effect('glow',0,2.28,1.61,4.3)
   m.effect('smoke',0,2.3,1.61,.57,.29)
   for(let i=0;i<5;i++)m.round('hemp',willow,-f*.28,2.7+i*.115,0,.52,.09,.51,9)
   for(let j=0;j<3;j++)m.round('lime',bone,0,.21+j*.31,1.61,.88-j*.023,.061,.88-j*.023,8)
   for(let j=0;j<5;j++){
    const x=-f*(.48+.23*j),y=5.2-(j%3)*.31
    m.cord([[x,5.47,0],[x,y,0]],.026,straw)
    m.facets('lime',ivory,x,y-.59,0,.025,.62,.111,6)
   }
  }
 }
 if(k===2)for(let i=-3;i<=3;i++){
  const m=b.at(i*.45,2.238,1.85-.065*i*i)
  m.round('rock',root,0,0,0,.096,.155,.187,9)
  m.round('fire',0xffc27e,0,.15,0,.139,.041,.13,8)
  m.effect('wick',0,.22,0,.047,.114)
 }
}
